import React, { useState } from 'react';
import {
  Layers,
  Sparkles,
  ArrowRight,
  ShieldCheck,
  Zap,
  CheckCircle2,
  FileText,
  Maximize2,
  ChevronRight,
  Tablet,
  Laptop,
  GitBranch,
  Scale,
  Stethoscope,
  Briefcase,
  GraduationCap,
  Sun,
  Moon,
  Download,
  Scissors,
  Code2,
  BookOpen,
  Cpu,
  Quote
} from 'lucide-react';
import { useWorkspace } from '../../context/WorkspaceContext';
import { useAuth } from '../../context/AuthContext';
import { usePWAInstall } from '../../hooks/usePWAInstall';
import { InstallModal } from '../common/InstallModal';
import { MathText } from '../common/MathText';

export const LandingPage: React.FC = () => {
  const { navigateTo, appSettings, updateAppSettings, switchField } = useWorkspace();
  const { isAuthenticated, currentUser } = useAuth();
  const { isInstalled } = usePWAInstall();
  const [isInstallOpen, setIsInstallOpen] = useState(false);

  const isLight = appSettings.theme === 'light';
  const toggleTheme = () => updateAppSettings({ theme: isLight ? 'dark' : 'light' });

  const [showcaseTab, setShowcaseTab] = useState<'reading' | 'latex' | 'ai'>('reading');
  const [heroSqueezed, setHeroSqueezed] = useState(false);
  const [activeDomain, setActiveDomain] = useState<'academic' | 'legal' | 'business' | 'medical'>('academic');

  const bg = isLight ? 'bg-[#f6f8fc]' : 'bg-[#07080d]';
  const textBase = isLight ? 'text-slate-900' : 'text-slate-100';
  const headingText = isLight ? 'text-slate-950' : 'text-white';
  const subText = isLight ? 'text-slate-600' : 'text-slate-400';
  const cardSurface = isLight
    ? 'bg-white/90 border-slate-200/80 shadow-[0_12px_36px_-12px_rgba(15,23,42,0.08)]'
    : 'bg-white/[0.04] border-white/10 shadow-[0_20px_50px_-15px_rgba(0,0,0,0.6)]';

  return (
    <div className={`min-h-screen ${bg} ${textBase} flex flex-col font-sans selection:bg-blue-500/30 overflow-x-hidden`}>
      {/* FLOATING GLASS NAVIGATION */}
      <nav className="sticky top-0 z-50 ios-glass border-b px-4 sm:px-8 py-3 transition-all">
        <div className="max-w-7xl mx-auto flex items-center justify-between gap-4">
          <div
            className="flex items-center space-x-3 cursor-pointer group"
            onClick={() => navigateTo('landing')}
          >
            <div className="w-9 h-9 rounded-2xl bg-gradient-to-tr from-blue-600 via-indigo-500 to-cyan-400 flex items-center justify-center shadow-apple-glow group-hover:scale-105 transition-transform">
              <Layers className="w-5 h-5 text-white" />
            </div>
            <div className="flex items-center space-x-2">
              <span className={`font-extrabold text-lg tracking-tight ${headingText}`}>Synapse</span>
              <span className="text-[10px] uppercase font-bold tracking-widest px-2.5 py-0.5 rounded-full bg-blue-500/15 text-blue-500 border border-blue-500/30">
                Studio
              </span>
            </div>
          </div>

          <div className={`hidden lg:flex items-center space-x-6 text-xs font-semibold ${isLight ? 'text-slate-600' : 'text-slate-300'}`}>
            <button onClick={() => navigateTo('dashboard')} className="hover:text-blue-500 transition">
              Dashboard
            </button>
            <button onClick={() => navigateTo('workspace')} className="hover:text-blue-500 transition">
              Reading Board
            </button>
            <button onClick={() => navigateTo('latex')} className="hover:text-blue-500 transition flex items-center space-x-1">
              <Code2 className="w-3.5 h-3.5 text-indigo-400" />
              <span>LaTeX Studio</span>
            </button>
            <button onClick={() => navigateTo('matrix')} className="hover:text-blue-500 transition">
              Compare Matrix
            </button>
            <button onClick={() => navigateTo('pricing')} className="hover:text-blue-500 transition">
              Pricing
            </button>
            <button onClick={() => navigateTo('docs')} className="hover:text-blue-500 transition">
              Guide
            </button>
          </div>

          <div className="flex items-center space-x-2">
            {!isInstalled && (
              <button
                onClick={() => setIsInstallOpen(true)}
                className="ios-glass-btn p-2 sm:px-3 sm:py-1.5 flex items-center space-x-1.5 text-xs font-semibold text-cyan-500 border-cyan-500/30 hover:border-cyan-500/60 transition"
                title="Install Synapse as a Desktop / iPad App"
              >
                <Download className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Install</span>
              </button>
            )}

            <button
              onClick={toggleTheme}
              className="ios-glass-btn p-2 sm:px-3 sm:py-1.5 flex items-center space-x-1.5 text-xs font-semibold"
              title={isLight ? 'Switch to Night Mode' : 'Switch to Day Mode'}
            >
              {isLight ? <Moon className="w-4 h-4 text-indigo-500" /> : <Sun className="w-4 h-4 text-amber-400" />}
              <span className="hidden sm:inline">{isLight ? 'Night' : 'Day'}</span>
            </button>

            {isAuthenticated ? (
              <button
                onClick={() => navigateTo('dashboard')}
                className="ios-glass-btn-primary px-4 py-1.5 text-xs font-bold flex items-center space-x-1.5 shadow-apple-glow"
              >
                <span>{currentUser?.name.split(' ')[0]}'s Dashboard</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            ) : (
              <>
                <button
                  onClick={() => navigateTo('auth')}
                  className="ios-glass-btn px-3.5 py-1.5 text-xs font-semibold"
                >
                  Log In
                </button>
                <button
                  onClick={() => navigateTo('auth')}
                  className="ios-glass-btn-primary px-3.5 sm:px-4 py-1.5 text-xs font-bold flex items-center space-x-1.5 shadow-apple-glow"
                >
                  <span>Get Started</span>
                  <ArrowRight className="w-3.5 h-3.5 hidden sm:inline" />
                </button>
              </>
            )}
          </div>
        </div>
      </nav>

      {/* HERO SECTION */}
      <section className="relative pt-14 sm:pt-20 pb-16 px-4 sm:px-8 overflow-hidden">
        {/* Ambient Animated Gradients */}
        <div className="absolute top-12 left-1/2 -translate-x-1/2 w-[780px] h-[420px] bg-gradient-to-tr from-blue-600/20 via-indigo-500/15 to-cyan-400/20 blur-[130px] rounded-full pointer-events-none animate-float-slow" />

        <div className="max-w-6xl mx-auto text-center relative z-10 space-y-6">
          <div
            className={`animate-fade-up inline-flex items-center space-x-2 px-4 py-1.5 rounded-full border backdrop-blur-md text-xs font-semibold ${
              isLight
                ? 'bg-blue-50/90 border-blue-200 text-blue-700'
                : 'bg-white/10 border-white/15 text-cyan-300'
            }`}
          >
            <Sparkles className="w-3.5 h-3.5 text-blue-500" />
            <span>Spatial PDF Reading · Overleaf LaTeX Studio · Free Domain-Trained AI</span>
          </div>

          <h1
            className={`animate-fade-up-delay-1 text-4xl sm:text-6xl lg:text-[4.25rem] font-extrabold tracking-tight max-w-5xl mx-auto leading-[1.08] ${headingText}`}
          >
            Read deeper, connect visually,{' '}
            <span className="font-serif italic font-normal text-blue-600 dark:text-cyan-300">
              publish faster
            </span>
            .
          </h1>

          <p className={`animate-fade-up-delay-2 text-base sm:text-lg max-w-2xl mx-auto leading-relaxed ${subText}`}>
            Synapse unites a LiquidText-style spatial reading board, precision PDF snipping,
            a complete Overleaf LaTeX editor with live KaTeX preview, and a free domain-trained AI analyst in one glassmorphic workspace.
          </p>

          {/* Primary CTAs */}
          <div className="animate-fade-up-delay-3 flex flex-wrap items-center justify-center gap-3 pt-2">
            <button
              onClick={() => navigateTo('workspace')}
              className="ios-glass-btn-primary px-6 py-3.5 text-sm font-bold flex items-center space-x-2 shadow-apple-glow hover:scale-[1.02] transition-transform"
            >
              <span>Open Reading Board</span>
              <ArrowRight className="w-4 h-4" />
            </button>
            <button
              onClick={() => navigateTo('latex')}
              className="ios-glass-btn px-6 py-3.5 text-sm font-semibold flex items-center space-x-2 hover:scale-[1.02] transition-transform"
            >
              <Code2 className="w-4 h-4 text-indigo-500" />
              <span>Launch LaTeX Studio</span>
            </button>
            <button
              onClick={() => navigateTo('dashboard')}
              className="ios-glass-btn px-6 py-3.5 text-sm font-semibold flex items-center space-x-2 hover:scale-[1.02] transition-transform"
            >
              <Layers className="w-4 h-4 text-cyan-500" />
              <span>Open Dashboard</span>
            </button>
          </div>

          {/* 4 Key Capability Pills */}
          <div className="animate-fade-up-delay-3 grid grid-cols-2 lg:grid-cols-4 gap-3 pt-6 max-w-4xl mx-auto text-left">
            {[
              { metric: 'Spatial PDF', desc: 'Pinch-squeeze pages & drag live quote cards', color: 'text-blue-500' },
              { metric: 'Overleaf + KaTeX', desc: 'Multi-file .tex editor, BibTeX & live typeset preview', color: 'text-indigo-500' },
              { metric: 'Free Cloud AI', desc: 'Zero-key trained AI for Research, Legal & Medical', color: 'text-emerald-500' },
              { metric: 'iPad & Desktop', desc: 'Installable PWA with Apple Pencil & touch support', color: 'text-cyan-500' }
            ].map((item, idx) => (
              <div
                key={idx}
                className={`p-4 rounded-2xl border backdrop-blur-xl transition-all hover:-translate-y-0.5 ${cardSurface}`}
              >
                <div className={`text-sm font-extrabold ${item.color}`}>{item.metric}</div>
                <div className={`text-xs mt-1 leading-snug ${subText}`}>{item.desc}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* INTERACTIVE PRODUCT SHOWCASE */}
      <section className="px-4 sm:px-8 pb-20">
        <div className="max-w-6xl mx-auto">
          {/* Switcher Tabs */}
          <div className="flex justify-center mb-6">
            <div className={`inline-flex p-1.5 rounded-2xl border backdrop-blur-xl ${isLight ? 'bg-white/90 border-slate-200' : 'bg-white/5 border-white/10'}`}>
              {[
                { id: 'reading', label: 'Spatial Reading & Snip', icon: Scissors },
                { id: 'latex', label: 'Overleaf LaTeX Studio', icon: Code2 },
                { id: 'ai', label: 'Trained AI Analyst', icon: Sparkles }
              ].map((t) => {
                const Icon = t.icon;
                const active = showcaseTab === t.id;
                return (
                  <button
                    key={t.id}
                    onClick={() => setShowcaseTab(t.id as any)}
                    className={`px-4 py-2 rounded-xl text-xs font-bold flex items-center space-x-2 transition-all ${
                      active
                        ? 'bg-blue-600 text-white shadow-apple-glow'
                        : `${subText} hover:text-blue-500`
                    }`}
                  >
                    <Icon className="w-3.5 h-3.5" />
                    <span>{t.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Interactive Preview Window */}
          <div className={`rounded-3xl border overflow-hidden backdrop-blur-2xl transition-all ${cardSurface}`}>
            {/* Window Chrome */}
            <div className={`px-5 py-3 border-b flex items-center justify-between ${isLight ? 'bg-slate-100/80 border-slate-200' : 'bg-black/40 border-white/10'}`}>
              <div className="flex items-center space-x-2">
                <span className="w-3 h-3 rounded-full bg-rose-500/80" />
                <span className="w-3 h-3 rounded-full bg-amber-400/80" />
                <span className="w-3 h-3 rounded-full bg-emerald-500/80" />
                <span className={`ml-3 text-xs font-mono ${subText}`}>
                  {showcaseTab === 'reading' && 'Synapse — Reading Board & Precision Snip'}
                  {showcaseTab === 'latex' && 'Synapse — Overleaf Studio (main.tex + references.bib)'}
                  {showcaseTab === 'ai' && 'Synapse — Domain-Trained AI Document Analyst'}
                </span>
              </div>
              <button
                onClick={() => navigateTo(showcaseTab === 'latex' ? 'latex' : 'workspace')}
                className="text-xs font-bold text-blue-500 hover:underline flex items-center space-x-1"
              >
                <span>Try Live</span>
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>

            {/* Tab 1: Reading & Snipping */}
            {showcaseTab === 'reading' && (
              <div className="grid grid-cols-1 md:grid-cols-2 divide-y md:divide-y-0 md:divide-x divide-slate-200/20 p-6 gap-6">
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <h3 className={`text-sm font-bold ${headingText}`}>Attention Is All You Need (p. 4)</h3>
                      <p className={`text-xs ${subText}`}>Click Squeeze to collapse non-highlighted prose</p>
                    </div>
                    <button
                      onClick={() => setHeroSqueezed(!heroSqueezed)}
                      className={`px-3 py-1.5 rounded-xl text-xs font-bold transition ${
                        heroSqueezed
                          ? 'bg-blue-600 text-white shadow-apple-glow'
                          : isLight
                          ? 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                          : 'bg-white/10 text-slate-200 hover:bg-white/15'
                      }`}
                    >
                      {heroSqueezed ? 'Unfold Pages' : '⚡ Fold / Squeeze'}
                    </button>
                  </div>

                  <div className={`p-4 rounded-2xl border text-xs leading-relaxed space-y-3 ${isLight ? 'bg-slate-50 border-slate-200 text-slate-700' : 'bg-black/30 border-white/10 text-slate-300'}`}>
                    <div className="p-3 rounded-xl bg-amber-500/10 border-l-2 border-amber-400">
                      <span className="font-bold text-amber-500 block mb-1">Highlighted Key Claim</span>
                      Multi-head attention allows the model to jointly attend to information from different representation subspaces at different positions.
                    </div>
                    {!heroSqueezed && (
                      <p className="opacity-70">
                        With a single attention head, averaging inhibits this. Instead of performing a single attention function with{' '}
                        <MathText text="$d_{\text{model}}$" />-dimensional keys, values and queries, we linearly project them{' '}
                        <MathText text="$h$" /> times.
                      </p>
                    )}
                    <div className="p-3 rounded-xl bg-blue-500/10 border-l-2 border-blue-400">
                      <span className="font-bold text-blue-500 block mb-1">Complexity Guarantee</span>
                      Scaled dot-product attention achieves <MathText text="$\mathcal{O}(n^2 \cdot d)$" /> path length <MathText text="$\mathcal{O}(1)$" /> across sequence tokens.
                    </div>
                  </div>
                </div>

                <div className="md:pl-6 flex flex-col justify-center space-y-4">
                  <div className={`p-4 rounded-2xl border border-blue-500/30 ${isLight ? 'bg-blue-50/50' : 'bg-blue-500/5'}`}>
                    <div className="flex items-center justify-between text-[11px] font-bold text-blue-500 uppercase tracking-wider mb-1.5">
                      <span>Snip Card · Grounded Anchor</span>
                      <span>Doc, p. 4 ↗</span>
                    </div>
                    <h4 className={`text-sm font-bold ${headingText}`}>Multi-Head Attention Subspaces</h4>
                    <p className={`text-xs mt-1 ${subText}`}>
                      Projects queries, keys, and values <MathText text="$h$" /> times with learned linear projections, then concatenates outputs.
                    </p>
                  </div>

                  <div className={`p-4 rounded-2xl border border-indigo-500/30 ${isLight ? 'bg-indigo-50/50' : 'bg-indigo-500/5'}`}>
                    <div className="flex items-center justify-between text-[11px] font-bold text-indigo-500 uppercase tracking-wider mb-1.5">
                      <span>Connected Evidence · Supports</span>
                      <span>1-Click BibTeX</span>
                    </div>
                    <h4 className={`text-sm font-bold ${headingText}`}>Parallel Throughput</h4>
                    <p className={`text-xs mt-1 ${subText}`}>
                      Total computational cost remains comparable to single-head attention while removing sequential recurrence bottlenecks.
                    </p>
                  </div>
                </div>
              </div>
            )}

            {/* Tab 2: Overleaf LaTeX Studio */}
            {showcaseTab === 'latex' && (
              <div className="grid grid-cols-1 md:grid-cols-2 divide-y md:divide-y-0 md:divide-x divide-slate-200/20 p-6 gap-6">
                <div className="space-y-3">
                  <div className="text-xs font-bold uppercase tracking-wider text-indigo-400">main.tex — Source Editor</div>
                  <pre className={`p-4 rounded-2xl font-mono text-xs overflow-x-auto leading-relaxed ${isLight ? 'bg-slate-900 text-slate-100' : 'bg-black/50 text-indigo-200 border border-white/10'}`}>
{`\\section{Scaled Dot-Product Attention}
We compute the matrix of outputs as:
\\begin{equation}
  \\text{Attention}(Q, K, V) = \\text{softmax}\\left(\\frac{QK^T}{\\sqrt{d_k}}\\right)V
\\end{equation}
As demonstrated in \\cite{vaswani2017}, scaling by
$\\frac{1}{\\sqrt{d_k}}$ prevents softmax saturation.`}
                  </pre>
                </div>
                <div className="md:pl-6 space-y-3">
                  <div className="text-xs font-bold uppercase tracking-wider text-emerald-500">Live KaTeX Typeset Preview</div>
                  <div className="p-6 rounded-2xl bg-white text-slate-900 shadow-inner border border-slate-200 latex-paper-page space-y-3">
                    <h4 className="text-base font-bold">1. Scaled Dot-Product Attention</h4>
                    <p className="text-xs leading-relaxed">
                      We compute the matrix of outputs as:
                    </p>
                    <div className="py-2 text-center">
                      <MathText text="$$\text{Attention}(Q, K, V) = \text{softmax}\left(\frac{QK^T}{\sqrt{d_k}}\right)V$$" />
                    </div>
                    <p className="text-xs leading-relaxed">
                      As demonstrated in <span className="text-blue-600 font-semibold">[1]</span>, scaling by{' '}
                      <MathText text="$\frac{1}{\sqrt{d_k}}$" /> prevents softmax saturation.
                    </p>
                  </div>
                </div>
              </div>
            )}

            {/* Tab 3: Trained AI */}
            {showcaseTab === 'ai' && (
              <div className="p-6 grid grid-cols-1 md:grid-cols-3 gap-5">
                <div className="space-y-2">
                  <div className="text-xs font-bold uppercase tracking-wider text-blue-500">1. Choose Trained Persona</div>
                  {[
                    { id: 'academic', label: 'Research & Paper Analyst', icon: GraduationCap },
                    { id: 'legal', label: 'Legal & Contract Auditor', icon: Scale },
                    { id: 'business', label: 'Business & KPI Strategist', icon: Briefcase },
                    { id: 'medical', label: 'Clinical Trial Reviewer', icon: Stethoscope }
                  ].map((d) => {
                    const Icon = d.icon;
                    return (
                      <button
                        key={d.id}
                        onClick={() => setActiveDomain(d.id as any)}
                        className={`w-full p-3 rounded-xl border text-left text-xs font-semibold flex items-center space-x-2.5 transition ${
                          activeDomain === d.id
                            ? 'bg-blue-600 text-white border-blue-500'
                            : isLight
                            ? 'bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100'
                            : 'bg-white/5 border-white/10 text-slate-300 hover:bg-white/10'
                        }`}
                      >
                        <Icon className="w-4 h-4" />
                        <span>{d.label}</span>
                      </button>
                    );
                  })}
                </div>
                <div className={`md:col-span-2 p-5 rounded-2xl border flex flex-col justify-between ${isLight ? 'bg-slate-50 border-slate-200' : 'bg-black/30 border-white/10'}`}>
                  <div className="space-y-3">
                    <div className="flex items-center space-x-2 text-xs font-bold text-emerald-500">
                      <Cpu className="w-4 h-4" />
                      <span>Free Cloud AI + Grounded Page Retrieval</span>
                    </div>
                    <p className={`text-sm font-semibold ${headingText}`}>
                      {activeDomain === 'academic' && 'Extracts methodology, mathematical formulations, limitations, and generates ready-to-cite BibTeX.'}
                      {activeDomain === 'legal' && 'Flags unlimited indemnity clauses, liability caps, termination windows, and governing law risks.'}
                      {activeDomain === 'business' && 'Summarizes unit economics, quarterly revenue drivers, competitive moats, and executive action items.'}
                      {activeDomain === 'medical' && 'Audits sample size, primary endpoints, dosage regimens, and adverse event intervals with page citations.'}
                    </p>
                  </div>
                  <div className="pt-4 flex items-center justify-between">
                    <span className={`text-xs ${subText}`}>Works immediately — no API key required</span>
                    <button
                      onClick={() => {
                        switchField(activeDomain);
                        navigateTo('workspace');
                      }}
                      className="ios-glass-btn-primary px-4 py-2 text-xs font-bold flex items-center space-x-1.5"
                    >
                      <span>Open in {activeDomain.charAt(0).toUpperCase() + activeDomain.slice(1)} Mode</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* CORE CAPABILITIES GRID */}
      <section className={`py-16 px-4 sm:px-8 border-t ${isLight ? 'border-slate-200 bg-white/60' : 'border-white/5 bg-white/[0.015]'}`}>
        <div className="max-w-6xl mx-auto space-y-10">
          <div className="text-center max-w-2xl mx-auto space-y-2">
            <h2 className={`text-2xl sm:text-4xl font-extrabold tracking-tight ${headingText}`}>
              Everything required for serious reading & writing
            </h2>
            <p className={`text-sm ${subText}`}>
              Built from the ground up with crisp typography, fluid glass surfaces, and zero-friction workflows.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {[
              {
                icon: Scissors,
                title: 'Precision PDF Snipping',
                desc: 'Capture text or visual regions from any PDF page with live crosshair dimensions and instant card linking.',
                color: 'text-blue-500'
              },
              {
                icon: Code2,
                title: 'Overleaf LaTeX Studio',
                desc: 'Multi-file .tex & .bib project tree, IEEE/arXiv/Thesis templates, quick math toolbar, and live KaTeX PDF preview.',
                color: 'text-indigo-500'
              },
              {
                icon: Sparkles,
                title: 'Free Domain-Trained AI',
                desc: 'Ask questions, auto-analyze PDFs into executive briefs, and extract claims with grounded page citations.',
                color: 'text-emerald-500'
              },
              {
                icon: GitBranch,
                title: 'Spatial Mind Map Canvas',
                desc: 'Organize claims and evidence visually, connect ideas with labeled edges, and group with puzzle frames.',
                color: 'text-cyan-500'
              },
              {
                icon: BookOpen,
                title: 'Pinch-Squeeze Reading',
                desc: 'Collapse unrelated paragraphs so only your highlights and key findings remain visible side by side.',
                color: 'text-amber-500'
              },
              {
                icon: Tablet,
                title: 'iPad & Desktop PWA',
                desc: 'Optimized for Apple Silicon Macs, older & newer iPads, Apple Pencil ink, and offline-first storage.',
                color: 'text-purple-500'
              }
            ].map((f, i) => {
              const Icon = f.icon;
              return (
                <div
                  key={i}
                  className={`p-6 rounded-3xl border transition-all hover:-translate-y-1 ${cardSurface}`}
                >
                  <div className={`w-11 h-11 rounded-2xl flex items-center justify-center mb-4 ${isLight ? 'bg-slate-100' : 'bg-white/5'} ${f.color}`}>
                    <Icon className="w-5 h-5" />
                  </div>
                  <h3 className={`text-base font-bold ${headingText}`}>{f.title}</h3>
                  <p className={`text-xs mt-2 leading-relaxed ${subText}`}>{f.desc}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* FOOTER */}
      <footer className={`py-10 px-4 sm:px-8 border-t mt-auto ${isLight ? 'border-slate-200 bg-white' : 'border-white/10 bg-[#07080d]'}`}>
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4 text-xs">
          <div className="flex items-center space-x-2.5">
            <div className="w-7 h-7 rounded-xl bg-gradient-to-tr from-blue-600 to-cyan-400 flex items-center justify-center">
              <Layers className="w-4 h-4 text-white" />
            </div>
            <span className={`font-bold ${headingText}`}>Synapse Spatial Studio</span>
            <span className={subText}>· Built for Researchers, Lawyers & Students</span>
          </div>
          <div className={`flex flex-wrap items-center gap-5 font-medium ${subText}`}>
            <button onClick={() => navigateTo('dashboard')} className="hover:text-blue-500 transition">Dashboard</button>
            <button onClick={() => navigateTo('workspace')} className="hover:text-blue-500 transition">Reading Board</button>
            <button onClick={() => navigateTo('latex')} className="hover:text-blue-500 transition">LaTeX Studio</button>
            <button onClick={() => navigateTo('trust')} className="hover:text-blue-500 transition">Privacy</button>
            <button onClick={() => navigateTo('pricing')} className="hover:text-blue-500 transition">Pricing</button>
          </div>
        </div>
      </footer>

      <InstallModal isOpen={isInstallOpen} onClose={() => setIsInstallOpen(false)} />
    </div>
  );
};
