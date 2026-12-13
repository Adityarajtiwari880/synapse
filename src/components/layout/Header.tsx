import React, { useState } from 'react';
import {
  Layers,
  FileText,
  Search,
  Sparkles,
  User,
  Shield,
  Activity,
  Columns,
  LogOut,
  Sliders,
  MessageSquareQuote,
  Share2,
  HelpCircle,
  FileCheck,
  Scale,
  GraduationCap,
  Briefcase,
  Stethoscope,
  BookOpen,
  ShieldCheck,
  Sun,
  Moon,
  Download,
  ChevronDown,
  Bell,
  Monitor,
  FolderArchive
} from 'lucide-react';

import { useAuth } from '../../context/AuthContext';
import { useWorkspace } from '../../context/WorkspaceContext';
import { usePWAInstall } from '../../hooks/usePWAInstall';
import { InstallModal } from '../common/InstallModal';

interface HeaderProps {
  onOpenAuth: () => void;
  onOpenCommandPalette: () => void;
  onToggleDebugger: () => void;
  onToggleChat: () => void;
  onOpenQuickSettings: () => void;
  onOpenShare: () => void;
  onOpenGuide: () => void;
  onOpenExecutiveReport: () => void;
  isDebuggerOpen: boolean;
  isChatOpen: boolean;
}

