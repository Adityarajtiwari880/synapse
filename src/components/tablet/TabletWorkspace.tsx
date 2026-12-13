import React, { useState } from 'react';
import {
  BookOpen,
  Layers,
  Columns,
  Sparkles,
  MessageSquareQuote,
  Sliders,
  Share2,
  HelpCircle,
  Code2,
  Scissors,
  ChevronDown,
  ChevronUp
} from 'lucide-react';
import { useWorkspace } from '../../context/WorkspaceContext';
import { DocumentReader } from '../reader/DocumentReader';
import { SpatialCanvas } from '../canvas/SpatialCanvas';
import { OverleafStudio } from '../latex/OverleafStudio';

interface TabletWorkspaceProps {
  onOpenChat: () => void;
  onOpenShare: () => void;
  onOpenQuickSettings: () => void;
  onOpenGuide: () => void;
}

export const TabletWorkspace: React.FC<TabletWorkspaceProps> = ({
  onOpenChat,
  onOpenShare,
  onOpenQuickSettings,
  onOpenGuide
}) => {
  const { setSplitLayout, squeezeMode, setSqueezeMode, appSettings } = useWorkspace();
  const [activeTab, setActiveTab] = useState<'split' | 'canvas' | 'reader' | 'latex'>('split');
  const [isDockMinimized, setIsDockMinimized] = useState(false);

  const handleTabSwitch = (tab: 'split' | 'canvas' | 'reader' | 'latex') => {
    setActiveTab(tab);
    if (tab === 'split') setSplitLayout('50/50');
    else if (tab === 'canvas') setSplitLayout('canvas-only');
    else if (tab === 'reader') setSplitLayout('reader-only');
  };

  const isLight = appSettings.theme === 'light';

  return (
    <div
      className={`h-full w-full flex flex-col relative overflow-hidden select-none ${
        isLight ? 'bg-[#f4f6f9]' : 'bg-[#0c0d14]'
      }`}
    >
      {/* FULL-HEIGHT VIEWPORT: Maximize iPad / Tablet reading & canvas area */}
      <div className="flex-1 w-full h-full relative overflow-hidden flex">
        {activeTab === 'latex' ? (
          <div className="w-full h-full">
            <OverleafStudio compact />
          </div>
        ) : (
          <>
            {(activeTab === 'split' || activeTab === 'reader') && (
              <div
                className={`${
                  activeTab === 'split' ? 'w-1/2' : 'w-full'
                } h-full border-r ${isLight ? 'border-slate-200' : 'border-white/10'} shrink-0 relative overflow-hidden`}
              >
                <DocumentReader />
              </div>
            )}

            {(activeTab === 'split' || activeTab === 'canvas') && (
              <div className="flex-1 h-full relative overflow-hidden">
                <SpatialCanvas />
              </div>
            )}
          </>
        )}
      </div>

      {/* FLOATING IPADOS LIQUID GLASS DOCK (44px+ Apple HIG Touch Targets) */}
      <div className="absolute bottom-4 left-1/2 -translate-x-1/2 z-40 bottom-[calc(1rem+env(safe-area-inset-bottom))] pointer-events-auto">
        {isDockMinimized ? (
          <button
            onClick={() => setIsDockMinimized(false)}
            className="ios-glass px-4 py-2.5 rounded-full shadow-2xl border border-white/20 text-xs font-bold flex items-center space-x-2 animate-spring-in"
          >
            <ChevronUp className="w-4 h-4 text-blue-500" />
            <span>Show Controls</span>
          </button>
        ) : (
          <div
            className={`ios-glass px-2.5 py-1.5 rounded-full shadow-2xl flex items-center space-x-1.5 border animate-spring-in ${
              isLight
                ? 'bg-white/95 border-slate-300/80 shadow-slate-400/20'
                : 'bg-[#10121d]/90 border-white/20 shadow-black/60'
            }`}
          >
            {/* Segmented Layout Switcher */}
            <div className="flex items-center p-0.5 rounded-full bg-black/20 border border-white/10 text-xs">
              {[
                { id: 'reader', label: 'PDF', icon: BookOpen },
                { id: 'split', label: 'Split', icon: Columns },
                { id: 'canvas', label: 'Board', icon: Layers },
                { id: 'latex', label: 'LaTeX', icon: Code2 }
              ].map((t) => {
                const Icon = t.icon;
                const active = activeTab === t.id;
                return (
                  <button
                    key={t.id}
                    onClick={() => handleTabSwitch(t.id as any)}
                    className={`min-h-[38px] px-3 py-1.5 rounded-full flex items-center space-x-1.5 text-xs font-bold transition active:scale-95 ${
                      active
                        ? 'bg-blue-600 text-white shadow-apple-glow'
                        : 'text-slate-400 hover:text-white'
                    }`}
                  >
                    <Icon className="w-3.5 h-3.5" />
                    <span className="hidden sm:inline">{t.label}</span>
                  </button>
                );
              })}
            </div>

            <div className="h-5 w-px bg-white/15" />

            {/* 1-Tap Pinch Squeeze for iPad */}
            <button
              onClick={() => setSqueezeMode(squeezeMode === 'highlights' ? 'none' : 'highlights')}
              className={`min-h-[38px] px-3 py-1.5 rounded-full text-xs font-bold flex items-center space-x-1.5 transition active:scale-95 ${
                squeezeMode !== 'none'
                  ? 'bg-amber-500 text-slate-950'
                  : 'text-slate-300 hover:bg-white/10'
              }`}
              title="Pinch Squeeze Highlights"
            >
              <Scissors className="w-3.5 h-3.5" />
              <span className="hidden md:inline">Squeeze</span>
            </button>

            {/* Ask AI */}
            <button
              onClick={onOpenChat}
              className="min-h-[38px] px-3 py-1.5 rounded-full text-xs font-bold bg-indigo-600/25 hover:bg-indigo-600/40 text-indigo-300 border border-indigo-400/30 flex items-center space-x-1.5 transition active:scale-95"
              title="Ask AI Assistant"
            >
              <Sparkles className="w-3.5 h-3.5 text-indigo-400" />
              <span>Ask AI</span>
            </button>

            <button
              onClick={onOpenShare}
              className="min-h-[38px] min-w-[38px] p-2 rounded-full text-slate-400 hover:text-white hover:bg-white/10 transition active:scale-95 flex items-center justify-center"
              title="Share"
            >
              <Share2 className="w-4 h-4" />
            </button>

            <button
              onClick={onOpenQuickSettings}
              className="min-h-[38px] min-w-[38px] p-2 rounded-full text-slate-400 hover:text-white hover:bg-white/10 transition active:scale-95 flex items-center justify-center"
              title="Quick Settings"
            >
              <Sliders className="w-4 h-4" />
            </button>

            <button
              onClick={onOpenGuide}
              className="min-h-[38px] min-w-[38px] p-2 rounded-full text-blue-400 hover:bg-white/10 transition active:scale-95 hidden sm:flex items-center justify-center"
              title="Guide"
            >
              <HelpCircle className="w-4 h-4" />
            </button>

            <button
              onClick={() => setIsDockMinimized(true)}
              className="min-h-[38px] min-w-[38px] p-2 rounded-full text-slate-400 hover:text-white hover:bg-white/10 transition active:scale-95 flex items-center justify-center"
              title="Minimize Dock"
            >
              <ChevronDown className="w-4 h-4" />
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
