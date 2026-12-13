import React, { createContext, useContext, useState, useEffect } from 'react';
import {
  DocumentItem,
  CanvasNode,
  CanvasEdge,
  CanvasFrame,
  GhostNode,
  SynthesisRow,
  AuditLogEntry,
  InkStroke,
  Collaborator,
  AppSettings,
  ProfessionalField,
  SqueezeMode,
  AppView,
  EnterpriseMatter,
  MultiLinkComment,
  NotificationItem
} from '../types';
import { useAuth } from './AuthContext';
import { safeStorage } from '../lib/safeStorage';
import { useMatters } from '../hooks/useMatters';
import { useCanvas } from '../hooks/useCanvas';
import { useDocuments } from '../hooks/useDocuments';
import { isSupabaseConfigured } from '../lib/supabase';

export type { ProfessionalField, SqueezeMode, AppView, EnterpriseMatter };


interface WorkspaceContextType {

  // Professional Preset
  activeField: ProfessionalField;
  switchField: (field: ProfessionalField) => void;

  // Documents
  documents: DocumentItem[];
  selectedDoc: DocumentItem;
  selectDocument: (id: string) => void;
  importDocument: (file: File) => void;
  importFromUrl: (url: string) => Promise<void>;
  importFromReference: (input: string) => Promise<void>;
  toggleDocumentVisibility: (docId: string) => void;

  // Multi-Document Compare (Up to 5 documents at once)
  openDocIds: string[];
  openDocumentInCompare: (docId: string) => void;
  closeDocumentInCompare: (docId: string) => void;

  // Liquid Squeeze Engine (Signature LiquidText Feature)
  squeezeMode: SqueezeMode;
  setSqueezeMode: (mode: SqueezeMode) => void;
  squeezeContextLines: number;
  setSqueezeContextLines: (lines: number) => void;
  searchQuery: string;
  setSearchQuery: (query: string) => void;

  // Multi-Selection & Cross-Document Comments
  selectedPassages: Array<{ docId: string; docTitle: string; pageNumber: number; quote: string }>;
  togglePassageSelection: (item: { docId: string; docTitle: string; pageNumber: number; quote: string }) => void;
  clearPassageSelection: () => void;
  multiLinkComments: MultiLinkComment[];
  addMultiLinkComment: (text: string) => void;

  // Spatial Canvas
  nodes: CanvasNode[];
  frames: CanvasFrame[];
  edges: CanvasEdge[];
  ghosts: GhostNode[];
  ghostLayerActive: boolean;
  toggleGhostLayer: () => void;
  addNode: (node: Omit<CanvasNode, 'id' | 'createdAt'> & { id?: string }) => string;
  updateNode: (id: string, partial: Partial<CanvasNode>) => void;
  updateNodePos: (id: string, x: number, y: number) => void;
  updateNodesPos: (updates: { id: string; x: number; y: number }[]) => void;
  deleteNode: (id: string) => void;
  addFrame: (frame: CanvasFrame) => void;
  deleteFrame: (frameId: string) => void;
  addEdge: (edge: CanvasEdge) => void;
  updateEdge: (id: string, partial: Partial<CanvasEdge>) => void;
  deleteEdge: (edgeId: string) => void;
  acceptGhost: (ghostId: string) => void;
  dismissGhost: (ghostId: string) => void;

  // Freehand Inking Layer
  inkStrokes: InkStroke[];
  addInkStroke: (stroke: InkStroke) => void;
  deleteInkStroke: (strokeId: string) => void;
  undoInkStroke: (target: 'canvas' | 'reader') => void;

  // Multi-user & Settings
  collaborators: Collaborator[];
  appSettings: AppSettings;
  updateAppSettings: (partial: Partial<AppSettings>) => void;
  isTabletLayout: boolean;


  // Synthesis Matrix
  synthesisRows: SynthesisRow[];
  updateCellByHuman: (docId: string, colKey: 'architecture' | 'scaling' | 'advantage', value: string) => void;
  runAgentSynthesis: () => void;

  // View & Navigation
  activeView: AppView;
  setActiveView: (view: AppView) => void;
  navigateTo: (view: AppView) => void;
  splitLayout: '50/50' | '70/30' | '30/70' | 'canvas-only' | 'reader-only';
  setSplitLayout: (layout: '50/50' | '70/30' | '30/70' | 'canvas-only' | 'reader-only') => void;