export const Header: React.FC<HeaderProps> = ({
  onOpenAuth,
  onOpenCommandPalette,
  onToggleDebugger,
  onToggleChat,
  onOpenQuickSettings,
  onOpenShare,
  onOpenGuide,
  onOpenExecutiveReport,
  isDebuggerOpen,
  isChatOpen
}) => {
  const { currentUser, logout, canAccessAdmin } = useAuth();
  const {
    activeView,
    setActiveView,
    selectedDoc,
    activeField,
    switchField,
    splitLayout,
    setSplitLayout,
    ghostLayerActive,
    toggleGhostLayer,
    isTabletLayout,
    appSettings,
    updateAppSettings,
    notifications,
    markAllNotificationsRead,
    lastSyncedAt,
    exportSynapseBundle
  } = useWorkspace();

  const { isInstalled } = usePWAInstall();
  const [isInstallOpen, setIsInstallOpen] = useState(false);
  const [isFieldMenuOpen, setIsFieldMenuOpen] = useState(false);
  const [isNotifOpen, setIsNotifOpen] = useState(false);
  const [showLogoutConfirm, setShowLogoutConfirm] = useState(false);
  const [isLoggingOut, setIsLoggingOut] = useState(false);

  const handleLogoutFlow = () => {
    setIsLoggingOut(true);
    setTimeout(() => {
      logout();
      setActiveView('landing');
      setIsLoggingOut(false);
      setShowLogoutConfirm(false);
    }, 2000);
  };

  return (
    <>
      <header className="h-14 w-full ios-glass z-40 px-3 sm:px-4 pl-[max(0.75rem,env(safe-area-inset-left))] pr-[max(0.75rem,env(safe-area-inset-right))] flex items-center justify-between border-b border-white/10 shrink-0 select-none overflow-hidden">
        {/* Left: Brand & Segmented View Controls */}
        <div className="flex items-center space-x-2 sm:space-x-3 shrink-0 min-w-0">
          <div
            onClick={() => setActiveView('landing')}
            className="w-8 h-8 rounded-xl bg-gradient-to-tr from-blue-600 via-indigo-500 to-cyan-400 flex items-center justify-center shadow-apple-glow shrink-0 cursor-pointer hover:scale-105 active:scale-95 transition"
            title="Return to Home Page"
          >
            <Layers className="w-4 h-4 text-white" />
          </div>
          <div
            className="flex items-center space-x-1.5 cursor-pointer shrink-0"
            onClick={() => setActiveView('landing')}
          >
            <span className="font-bold tracking-tight text-white text-base">Synapse</span>
            <span className="hidden sm:inline text-[10px] px-2 py-0.5 rounded-full bg-blue-500/20 text-blue-400 border border-blue-500/30 font-semibold tracking-wider uppercase">
              {isTabletLayout ? 'Touch' : 'Pro'}
            </span>
          </div>

          <div className="h-4 w-px bg-white/15 mx-0.5 hidden sm:block shrink-0"></div>

          {/* View Switcher Tabs (Fluid scrolling on narrow screens) */}
          <nav className="flex p-0.5 rounded-xl bg-black/40 border border-white/10 text-xs font-semibold overflow-x-auto no-scrollbar shrink-0 max-w-[280px] sm:max-w-[360px] md:max-w-none">
            <button
              onClick={() => setActiveView('dashboard')}
              title="Dashboard — View your files and recent projects"
              className={`px-2.5 sm:px-3 py-1 rounded-lg transition whitespace-nowrap ${
                activeView === 'dashboard'
                  ? 'bg-blue-600 text-white shadow-apple-glow font-bold'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              Dashboard
            </button>
            <button
              onClick={() => setActiveView('workspace')}
              title="Reading Board — Read documents & organize visual notes"
              className={`px-2.5 sm:px-3 py-1 rounded-lg transition whitespace-nowrap ${
                activeView === 'workspace'
                  ? 'bg-blue-600 text-white shadow-apple-glow font-bold'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              Reading Board
            </button>
            <button
              onClick={() => setActiveView('latex')}
              title="LaTeX Studio — Overleaf-grade editor & live KaTeX compiler"
              className={`px-2.5 sm:px-3 py-1 rounded-lg transition whitespace-nowrap ${
                activeView === 'latex'
                  ? 'bg-emerald-600 text-white shadow-apple-glow font-bold'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              LaTeX Studio
            </button>
            <button
              onClick={() => setActiveView('library')}
              title="My Files — Browse your uploaded documents"
              className={`px-2.5 sm:px-3 py-1 rounded-lg transition whitespace-nowrap ${
                activeView === 'library'
                  ? 'bg-blue-600 text-white shadow-apple-glow font-bold'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              My Files
            </button>
            <button
              onClick={() => setActiveView('matrix')}
              title="Compare Table — Compare clauses and findings side-by-side"
              className={`px-2.5 sm:px-3 py-1 rounded-lg transition whitespace-nowrap ${
                activeView === 'matrix'
                  ? 'bg-blue-600 text-white shadow-apple-glow font-bold'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              Compare
            </button>
            {canAccessAdmin && (
              <button
                onClick={() => setActiveView('admin')}
                title="Admin Portal"
                className={`hidden md:flex px-2 sm:px-2.5 py-1 rounded-lg transition items-center space-x-1 ${
                  activeView === 'admin'
                    ? 'bg-amber-500/20 text-amber-300 border border-amber-500/30 shadow-sm'
                    : 'text-amber-400/70 hover:text-amber-300'
                }`}
              >
                <Shield className="w-3 h-3 mr-1" />
                <span>Admin</span>
              </button>
            )}
          </nav>
        </div>

        {/* Center: Sleek Apple-Style Mode Pill with Dropdown */}
        <div className="relative hidden md:block">
          <button
            onClick={() => setIsFieldMenuOpen(!isFieldMenuOpen)}
            className="ios-glass-btn px-3 py-1.5 flex items-center space-x-1.5 text-xs font-semibold hover:border-white/30 transition active:scale-95"
            title="Switch Workspace Preset Mode"
          >
            {activeField === 'academic' && <GraduationCap className="w-3.5 h-3.5 text-blue-400" />}
            {activeField === 'legal' && <Scale className="w-3.5 h-3.5 text-amber-400" />}
            {activeField === 'business' && <Briefcase className="w-3.5 h-3.5 text-emerald-400" />}
            {activeField === 'medical' && <Stethoscope className="w-3.5 h-3.5 text-rose-400" />}
            <span className="text-slate-200 capitalize">
              {activeField === 'academic' ? 'Research Mode' : activeField === 'legal' ? 'Legal Mode' : activeField === 'business' ? 'Business Mode' : 'Medical Mode'}
            </span>
            <ChevronDown className="w-3 h-3 text-slate-400 ml-0.5" />
          </button>

          {isFieldMenuOpen && (
            <div
              className="absolute top-full left-1/2 -translate-x-1/2 mt-2 w-52 ios-glass p-1.5 rounded-2xl shadow-2xl border border-white/20 z-50 animate-in fade-in zoom-in-95 duration-150 space-y-0.5"
              onMouseDown={e => e.stopPropagation()}
            >
              <div className="px-2.5 py-1 text-[10px] font-bold text-slate-400 uppercase tracking-wider border-b border-white/10">
                Workspace Preset
              </div>
              <button
                onClick={() => { switchField('academic'); setIsFieldMenuOpen(false); }}
                className={`w-full px-2.5 py-1.5 rounded-xl text-left text-xs transition flex items-center space-x-2 ${
                  activeField === 'academic' ? 'bg-blue-600/25 text-white font-semibold' : 'text-slate-300 hover:bg-white/10'
                }`}
              >
                <GraduationCap className="w-3.5 h-3.5 text-blue-400" />
                <span>Research &amp; Study</span>
              </button>
              <button
                onClick={() => { switchField('legal'); setIsFieldMenuOpen(false); }}
                className={`w-full px-2.5 py-1.5 rounded-xl text-left text-xs transition flex items-center space-x-2 ${
                  activeField === 'legal' ? 'bg-amber-500/25 text-white font-semibold' : 'text-slate-300 hover:bg-white/10'
                }`}
              >
                <Scale className="w-3.5 h-3.5 text-amber-400" />
                <span>Legal &amp; Contracts</span>
              </button>
              <button
                onClick={() => { switchField('business'); setIsFieldMenuOpen(false); }}
                className={`w-full px-2.5 py-1.5 rounded-xl text-left text-xs transition flex items-center space-x-2 ${
                  activeField === 'business' ? 'bg-emerald-500/25 text-white font-semibold' : 'text-slate-300 hover:bg-white/10'
                }`}
              >
                <Briefcase className="w-3.5 h-3.5 text-emerald-400" />
                <span>Business &amp; Finance</span>
              </button>
              <button
                onClick={() => { switchField('medical'); setIsFieldMenuOpen(false); }}
                className={`w-full px-2.5 py-1.5 rounded-xl text-left text-xs transition flex items-center space-x-2 ${
                  activeField === 'medical' ? 'bg-rose-500/25 text-white font-semibold' : 'text-slate-300 hover:bg-white/10'
                }`}
              >
                <Stethoscope className="w-3.5 h-3.5 text-rose-400" />
                <span>Medical &amp; Clinical</span>
              </button>
            </div>
          )}
        </div>

        {/* Right Header: Actions, Sync, Multi-Monitor, Notifications, Theme & User */}
        <div className="flex items-center space-x-1.5 sm:space-x-2 shrink-0">
          {/* Continuous Cloud Backup & Sync Badge */}
          <div
            className="hidden xl:flex items-center space-x-1.5 px-2.5 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/25 text-emerald-400 text-[10px] font-semibold"
            title="Real-time cross-device sync & continuous backup active"
          >
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
            <span>Synced · {lastSyncedAt}</span>
          </div>

          {/* Multi-Monitor / Companion Display Launch */}
          <button
            onClick={() => window.open(`${window.location.origin}?display=canvas`, '_blank', 'width=1100,height=780')}
            className="ios-glass-btn p-1.5 text-slate-300 hover:text-cyan-400 hidden md:flex items-center space-x-1 text-xs font-semibold"
            title="Open Spatial Canvas on a Second Monitor or Companion Device"
          >
            <Monitor className="w-3.5 h-3.5 text-cyan-400" />
          </button>

          {/* Export .synapse Bundle */}
          <button
            onClick={exportSynapseBundle}
            className="ios-glass-btn p-1.5 text-slate-300 hover:text-indigo-400 hidden md:flex items-center"
            title="Export Full .synapse Project File"
          >
            <FolderArchive className="w-3.5 h-3.5 text-indigo-400" />
          </button>

          {/* Collaborator Notifications Bell */}
          <div className="relative">
            <button
              onClick={() => {
                setIsNotifOpen(!isNotifOpen);
                markAllNotificationsRead();
              }}
              className="ios-glass-btn p-1.5 text-slate-300 hover:text-white relative"
              title="Collaborator Comments & Sync Notifications"
            >
              <Bell className="w-3.5 h-3.5" />
              {notifications.some(n => !n.read) && (
                <span className="absolute -top-0.5 -right-0.5 w-2 h-2 rounded-full bg-blue-500 ring-2 ring-[#0c0d14]" />
              )}
            </button>
            {isNotifOpen && (
              <div className="absolute right-0 top-full mt-2 w-72 ios-glass border border-white/20 p-2.5 rounded-2xl shadow-2xl z-50 space-y-2 animate-spring-in">
                <div className="flex items-center justify-between text-[11px] font-bold px-1">
                  <span>Activity &amp; Collaborators</span>
                  <button onClick={() => setIsNotifOpen(false)} className="text-slate-400 hover:text-white text-[10px]">
                    Close
                  </button>
                </div>
                <div className="max-h-56 overflow-y-auto space-y-1.5">
                  {notifications.map(n => (
                    <div key={n.id} className="p-2 rounded-xl bg-white/5 border border-white/10 text-[11px] space-y-0.5">
                      <div className="font-bold text-blue-400">{n.title}</div>
                      <div className="text-slate-300">{n.message}</div>
                      <div className="text-[10px] text-slate-500">{n.actor} · {n.timestamp}</div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Download / Install Web App Pill Button */}
          {!isInstalled && (
            <button
              onClick={() => setIsInstallOpen(true)}
              className="ios-glass-btn flex items-center space-x-1.5 px-2.5 sm:px-3 py-1.5 text-xs font-semibold text-cyan-400 hover:text-cyan-300 border-cyan-500/30 hover:border-cyan-500/60 transition"
              title="Download Synapse App for iPad, Mac, or PC"
            >
              <Download className="w-3.5 h-3.5 text-cyan-400" />
              <span className="hidden sm:inline">Install</span>
            </button>
          )}

          {/* Quick Tools & Settings Trigger */}
          <button
            onClick={onOpenQuickSettings}
            className="ios-glass-btn flex items-center space-x-1.5 px-2.5 sm:px-3 py-1.5 text-xs font-semibold text-blue-400"
            title="Open Quick Settings (Theme, Split, Canvas Design, Font Size)"
          >
            <Sliders className="w-3.5 h-3.5" />
            <span className="hidden md:inline">Settings</span>
          </button>

          {/* Light / Dark Mode Quick Toggle */}
          <button
            onClick={() => updateAppSettings({ theme: appSettings.theme === 'light' ? 'dark' : 'light' })}
            className="ios-glass-btn p-1.5 text-slate-300 hover:text-white"
            title={appSettings.theme === 'light' ? 'Switch to Night Mode (Dark)' : 'Switch to Day Mode (Light)'}
          >
            {appSettings.theme === 'light' ? (
              <Moon className="w-4 h-4 text-indigo-400" />
            ) : (
              <Sun className="w-4 h-4 text-amber-400" />
            )}
          </button>

          <div className="h-4 w-px bg-white/10 mx-0.5 hidden sm:block"></div>

          {/* User Pill / Sign In Buttons */}
          {currentUser ? (
            <div className="flex items-center space-x-1">
              <button
                onClick={() => setActiveView('dashboard')}
                className="ios-glass-btn flex items-center space-x-1.5 py-1 px-2.5 rounded-full"
                title="Open Dashboard"
              >
                <span className="hidden md:inline text-xs font-semibold text-slate-200">
                  {currentUser.name.split(' ')[0]}
                </span>
                <div className="w-6 h-6 rounded-full bg-gradient-to-tr from-indigo-500 to-blue-500 flex items-center justify-center text-[10px] font-bold text-white shadow-apple-subtle">
                  {currentUser.name.charAt(0)}
                </div>
              </button>
              <button
                onClick={() => setShowLogoutConfirm(true)}
                className="ios-glass-btn p-1.5 rounded-full text-slate-400 hover:text-rose-400"
                title="Sign Out"
              >
                <LogOut className="w-3.5 h-3.5" />
              </button>
            </div>
          ) : (
            <div className="flex items-center space-x-1.5">
              <button
                onClick={() => setActiveView('auth')}
                className="ios-glass-btn px-2.5 sm:px-3 py-1.5 text-xs font-semibold text-slate-300 hover:text-white"
              >
                Log In
              </button>
              <button
                onClick={() => setActiveView('auth')}
                className="ios-glass-btn-primary px-2.5 sm:px-3 py-1.5 text-xs font-bold"
              >
                Register
              </button>
            </div>
          )}
        </div>
      </header>

      {/* PWA Download / Install Modal */}
      <InstallModal isOpen={isInstallOpen} onClose={() => setIsInstallOpen(false)} />

      {/* Logout Confirmation & Loader Modal */}
      {showLogoutConfirm && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/40 backdrop-blur-xl animate-in fade-in duration-200 font-sans">
          <div className={`p-8 rounded-3xl border flex flex-col items-center text-center max-w-sm w-full mx-4 shadow-2xl ${
            appSettings.theme === 'light' ? 'bg-white/90 border-slate-200 text-slate-900' : 'bg-[#090a10]/90 border-white/10 text-white'
          }`}>
            {isLoggingOut ? (
              <div className="flex flex-col items-center space-y-4">
                <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-rose-500 to-orange-400 flex items-center justify-center animate-pulse shadow-apple-glow">
                  <LogOut className="w-6 h-6 text-white" />
                </div>
                <div>
                  <h3 className="font-bold text-lg">Logging Out...</h3>
                  <p className={`text-xs mt-1 ${appSettings.theme === 'light' ? 'text-slate-500' : 'text-slate-400'}`}>Please wait a moment</p>
                </div>
              </div>
            ) : (
              <div className="flex flex-col items-center space-y-5">
                <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-slate-700 to-slate-600 flex items-center justify-center">
                  <LogOut className="w-6 h-6 text-white" />
                </div>
                <div>
                  <h3 className="font-bold text-lg">Sign Out</h3>
                  <p className={`text-xs mt-1 ${appSettings.theme === 'light' ? 'text-slate-500' : 'text-slate-400'}`}>
                    Are you sure you want to log out of your Spatial Research Hub?
                  </p>
                </div>
                <div className="flex space-x-3 w-full">
                  <button
                    onClick={() => setShowLogoutConfirm(false)}
                    className={`flex-1 py-2.5 rounded-xl text-xs font-semibold border transition ${
                      appSettings.theme === 'light' ? 'border-slate-300 text-slate-700 hover:bg-slate-100' : 'border-white/15 text-white hover:bg-white/5'
                    }`}
                  >
                    Cancel
                  </button>
                  <button
                    onClick={handleLogoutFlow}
                    className="flex-1 py-2.5 rounded-xl bg-gradient-to-r from-rose-500 to-red-500 text-white text-xs font-semibold shadow-apple-glow hover:brightness-110 active:scale-95 transition"
                  >
                    Yes, Log Out
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </>
  );
};
