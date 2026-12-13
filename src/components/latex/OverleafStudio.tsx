import React, { useState, useMemo, useRef, useEffect } from 'react';
import {
  FileCode2,
  FolderOpen,
  Play,
  Download,
  Printer,
  Plus,
  Sparkles,
  BookOpen,
  Quote,
  Sigma,
  List,
  Table,
  Bold,
  Italic,
  FileText,
  Check,
  Copy,
  Layers,
  ChevronRight
} from 'lucide-react';
import { useWorkspace } from '../../context/WorkspaceContext';
import { MathText } from '../common/MathText';
import { generateBibtexFromDoc } from '../../services/aiService';
import { safeStorage } from '../../lib/safeStorage';

interface LatexFile {
  id: string;
  name: string;
  folder?: string;
  content: string;
}

const TEMPLATES: Record<string, { label: string; mainTex: string; bibTex: string }> = {
  arxiv: {
    label: 'arXiv Preprint',
    mainTex: `\\documentclass[11pt]{article}
\\usepackage{amsmath, amssymb, graphicx}

\\title{Spatial Synthesis of Dense Technical Literature}
\\author{Aditya Tiwari \\\\ Synapse Research Lab}
\\date{December 2026}

\\begin{document}

\\begin{abstract}
Modern researchers process thousands of pages of dense PDFs, yet traditional linear readers isolate citations from visual synthesis. In this paper, we demonstrate how grounded spatial cards and real-time \\LaTeX{} compilation unify reading and authoring with $\\mathcal{O}(1)$ citation jumps.
\\end{abstract}

\\section{Introduction}
Multi-head attention allows models to jointly attend to information from different representation subspaces at different positions \\cite{vaswani2017}. When reviewing complex architectures, preserving exact mathematical invariants is critical.

\\section{Mathematical Formulation}
We define the scaled dot-product attention operator over queries $Q$, keys $K$, and values $V$ as:
\\begin{equation}
\\text{Attention}(Q, K, V) = \\text{softmax}\\left(\\frac{QK^T}{\\sqrt{d_k}}\\right)V
\\end{equation}

Notice that the scaling factor $\\frac{1}{\\sqrt{d_k}}$ prevents dot-product magnitudes from pushing the softmax function into regions with vanishingly small gradients.

\\subsection{Key Properties}
\\begin{itemize}
\\item \\textbf{Parallelizability}: Sequence operations execute in $\\mathcal{O}(1)$ sequential steps.
\\item \\textbf{Path Length}: Maximum dependency path length between any two tokens is $\\mathcal{O}(1)$.
\\item \\textbf{Grounded Provenance}: Every claim links directly to its source page.
\\end{itemize}

\\section{Conclusion}
Integrating spatial PDF analysis directly into a \\LaTeX{} authoring workflow eliminates context switching and accelerates reproducible publishing.

\\end{document}`,
    bibTex: `@article{vaswani2017,
  title={Attention Is All You Need},
  author={Vaswani, Ashish and Shazeer, Noam and Parmar, Niki and Uszkoreit, Jakob},
  journal={Advances in Neural Information Processing Systems (NeurIPS)},
  year={2017}
}`
  },
  ieee: {
    label: 'IEEE Conference',
    mainTex: `\\documentclass[conference]{IEEEtran}
\\title{High-Throughput Visual Document Analysis}
\\author{Research Author \\\\ Department of Computer Science}
\\date{2026}

\\begin{document}

\\begin{abstract}
We present an integrated IEEE-formatted study combining spatial document snipping, grounded AI extraction, and automated BibTeX citation synthesis.
\\end{abstract}

\\section{Problem Statement}
Given a doubly linked list or spatial graph of $n$ nodes, direct pointer manipulation yields $\\mathcal{O}(1)$ local updates when the target reference is known.

\\begin{equation}
T(n) = T(n/2) + \\mathcal{O}(1) \\implies T(n) = \\mathcal{O}(\\log n)
\\end{equation}

\\section{Experimental Evaluation}
\\begin{enumerate}
\\item Baseline linear reading time measured across 15 technical PDFs.
\\item Spatial card linking reduced cross-reference lookup latency by 68\\%.
\\end{enumerate}

\\end{document}`,
    bibTex: `@inproceedings{synapse2026,
  title={High-Throughput Visual Document Analysis},
  author={Synapse Research Group},
  booktitle={IEEE Symposium on Visual Analytics},
  year={2026}
}`
  },
  lab: {
    label: 'Lab / Assignment Report',
    mainTex: `\\documentclass[12pt]{article}
\\title{Data Structures & Algorithms — Lab Report}
\\author{Student Name}
\\date{December 2026}

\\begin{document}

\\begin{abstract}
Analysis of pointer updates in doubly linked and circular linked lists, along with asymptotic time complexity proofs.
\\end{abstract}

\\section{Complexity Analysis}
\\begin{itemize}
\\item Deleting a known node pointer in a doubly linked list takes $\\mathcal{O}(1)$ time.
\\item Traversing a circular linked list of $n$ nodes requires $\\mathcal{O}(n)$ time without using \\texttt{NULL} termination.
\\end{itemize}

\\begin{equation}
\\sum_{i=1}^{n} c = c \\cdot n = \\mathcal{O}(n)
\\end{equation}

\\end{document}`,
    bibTex: `@book{clrs2022,
  title={Introduction to Algorithms},
  author={Cormen, Thomas H. and Leiserson, Charles E. and Rivest, Ronald L.},
  year={2022}
}`
  }
};