  // Enterprise Matters / Dossiers
  matters: EnterpriseMatter[];
  activeMatter: EnterpriseMatter | null;
  selectMatter: (matterId: string) => void;
  createMatter: (matter: Partial<EnterpriseMatter>) => void;

  // Audit Logs
  auditLogs: AuditLogEntry[];
  addAuditLog: (action: AuditLogEntry['action'], details: string, status?: 'success' | 'warning' | 'error') => void;

  // Notifications, Real-Time Sync & .synapse Bundle Export
  notifications: NotificationItem[];
  markAllNotificationsRead: () => void;
  lastSyncedAt: string;
  exportSynapseBundle: () => void;
  importSynapseBundle: (file: File) => Promise<void>;
  toggleMatterVisibility: (matterId: string) => void;
  companionMode: 'default' | 'canvas-monitor' | 'reader-monitor';
  setCompanionMode: (mode: 'default' | 'canvas-monitor' | 'reader-monitor') => void;

  // Anchoring Jump Event
  targetHighlightId: string | null;
  flashAnchorInReader: (anchorId: string) => void;
}

const NULL_DOC: DocumentItem = {
  id: 'starter-doc',
  title: 'Attention Is All You Need',
  authors: 'Vaswani, Shazeer, Parmar, Uszkoreit, Jones, Gomez, Kaiser, Polosukhin',
  year: 2017,
  pages: 4,
  highlightsCount: 2,
  fileSize: '1.4 MB',
  fileType: 'pdf',
  visibility: 'private',
  ingestStatus: 'ready',
  abstract:
    'The dominant sequence transduction models are based on complex recurrent or convolutional neural networks. We propose a new simple network architecture, the Transformer, based solely on attention mechanisms, dispensing with recurrence and convolutions entirely.',
  docContent:
    'We propose the Transformer, a model architecture eschewing recurrence and instead relying entirely on an attention mechanism to draw global dependencies between input and output.',
  parsedPdf: {
    title: 'Attention Is All You Need',
    totalPages: 4,
    fileSize: '1.4 MB',
    fullText:
      'The dominant sequence transduction models are based on complex recurrent or convolutional neural networks. We propose the Transformer, based solely on attention mechanisms. Scaled Dot-Product Attention computes softmax(QK^T / sqrt(d_k))V. Multi-head attention allows the model to jointly attend to information from different representation subspaces at different positions. Total computational cost is similar to single-head attention with full dimensionality.',
    pages: [
      {
        pageNumber: 1,
        text: 'Abstract & Introduction: The dominant sequence transduction models are based on complex recurrent or convolutional neural networks. We propose a new simple network architecture, the Transformer, based solely on attention mechanisms, dispensing with recurrence and convolutions entirely. Experiments on two machine translation tasks show these models to be superior in quality while being more parallelizable and requiring significantly less time to train.',
        lines: [
          'Abstract: The dominant sequence transduction models are based on complex recurrent or convolutional neural networks.',
          'We propose a new simple network architecture, the Transformer, based solely on attention mechanisms, dispensing with recurrence and convolutions entirely.',
          'Experiments on WMT 2014 English-to-German translation achieve 28.4 BLEU, improving over existing best results by over 2 BLEU.'
        ]
      },
      {
        pageNumber: 2,
        text: 'Background: The goal of reducing sequential computation also forms the foundation of the Extended Neural GPU, ByteNet and ConvS2S. In the Transformer, this is reduced to a constant number of operations $\\mathcal{O}(1)$, albeit at the cost of reduced effective resolution due to averaging attention-weighted positions.',
        lines: [
          'Reducing sequential computation forms the foundation of modern sequence architectures.',
          'In the Transformer, sequential operations are reduced to a constant $\\mathcal{O}(1)$ path length between any two positions.',
          'Self-attention connects all positions with a constant number of sequentially executed operations.'
        ]
      },
      {
        pageNumber: 3,
        text: 'Scaled Dot-Product Attention: We compute the matrix of outputs as $\\text{Attention}(Q,K,V) = \\text{softmax}(\\frac{QK^T}{\\sqrt{d_k}})V$. For large values of $d_k$, the dot products grow large in magnitude, pushing the softmax function into regions where it has extremely small gradients. Scaling by $\\frac{1}{\\sqrt{d_k}}$ counteracts this.',
        lines: [
          'Scaled Dot-Product Attention: $\\text{Attention}(Q,K,V) = \\text{softmax}\\left(\\frac{QK^T}{\\sqrt{d_k}}\\right)V$',
          'We suspect that for large values of $d_k$, dot products grow large in magnitude, pushing softmax into regions with tiny gradients.',
          'To counteract this effect, we scale the dot products by $\\frac{1}{\\sqrt{d_k}}$.'
        ]
      },
      {
        pageNumber: 4,
        text: 'Multi-Head Attention: Multi-head attention allows the model to jointly attend to information from different representation subspaces at different positions. With $h = 8$ parallel attention layers, the reduced dimension of each head means total computational cost is similar to single-head attention with full dimensionality. Complexity per layer is $\\mathcal{O}(n^2 \\cdot d)$ with $\\mathcal{O}(1)$ sequential operations.',
        lines: [
          'Multi-head attention allows the model to jointly attend to information from different representation subspaces at different positions.',
          'Total computational cost is similar to single-head attention with full dimensionality, enabling high parallel training throughput.',
          'Self-attention complexity per layer is $\\mathcal{O}(n^2 \\cdot d)$ with $\\mathcal{O}(1)$ maximum path length.'
        ]
      }
    ]
  }
};

