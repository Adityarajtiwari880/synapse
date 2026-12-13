import React, { useState, useRef, useEffect } from 'react';
import {
  Layers,
  Scale,
  Stethoscope,
  Briefcase,
  GraduationCap,
  Upload,
  Sparkles,
  Plus,
  ArrowRight,
  Search,
  UserPlus,
  Sun,
  Moon,
  FileText,
  Download,
  Code2,
  BookOpen,
  CheckCircle2,
  Clock,
  FolderOpen,
  X,
  Palette,
  Sliders,
  Timer,
  Play,
  Pause,
  RotateCcw,
  StickyNote,
  Tablet,
  Monitor,
  Wand2
} from 'lucide-react';
import { useWorkspace } from '../../context/WorkspaceContext';
import { useAuth } from '../../context/AuthContext';
import { usePWAInstall } from '../../hooks/usePWAInstall';
import { InstallModal } from '../common/InstallModal';
import { ProfessionalField, ProjectWorkflowMode, AppTheme, CanvasPageDesign } from '../../types';
import { safeStorage } from '../../lib/safeStorage';

type AccentId = 'ocean' | 'indigo' | 'emerald' | 'amber' | 'rose';

const ACCENT_PALETTES: Record<
  AccentId,
  { label: string; swatch: string; heroBg: string; heroBorder: string; badge: string; button: string; glow: string }
> = {
  ocean: {
    label: 'Ocean Blue',
    swatch: '#2563eb',
    heroBg: 'from-blue-600/15 via-cyan-500/10 to-indigo-500/15',
    heroBorder: 'border-blue-500/30',
    badge: 'bg-blue-500/15 text-blue-500 border-blue-500/30',
    button: 'from-blue-600 to-cyan-500',
    glow: 'shadow-blue-500/25'
  },
  indigo: {
    label: 'Royal Indigo',
    swatch: '#6366f1',
    heroBg: 'from-indigo-600/18 via-purple-500/12 to-blue-500/15',
    heroBorder: 'border-indigo-500/30',
    badge: 'bg-indigo-500/15 text-indigo-500 border-indigo-500/30',
    button: 'from-indigo-600 to-purple-500',
    glow: 'shadow-indigo-500/25'
  },
  emerald: {
    label: 'Emerald Mint',
    swatch: '#10b981',
    heroBg: 'from-emerald-500/15 via-teal-500/10 to-cyan-500/15',
    heroBorder: 'border-emerald-500/30',
    badge: 'bg-emerald-500/15 text-emerald-500 border-emerald-500/30',
    button: 'from-emerald-600 to-teal-500',
    glow: 'shadow-emerald-500/25'
  },
  amber: {
    label: 'Sunset Amber',
    swatch: '#f59e0b',
    heroBg: 'from-amber-500/15 via-orange-500/10 to-rose-500/12',
    heroBorder: 'border-amber-500/30',
    badge: 'bg-amber-500/15 text-amber-500 border-amber-500/30',
    button: 'from-amber-500 to-orange-500',
    glow: 'shadow-amber-500/25'
  },
  rose: {
    label: 'Rose Quartz',
    swatch: '#f43f5e',
    heroBg: 'from-rose-500/15 via-pink-500/10 to-purple-500/15',
    heroBorder: 'border-rose-500/30',
    badge: 'bg-rose-500/15 text-rose-500 border-rose-500/30',
    button: 'from-rose-600 to-pink-500',
    glow: 'shadow-rose-500/25'
  }
};