export const OverleafStudio: React.FC<{ compact?: boolean }> = ({ compact = false }) => {
  const { selectedDoc, nodes, appSettings, navigateTo } = useWorkspace();
  const isLight = appSettings.theme === 'light';

  const [files, setFiles] = useState<LatexFile[]>(() => {
    const saved = safeStorage.getItem('synapse_latex_files');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      } catch {
        // ignore
      }
    }
    return [
      { id: 'main', name: 'main.tex', content: TEMPLATES.arxiv.mainTex },
      { id: 'bib', name: 'references.bib', content: TEMPLATES.arxiv.bibTex },
      {
        id: 'notes',
        name: 'sections/notes.tex',
        folder: 'sections',
        content: `% Scratch notes & equations\n\\section{Appendix Notes}\nAdd supplementary proofs here.\n`
      }
    ];
  });

  const [activeFileId, setActiveFileId] = useState<string>('main');
  const [compiledAt, setCompiledAt] = useState<string>(() => new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }));
  const [isCompiling, setIsCompiling] = useState(false);
  const [isAiWriting, setIsAiWriting] = useState(false);
  const [copiedBib, setCopiedBib] = useState(false);
  const [showBridge, setShowBridge] = useState(false);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    safeStorage.setItem('synapse_latex_files', JSON.stringify(files));
  }, [files]);

  // Listen for external "Send to LaTeX" events from DocumentReader or SpatialCanvas
  useEffect(() => {
    const pending = safeStorage.getItem('synapse_pending_latex_snippet');
    if (pending) {
      safeStorage.removeItem('synapse_pending_latex_snippet');
      setFiles(prev =>
        prev.map(f =>
          f.id === 'main'
            ? {
                ...f,
                content: f.content.replace('\\end{document}', `\n${pending}\n\n\\end{document}`)
              }
            : f
        )
      );
      setActiveFileId('main');
    }
  }, []);

  const activeFile = files.find(f => f.id === activeFileId) || files[0];
  const mainTexContent = files.find(f => f.id === 'main')?.content || '';
  const bibTexContent = files.find(f => f.id === 'bib')?.content || '';

  // Debounce live KaTeX preview so typing stays at instant 60fps with zero lag
  const [debouncedMainTex, setDebouncedMainTex] = useState(mainTexContent);
  const [debouncedBibTex, setDebouncedBibTex] = useState(bibTexContent);
  const [paperTone, setPaperTone] = useState<'ivory' | 'white' | 'sepia'>('ivory');
  const [editorFontSize, setEditorFontSize] = useState<13 | 14 | 16>(14);

  useEffect(() => {
    const t = setTimeout(() => {
      setDebouncedMainTex(mainTexContent);
      setDebouncedBibTex(bibTexContent);
    }, 220);
    return () => clearTimeout(t);
  }, [mainTexContent, bibTexContent]);

  const updateActiveContent = (newContent: string) => {
    setFiles(prev => prev.map(f => (f.id === activeFile.id ? { ...f, content: newContent } : f)));
  };

  const insertAtCursor = (snippet: string) => {
    const el = textareaRef.current;
    if (!el) {
      updateActiveContent(activeFile.content + '\n' + snippet);
      return;
    }
    const start = el.selectionStart;
    const end = el.selectionEnd;
    const next = activeFile.content.slice(0, start) + snippet + activeFile.content.slice(end);
    updateActiveContent(next);
    setTimeout(() => {
      el.focus();
      el.setSelectionRange(start + snippet.length, start + snippet.length);
    }, 10);
  };

  const handleRecompile = () => {
    setIsCompiling(true);
    setTimeout(() => {
      setIsCompiling(false);
      setCompiledAt(new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }));
    }, 260);
  };

  const handleLoadTemplate = (key: string) => {
    const tpl = TEMPLATES[key];
    if (!tpl) return;
    setFiles(prev =>
      prev.map(f => {
        if (f.id === 'main') return { ...f, content: tpl.mainTex };
        if (f.id === 'bib') return { ...f, content: tpl.bibTex };
        return f;
      })
    );
    setActiveFileId('main');
    handleRecompile();
  };

  const handleAddFile = () => {
    const num = files.length + 1;
    const newFile: LatexFile = {
      id: `file-${Date.now()}`,
      name: `sections/section_${num}.tex`,
      folder: 'sections',
      content: `\\section{New Section ${num}}\nWrite your content here with math like $E = mc^2$.\n`
    };
    setFiles(prev => [...prev, newFile]);
    setActiveFileId(newFile.id);
  };

  const handleDownloadFile = (file: LatexFile) => {
    const blob = new Blob([file.content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = file.name.split('/').pop() || 'document.tex';
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleCiteActiveDoc = () => {
    const bibEntry = generateBibtexFromDoc(selectedDoc);
    const keyMatch = bibEntry.match(/@\w+\{([^,]+),/);
    const citeKey = keyMatch?.[1] || 'paper2026';

    setFiles(prev =>
      prev.map(f => {
        if (f.id === 'bib' && !f.content.includes(citeKey)) {
          return { ...f, content: f.content.trim() + '\n\n' + bibEntry };
        }
        return f;
      })
    );
    insertAtCursor(` \\cite{${citeKey}}`);
    setCopiedBib(true);
    setTimeout(() => setCopiedBib(false), 1800);
  };

  const handleAiPolish = async () => {
    if (isAiWriting) return;
    setIsAiWriting(true);
    try {
      const res = await fetch('https://text.pollinations.ai/openai', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          model: 'openai',
          temperature: 0.3,
          messages: [
            {
              role: 'system',
              content:
                'You are an expert Overleaf LaTeX academic co-author. Write a concise, publication-ready LaTeX \\subsection{...} summarizing the provided document or canvas notes, using proper LaTeX math ($...$ or \\begin{equation}...\\end{equation}). Return ONLY LaTeX body code (no \\documentclass or \\begin{document}).'
            },
            {
              role: 'user',
              content: `Document: ${selectedDoc.title}\nAbstract: ${selectedDoc.abstract}\nCanvas Notes: ${nodes
                .map(n => `${n.title}: ${n.content}`)
                .join('; ')}`
            }
          ]
        })
      });
      if (res.ok) {
        const data = await res.json();
        const generated = data?.choices?.[0]?.message?.content?.trim();
        if (generated) {
          insertAtCursor(`\n${generated}\n`);
          handleRecompile();
        }
      }
    } catch {
      insertAtCursor(
        `\n\\subsection{Synthesized Findings}\nBased on \\textit{${selectedDoc.title}}, the architecture demonstrates $\\mathcal{O}(1)$ sequential complexity across attention heads.\n`
      );
    } finally {
      setIsAiWriting(false);
    }
  };

  // Parse BibTeX keys into ordered citation list [1], [2], ...
  const parsedCitations = useMemo(() => {
    const entries: Array<{ key: string; title: string; author: string; year: string }> = [];
    const entryRegex = /@\w+\{([^,]+),([\s\S]*?)\n\}/g;
    let m: RegExpExecArray | null;
    while ((m = entryRegex.exec(debouncedBibTex)) !== null) {
      const key = m[1].trim();
      const body = m[2];
      const title = body.match(/title=\{([^}]+)\}/i)?.[1] || key;
      const author = body.match(/author=\{([^}]+)\}/i)?.[1] || 'Author';
      const year = body.match(/year=\{([^}]+)\}/i)?.[1] || '2026';
      entries.push({ key, title, author, year });
    }
    return entries;
  }, [debouncedBibTex]);

  // Parse main.tex into structured blocks for live academic preview
  const compiledPreview = useMemo(() => {
    const src = debouncedMainTex;
    const title = src.match(/\\title\{([^}]+)\}/)?.[1] || 'Untitled Document';
    const author = (src.match(/\\author\{([\s\S]*?)\}/)?.[1] || 'Synapse Author').replace(/\\\\/g, ' · ');
    const date = src.match(/\\date\{([^}]+)\}/)?.[1] || '2026';
    const abstract = src.match(/\\begin\{abstract\}([\s\S]*?)\\end\{abstract\}/)?.[1]?.trim() || '';

    // Extract body between \begin{document} and \end{document}
    let body = src.includes('\\begin{document}')
      ? src.split('\\begin{document}')[1].split('\\end{document}')[0]
      : src;

    // Remove abstract & metadata commands from body
    body = body
      .replace(/\\begin\{abstract\}[\s\S]*?\\end\{abstract\}/g, '')
      .replace(/\\maketitle/g, '')
      .trim();

    // Replace \cite{key} with [idx]
    body = body.replace(/\\cite\{([^}]+)\}/g, (_, keys) => {
      const nums = keys.split(',').map((k: string) => {
        const idx = parsedCitations.findIndex(c => c.key === k.trim());
        return idx >= 0 ? idx + 1 : '?';
      });
      return `[${nums.join(', ')}]`;
    });

    // Split into logical blocks: equations, lists, sections, paragraphs
    const blocks: Array<{ type: 'section' | 'subsection' | 'equation' | 'itemize' | 'enumerate' | 'paragraph'; content: string; items?: string[] }> = [];

    const tokenRegex = /(\\section\{[^}]+\}|\\subsection\{[^}]+\}|\\begin\{equation\}[\s\S]*?\\end\{equation\}|\\begin\{align\*?\}[\s\S]*?\\end\{align\*?\}|\\begin\{itemize\}[\s\S]*?\\end\{itemize\}|\\begin\{enumerate\}[\s\S]*?\\end\{enumerate\})/g;

    let last = 0;
    let match: RegExpExecArray | null;
    while ((match = tokenRegex.exec(body)) !== null) {
      const before = body.slice(last, match.index).trim();
      if (before) {
        before.split(/\n\s*\n/).forEach(p => {
          if (p.trim()) blocks.push({ type: 'paragraph', content: p.trim() });
        });
      }
      const tok = match[0];
      if (tok.startsWith('\\section{')) {
        blocks.push({ type: 'section', content: tok.slice(9, -1) });
      } else if (tok.startsWith('\\subsection{')) {
        blocks.push({ type: 'subsection', content: tok.slice(12, -1) });
      } else if (tok.startsWith('\\begin{equation}') || tok.startsWith('\\begin{align')) {
        const inner = tok
          .replace(/\\begin\{(equation|align\*?)\}/, '')
          .replace(/\\end\{(equation|align\*?)\}/, '')
          .trim();
        blocks.push({ type: 'equation', content: `$$${inner}$$` });
      } else if (tok.startsWith('\\begin{itemize}') || tok.startsWith('\\begin{enumerate}')) {
        const isEnum = tok.startsWith('\\begin{enumerate}');
        const inner = tok
          .replace(/\\begin\{(itemize|enumerate)\}/, '')
          .replace(/\\end\{(itemize|enumerate)\}/, '')
          .trim();
        const items = inner
          .split(/\\item\s+/)
          .map(i => i.trim())
          .filter(Boolean);
        blocks.push({ type: isEnum ? 'enumerate' : 'itemize', content: '', items });
      }
      last = tokenRegex.lastIndex;
    }
    const tail = body.slice(last).trim();
    if (tail) {
      tail.split(/\n\s*\n/).forEach(p => {
        if (p.trim()) blocks.push({ type: 'paragraph', content: p.trim() });
      });
    }

    return { title, author, date, abstract, blocks };
  }, [debouncedMainTex, parsedCitations]);

  const formatInlineLatex = (str: string) => {
    return str
      .replace(/\\LaTeX\{\}/g, 'LaTeX')
      .replace(/\\textbf\{([^}]+)\}/g, '$1')
      .replace(/\\textit\{([^}]+)\}/g, '$1')
      .replace(/\\texttt\{([^}]+)\}/g, '$1')
      .replace(/\\%/g, '%');
  };

  let secCounter = 0;
  let subCounter = 0;
  let eqCounter = 0;

  return (
    <div className={`h-full w-full flex flex-col overflow-hidden ${isLight ? 'bg-[#f4f6fb] text-slate-900' : 'bg-[#0b0d14] text-slate-100'}`}>
      {/* OVERLEAF STUDIO TOP ACTION BAR */}
      <div className={`px-4 py-2.5 border-b flex flex-wrap items-center justify-between gap-2 shrink-0 ${isLight ? 'bg-white/90 border-slate-200' : 'bg-black/40 border-white/10'}`}>
        <div className="flex items-center space-x-3">
          {!compact && (
            <button
              onClick={() => navigateTo('workspace')}
              className="ios-glass-btn px-3 py-1.5 text-xs font-semibold flex items-center space-x-1.5"
            >
              <Layers className="w-3.5 h-3.5 text-blue-500" />
              <span>Reading Board</span>
            </button>
          )}
          <div className="flex items-center space-x-2">
            <FileCode2 className="w-4 h-4 text-emerald-500" />
            <span className="text-xs font-extrabold tracking-tight">Overleaf LaTeX Studio</span>
          </div>

          <select
            onChange={(e) => handleLoadTemplate(e.target.value)}
            defaultValue="arxiv"
            className={`text-xs font-semibold px-2.5 py-1.5 rounded-xl border outline-none ${
              isLight ? 'bg-slate-100 border-slate-200 text-slate-800' : 'bg-white/5 border-white/10 text-slate-200'
            }`}
          >
            <option value="arxiv">Template: arXiv Preprint</option>
            <option value="ieee">Template: IEEE Conference</option>
            <option value="lab">Template: Lab Report</option>
          </select>
        </div>

        <div className="flex items-center space-x-2">
          <button
            onClick={() => setShowBridge(!showBridge)}
            className={`px-3 py-1.5 rounded-xl text-xs font-semibold border flex items-center space-x-1.5 transition ${
              showBridge
                ? 'bg-blue-600 text-white border-blue-500'
                : isLight
                ? 'bg-slate-100 border-slate-200 text-slate-700 hover:bg-slate-200'
                : 'bg-white/5 border-white/10 text-slate-300 hover:bg-white/10'
            }`}
          >
            <BookOpen className="w-3.5 h-3.5" />
            <span>Cite Cards ({nodes.length})</span>
          </button>

          <button
            onClick={handleAiPolish}
            disabled={isAiWriting}
            className="px-3 py-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold flex items-center space-x-1.5 transition disabled:opacity-50"
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>{isAiWriting ? 'Drafting...' : 'AI Co-Author'}</span>
          </button>

          <button
            onClick={handleRecompile}
            className="px-3.5 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold flex items-center space-x-1.5 shadow-sm transition"
          >
            <Play className="w-3.5 h-3.5 fill-current" />
            <span>{isCompiling ? 'Compiling...' : 'Recompile'}</span>
          </button>

          <button
            onClick={() => handleDownloadFile(activeFile)}
            className="ios-glass-btn p-2 text-xs"
            title="Download current .tex / .bib file"
          >
            <Download className="w-3.5 h-3.5" />
          </button>
          <button
            onClick={() => window.print()}
            className="ios-glass-btn p-2 text-xs"
            title="Print / Save Preview as PDF"
          >
            <Printer className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* MAIN OVERLEAF 3-PANE WORKSPACE */}
      <div className="flex-1 flex min-h-0 overflow-hidden">
        {/* 1. LEFT FILE TREE */}
        {!compact && (
          <aside className={`w-52 shrink-0 border-r flex flex-col ${isLight ? 'bg-white/70 border-slate-200' : 'bg-black/25 border-white/10'}`}>
            <div className="p-3 border-b border-white/10 flex items-center justify-between">
              <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400 flex items-center space-x-1.5">
                <FolderOpen className="w-3.5 h-3.5 text-blue-500" />
                <span>Project Files</span>
              </span>
              <button
                onClick={handleAddFile}
                className="p-1 rounded-lg hover:bg-blue-500/20 text-blue-500 transition"
                title="Add new .tex section"
              >
                <Plus className="w-3.5 h-3.5" />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto p-2 space-y-1">
              {files.map(file => {
                const active = file.id === activeFile.id;
                return (
                  <button
                    key={file.id}
                    onClick={() => setActiveFileId(file.id)}
                    className={`w-full px-3 py-2 rounded-xl text-left text-xs font-medium flex items-center space-x-2 transition ${
                      active
                        ? 'bg-blue-600 text-white font-semibold'
                        : isLight
                        ? 'text-slate-700 hover:bg-slate-200/70'
                        : 'text-slate-300 hover:bg-white/10'
                    }`}
                  >
                    <FileText className="w-3.5 h-3.5 shrink-0 opacity-80" />
                    <span className="truncate">{file.name}</span>
                  </button>
                );
              })}
            </div>
            <div className={`p-3 border-t text-[10px] ${isLight ? 'border-slate-200 text-slate-500' : 'border-white/10 text-slate-400'}`}>
              Compiled: {compiledAt}
            </div>
          </aside>
        )}

        {/* OPTIONAL CARD & CITATION BRIDGE DRAWER */}
        {showBridge && (
          <aside className={`w-64 shrink-0 border-r flex flex-col overflow-hidden ${isLight ? 'bg-slate-50 border-slate-200' : 'bg-black/35 border-white/10'}`}>
            <div className="p-3 border-b border-white/10 text-xs font-bold flex items-center justify-between">
              <span>Insert from Synapse</span>
              <button onClick={handleCiteActiveDoc} className="text-[11px] text-blue-500 hover:underline flex items-center space-x-1">
                {copiedBib ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
                <span>{copiedBib ? 'Cited!' : 'Cite PDF'}</span>
              </button>
            </div>
            <div className="flex-1 overflow-y-auto p-2.5 space-y-2">
              {nodes.map(node => (
                <div
                  key={node.id}
                  className={`p-3 rounded-xl border text-xs space-y-1.5 ${isLight ? 'bg-white border-slate-200' : 'bg-white/5 border-white/10'}`}
                >
                  <div className="font-bold truncate">{node.title}</div>
                  <p className="text-[11px] opacity-75 line-clamp-2">{node.content}</p>
                  <button
                    onClick={() => insertAtCursor(`\n% From card: ${node.title}\n${node.content}\n`)}
                    className="text-[11px] font-bold text-blue-500 hover:underline flex items-center space-x-1"
                  >
                    <span>Insert into {activeFile.name}</span>
                    <ChevronRight className="w-3 h-3" />
                  </button>
                </div>
              ))}
            </div>
          </aside>
        )}

        {/* 2. CENTER: LATEX SOURCE EDITOR */}
        <div className={`flex-1 flex flex-col min-w-0 border-r ${isLight ? 'border-slate-200 bg-white' : 'border-white/10 bg-[#0d1018]'}`}>
          {/* Quick LaTeX Toolbar */}
          <div className={`px-3 py-1.5 border-b flex items-center space-x-1 overflow-x-auto ${isLight ? 'bg-slate-50 border-slate-200' : 'bg-black/30 border-white/10'}`}>
            {[
              { label: 'Bold', icon: Bold, code: '\\textbf{bold text}' },
              { label: 'Italic', icon: Italic, code: '\\textit{italic text}' },
              { label: 'Section', icon: FileText, code: '\n\\section{Section Title}\n' },
              { label: 'Equation', icon: Sigma, code: '\n\\begin{equation}\nE = mc^2\n\\end{equation}\n' },
              { label: 'List', icon: List, code: '\n\\begin{itemize}\n\\item First item\n\\item Second item\n\\end{itemize}\n' },
              { label: 'Cite', icon: Quote, code: ' \\cite{vaswani2017}' },
              { label: 'Table', icon: Table, code: '\n% Table note\n\\textbf{Table 1:} Summary metrics.\n' }
            ].map((tool, i) => {
              const Icon = tool.icon;
              return (
                <button
                  key={i}
                  onClick={() => insertAtCursor(tool.code)}
                  className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold flex items-center space-x-1 shrink-0 transition ${
                    isLight ? 'hover:bg-slate-200 text-slate-700' : 'hover:bg-white/10 text-slate-300'
                  }`}
                  title={`Insert ${tool.label}`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  <span>{tool.label}</span>
                </button>
              );
            })}
          </div>

          <textarea
            ref={textareaRef}
            value={activeFile.content}
            onChange={(e) => updateActiveContent(e.target.value)}
            spellCheck={false}
            style={{ fontSize: `${editorFontSize}px` }}
            className={`flex-1 w-full p-6 sm:p-8 font-mono leading-[1.75] outline-none resize-none ${
              isLight ? 'paper-texture-light text-slate-800' : 'paper-texture-dark text-indigo-100'
            }`}
            placeholder="Write LaTeX source code here..."
          />

          {/* Comfortable Writing Status Bar */}
          <div className={`px-4 py-1.5 border-t flex items-center justify-between text-[11px] ${isLight ? 'bg-slate-50 border-slate-200 text-slate-600' : 'bg-black/30 border-white/10 text-slate-400'}`}>
            <div className="flex items-center space-x-3 font-mono">
              <span>{activeFile.content.split(/\s+/).filter(Boolean).length} words</span>
              <span>{activeFile.content.split('\n').length} lines</span>
            </div>
            <div className="flex items-center space-x-2">
              <span className="text-[10px] uppercase tracking-wider opacity-75">Paper:</span>
              {(['ivory', 'white', 'sepia'] as const).map(tone => (
                <button
                  key={tone}
                  onClick={() => setPaperTone(tone)}
                  className={`px-2 py-0.5 rounded text-[10px] font-semibold capitalize ${
                    paperTone === tone ? 'bg-blue-600 text-white' : 'hover:bg-black/5 dark:hover:bg-white/10'
                  }`}
                >
                  {tone}
                </button>
              ))}
              <span className="opacity-30">|</span>
              {([13, 14, 16] as const).map(sz => (
                <button
                  key={sz}
                  onClick={() => setEditorFontSize(sz)}
                  className={`px-1.5 py-0.5 rounded font-mono text-[10px] ${
                    editorFontSize === sz ? 'bg-blue-600 text-white' : 'hover:bg-black/5 dark:hover:bg-white/10'
                  }`}
                >
                  {sz}px
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* 3. RIGHT: LIVE TYPESET PDF PREVIEW */}
        <div className={`flex-1 overflow-y-auto p-4 sm:p-8 ${isLight ? 'bg-slate-200/75' : 'bg-[#0e1018]'}`}>
          <div
            className={`max-w-2xl mx-auto text-slate-900 rounded-xl p-8 sm:p-12 latex-paper-page space-y-5 min-h-[760px] ${
              paperTone === 'sepia'
                ? 'paper-texture-sepia'
                : paperTone === 'ivory'
                ? 'paper-texture-light'
                : 'bg-white shadow-2xl border border-slate-200'
            }`}
          >
            {/* Document Header */}
            <div className="text-center border-b border-slate-200 pb-6 space-y-2">
              <h1 className="text-2xl sm:text-3xl font-bold text-slate-950 leading-tight">
                {compiledPreview.title}
              </h1>
              <div className="text-sm text-slate-600">{compiledPreview.author}</div>
              <div className="text-xs text-slate-400">{compiledPreview.date}</div>
            </div>

            {/* Abstract */}
            {compiledPreview.abstract && (
              <div className="bg-slate-50 border border-slate-200 rounded-lg p-4 text-xs sm:text-sm">
                <div className="font-bold uppercase tracking-wider text-[10px] text-slate-500 mb-1 text-center">
                  Abstract
                </div>
                <MathText text={formatInlineLatex(compiledPreview.abstract)} className="text-slate-700 leading-relaxed block" />
              </div>
            )}

            {/* Body Blocks */}
            <div className="space-y-4 text-sm">
              {compiledPreview.blocks.map((block, idx) => {
                if (block.type === 'section') {
                  secCounter += 1;
                  subCounter = 0;
                  return (
                    <h2 key={idx} className="text-lg font-bold text-slate-900 pt-3 border-b border-slate-100 pb-1">
                      {secCounter}. {block.content}
                    </h2>
                  );
                }
                if (block.type === 'subsection') {
                  subCounter += 1;
                  return (
                    <h3 key={idx} className="text-base font-bold text-slate-800 pt-1">
                      {secCounter}.{subCounter} {block.content}
                    </h3>
                  );
                }
                if (block.type === 'equation') {
                  eqCounter += 1;
                  return (
                    <div key={idx} className="py-2 px-4 flex items-center justify-between bg-slate-50/70 rounded-lg">
                      <div className="flex-1 text-center overflow-x-auto">
                        <MathText text={block.content} />
                      </div>
                      <span className="text-xs text-slate-400 font-mono ml-3">({eqCounter})</span>
                    </div>
                  );
                }
                if (block.type === 'itemize' || block.type === 'enumerate') {
                  const ListTag = block.type === 'enumerate' ? 'ol' : 'ul';
                  return (
                    <ListTag
                      key={idx}
                      className={`pl-6 space-y-1.5 text-slate-800 ${block.type === 'enumerate' ? 'list-decimal' : 'list-disc'}`}
                    >
                      {block.items?.map((item, i) => (
                        <li key={i}>
                          <MathText text={formatInlineLatex(item)} />
                        </li>
                      ))}
                    </ListTag>
                  );
                }
                return (
                  <p key={idx} className="text-slate-800 leading-relaxed">
                    <MathText text={formatInlineLatex(block.content)} />
                  </p>
                );
              })}
            </div>

            {/* Auto-Generated References from references.bib */}
            {parsedCitations.length > 0 && (
              <div className="pt-6 border-t border-slate-200 space-y-2">
                <h2 className="text-base font-bold text-slate-900">References</h2>
                <ol className="space-y-1.5 text-xs text-slate-700">
                  {parsedCitations.map((c, i) => (
                    <li key={c.key} className="flex space-x-2">
                      <span className="font-mono font-bold text-slate-500">[{i + 1}]</span>
                      <span>
                        {c.author}. <em>{c.title}</em> ({c.year}).
                      </span>
                    </li>
                  ))}
                </ol>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