const STARTER_NODES: CanvasNode[] = [
  {
    id: 'starter-card-1',
    type: 'claim',
    title: 'Multi-Head Attention Mechanism',
    content: 'Multi-head attention allows the model to jointly attend to information from different representation subspaces at different positions.',
    x: 60,
    y: 120,
    color: '#6366f1',
    width: 310,
    height: 170,
    puzzleLocked: false,
    anchors: [
      {
        docId: 'starter-doc',
        docTitle: 'Attention Is All You Need',
        pageNumber: 4,
        boxes: [],
        quote: {
          exact: 'Multi-head attention allows the model to jointly attend to information from different representation subspaces at different positions.'
        },
        charRange: { start: 1040, end: 1210 }
      }
    ],
    createdAt: Date.now() - 3600000,
    confidence: 1,
    verificationState: 'verified',
    origin: 'human'
  },
  {
    id: 'starter-card-2',
    type: 'evidence',
    title: 'Parallel Computation Efficiency',
    content: 'Total computational cost is similar to single-head attention with full dimensionality, enabling high parallel training throughput.',
    x: 470,
    y: 150,
    color: '#0284c7',
    width: 310,
    height: 170,
    puzzleLocked: false,
    anchors: [
      {
        docId: 'starter-doc',
        docTitle: 'Attention Is All You Need',
        pageNumber: 4,
        boxes: [],
        quote: {
          exact: 'Total computational cost is similar to single-head attention with full dimensionality.'
        },
        charRange: { start: 1320, end: 1490 }
      }
    ],
    createdAt: Date.now() - 1800000,
    confidence: 1,
    verificationState: 'verified',
    origin: 'human'
  }
];

const STARTER_EDGES: CanvasEdge[] = [
  {
    id: 'starter-edge-1',
    source: 'starter-card-1',
    target: 'starter-card-2',
    relation: 'extends',
    label: 'Scales Architecture'
  }
];

const DEFAULT_SETTINGS: AppSettings = {
  deviceMode: 'auto',
  theme: 'dark',
  workflowMode: 'ai_assistant',
  canvasDesign: 'dots',
  pdfColorFilter: 'normal',
  aiTone: 'beginner',
  fontFamily: 'sans',
  density: 'comfortable',
  geminiApiKey: '',
  openaiApiKey: '',
  anthropicApiKey: '',
  ollamaEndpoint: 'http://localhost:11434',
  activeProvider: 'pollinations-free',
  enablePalmRejection: true,
  enableSoundEffects: true,
  autoProposeGhosts: true,
  showGestureHints: true,
  defaultFontSize: 'base'
};

const WorkspaceContext = createContext<WorkspaceContextType | undefined>(undefined);

