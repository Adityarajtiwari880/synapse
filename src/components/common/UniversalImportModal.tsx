import React, { useState, useRef } from 'react';
import {
  X,
  Upload,
  Globe,
  BookOpen,
  Cloud,
  FileText,
  Sparkles,
  CheckCircle2,
  Loader2,
  FolderArchive
} from 'lucide-react';
import { useWorkspace } from '../../context/WorkspaceContext';

interface UniversalImportModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const UniversalImportModal: React.FC<UniversalImportModalProps> = ({ isOpen, onClose }) => {
  const { importDocument, importFromUrl, importFromReference, importSynapseBundle, appSettings, navigateTo } = useWorkspace();
  const [tab, setTab] = useState<'files' | 'web' | 'reference' | 'cloud'>('files');
  const [webUrl, setWebUrl] = useState('');
  const [refInput, setRefInput] = useState('');
  const [cloudUrl, setCloudUrl] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);
  const bundleRef = useRef<HTMLInputElement>(null);

  if (!isOpen) return null;

  const isLight = appSettings.theme === 'light';

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    if (files.length === 0) return;
    setIsLoading(true);
    for (const file of files) {
      await importDocument(file);
    }
    setIsLoading(false);
    setStatusMsg(`Imported ${files.length} document(s) successfully!`);
    setTimeout(() => {
      setStatusMsg(null);
      onClose();
      navigateTo('workspace');
    }, 800);
  };

  const handleBundleChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setIsLoading(true);
    await importSynapseBundle(file);
    setIsLoading(false);
    setStatusMsg('Restored full .synapse workspace archive!');
    setTimeout(() => {
      setStatusMsg(null);
      onClose();
      navigateTo('workspace');
    }, 800);
  };

  const handleWebImport = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!webUrl.trim()) return;
    setIsLoading(true);
    await importFromUrl(webUrl.trim());
    setIsLoading(false);
    setWebUrl('');
    onClose();
    navigateTo('workspace');
  };

  const handleRefImport = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!refInput.trim()) return;
    setIsLoading(true);
    await importFromReference(refInput.trim());
    setIsLoading(false);
    setRefInput('');
    onClose();
    navigateTo('workspace');
  };

  const handleCloudImport = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!cloudUrl.trim()) return;
    setIsLoading(true);
    await importFromUrl(cloudUrl.trim());
    setIsLoading(false);
    setCloudUrl('');
    onClose();
    navigateTo('workspace');
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-md flex items-center justify-center p-4">
      <div
        className={`max-w-xl w-full rounded-3xl border p-6 space-y-5 animate-spring-in shadow-2xl ${
          isLight ? 'bg-white border-slate-200 text-slate-900' : 'bg-[#12141f] border-white/15 text-slate-100'
        }`}
      >
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-base font-extrabold">Universal Document &amp; Reference Importer</h3>
            <p className="text-xs text-slate-400">PDF, Word, PowerPoint, Webpages, Zotero/Mendeley, Dropbox &amp; Box</p>
          </div>
          <button onClick={onClose} className="p-1.5 rounded-xl hover:bg-white/10">
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Tabs */}
        <div className={`grid grid-cols-4 gap-1 p-1 rounded-2xl border ${isLight ? 'bg-slate-100 border-slate-200' : 'bg-black/40 border-white/10'}`}>
          {[
            { id: 'files', label: 'Files / PPTX', icon: Upload },
            { id: 'web', label: 'Webpage', icon: Globe },
            { id: 'reference', label: 'Zotero / DOI', icon: BookOpen },
            { id: 'cloud', label: 'Dropbox / Box', icon: Cloud }
          ].map(t => {
            const Icon = t.icon;
            return (
              <button
                key={t.id}
                onClick={() => setTab(t.id as any)}
                className={`py-2 px-2 rounded-xl text-[11px] font-bold flex items-center justify-center space-x-1.5 transition ${
                  tab === t.id ? 'bg-blue-600 text-white shadow' : 'text-slate-400 hover:text-blue-500'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{t.label}</span>
              </button>
            );
          })}
        </div>

        {statusMsg && (
          <div className="p-3 rounded-xl bg-emerald-500/15 border border-emerald-500/30 text-emerald-400 text-xs font-bold flex items-center space-x-2">
            <CheckCircle2 className="w-4 h-4" />
            <span>{statusMsg}</span>
          </div>
        )}

        {tab === 'files' && (
          <div className="space-y-3">
            <input
              ref={fileRef}
              type="file"
              multiple
              accept=".pdf,.docx,.doc,.pptx,.ppt,.txt,.md,.csv,.json,image/*"
              className="hidden"
              onChange={handleFileChange}
            />
            <input
              ref={bundleRef}
              type="file"
              accept=".synapse,.json"
              className="hidden"
              onChange={handleBundleChange}
            />
            <button
              onClick={() => fileRef.current?.click()}
              disabled={isLoading}
              className="w-full p-7 rounded-2xl border-2 border-dashed border-blue-500/40 hover:border-blue-500 bg-blue-500/5 text-center space-y-2 transition"
            >
              {isLoading ? (
                <Loader2 className="w-7 h-7 text-blue-500 animate-spin mx-auto" />
              ) : (
                <Upload className="w-7 h-7 text-blue-500 mx-auto" />
              )}
              <div className="text-xs font-bold">Select PDF, Word (.docx), PowerPoint (.pptx), or Images</div>
              <div className="text-[11px] text-slate-400">Multi-select supported · Automatic OCR &amp; text extraction</div>
            </button>

            <button
              onClick={() => bundleRef.current?.click()}
              className="w-full py-2.5 px-4 rounded-xl border border-white/10 hover:bg-white/5 text-xs font-semibold flex items-center justify-center space-x-2"
            >
              <FolderArchive className="w-4 h-4 text-indigo-400" />
              <span>Restore a Full .synapse Project Archive</span>
            </button>
          </div>
        )}

        {tab === 'web' && (
          <form onSubmit={handleWebImport} className="space-y-3">
            <label className="text-xs font-bold block">Paste any Webpage or Article URL</label>
            <input
              type="url"
              required
              value={webUrl}
              onChange={e => setWebUrl(e.target.value)}
              placeholder="https://arxiv.org/abs/1706.03762"
              className="w-full px-3.5 py-2.5 text-xs ios-glass-input outline-none"
            />
            <button
              type="submit"
              disabled={isLoading}
              className="w-full py-2.5 ios-glass-btn-primary text-xs font-bold flex items-center justify-center space-x-2"
            >
              {isLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Globe className="w-4 h-4" />}
              <span>Import Webpage as Document</span>
            </button>
          </form>
        )}

        {tab === 'reference' && (
          <form onSubmit={handleRefImport} className="space-y-3">
            <label className="text-xs font-bold block">Zotero / Mendeley BibTeX, RIS, or DOI</label>
            <textarea
              rows={4}
              required
              value={refInput}
              onChange={e => setRefInput(e.target.value)}
              placeholder="Paste a DOI (e.g. 10.1038/nature14539) or BibTeX / RIS entry exported from Zotero or Mendeley..."
              className="w-full px-3.5 py-2.5 text-xs font-mono ios-glass-input outline-none resize-none"
            />
            <button
              type="submit"
              disabled={isLoading}
              className="w-full py-2.5 ios-glass-btn-primary text-xs font-bold flex items-center justify-center space-x-2"
            >
              {isLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
              <span>Import Reference Metadata</span>
            </button>
          </form>
        )}

        {tab === 'cloud' && (
          <form onSubmit={handleCloudImport} className="space-y-3">
            <div className="grid grid-cols-3 gap-2">
              {['Dropbox Link', 'Box Shared URL', 'Email / Drive Link'].map((label, i) => (
                <div key={i} className="p-2.5 rounded-xl border border-white/10 bg-white/5 text-center text-[11px] font-semibold">
                  {label}
                </div>
              ))}
            </div>
            <input
              type="url"
              required
              value={cloudUrl}
              onChange={e => setCloudUrl(e.target.value)}
              placeholder="Paste Dropbox, Box, or cloud shared document link..."
              className="w-full px-3.5 py-2.5 text-xs ios-glass-input outline-none"
            />
            <button
              type="submit"
              disabled={isLoading}
              className="w-full py-2.5 ios-glass-btn-primary text-xs font-bold flex items-center justify-center space-x-2"
            >
              {isLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <FileText className="w-4 h-4" />}
              <span>Import from Cloud Storage</span>
            </button>
          </form>
        )}
      </div>
    </div>
  );
};
