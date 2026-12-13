import React, { useState, useRef } from 'react';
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
  X
} from 'lucide-react';
import { useWorkspace } from '../../context/WorkspaceContext';
import { useAuth } from '../../context/AuthContext';
import { usePWAInstall } from '../../hooks/usePWAInstall';
import { InstallModal } from '../common/InstallModal';
import { ProfessionalField, ProjectWorkflowMode } from '../../types';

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
    appSettings,
    updateAppSettings,
  } = useWorkspace();

  const { currentUser, canAccessAdmin, logout } = useAuth();
  const { isInstalled } = usePWAInstall();
  const fileInputRef = useRef<HTMLInputElement>(null);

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

  const isLight = appSettings.theme === 'light';
  const toggleTheme = () => updateAppSettings({ theme: isLight ? 'dark' : 'light' });

  const bg = isLight ? 'bg-[#f4f6fb]' : 'bg-[#07080d]';
  const cardSurface = isLight
    ? 'bg-white/95 border-slate-200/80 shadow-[0_10px_30px_-10px_rgba(15,23,42,0.08)]'
    : 'bg-white/[0.04] border-white/10 shadow-[0_16px_40px_-12px_rgba(0,0,0,0.5)]';
  const headingText = isLight ? 'text-slate-950' : 'text-white';
  const subText = isLight ? 'text-slate-600' : 'text-slate-400';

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
        accept=".pdf,.docx,.doc,.txt,.md,.csv,.json,image/*"
        className="hidden"
        onChange={handleFileUpload}
      />

      {/* Toast Notification */}
      {uploadToast && (
        <div className="fixed bottom-6 right-6 z-50 px-5 py-3 rounded-2xl bg-blue-600 text-white text-xs font-bold shadow-apple-glow flex items-center space-x-2 animate-spring-in">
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
              className="w-9 h-9 rounded-2xl bg-gradient-to-tr from-blue-600 via-indigo-500 to-cyan-400 flex items-center justify-center shadow-apple-glow hover:scale-105 transition"
              title="Back to Home"
            >
              <Layers className="w-5 h-5 text-white" />
            </button>
            <div>
              <div className="flex items-center space-x-2">
                <span className={`font-extrabold text-base tracking-tight ${headingText}`}>Synapse</span>
                <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-blue-500/15 text-blue-500 border border-blue-500/30">
                  Dashboard
                </span>
              </div>
            </div>
          </div>

          <div className="flex items-center space-x-2 flex-wrap justify-end">
            {!isInstalled && (
              <button
                onClick={() => setIsInstallModalOpen(true)}
                className="ios-glass-btn px-3 py-1.5 text-xs font-semibold text-cyan-500 hidden sm:flex items-center space-x-1.5"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Install App</span>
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
              onClick={() => fileInputRef.current?.click()}
              className="ios-glass-btn px-3 py-1.5 text-xs font-semibold flex items-center space-x-1.5"
            >
              <Upload className="w-3.5 h-3.5 text-blue-500" />
              <span className="hidden md:inline">Upload PDF</span>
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
              className="ios-glass-btn-primary px-4 py-1.5 text-xs font-bold flex items-center space-x-1.5 shadow-apple-glow"
            >
              <span>Reading Board</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
            {canAccessAdmin && (
              <button
                onClick={() => navigateTo('admin')}
                className="ios-glass-btn px-3 py-1.5 text-xs font-semibold hidden md:inline-flex"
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
      <main className="max-w-7xl w-full mx-auto px-4 sm:px-8 py-8 space-y-8 flex-1">
        {/* WELCOME & WORKSPACE OVERVIEW CARD */}
        <section className={`animate-fade-up p-6 sm:p-8 rounded-3xl border backdrop-blur-2xl ${cardSurface}`}>
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
            <div className="space-y-1.5">
              <div className="flex items-center space-x-2 text-xs font-bold text-blue-500 uppercase tracking-wider">
                <Sparkles className="w-3.5 h-3.5" />
                <span>Personal Command Center</span>
              </div>
              <h1 className={`text-2xl sm:text-3xl font-extrabold tracking-tight ${headingText}`}>
                Welcome back, {currentUser?.name?.split(' ')[0] || 'Researcher'} 👋
              </h1>
              <p className={`text-xs sm:text-sm ${subText}`}>
                Choose your trained AI mode and jump straight into reading, snipping, or Overleaf LaTeX writing.
              </p>
            </div>

            {/* Domain Mode Segmented Pill */}
            <div className={`inline-flex flex-wrap p-1 rounded-2xl border ${isLight ? 'bg-slate-100 border-slate-200' : 'bg-black/40 border-white/10'}`}>
              {modes.map((m) => {
                const Icon = m.icon;
                const active = activeField === m.id;
                return (
                  <button
                    key={m.id}
                    onClick={() => switchField(m.id)}
                    className={`px-3.5 py-2 rounded-xl text-xs font-bold flex items-center space-x-1.5 transition ${
                      active
                        ? 'bg-blue-600 text-white shadow-apple-glow'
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

          {/* 4 Action Launcher Tiles */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mt-7">
            <button
              onClick={() => fileInputRef.current?.click()}
              className={`p-5 rounded-2xl border text-left transition-all hover:-translate-y-0.5 group ${
                isLight ? 'bg-slate-50/80 border-slate-200 hover:border-blue-400' : 'bg-white/[0.03] border-white/10 hover:border-blue-500/50'
              }`}
            >
              <div className="w-10 h-10 rounded-xl bg-blue-500/15 text-blue-500 flex items-center justify-center mb-3 group-hover:scale-105 transition">
                <Upload className="w-5 h-5" />
              </div>
              <div className={`text-sm font-bold ${headingText}`}>Upload Document</div>
              <div className={`text-xs mt-1 ${subText}`}>PDF, Word (.docx), Markdown, or text</div>
              <div className="mt-3 text-xs font-bold text-blue-500 flex items-center space-x-1">
                <span>Browse file</span>
                <ArrowRight className="w-3 h-3" />
              </div>
            </button>

            <button
              onClick={() => navigateTo('workspace')}
              className={`p-5 rounded-2xl border text-left transition-all hover:-translate-y-0.5 group ${
                isLight ? 'bg-slate-50/80 border-slate-200 hover:border-indigo-400' : 'bg-white/[0.03] border-white/10 hover:border-indigo-500/50'
              }`}
            >
              <div className="w-10 h-10 rounded-xl bg-indigo-500/15 text-indigo-500 flex items-center justify-center mb-3 group-hover:scale-105 transition">
                <BookOpen className="w-5 h-5" />
              </div>
              <div className={`text-sm font-bold ${headingText}`}>Open Reading Board</div>
              <div className={`text-xs mt-1 ${subText}`}>Side-by-side reader, snipping &amp; canvas</div>
              <div className="mt-3 text-xs font-bold text-indigo-500 flex items-center space-x-1">
                <span>{nodes.length} active notes</span>
                <ArrowRight className="w-3 h-3" />
              </div>
            </button>

            <button
              onClick={() => navigateTo('latex')}
              className={`p-5 rounded-2xl border text-left transition-all hover:-translate-y-0.5 group ${
                isLight ? 'bg-slate-50/80 border-slate-200 hover:border-purple-400' : 'bg-white/[0.03] border-white/10 hover:border-purple-500/50'
              }`}
            >
              <div className="w-10 h-10 rounded-xl bg-purple-500/15 text-purple-500 flex items-center justify-center mb-3 group-hover:scale-105 transition">
                <Code2 className="w-5 h-5" />
              </div>
              <div className={`text-sm font-bold ${headingText}`}>Overleaf LaTeX Studio</div>
              <div className={`text-xs mt-1 ${subText}`}>Write .tex, BibTeX &amp; live KaTeX preview</div>
              <div className="mt-3 text-xs font-bold text-purple-500 flex items-center space-x-1">
                <span>Open compiler</span>
                <ArrowRight className="w-3 h-3" />
              </div>
            </button>

            <button
              onClick={() => setIsCreateModalOpen(true)}
              className={`p-5 rounded-2xl border text-left transition-all hover:-translate-y-0.5 group ${
                isLight ? 'bg-slate-50/80 border-slate-200 hover:border-emerald-400' : 'bg-white/[0.03] border-white/10 hover:border-emerald-500/50'
              }`}
            >
              <div className="w-10 h-10 rounded-xl bg-emerald-500/15 text-emerald-500 flex items-center justify-center mb-3 group-hover:scale-105 transition">
                <Plus className="w-5 h-5" />
              </div>
              <div className={`text-sm font-bold ${headingText}`}>New Project Folder</div>
              <div className={`text-xs mt-1 ${subText}`}>Organize PDFs, cards &amp; AI workflows</div>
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

        {/* PROJECTS & RECENT DOCUMENTS */}
        <section className="animate-fade-up-delay-2 grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Left 2 cols: Projects */}
          <div className="lg:col-span-2 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className={`text-sm font-extrabold uppercase tracking-wider ${headingText}`}>
                Your Workspaces ({filteredMatters.length})
              </h2>
            </div>

            {filteredMatters.length === 0 ? (
              <div
                onClick={() => fileInputRef.current?.click()}
                className={`p-10 rounded-3xl border-2 border-dashed text-center cursor-pointer transition hover:border-blue-500/60 ${
                  isLight ? 'border-blue-300/60 bg-blue-50/40' : 'border-blue-500/30 bg-blue-500/5'
                }`}
              >
                <div className="w-12 h-12 rounded-2xl bg-blue-500/15 text-blue-500 flex items-center justify-center mx-auto mb-3">
                  <Upload className="w-6 h-6" />
                </div>
                <h3 className={`text-sm font-bold ${headingText}`}>
                  Drop any PDF, Word Document, or Research Paper here
                </h3>
                <p className={`text-xs mt-1 ${subText}`}>
                  Or click to browse files — Synapse automatically extracts text, equations, and AI insights.
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {filteredMatters.map((matter) => (
                  <div
                    key={matter.id}
                    onClick={() => selectMatter(matter.id)}
                    className={`p-5 rounded-2xl border cursor-pointer transition-all hover:-translate-y-0.5 ${cardSurface}`}
                  >
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-[10px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-blue-500/15 text-blue-500">
                        {matter.field}
                      </span>
                      <span className={`text-[11px] flex items-center space-x-1 ${subText}`}>
                        <Clock className="w-3 h-3" />
                        <span>{matter.lastModified || 'Active'}</span>
                      </span>
                    </div>
                    <h3 className={`text-sm font-bold truncate ${headingText}`}>{matter.title}</h3>
                    <p className={`text-xs mt-1 line-clamp-2 ${subText}`}>{matter.description}</p>
                    <div className={`mt-4 pt-3 border-t flex items-center justify-between text-[11px] font-semibold ${isLight ? 'border-slate-100 text-slate-600' : 'border-white/10 text-slate-400'}`}>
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

          {/* Right col: Quick Documents & Ready Templates */}
          <div className="space-y-4">
            <h2 className={`text-sm font-extrabold uppercase tracking-wider ${headingText}`}>
              Quick Launch &amp; Files
            </h2>
            <div className={`p-5 rounded-2xl border space-y-3 ${cardSurface}`}>
              <div className="flex items-center justify-between">
                <span className={`text-xs font-bold ${headingText}`}>Loaded Documents</span>
                <span className="text-[11px] font-mono text-blue-500">{documents.length}</span>
              </div>
              {documents.length === 0 ? (
                <div className={`text-xs py-4 text-center ${subText}`}>
                  Sample paper <strong className={headingText}>Attention Is All You Need</strong> is ready on the Reading Board.
                </div>
              ) : (
                <div className="space-y-2">
                  {documents.slice(0, 4).map((doc) => (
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

              <div className={`pt-3 border-t space-y-2 ${isLight ? 'border-slate-200' : 'border-white/10'}`}>
                <button
                  onClick={() => navigateTo('library')}
                  className="w-full py-2 rounded-xl text-xs font-semibold ios-glass-btn flex items-center justify-center space-x-1.5"
                >
                  <FolderOpen className="w-3.5 h-3.5 text-blue-500" />
                  <span>Open Full File Library</span>
                </button>
              </div>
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
              <button type="submit" className="w-full py-2.5 ios-glass-btn-primary text-xs font-bold">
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
                <button type="submit" className="w-full py-2.5 ios-glass-btn-primary text-xs font-bold">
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