export const PersonalizedDashboard: React.FC = () => {
  const {
    matters,
    documents,
    nodes,
    selectMatter,
    selectDocument,
    createMatter,
    activeField,
    switchField,
    navigateTo,
    importDocument,
    addNode,
    appSettings,
    updateAppSettings,
  } = useWorkspace();

  const { currentUser, canAccessAdmin, logout } = useAuth();
  const { isInstalled } = usePWAInstall();
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Customer Dashboard Customization State
  const [accent, setAccent] = useState<AccentId>(() => {
    const saved = safeStorage.getItem('synapse_dashboard_accent') as AccentId;
    return saved && ACCENT_PALETTES[saved] ? saved : 'indigo';
  });
  const [showCustomize, setShowCustomize] = useState(false);
  const [showTimerWidget, setShowTimerWidget] = useState(true);
  const [showScratchpadWidget, setShowScratchpadWidget] = useState(true);

  // Focus Timer State
  const [timerSeconds, setTimerSeconds] = useState(25 * 60);
  const [isTimerRunning, setIsTimerRunning] = useState(false);

  // Quick Scratchpad State
  const [scratchNote, setScratchNote] = useState('');

  const [isInstallModalOpen, setIsInstallModalOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [isInviteModalOpen, setIsInviteModalOpen] = useState(false);
  const [inviteEmail, setInviteEmail] = useState('');
  const [inviteSent, setInviteSent] = useState(false);

  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newClient, setNewClient] = useState('');
  const [newDesc, setNewDesc] = useState('');
  const [newWorkflowMode, setNewWorkflowMode] = useState<ProjectWorkflowMode>('ai_assistant');
  const [uploadToast, setUploadToast] = useState<string | null>(null);
  const [showLogoutConfirm, setShowLogoutConfirm] = useState(false);

  useEffect(() => {
    safeStorage.setItem('synapse_dashboard_accent', accent);
  }, [accent]);

  useEffect(() => {
    if (!isTimerRunning) return;
    const interval = setInterval(() => {
      setTimerSeconds(prev => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(interval);
  }, [isTimerRunning]);

  const palette = ACCENT_PALETTES[accent];
  const isLight = appSettings.theme === 'light';
  const toggleTheme = () => updateAppSettings({ theme: isLight ? 'dark' : 'light' });

  const hour = new Date().getHours();
  const greeting = hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening';

  const bg = isLight
    ? 'bg-gradient-to-br from-[#eef2ff] via-[#f8fafc] to-[#ecfeff]'
    : 'bg-gradient-to-br from-[#070913] via-[#0c0e1a] to-[#08101c]';

  const cardSurface = isLight
    ? 'bg-white/85 backdrop-blur-xl border-white/80 shadow-[0_12px_32px_-10px_rgba(30,41,59,0.1)]'
    : 'bg-white/[0.05] backdrop-blur-xl border-white/10 shadow-[0_18px_40px_-14px_rgba(0,0,0,0.6)]';

  const headingText = isLight ? 'text-slate-950' : 'text-white';
  const subText = isLight ? 'text-slate-600' : 'text-slate-400';

  const formatTime = (secs: number) => {
    const m = Math.floor(secs / 60).toString().padStart(2, '0');
    const s = (secs % 60).toString().padStart(2, '0');
    return `${m}:${s}`;
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      importDocument(file);
      setUploadToast(`Loaded "${file.name}" — opening Reading Board...`);
      setTimeout(() => {
        setUploadToast(null);
        navigateTo('workspace');
      }, 900);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    const file = e.dataTransfer.files?.[0];
    if (file) {
      importDocument(file);
      setUploadToast(`Loaded "${file.name}" — opening Reading Board...`);
      setTimeout(() => {
        setUploadToast(null);
        navigateTo('workspace');
      }, 900);
    }
  };

  const handlePinScratchpad = () => {
    if (!scratchNote.trim()) return;
    addNode({
      type: 'note',
      x: 220 + Math.floor(Math.random() * 80),
      y: 180 + Math.floor(Math.random() * 80),
      title: 'Dashboard Quick Note',
      content: scratchNote.trim(),
      confidence: 1,
      verificationState: 'verified',
      origin: 'human',
      anchors: []
    });
    setScratchNote('');
    setUploadToast('Pinned note directly to your Reading Board!');
    setTimeout(() => setUploadToast(null), 2200);
  };

  const handleCreateMatter = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim()) return;
    createMatter({
      title: newTitle,
      client: newClient || 'Personal Research',
      field: activeField,
      workflowMode: newWorkflowMode,
      description: newDesc || 'Spatial reading, PDF annotations, and LaTeX synthesis.',
      documentCount: 1,
      nodeCount: 2,
      collaboratorCount: 1,
      status: 'active'
    });
    updateAppSettings({ workflowMode: newWorkflowMode });
    setIsCreateModalOpen(false);
    setNewTitle('');
    setNewClient('');
    setNewDesc('');
  };

  const handleInvite = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inviteEmail.trim()) return;
    setInviteSent(true);
    setTimeout(() => {
      setInviteSent(false);
      setIsInviteModalOpen(false);
      setInviteEmail('');
    }, 1500);
  };

  const filteredMatters = matters.filter(
    (m) =>
      m.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      m.description.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const matchingDocuments = searchQuery.trim()
    ? documents.filter(
        (d) =>
          d.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
          (d.parsedPdf?.fullText || d.docContent || d.abstract || '')
            .toLowerCase()
            .includes(searchQuery.toLowerCase())
      )
    : [];

  const modes: Array<{ id: ProfessionalField; label: string; icon: any }> = [
    { id: 'academic', label: 'Research', icon: GraduationCap },
    { id: 'legal', label: 'Legal', icon: Scale },
    { id: 'business', label: 'Business', icon: Briefcase },
    { id: 'medical', label: 'Medical', icon: Stethoscope },
  ];

  return (
    <div
      className={`min-h-screen ${bg} flex flex-col font-sans overflow-x-hidden`}
      onDragOver={(e) => e.preventDefault()}
      onDrop={handleDrop}
    >
      <input
        ref={fileInputRef}
        type="file"
        accept=".pdf,.docx,.doc,.pptx,.ppt,.txt,.md,.csv,.json,image/*"
        className="hidden"
        onChange={handleFileUpload}
      />

      {/* Toast Notification (Top-Right Portal Layer) */}
      {uploadToast && (
        <div className="fixed top-16 right-6 z-[120] px-5 py-3 rounded-2xl bg-gradient-to-r from-blue-600 to-indigo-600 text-white text-xs font-bold shadow-2xl flex items-center space-x-2 animate-spring-in">
          <CheckCircle2 className="w-4 h-4" />
          <span>{uploadToast}</span>
        </div>
      )}

      {/* TOP NAVIGATION BAR */}
      <header className="sticky top-0 z-40 ios-glass border-b px-4 sm:px-8 py-3">
        <div className="max-w-7xl mx-auto flex items-center justify-between gap-3">
          <div className="flex items-center space-x-3">
            <button
              onClick={() => navigateTo('landing')}
              className={`w-9 h-9 rounded-2xl bg-gradient-to-tr ${palette.button} flex items-center justify-center shadow-lg hover:scale-105 transition-transform`}
              title="Back to Home"
            >
              <Layers className="w-5 h-5 text-white" />
            </button>
            <div className="flex items-center space-x-2">
              <span className={`font-extrabold text-base tracking-tight ${headingText}`}>Synapse</span>
              <span className={`text-[10px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full border ${palette.badge}`}>
                Command Center
              </span>
            </div>
          </div>

          <div className="flex items-center space-x-2 flex-wrap justify-end">
            <button
              onClick={() => setShowCustomize(!showCustomize)}
              className={`ios-glass-btn px-3 py-1.5 text-xs font-bold flex items-center space-x-1.5 ${
                showCustomize ? 'ring-2 ring-blue-500 text-blue-500' : ''
              }`}
              title="Customize Dashboard Colors, Layout & Widgets"
            >
              <Palette className="w-3.5 h-3.5 text-indigo-500" />
              <span className="hidden sm:inline">Customize</span>
            </button>

            {!isInstalled && (
              <button
                onClick={() => setIsInstallModalOpen(true)}
                className="ios-glass-btn px-3 py-1.5 text-xs font-semibold text-cyan-500 hidden md:flex items-center space-x-1.5"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Install</span>
              </button>
            )}

            <button
              onClick={toggleTheme}
              className="ios-glass-btn p-2 sm:px-3 sm:py-1.5 text-xs font-semibold flex items-center space-x-1.5"
            >
              {isLight ? <Moon className="w-3.5 h-3.5 text-indigo-500" /> : <Sun className="w-3.5 h-3.5 text-amber-400" />}
              <span className="hidden sm:inline">{isLight ? 'Night' : 'Day'}</span>
            </button>

            <button
              onClick={() => navigateTo('latex')}
              className="ios-glass-btn px-3 py-1.5 text-xs font-semibold flex items-center space-x-1.5 text-indigo-500"
            >
              <Code2 className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">LaTeX Studio</span>
            </button>

            <button
              onClick={() => navigateTo('workspace')}
              className={`px-4 py-1.5 rounded-full bg-gradient-to-r ${palette.button} text-white text-xs font-bold flex items-center space-x-1.5 shadow-lg hover:scale-[1.02] transition-transform`}
            >
              <span>Reading Board</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>

            {canAccessAdmin && (
              <button
                onClick={() => navigateTo('admin')}
                className="ios-glass-btn px-3 py-1.5 text-xs font-semibold hidden lg:inline-flex"
              >
                Admin
              </button>
            )}
            {currentUser && (
              <button
                onClick={() => setShowLogoutConfirm(true)}
                className="ios-glass-btn px-3 py-1.5 text-xs font-semibold text-rose-500"
              >
                Log Out
              </button>
            )}
          </div>
        </div>
      </header>

      {/* MAIN CONTENT */}
      <main className="max-w-7xl w-full mx-auto px-4 sm:px-8 py-7 space-y-6 flex-1">
        {/* CUSTOMER CUSTOMIZATION STUDIO PANEL (Collapsible) */}
        {showCustomize && (
          <section className={`animate-spring-in p-5 sm:p-6 rounded-3xl border ${cardSurface} space-y-5`}>
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <Sliders className="w-4 h-4 text-blue-500" />
                <h2 className={`text-sm font-extrabold ${headingText}`}>Personalize Your Workspace</h2>
              </div>
              <button onClick={() => setShowCustomize(false)} className="p-1.5 rounded-xl hover:bg-black/5 dark:hover:bg-white/10">
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-4 gap-5 text-xs">
              {/* 1. Accent Color */}
              <div className="space-y-2">
                <div className={`font-bold uppercase tracking-wider text-[10px] ${subText}`}>Dashboard Accent</div>
                <div className="flex flex-wrap gap-2">
                  {(Object.keys(ACCENT_PALETTES) as AccentId[]).map((key) => (
                    <button
                      key={key}
                      onClick={() => setAccent(key)}
                      className={`px-2.5 py-1.5 rounded-xl border font-semibold flex items-center space-x-1.5 transition ${
                        accent === key ? 'ring-2 ring-blue-500 border-transparent' : 'border-slate-300/40 dark:border-white/10'
                      }`}
                    >
                      <span className="w-3 h-3 rounded-full" style={{ backgroundColor: ACCENT_PALETTES[key].swatch }} />
                      <span className={headingText}>{ACCENT_PALETTES[key].label.split(' ')[0]}</span>
                    </button>
                  ))}
                </div>
              </div>

              {/* 2. Reading Theme */}
              <div className="space-y-2">
                <div className={`font-bold uppercase tracking-wider text-[10px] ${subText}`}>Appearance Theme</div>
                <div className="grid grid-cols-2 gap-1.5">
                  {(['light', 'dark', 'sepia', 'midnight'] as AppTheme[]).map(t => (
                    <button
                      key={t}
                      onClick={() => updateAppSettings({ theme: t })}
                      className={`py-1.5 px-2.5 rounded-xl border font-semibold capitalize ${
                        appSettings.theme === t
                          ? 'bg-blue-600 text-white border-blue-500'
                          : isLight
                          ? 'bg-slate-100 border-slate-200 text-slate-700'
                          : 'bg-white/5 border-white/10 text-slate-300'
                      }`}
                    >
                      {t}
                    </button>
                  ))}
                </div>
              </div>

              {/* 3. Device Layout Mode */}
              <div className="space-y-2">
                <div className={`font-bold uppercase tracking-wider text-[10px] ${subText}`}>Device Ergonomics</div>
                <div className="grid grid-cols-3 gap-1.5">
                  {[
                    { id: 'auto', label: 'Auto', icon: Sparkles },
                    { id: 'tablet', label: 'iPad', icon: Tablet },
                    { id: 'desktop', label: 'Mac/PC', icon: Monitor }
                  ].map(d => {
                    const Icon = d.icon;
                    return (
                      <button
                        key={d.id}
                        onClick={() => updateAppSettings({ deviceMode: d.id as any })}
                        className={`py-1.5 px-2 rounded-xl border font-semibold flex flex-col items-center space-y-0.5 ${
                          appSettings.deviceMode === d.id
                            ? 'bg-blue-600 text-white border-blue-500'
                            : isLight
                            ? 'bg-slate-100 border-slate-200 text-slate-700'
                            : 'bg-white/5 border-white/10 text-slate-300'
                        }`}
                      >
                        <Icon className="w-3.5 h-3.5" />
                        <span>{d.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* 4. Canvas Style & Widgets */}
              <div className="space-y-2">
                <div className={`font-bold uppercase tracking-wider text-[10px] ${subText}`}>Canvas &amp; Widgets</div>
                <select
                  value={appSettings.canvasDesign}
                  onChange={(e) => updateAppSettings({ canvasDesign: e.target.value as CanvasPageDesign })}
                  className={`w-full px-3 py-1.5 rounded-xl border font-semibold outline-none ${
                    isLight ? 'bg-slate-100 border-slate-200 text-slate-800' : 'bg-white/5 border-white/10 text-slate-200'
                  }`}
                >
                  <option value="dots">Canvas: Dot Grid</option>
                  <option value="graph">Canvas: Blueprint Graph</option>
                  <option value="cornell">Canvas: Cornell Notes</option>
                  <option value="minimal">Canvas: Minimal Paper</option>
                </select>
                <div className="flex items-center space-x-2 pt-1">
                  <button
                    onClick={() => setShowTimerWidget(!showTimerWidget)}
                    className={`flex-1 py-1 rounded-lg text-[11px] font-semibold border ${
                      showTimerWidget ? 'bg-emerald-500/15 border-emerald-500/30 text-emerald-500' : 'border-slate-300/30 text-slate-400'
                    }`}
                  >
                    Timer {showTimerWidget ? 'On' : 'Off'}
                  </button>
                  <button
                    onClick={() => setShowScratchpadWidget(!showScratchpadWidget)}
                    className={`flex-1 py-1 rounded-lg text-[11px] font-semibold border ${
                      showScratchpadWidget ? 'bg-amber-500/15 border-amber-500/30 text-amber-500' : 'border-slate-300/30 text-slate-400'
                    }`}
                  >
                    Notes {showScratchpadWidget ? 'On' : 'Off'}
                  </button>
                </div>
              </div>
            </div>
          </section>
        )}

        {/* WELCOMING COLORFUL HERO COMMAND BANNER */}
        <section className={`animate-fade-up p-6 sm:p-8 rounded-3xl border bg-gradient-to-br ${palette.heroBg} ${palette.heroBorder} backdrop-blur-2xl shadow-xl`}>
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
            <div className="space-y-2">
              <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full border text-[11px] font-bold uppercase tracking-wider bg-white/60 dark:bg-white/10 border-white/40 dark:border-white/15">
                <Sparkles className="w-3.5 h-3.5 text-blue-500" />
                <span className={headingText}>Welcoming Spatial Studio</span>
              </div>
              <h1 className={`text-2xl sm:text-4xl font-extrabold tracking-tight ${headingText}`}>
                {greeting}, {currentUser?.name?.split(' ')[0] || 'Researcher'}! Ready to create?
              </h1>
              <p className={`text-xs sm:text-sm max-w-2xl ${subText}`}>
                Everything is synced and ready. Upload PDFs, PowerPoints, or Word files, pull excerpts onto your Reading Board, or typeset papers in LaTeX Studio.
              </p>
            </div>

            {/* Domain Mode Segmented Pill */}
            <div className={`inline-flex flex-wrap p-1.5 rounded-2xl border backdrop-blur-md ${isLight ? 'bg-white/80 border-slate-200/80' : 'bg-black/40 border-white/10'}`}>
              {modes.map((m) => {
                const Icon = m.icon;
                const active = activeField === m.id;
                return (
                  <button
                    key={m.id}
                    onClick={() => switchField(m.id)}
                    className={`px-3.5 py-2 rounded-xl text-xs font-bold flex items-center space-x-1.5 transition ${
                      active
                        ? `bg-gradient-to-r ${palette.button} text-white shadow-md`
                        : `${subText} hover:text-blue-500`
                    }`}
                  >
                    <Icon className="w-3.5 h-3.5" />
                    <span>{m.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* 4 COLORFUL ACTION TILES */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mt-7">
            <button
              onClick={() => fileInputRef.current?.click()}
              className={`gpu-card-hover p-5 rounded-2xl border text-left ${cardSurface}`}
            >
              <div className="w-11 h-11 rounded-2xl bg-gradient-to-tr from-blue-600 to-cyan-400 text-white flex items-center justify-center mb-3.5 shadow-md">
                <Upload className="w-5 h-5" />
              </div>
              <div className={`text-sm font-extrabold ${headingText}`}>Upload Document</div>
              <div className={`text-xs mt-1 ${subText}`}>PDF, Word, PowerPoint, or Images</div>
              <div className="mt-3 text-xs font-bold text-blue-500 flex items-center space-x-1">
                <span>Browse files</span>
                <ArrowRight className="w-3 h-3" />
              </div>
            </button>

            <button
              onClick={() => navigateTo('workspace')}
              className={`gpu-card-hover p-5 rounded-2xl border text-left ${cardSurface}`}
            >
              <div className="w-11 h-11 rounded-2xl bg-gradient-to-tr from-indigo-600 to-violet-400 text-white flex items-center justify-center mb-3.5 shadow-md">
                <BookOpen className="w-5 h-5" />
              </div>
              <div className={`text-sm font-extrabold ${headingText}`}>Open Reading Board</div>
              <div className={`text-xs mt-1 ${subText}`}>Side-by-side PDF, snipping &amp; mind map</div>
              <div className="mt-3 text-xs font-bold text-indigo-500 flex items-center space-x-1">
                <span>{nodes.length} active notes</span>
                <ArrowRight className="w-3 h-3" />
              </div>
            </button>

            <button
              onClick={() => navigateTo('latex')}
              className={`gpu-card-hover p-5 rounded-2xl border text-left ${cardSurface}`}
            >
              <div className="w-11 h-11 rounded-2xl bg-gradient-to-tr from-purple-600 to-pink-400 text-white flex items-center justify-center mb-3.5 shadow-md">
                <Code2 className="w-5 h-5" />
              </div>
              <div className={`text-sm font-extrabold ${headingText}`}>Overleaf LaTeX Studio</div>
              <div className={`text-xs mt-1 ${subText}`}>Live KaTeX math, BibTeX &amp; PDF export</div>
              <div className="mt-3 text-xs font-bold text-purple-500 flex items-center space-x-1">
                <span>Open compiler</span>
                <ArrowRight className="w-3 h-3" />
              </div>
            </button>

            <button
              onClick={() => setIsCreateModalOpen(true)}
              className={`gpu-card-hover p-5 rounded-2xl border text-left ${cardSurface}`}
            >
              <div className="w-11 h-11 rounded-2xl bg-gradient-to-tr from-emerald-500 to-teal-400 text-white flex items-center justify-center mb-3.5 shadow-md">
                <Plus className="w-5 h-5" />
              </div>
              <div className={`text-sm font-extrabold ${headingText}`}>New Project Folder</div>
              <div className={`text-xs mt-1 ${subText}`}>Organize papers, cards &amp; collaborators</div>
              <div className="mt-3 text-xs font-bold text-emerald-500 flex items-center space-x-1">
                <span>Create project</span>
                <ArrowRight className="w-3 h-3" />
              </div>
            </button>
          </div>
        </section>

        {/* SEARCH + TEAM ACTIONS BAR */}
        <section className="animate-fade-up-delay-1 space-y-3">
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
            <div className="relative flex-1 max-w-md">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search across all documents, titles, text & projects..."
                className="w-full pl-10 pr-4 py-2.5 text-xs ios-glass-input outline-none"
              />
            </div>
            <div className="flex items-center space-x-2.5">
              <button
                onClick={() => navigateTo('matrix')}
                className="ios-glass-btn px-3.5 py-2 text-xs font-semibold"
              >
                Compare Matrix
              </button>
              <button
                onClick={() => setIsInviteModalOpen(true)}
                className="ios-glass-btn px-3.5 py-2 text-xs font-semibold flex items-center space-x-1.5"
              >
                <UserPlus className="w-3.5 h-3.5 text-blue-500" />
                <span>Invite Teammate</span>
              </button>
            </div>
          </div>

          {matchingDocuments.length > 0 && (
            <div className={`p-4 rounded-2xl border space-y-2 ${cardSurface}`}>
              <div className="text-[11px] font-bold uppercase tracking-wider text-blue-500">
                Document Text Matches ({matchingDocuments.length})
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {matchingDocuments.map(doc => (
                  <button
                    key={doc.id}
                    onClick={() => {
                      selectDocument(doc.id);
                      navigateTo('workspace');
                    }}
                    className={`p-3 rounded-xl border text-left text-xs flex items-center justify-between ${
                      isLight ? 'bg-slate-50 border-slate-200 hover:bg-blue-50' : 'bg-white/5 border-white/10 hover:bg-white/10'
                    }`}
                  >
                    <div className="min-w-0">
                      <div className={`font-bold truncate ${headingText}`}>{doc.title}</div>
                      <div className={`text-[10px] truncate ${subText}`}>{doc.pages} pages · Click to open match</div>
                    </div>
                    <ArrowRight className="w-3.5 h-3.5 text-blue-500 shrink-0 ml-2" />
                  </button>
                ))}
              </div>
            </div>
          )}
        </section>

        {/* WORKSPACES + WIDGETS GRID */}
        <section className="animate-fade-up-delay-2 grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Left 2 cols: Projects or Starter Templates */}
          <div className="lg:col-span-2 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className={`text-sm font-extrabold uppercase tracking-wider ${headingText}`}>
                {filteredMatters.length > 0 ? `Your Workspaces (${filteredMatters.length})` : 'Quick-Start Templates & Dropzone'}
              </h2>
            </div>

            {filteredMatters.length === 0 ? (
              <div className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  {[
                    {
                      title: 'AI Research Paper',
                      desc: 'Attention Is All You Need + 2 starter notes',
                      field: 'academic' as ProfessionalField,
                      color: 'from-blue-500/15 to-indigo-500/10 border-blue-500/30',
                      action: () => { switchField('academic'); navigateTo('workspace'); }
                    },
                    {
                      title: 'Legal Contract Review',
                      desc: 'Audit indemnity & liability caps side-by-side',
                      field: 'legal' as ProfessionalField,
                      color: 'from-amber-500/15 to-orange-500/10 border-amber-500/30',
                      action: () => { switchField('legal'); navigateTo('workspace'); }
                    },
                    {
                      title: 'Overleaf IEEE Draft',
                      desc: 'Write equations & BibTeX with live preview',
                      field: 'academic' as ProfessionalField,
                      color: 'from-emerald-500/15 to-teal-500/10 border-emerald-500/30',
                      action: () => navigateTo('latex')
                    }
                  ].map((tpl, i) => (
                    <button
                      key={i}
                      onClick={tpl.action}
                      className={`gpu-card-hover p-4 rounded-2xl border bg-gradient-to-br ${tpl.color} text-left space-y-1.5`}
                    >
                      <div className="flex items-center justify-between">
                        <Wand2 className="w-4 h-4 text-blue-500" />
                        <ArrowRight className="w-3.5 h-3.5 text-slate-400" />
                      </div>
                      <div className={`text-xs font-extrabold ${headingText}`}>{tpl.title}</div>
                      <div className={`text-[11px] leading-snug ${subText}`}>{tpl.desc}</div>
                    </button>
                  ))}
                </div>

                <div
                  onClick={() => fileInputRef.current?.click()}
                  className={`p-8 rounded-3xl border-2 border-dashed text-center cursor-pointer transition hover:border-blue-500/60 ${cardSurface}`}
                >
                  <div className={`w-12 h-12 rounded-2xl bg-gradient-to-tr ${palette.button} text-white flex items-center justify-center mx-auto mb-3 shadow-md`}>
                    <Upload className="w-6 h-6" />
                  </div>
                  <h3 className={`text-sm font-bold ${headingText}`}>
                    Drop any PDF, PowerPoint, or Word Document here
                  </h3>
                  <p className={`text-xs mt-1 ${subText}`}>
                    Synapse extracts text, math equations, and slide decks automatically.
                  </p>
                </div>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {filteredMatters.map((matter) => (
                  <div
                    key={matter.id}
                    onClick={() => selectMatter(matter.id)}
                    className={`gpu-card-hover p-5 rounded-2xl border cursor-pointer ${cardSurface}`}
                  >
                    <div className="flex items-center justify-between mb-2">
                      <span className={`text-[10px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full border ${palette.badge}`}>
                        {matter.field}
                      </span>
                      <span className={`text-[11px] flex items-center space-x-1 ${subText}`}>
                        <Clock className="w-3 h-3" />
                        <span>{matter.lastModified || 'Active'}</span>
                      </span>
                    </div>
                    <h3 className={`text-sm font-bold truncate ${headingText}`}>{matter.title}</h3>
                    <p className={`text-xs mt-1 line-clamp-2 ${subText}`}>{matter.description}</p>
                    <div className={`mt-4 pt-3 border-t flex items-center justify-between text-[11px] font-semibold ${isLight ? 'border-slate-200/70 text-slate-600' : 'border-white/10 text-slate-400'}`}>
                      <span>{matter.documentCount} docs · {matter.nodeCount} cards</span>
                      <span className="text-blue-500 flex items-center space-x-1">
                        <span>Open</span>
                        <ArrowRight className="w-3 h-3" />
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Right col: Focus Timer, Quick Scratchpad & Files */}
          <div className="space-y-4">
            {showTimerWidget && (
              <div className={`p-5 rounded-2xl border space-y-3 ${cardSurface}`}>
                <div className="flex items-center justify-between">
                  <span className={`text-xs font-extrabold flex items-center space-x-1.5 ${headingText}`}>
                    <Timer className="w-4 h-4 text-emerald-500" />
                    <span>Deep Reading Focus Timer</span>
                  </span>
                  <span className="text-lg font-mono font-extrabold text-emerald-500">{formatTime(timerSeconds)}</span>
                </div>
                <div className="flex items-center space-x-2">
                  <button
                    onClick={() => setIsTimerRunning(!isTimerRunning)}
                    className="flex-1 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-600 text-white text-xs font-bold flex items-center justify-center space-x-1.5 transition"
                  >
                    {isTimerRunning ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                    <span>{isTimerRunning ? 'Pause' : 'Start Focus'}</span>
                  </button>
                  <button
                    onClick={() => { setIsTimerRunning(false); setTimerSeconds(25 * 60); }}
                    className="p-2 rounded-xl ios-glass-btn"
                    title="Reset 25:00"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            )}

            {showScratchpadWidget && (
              <div className={`p-5 rounded-2xl border space-y-2.5 ${cardSurface}`}>
                <div className={`text-xs font-extrabold flex items-center space-x-1.5 ${headingText}`}>
                  <StickyNote className="w-4 h-4 text-amber-500" />
                  <span>Quick Idea Scratchpad</span>
                </div>
                <textarea
                  rows={2}
                  value={scratchNote}
                  onChange={e => setScratchNote(e.target.value)}
                  placeholder="Jot down a thought and pin it straight to your Reading Board..."
                  className="w-full p-2.5 text-xs ios-glass-input outline-none resize-none"
                />
                <button
                  onClick={handlePinScratchpad}
                  disabled={!scratchNote.trim()}
                  className="w-full py-2 rounded-xl bg-amber-500 hover:bg-amber-600 disabled:opacity-40 text-slate-950 text-xs font-bold transition"
                >
                  Pin Note to Reading Board
                </button>
              </div>
            )}

            <div className={`p-5 rounded-2xl border space-y-3 ${cardSurface}`}>
              <div className="flex items-center justify-between">
                <span className={`text-xs font-bold ${headingText}`}>Loaded Documents</span>
                <span className="text-[11px] font-mono text-blue-500">{documents.length}</span>
              </div>
              {documents.length === 0 ? (
                <div className={`text-xs py-2 text-center ${subText}`}>
                  Sample paper <strong className={headingText}>Attention Is All You Need</strong> is ready on the Reading Board.
                </div>
              ) : (
                <div className="space-y-2">
                  {documents.slice(0, 3).map((doc) => (
                    <button
                      key={doc.id}
                      onClick={() => {
                        selectDocument(doc.id);
                        navigateTo('workspace');
                      }}
                      className={`w-full p-2.5 rounded-xl border text-left flex items-center space-x-2.5 text-xs transition ${
                        isLight ? 'bg-slate-50 border-slate-200 hover:bg-blue-50' : 'bg-white/5 border-white/10 hover:bg-white/10'
                      }`}
                    >
                      <FileText className="w-4 h-4 text-blue-500 shrink-0" />
                      <div className="min-w-0 flex-1">
                        <div className={`font-semibold truncate ${headingText}`}>{doc.title}</div>
                        <div className={`text-[10px] ${subText}`}>{doc.pages} pages</div>
                      </div>
                    </button>
                  ))}
                </div>
              )}
              <button
                onClick={() => navigateTo('library')}
                className="w-full py-2 rounded-xl text-xs font-semibold ios-glass-btn flex items-center justify-center space-x-1.5"
              >
                <FolderOpen className="w-3.5 h-3.5 text-blue-500" />
                <span>Open Full File Library</span>
              </button>
            </div>
          </div>
        </section>
      </main>

      {/* CREATE PROJECT MODAL */}
      {isCreateModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-md flex items-center justify-center p-4">
          <div className={`max-w-md w-full rounded-3xl border p-6 space-y-4 animate-spring-in ${cardSurface}`}>
            <div className="flex items-center justify-between">
              <h3 className={`text-base font-extrabold ${headingText}`}>New Workspace Project</h3>
              <button onClick={() => setIsCreateModalOpen(false)} className="p-1.5 rounded-lg hover:bg-white/10">
                <X className="w-4 h-4" />
              </button>
            </div>
            <form onSubmit={handleCreateMatter} className="space-y-3">
              <div>
                <label className={`text-xs font-bold block mb-1 ${subText}`}>Project Title</label>
                <input
                  type="text"
                  required
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  placeholder="e.g., Transformer Attention Survey"
                  className="w-full px-3.5 py-2.5 text-xs ios-glass-input outline-none"
                />
              </div>
              <div>
                <label className={`text-xs font-bold block mb-1 ${subText}`}>Category / Client</label>
                <input
                  type="text"
                  value={newClient}
                  onChange={(e) => setNewClient(e.target.value)}
                  placeholder="e.g., CS Research / Personal"
                  className="w-full px-3.5 py-2.5 text-xs ios-glass-input outline-none"
                />
              </div>
              <div>
                <label className={`text-xs font-bold block mb-1 ${subText}`}>Description</label>
                <textarea
                  rows={2}
                  value={newDesc}
                  onChange={(e) => setNewDesc(e.target.value)}
                  placeholder="Brief goal of this workspace..."
                  className="w-full px-3.5 py-2.5 text-xs ios-glass-input outline-none resize-none"
                />
              </div>
              <button type="submit" className={`w-full py-2.5 rounded-xl bg-gradient-to-r ${palette.button} text-white text-xs font-bold`}>
                Create &amp; Launch Workspace
              </button>
            </form>
          </div>
        </div>
      )}

      {/* INVITE MODAL */}
      {isInviteModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-md flex items-center justify-center p-4">
          <div className={`max-w-sm w-full rounded-3xl border p-6 space-y-4 animate-spring-in ${cardSurface}`}>
            <div className="flex items-center justify-between">
              <h3 className={`text-base font-extrabold ${headingText}`}>Invite Collaborator</h3>
              <button onClick={() => setIsInviteModalOpen(false)} className="p-1.5 rounded-lg hover:bg-white/10">
                <X className="w-4 h-4" />
              </button>
            </div>
            {inviteSent ? (
              <div className="py-6 text-center space-y-2">
                <CheckCircle2 className="w-8 h-8 text-emerald-500 mx-auto" />
                <p className={`text-xs font-bold ${headingText}`}>Invitation sent to {inviteEmail}!</p>
              </div>
            ) : (
              <form onSubmit={handleInvite} className="space-y-3">
                <input
                  type="email"
                  required
                  value={inviteEmail}
                  onChange={(e) => setInviteEmail(e.target.value)}
                  placeholder="teammate@university.edu"
                  className="w-full px-3.5 py-2.5 text-xs ios-glass-input outline-none"
                />
                <button type="submit" className={`w-full py-2.5 rounded-xl bg-gradient-to-r ${palette.button} text-white text-xs font-bold`}>
                  Send Invite Link
                </button>
              </form>
            )}
          </div>
        </div>
      )}

      {/* LOGOUT CONFIRM */}
      {showLogoutConfirm && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-md flex items-center justify-center p-4">
          <div className={`max-w-sm w-full rounded-3xl border p-6 space-y-4 animate-spring-in ${cardSurface}`}>
            <h3 className={`text-base font-extrabold ${headingText}`}>Sign Out?</h3>
            <p className={`text-xs ${subText}`}>Your local documents and notes remain saved on this device.</p>
            <div className="flex space-x-2">
              <button onClick={() => setShowLogoutConfirm(false)} className="flex-1 py-2.5 ios-glass-btn text-xs font-semibold">
                Cancel
              </button>
              <button
                onClick={() => {
                  logout();
                  setShowLogoutConfirm(false);
                  navigateTo('landing');
                }}
                className="flex-1 py-2.5 rounded-xl bg-rose-600 text-white text-xs font-bold"
              >
                Sign Out
              </button>
            </div>
          </div>
        </div>
      )}

      <InstallModal isOpen={isInstallModalOpen} onClose={() => setIsInstallModalOpen(false)} />
    </div>
  );
};