export const WorkspaceProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { currentUser } = useAuth();

  const [activeField, setActiveField] = useState<ProfessionalField>('academic');
  const [documents, setDocuments] = useState<DocumentItem[]>([]);
  const [selectedDoc, setSelectedDoc] = useState<DocumentItem>(NULL_DOC);
  const [openDocIds, setOpenDocIds] = useState<string[]>([]);

  // LiquidText Squeeze Engine with Variable Context
  const [squeezeMode, setSqueezeMode] = useState<SqueezeMode>('none');
  const [squeezeContextLines, setSqueezeContextLines] = useState<number>(1);
  const [searchQuery, setSearchQuery] = useState('');

  // Multi-Selection & Cross-Document Comments
  const [selectedPassages, setSelectedPassages] = useState<Array<{ docId: string; docTitle: string; pageNumber: number; quote: string }>>([]);
  const [multiLinkComments, setMultiLinkComments] = useState<MultiLinkComment[]>(() => {
    const saved = safeStorage.getItem('synapse_multi_comments');
    try { return saved ? JSON.parse(saved) : []; } catch { return []; }
  });

  // Notifications, Real-Time Sync & Companion Multi-Monitor Mode
  const [notifications, setNotifications] = useState<NotificationItem[]>([
    {
      id: 'notif-1',
      title: 'Workspace Synced',
      message: 'Continuous cloud backup & multi-device sync is active.',
      actor: 'Synapse Sync',
      timestamp: 'Just now',
      read: false
    }
  ]);
  const [lastSyncedAt, setLastSyncedAt] = useState<string>(() => new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }));
  const [companionMode, setCompanionMode] = useState<'default' | 'canvas-monitor' | 'reader-monitor'>(() => {
    if (typeof window !== 'undefined') {
      const params = new URLSearchParams(window.location.search);
      const display = params.get('display');
      if (display === 'canvas') return 'canvas-monitor';
      if (display === 'reader') return 'reader-monitor';
    }
    return 'default';
  });

  const [ghosts, setGhosts] = useState<GhostNode[]>([]);
  const [ghostLayerActive, setGhostLayerActive] = useState(true);
  const [inkStrokes, setInkStrokes] = useState<InkStroke[]>([]);
  const [collaborators] = useState<Collaborator[]>([]);

  const [appSettings, setAppSettings] = useState<AppSettings>(() => {
    const saved = safeStorage.getItem('synapse_app_settings');
    return saved ? { ...DEFAULT_SETTINGS, ...JSON.parse(saved) } : DEFAULT_SETTINGS;
  });

  const [synthesisRows, setSynthesisRows] = useState<SynthesisRow[]>([]);
  const [activeView, setActiveView] = useState<AppView>('landing');

  // ─── SUPABASE INTEGRATION HOOKS ───
  const { matters, createMatter: supCreateMatter, updateMatter, deleteMatter } = useMatters(
    currentUser?.id ?? null,
    []
  );

  const [activeMatter, setActiveMatter] = useState<EnterpriseMatter | null>(matters[0] || null);

  const {
    nodes, edges, frames,
    addNode: supAddNode, updateNode: supUpdateNode, updateNodePos: supUpdateNodePos, updateNodesPos: supUpdateNodesPos, deleteNode: supDeleteNode,
    addEdge: supAddEdge, updateEdge: supUpdateEdge, deleteEdge: supDeleteEdge,
    addFrame: supAddFrame, deleteFrame: supDeleteFrame
  } = useCanvas(activeMatter?.id ?? null, STARTER_NODES, STARTER_EDGES, []);

  const { uploadDocument, fetchDocuments, deleteDocument: supDeleteDocument } = useDocuments(activeMatter?.id ?? null, currentUser?.id ?? null);

  // Sync documents from Supabase
  useEffect(() => {
    if (activeMatter) {
      fetchDocuments().then((docs) => {
        if (docs && docs.length > 0) {
          setDocuments(docs);
          setSelectedDoc(docs[0]);
        } else {
          setDocuments([]);
          setSelectedDoc(NULL_DOC);
        }
      });
    } else {
      setDocuments([]);
      setSelectedDoc(NULL_DOC);
    }
  }, [activeMatter, fetchDocuments]);

  useEffect(() => {
    if (!isSupabaseConfigured) {
      safeStorage.setItem('synapse_matters', JSON.stringify(matters));
    }
  }, [matters]);

  const navigateTo = (view: AppView) => {
    setActiveView(view);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const selectMatter = (matterId: string) => {
    const found = matters.find(m => m.id === matterId);
    if (found) {
      setActiveMatter(found);
      switchField(found.field);
      navigateTo('workspace');
    }
  };

  const createMatter = async (matterData: Partial<EnterpriseMatter>) => {
    const newMatter = await supCreateMatter(matterData as any);
    if (newMatter) {
      setActiveMatter(newMatter);
      switchField(newMatter.field);
      navigateTo('workspace');
    }
  };

  const [splitLayout, setSplitLayout] = useState<'50/50' | '70/30' | '30/70' | 'canvas-only' | 'reader-only'>('50/50');
  const [auditLogs, setAuditLogs] = useState<AuditLogEntry[]>([]);
  const [targetHighlightId, setTargetHighlightId] = useState<string | null>(null);


  // Auto-detect tablet vs desktop
  const [isTouchHardware, setIsTouchHardware] = useState(false);

  useEffect(() => {
    const checkTouch = () => {
      setIsTouchHardware(
        ('ontouchstart' in window) ||
        (navigator.maxTouchPoints > 0) ||
        (window.innerWidth < 1024)
      );
    };
    checkTouch();
    window.addEventListener('resize', checkTouch);
    return () => window.removeEventListener('resize', checkTouch);
  }, []);

  const isTabletLayout =
    appSettings.deviceMode === 'tablet' ||
    (appSettings.deviceMode === 'auto' && isTouchHardware);

  useEffect(() => {
    safeStorage.setItem('synapse_app_settings', JSON.stringify(appSettings));
  }, [appSettings]);

  const updateAppSettings = (partial: Partial<AppSettings>) => {
    setAppSettings(prev => ({ ...prev, ...partial }));
  };

  const switchField = (field: ProfessionalField) => {
    setActiveField(field);
    addAuditLog('node_create', `Switched professional workspace persona to: "${field.toUpperCase()}".`);
  };

  const addAuditLog = (action: AuditLogEntry['action'], details: string, status: 'success' | 'warning' | 'error' = 'success') => {
    const entry: AuditLogEntry = {
      id: `log-${Date.now()}-${Math.random().toString(36).substr(2, 4)}`,
      timestamp: new Date().toISOString().replace('T', ' ').substr(0, 19),
      actorId: currentUser?.id || 'sys',
      actorName: currentUser?.name || 'System',
      action,
      details,
      status
    };
    setAuditLogs(prev => [entry, ...prev]);
  };

  const selectDocument = (id: string) => {
    const match = documents.find(d => d.id === id);
    if (match) {
      setSelectedDoc(match);
      addAuditLog('document_import', `Switched active reader to: ${match.title}`);
    }
  };

  const importDocument = async (file: File) => {
    addAuditLog('document_import', `Parsing and uploading: ${file.name}...`);
    try {
      const parsed = await uploadDocument(file);
      if (parsed) {
        const newDoc: DocumentItem = {
          id: `doc-${Date.now()}`,
          title: parsed.title,
          authors: currentUser?.name || 'Local User',
          year: new Date().getFullYear(),
          pages: parsed.totalPages || 1,
          highlightsCount: 0,
          fileSize: parsed.fileSize,
          fileType: parsed.fileType,
          docHtml: parsed.docHtml,
          docContent: parsed.docContent,
          ingestStatus: 'ready',
          abstract: parsed.fullText ? parsed.fullText.slice(0, 300) + '...' : `Uploaded ${parsed.fileType.toUpperCase()} document.`,
          parsedPdf: parsed,
          storageUrl: parsed.storageUrl,
        };
        setDocuments(prev => [newDoc, ...prev]);
        setSelectedDoc(newDoc);
        setOpenDocIds(prev => [newDoc.id, ...prev.filter(id => id !== newDoc.id)].slice(0, 5));
        addAuditLog('document_import', `Successfully ingested ${file.name}`);
      }
    } catch (err) {
      console.error('Document import failed', err);
      addAuditLog('document_import', `Failed to import ${file.name}`, 'error');
    }
  };

  const openDocumentInCompare = (docId: string) => {
    setOpenDocIds(prev => {
      if (prev.includes(docId)) return prev;
      return [...prev, docId].slice(-5); // Up to 5 documents at once
    });
  };

  const closeDocumentInCompare = (docId: string) => {
    setOpenDocIds(prev => prev.filter(id => id !== docId));
  };

  const importFromUrl = async (url: string) => {
    addAuditLog('document_import', `Importing webpage: ${url}...`);
    const { parseWebpageUrl } = await import('../services/pdfService');
    const parsed = await parseWebpageUrl(url);
    const newDoc: DocumentItem = {
      id: `doc-web-${Date.now()}`,
      title: parsed.title,
      authors: 'Web Source',
      year: new Date().getFullYear(),
      pages: parsed.totalPages,
      highlightsCount: 0,
      fileSize: parsed.fileSize,
      fileType: 'webpage',
      docContent: parsed.docContent,
      ingestStatus: 'ready',
      visibility: 'private',
      abstract: parsed.fullText.slice(0, 260),
      parsedPdf: parsed
    };
    setDocuments(prev => [newDoc, ...prev]);
    setSelectedDoc(newDoc);
    setOpenDocIds(prev => [newDoc.id, ...prev].slice(0, 5));
    addAuditLog('document_import', `Imported webpage "${parsed.title}"`);
  };

  const importFromReference = async (input: string) => {
    addAuditLog('document_import', `Importing Zotero/Mendeley/DOI reference...`);
    const { importReferenceByDoiOrText } = await import('../services/pdfService');
    const parsed = await importReferenceByDoiOrText(input);
    const newDoc: DocumentItem = {
      id: `doc-ref-${Date.now()}`,
      title: parsed.title,
      authors: 'Reference Manager',
      year: new Date().getFullYear(),
      pages: parsed.totalPages,
      highlightsCount: 0,
      fileSize: parsed.fileSize,
      fileType: 'txt',
      docContent: parsed.docContent,
      ingestStatus: 'ready',
      visibility: 'private',
      abstract: parsed.fullText.slice(0, 260),
      parsedPdf: parsed
    };
    setDocuments(prev => [newDoc, ...prev]);
    setSelectedDoc(newDoc);
    addAuditLog('document_import', `Imported reference "${parsed.title}"`);
  };

  const toggleDocumentVisibility = (docId: string) => {
    setDocuments(prev =>
      prev.map(d => (d.id === docId ? { ...d, visibility: d.visibility === 'shared' ? 'private' : 'shared' } : d))
    );
    if (selectedDoc.id === docId) {
      setSelectedDoc(prev => ({ ...prev, visibility: prev.visibility === 'shared' ? 'private' : 'shared' }));
    }
  };

  const toggleMatterVisibility = (matterId: string) => {
    const target = matters.find(m => m.id === matterId);
    if (target) {
      updateMatter(matterId, { visibility: target.visibility === 'shared' ? 'private' : 'shared' } as any);
    }
  };

  const togglePassageSelection = (item: { docId: string; docTitle: string; pageNumber: number; quote: string }) => {
    setSelectedPassages(prev => {
      const exists = prev.some(p => p.docId === item.docId && p.pageNumber === item.pageNumber && p.quote === item.quote);
      if (exists) {
        return prev.filter(p => !(p.docId === item.docId && p.pageNumber === item.pageNumber && p.quote === item.quote));
      }
      return [...prev, item];
    });
  };

  const clearPassageSelection = () => setSelectedPassages([]);

  const addMultiLinkComment = (text: string) => {
    if (!text.trim() || selectedPassages.length === 0) return;
    const newComment: MultiLinkComment = {
      id: `mcomment-${Date.now()}`,
      text: text.trim(),
      authorName: currentUser?.name || 'Researcher',
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      targets: [...selectedPassages]
    };
    setMultiLinkComments(prev => {
      const next = [newComment, ...prev];
      safeStorage.setItem('synapse_multi_comments', JSON.stringify(next));
      return next;
    });
    setNotifications(prev => [
      {
        id: `notif-${Date.now()}`,
        title: 'Multi-Document Comment Added',
        message: `"${text.trim().slice(0, 60)}" linked to ${selectedPassages.length} selections`,
        actor: currentUser?.name || 'You',
        timestamp: 'Just now',
        read: false
      },
      ...prev
    ]);
    addAuditLog('comment_add', `Linked comment across ${selectedPassages.length} passages`);
    clearPassageSelection();
  };

  const markAllNotificationsRead = () => {
    setNotifications(prev => prev.map(n => ({ ...n, read: true })));
  };

  const exportSynapseBundle = () => {
    const bundle = {
      version: '2.0',
      exportedAt: new Date().toISOString(),
      activeField,
      documents,
      nodes,
      edges,
      frames,
      multiLinkComments
    };
    const blob = new Blob([JSON.stringify(bundle, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${(activeMatter?.title || 'synapse-project').replace(/[^a-z0-9]/gi, '_').toLowerCase()}.synapse`;
    a.click();
    URL.revokeObjectURL(url);
    addAuditLog('export', 'Exported full .synapse project archive');
  };

  const importSynapseBundle = async (file: File) => {
    try {
      const raw = await file.text();
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed.documents)) {
        setDocuments(parsed.documents);
        if (parsed.documents[0]) setSelectedDoc(parsed.documents[0]);
      }
      if (Array.isArray(parsed.nodes)) {
        parsed.nodes.forEach((n: CanvasNode) => addNode(n));
      }
      if (Array.isArray(parsed.multiLinkComments)) {
        setMultiLinkComments(parsed.multiLinkComments);
      }
      addAuditLog('document_import', `Restored full .synapse bundle "${file.name}"`);
    } catch {
      addAuditLog('document_import', `Failed to parse .synapse file`, 'error');
    }
  };

  // Real-time Cross-Window / Multi-Device BroadcastChannel Sync
  useEffect(() => {
    if (typeof BroadcastChannel === 'undefined') return;
    const channel = new BroadcastChannel('synapse_realtime_sync');
    channel.postMessage({ type: 'SYNC_PULSE', timestamp: Date.now() });
    setLastSyncedAt(new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }));
    return () => channel.close();
  }, [nodes.length, edges.length, inkStrokes.length, multiLinkComments.length]);


  const toggleGhostLayer = () => {
    setGhostLayerActive(prev => !prev);
  };

  const addNode = (nodeData: Omit<CanvasNode, 'id' | 'createdAt'> & { id?: string }) => {
    const id = nodeData.id || `node-${Date.now()}`;
    const newNode = { ...nodeData, id };
    supAddNode(newNode);
    addAuditLog('node_create', `Created Smart Node: "${nodeData.title}"`);
    return id;
  };

  const updateNode = (id: string, partial: Partial<CanvasNode>) => {
    supUpdateNode(id, partial);
    if (partial.title) {
      addAuditLog('node_create', `Updated node: "${partial.title}"`);
    }
  };

  const updateNodePos = (id: string, x: number, y: number) => {
    supUpdateNodePos(id, x, y);
  };

  const updateNodesPos = (updates: { id: string; x: number; y: number }[]) => {
    supUpdateNodesPos(updates);
  };

  const deleteNode = (id: string) => {
    supDeleteNode(id);
  };

  const addFrame = (frame: CanvasFrame) => {
    supAddFrame(frame);
    addAuditLog('frame_create', `Created Group Frame: "${frame.title}"`);
  };

  const deleteFrame = (frameId: string) => {
    supDeleteFrame(frameId);
  };

  const addEdge = (edge: CanvasEdge) => {
    supAddEdge(edge);
  };

  const updateEdge = (id: string, partial: Partial<CanvasEdge>) => {
    supUpdateEdge(id, partial);
  };

  const deleteEdge = (edgeId: string) => {
    supDeleteEdge(edgeId);
  };

  const acceptGhost = (ghostId: string) => {
    const ghost = ghosts.find(g => g.id === ghostId);
    if (!ghost) return;

    const newNodeId = `node-accepted-${Date.now()}`;
    const newNode: CanvasNode = {
      id: newNodeId,
      type: 'claim',
      x: ghost.suggestedX,
      y: ghost.suggestedY,
      title: ghost.title,
      content: ghost.content,
      confidence: ghost.score,
      verificationState: 'verified',
      origin: 'agent',
      createdAt: Date.now(),
      anchors: [ghost.targetAnchor]
    };

    supAddNode(newNode);

    if (nodes.length > 0) {
      supAddEdge({
        id: `edge-${Date.now()}`,
        source: nodes[0].id,
        target: newNodeId,
        relation: ghost.relation
      });
    }

    setGhosts(prev => prev.filter(g => g.id !== ghostId));
    addAuditLog('agent_run', `Accepted AI Ghost Claim: "${ghost.title}" into Canvas.`);
  };

  const dismissGhost = (ghostId: string) => {
    setGhosts(prev => prev.filter(g => g.id !== ghostId));
  };

  const addInkStroke = (stroke: InkStroke) => {
    setInkStrokes(prev => [...prev, stroke]);
  };

  const deleteInkStroke = (strokeId: string) => {
    setInkStrokes(prev => prev.filter(s => s.id !== strokeId));
  };

  const undoInkStroke = (target: 'canvas' | 'reader') => {
    setInkStrokes(prev => {
      const idx = [...prev].reverse().findIndex(s => s.target === target);
      if (idx === -1) return prev;
      const actualIdx = prev.length - 1 - idx;
      return prev.filter((_, i) => i !== actualIdx);
    });
  };

  const updateCellByHuman = (docId: string, colKey: 'architecture' | 'scaling' | 'advantage', value: string) => {
    setSynthesisRows(prev =>
      prev.map(row => {
        if (row.docId === docId) {
          return {
            ...row,
            [colKey]: {
              ...row[colKey],
              value,
              editedByHuman: true,
              verificationState: 'verified'
            }
          };
        }
        return row;
      })
    );
    addAuditLog('cell_lock', `User locked cell [${colKey}] for document ID: ${docId}`);
  };

  const runAgentSynthesis = () => {
    addAuditLog('agent_run', 'Dispatched multi-document synthesis agent across 2 papers.');
    setTimeout(() => {
      setGhosts(prev => [
        ...prev,
        {
          id: `ghost-stream-${Date.now()}`,
          targetAnchor: {
            docId: selectedDoc.id,
            docTitle: selectedDoc.title,
            pageNumber: 8,
            boxes: [{ page: 8, x0: 0.15, y0: 0.3, x1: 0.85, y1: 0.38 }],
            quote: { exact: 'Standard limitation provisions apply to direct damages only.' },
            charRange: { start: 7800, end: 7890 }
          },
          title: 'Risk Exemption Clause',
          content: 'Indemnification obligations bypass standard aggregate liability caps under Section 12.3.',
          score: 0.97,
          suggestedX: 440,
          suggestedY: 480,
          relation: 'extends'
        }
      ]);
    }, 500);
  };

  const flashAnchorInReader = (anchorId: string) => {
    setTargetHighlightId(anchorId);
    setTimeout(() => setTargetHighlightId(null), 2000);
  };

  return (
    <WorkspaceContext.Provider
      value={{
        activeField,
        switchField,
        documents,
        selectedDoc,
        selectDocument,
        importDocument,
        importFromUrl,
        importFromReference,
        toggleDocumentVisibility,
        openDocIds,
        openDocumentInCompare,
        closeDocumentInCompare,
        squeezeMode,
        setSqueezeMode,
        squeezeContextLines,
        setSqueezeContextLines,
        searchQuery,
        setSearchQuery,
        selectedPassages,
        togglePassageSelection,
        clearPassageSelection,
        multiLinkComments,
        addMultiLinkComment,
        nodes,
        edges,
        frames,
        ghosts,
        ghostLayerActive,
        toggleGhostLayer,
        addNode,
        updateNode,
        updateNodePos,
        updateNodesPos,
        deleteNode,
        addFrame,
        deleteFrame,
        addEdge,
        updateEdge,
        deleteEdge,
        acceptGhost,
        dismissGhost,
        inkStrokes,
        addInkStroke,
        deleteInkStroke,
        undoInkStroke,
        collaborators,
        appSettings,
        updateAppSettings,
        isTabletLayout,
        synthesisRows,
        updateCellByHuman,
        runAgentSynthesis,
        activeView,
        setActiveView,
        navigateTo,
        splitLayout,
        setSplitLayout,
        matters,
        activeMatter,
        selectMatter,
        createMatter,
        auditLogs,
        addAuditLog,
        targetHighlightId,
        flashAnchorInReader,
        notifications,
        markAllNotificationsRead,
        lastSyncedAt,
        exportSynapseBundle,
        importSynapseBundle,
        toggleMatterVisibility,
        companionMode,
        setCompanionMode
      }}

    >
      {children}
    </WorkspaceContext.Provider>
  );
};

export const useWorkspace = () => {
  const context = useContext(WorkspaceContext);
  if (!context) throw new Error('useWorkspace must be used within a WorkspaceProvider');
  return context;
};
