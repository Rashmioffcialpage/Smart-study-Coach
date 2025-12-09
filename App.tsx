
import React, { useState, useEffect, useRef } from 'react';
import { 
  BookOpen, 
  Brain, 
  FileText, 
  Image as ImageIcon, 
  RefreshCw, 
  CheckCircle,
  Cpu,
  Code,
  AlertTriangle,
  Lightbulb,
  LayoutDashboard,
  MessageSquare,
  Settings,
  ChevronRight,
  ChevronLeft,
  Send,
  BarChart2,
  Layers,
  Sparkles,
  Zap,
  Mic,
  Volume2,
  Shield,
  Loader2,
  Palette,
  TrendingUp,
  NotebookPen,
  Clock,
  ArrowRight,
  Gamepad2,
  Search,
  X
} from 'lucide-react';
import { processStudyMaterial, solveStemProblem, playTTS } from './services/geminiService';
import { authService } from './services/authService';
import { progressService } from './services/progressService';
import { searchService } from './services/searchService';
import { ProcessedResult, StemResult, DifficultyLevel, AppMode, User, SearchResponse } from './types';
import { FileUploader } from './components/FileUploader';
import { AudioRecorder } from './components/AudioRecorder';
import { Quiz } from './components/Quiz';
import { MindMap } from './components/MindMap';
import { CreativeLab } from './components/CreativeLab';
import { LiveSession } from './components/LiveSession';
import { AuthScreen } from './components/AuthScreen';
import { SettingsView } from './components/SettingsView';
import { ProgressView } from './components/ProgressView';
import { NotepadView } from './components/NotepadView';
import { BrainGymView } from './components/BrainGymView';
import { PlatformIntro } from './components/PlatformIntro';
import { SearchResults } from './components/SearchResults';

// --- ASSETS ---

// 3D Isometric Stack Logo (Smart Study)
export const SmartStudyLogo = ({ className }: { className?: string }) => (
  <svg viewBox="0 0 200 200" className={className} xmlns="http://www.w3.org/2000/svg">
    <defs>
      <linearGradient id="topSurface" x1="0%" y1="0%" x2="100%" y2="0%">
        <stop offset="0%" stopColor="#FFCBAA" />
        <stop offset="100%" stopColor="#FFA77F" />
      </linearGradient>
       <filter id="blockShadow" x="-50%" y="-50%" width="200%" height="200%">
        <feDropShadow dx="0" dy="8" stdDeviation="6" floodColor="#000" floodOpacity="0.15"/>
      </filter>
    </defs>
    
    <g transform="translate(100, 90)" filter="url(#blockShadow)">
       {/* Bottom Block (Foundation - Ocean) */}
       <g transform="translate(0, 40)">
         <path d="M 0 20 L 45 0 L 0 -20 L -45 0 Z" fill="#003C5A" />
         <path d="M -45 0 L 0 20 L 0 45 L -45 25 Z" fill="#002840" />
         <path d="M 45 0 L 0 20 L 0 45 L 45 25 Z" fill="#004D70" />
       </g>

       {/* Middle Block (Process - Coral) */}
       <g transform="translate(0, 5)">
         <path d="M 0 20 L 45 0 L 0 -20 L -45 0 Z" fill="#FF6F61" />
         <path d="M -45 0 L 0 20 L 0 45 L -45 25 Z" fill="#D84335" />
         <path d="M 45 0 L 0 20 L 0 45 L 45 25 Z" fill="#FF8A7D" />
       </g>

       {/* Top Block (Mastery - Peach) */}
       <g transform="translate(0, -30)">
         <path d="M 0 20 L 45 0 L 0 -20 L -45 0 Z" fill="url(#topSurface)" />
         <path d="M -45 0 L 0 20 L 0 45 L -45 25 Z" fill="#FFA77F" />
         <path d="M 45 0 L 0 20 L 0 45 L 45 25 Z" fill="#FFD1B3" />
         
         {/* Simple S embossed on top */}
         <path d="M -10 -10 Q -20 -10 -20 0 Q -20 10 -10 10 L 10 10 Q 20 10 20 20 Q 20 30 10 30" 
               stroke="white" strokeWidth="5" strokeLinecap="round" fill="none" transform="rotate(-45) scale(0.8)" opacity="0.9" />
       </g>
    </g>
  </svg>
);

// 3D Smart Coach Avatar (AI Core)
const CoachAvatar = ({ collapsed }: { collapsed: boolean }) => (
  <div className="relative group cursor-pointer animate-fade-in transition-all duration-300">
     <div className={`rounded-full bg-gradient-to-br from-[#F5E9DE] to-[#D1C4B5] shadow-[0_8px_20px_rgba(0,0,0,0.2)] border-2 border-white flex items-center justify-center relative z-10 overflow-hidden group-hover:-translate-y-1 transition-all duration-500 ${collapsed ? 'w-10 h-10' : 'w-16 h-16'}`}>
        <SmartStudyLogo className={`${collapsed ? 'w-12 h-12' : 'w-20 h-20'} drop-shadow-xl scale-125 mt-2`} />
     </div>
     {/* Glow */}
     <div className="absolute inset-0 bg-[#FFA77F] rounded-full blur-xl opacity-0 group-hover:opacity-60 transition-opacity duration-500 -z-10"></div>
     
     {/* Name Tag */}
     <div className={`absolute -bottom-2 left-1/2 -translate-x-1/2 bg-[#003C5A] text-white text-[9px] font-bold px-3 py-0.5 rounded-full shadow-md z-20 border border-white/20 whitespace-nowrap transition-all duration-300 ${collapsed ? 'opacity-0 scale-0' : 'opacity-100 scale-100'}`}>
       AI COACH
     </div>
  </div>
);

// --- MAIN APPLICATION ---

const App: React.FC = () => {
  const [user, setUser] = useState<User | null>(null);
  const [isAuthChecking, setIsAuthChecking] = useState(true);
  const [activeView, setActiveView] = useState<AppMode>('dashboard');
  const [showLiveSession, setShowLiveSession] = useState(false);
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);
  const [userProgress, setUserProgress] = useState<any>(null); // Quick state for progress
  const [showIntro, setShowIntro] = useState(false);

  // Initialize Auth
  useEffect(() => {
    const storedUser = authService.getCurrentUser();
    if (storedUser) {
      setUser(storedUser);
      progressService.getProgress(storedUser.id); // Ensure progress exists
    }
    setIsAuthChecking(false);
  }, []);

  // Time Tracking Effect
  useEffect(() => {
    if (!user) return;
    const interval = setInterval(() => {
      progressService.addMinute(user.id);
    }, 60000); 
    return () => clearInterval(interval);
  }, [user]);

  const handleLogin = (loggedInUser: User) => {
    setUser(loggedInUser);
    progressService.getProgress(loggedInUser.id);
    setActiveView('dashboard');
    setShowIntro(true); // Trigger intro after login
  };

  const handleLogout = async () => {
    await authService.logout();
    setUser(null);
    setActiveView('dashboard');
    setShowIntro(false);
  };

  const handleUpdateUser = (updatedUser: User) => {
    setUser(updatedUser);
  };

  if (isAuthChecking) {
    return (
      <div className="h-screen w-full flex items-center justify-center bg-[#F5E9DE]">
        <Loader2 className="w-10 h-10 animate-spin text-[#FFA77F]" />
      </div>
    );
  }

  if (!user) {
    return <AuthScreen onLogin={handleLogin} />;
  }

  return (
    <div className="flex h-screen bg-[#F5E9DE] overflow-hidden text-[#003C5A] font-sans selection:bg-[#FFA77F]/40">
      {/* Intro Overlay */}
      {showIntro && <PlatformIntro onClose={() => setShowIntro(false)} />}

      {/* Left Sidebar */}
      <Sidebar 
        activeView={activeView} 
        onViewChange={setActiveView} 
        user={user}
        collapsed={isSidebarCollapsed}
        toggleCollapse={() => setIsSidebarCollapsed(!isSidebarCollapsed)}
      />

      {/* Main Content Area */}
      <main className="flex-1 overflow-auto relative transition-all duration-300">
        <div className="relative z-10 h-full">
          {activeView === 'dashboard' && <Dashboard user={user} onViewChange={setActiveView} onStartLive={() => setShowLiveSession(true)} />}
          {activeView === 'study' && <StudyView user={user} />}
          {activeView === 'stem' && <StemView user={user} />}
          {activeView === 'creative' && <CreativeLab onActivityUpdate={(t, d) => progressService.logActivity(user.id, 'creative', t, d)} />}
          {activeView === 'progress' && <ProgressView user={user} onNavigate={setActiveView} />}
          {activeView === 'notepad' && <NotepadView user={user} />}
          {activeView === 'games' && <BrainGymView />}
          {activeView === 'settings' && <SettingsView user={user} onUpdateUser={handleUpdateUser} onLogout={handleLogout} />}
        </div>
      </main>

      {/* Floating Action Button for Live Session (Hidden in Settings) */}
      {activeView !== 'settings' && (
        <button 
          onClick={() => setShowLiveSession(true)}
          className="fixed bottom-8 right-8 w-16 h-16 bg-[#FF6F61] text-white rounded-full shadow-2xl flex items-center justify-center hover:scale-110 transition-transform z-50 border-4 border-white/30 animate-fade-in"
        >
          <Mic className="w-8 h-8" />
        </button>
      )}

      {showLiveSession && <LiveSession onClose={() => setShowLiveSession(false)} />}
    </div>
  );
};

// --- SIDEBAR COMPONENT ---
const Sidebar: React.FC<{ 
  activeView: string; 
  onViewChange: (view: any) => void;
  user: User;
  collapsed: boolean;
  toggleCollapse: () => void;
}> = ({ activeView, onViewChange, user, collapsed, toggleCollapse }) => {
  return (
    <div 
      className={`relative bg-[#003C5A] flex flex-col h-full z-20 shadow-xl text-white transition-all duration-300 ease-in-out ${
        collapsed ? 'w-20' : 'w-64'
      }`}
    >
      {/* Toggle Button */}
      <button 
        onClick={toggleCollapse}
        className="absolute -right-3 top-9 w-6 h-6 bg-[#FF6F61] rounded-full flex items-center justify-center text-white shadow-md border border-white hover:scale-110 transition-transform z-50"
      >
        {collapsed ? <ChevronRight size={14} /> : <ChevronLeft size={14} />}
      </button>

      {/* Coach Area - Main Branding */}
      <div className={`py-8 mt-4 flex flex-col items-center border-b border-white/10 bg-[#002f47] transition-all duration-300 ${collapsed ? 'px-2' : 'px-6'}`}>
        <CoachAvatar collapsed={collapsed} />
        <div className={`mt-3 text-center transition-all duration-300 overflow-hidden ${collapsed ? 'h-0 opacity-0' : 'h-auto opacity-100'}`}>
          <h1 className="font-bold text-lg tracking-tight leading-none text-white">Smart Study</h1>
        </div>
      </div>

      {/* Nav Items */}
      <nav className="flex-1 py-4 px-2 space-y-2 overflow-y-auto overflow-x-hidden">
        <NavItem 
          icon={<LayoutDashboard size={20} />} 
          label="Dashboard" 
          active={activeView === 'dashboard'} 
          onClick={() => onViewChange('dashboard')}
          delay={0}
          collapsed={collapsed}
        />
        <NavItem 
          icon={<Cpu size={20} />} 
          label="STEM Tutor" 
          active={activeView === 'stem'} 
          onClick={() => onViewChange('stem')}
          delay={100}
          collapsed={collapsed}
        />
        <NavItem 
          icon={<Palette size={20} />} 
          label="Creative Lab" 
          active={activeView === 'creative'} 
          onClick={() => onViewChange('creative')}
          delay={150}
          collapsed={collapsed}
        />
        <NavItem 
          icon={<NotebookPen size={20} />} 
          label="Notepad" 
          active={activeView === 'notepad'} 
          onClick={() => onViewChange('notepad')}
          delay={200}
          collapsed={collapsed}
        />
        <NavItem 
          icon={<TrendingUp size={20} />} 
          label="Progress" 
          active={activeView === 'progress'} 
          onClick={() => onViewChange('progress')}
          delay={250}
          collapsed={collapsed}
        />
        <NavItem 
          icon={<Gamepad2 size={20} />} 
          label="Games Zone" 
          active={activeView === 'games'} 
          onClick={() => onViewChange('games')}
          delay={300}
          collapsed={collapsed}
        />
      </nav>

      {/* Bottom Profile */}
      <div className="p-4 border-t border-white/10 bg-[#002f47]">
        <div 
          onClick={() => onViewChange('settings')}
          className={`flex items-center gap-3 cursor-pointer hover:bg-white/5 p-2 rounded-xl transition-colors group ${activeView === 'settings' ? 'bg-white/10' : ''} ${collapsed ? 'justify-center' : ''}`}
        >
          <div className="w-9 h-9 flex-shrink-0 rounded-full bg-gradient-to-tr from-[#FFA77F] to-[#FF6F61] ring-2 ring-white/20 flex items-center justify-center text-white font-bold text-xs uppercase shadow-md group-hover:scale-105 transition-transform">
            {user.name.slice(0, 2)}
          </div>
          
          <div className={`flex-1 min-w-0 transition-all duration-300 overflow-hidden whitespace-nowrap ${collapsed ? 'w-0 opacity-0' : 'w-auto opacity-100'}`}>
            <p className="text-sm font-bold text-white truncate">{user.name}</p>
            <div className="flex items-center gap-1">
              {user.isPro ? (
                 <>
                   <Shield size={10} className="text-[#FFA77F] fill-current" />
                   <p className="text-[10px] text-[#FFA77F] font-bold uppercase tracking-wide">Pro Active</p>
                 </>
              ) : (
                 <p className="text-[10px] text-gray-400 font-medium">Free Plan</p>
              )}
            </div>
          </div>
          
          <Settings size={16} className={`text-gray-400 group-hover:text-white group-hover:rotate-90 transition-all duration-500 flex-shrink-0 ${collapsed ? 'hidden' : 'block'}`} />
        </div>
      </div>
    </div>
  );
};

const NavItem: React.FC<{ icon: React.ReactNode; label: string; active: boolean; onClick: () => void; delay?: number; collapsed: boolean }> = ({ icon, label, active, onClick, delay = 0, collapsed }) => (
  <button 
    onClick={onClick}
    title={collapsed ? label : undefined}
    style={{ animationDelay: `${delay}ms` }}
    className={`w-full flex items-center gap-3 px-3 py-3 rounded-xl text-sm font-semibold transition-all duration-300 group relative overflow-hidden animate-slide-in-left ${
      active 
        ? 'bg-white/10 text-white shadow-inner translate-x-1' 
        : 'text-gray-300 hover:bg-white/5 hover:text-white hover:translate-x-1'
    } ${collapsed ? 'justify-center' : ''}`}
  >
    {/* Active Indicator Slide */}
    <div className={`absolute left-0 top-0 bottom-0 w-1 bg-[#FFA77F] rounded-r-full transition-all duration-300 ${active ? 'h-full opacity-100' : 'h-0 opacity-0'}`}></div>
    
    {/* Background Glow for active */}
    {active && <div className="absolute inset-0 bg-gradient-to-r from-[#FFA77F]/10 to-transparent opacity-0 animate-pulse"></div>}

    <span className={`relative z-10 transition-transform duration-300 flex-shrink-0 ${active ? "text-[#FFA77F] scale-110" : "text-[#76C7FF] group-hover:text-[#FFA77F] group-hover:scale-110"}`}>
      {icon}
    </span>
    
    <span className={`relative z-10 transition-all duration-300 whitespace-nowrap overflow-hidden ${collapsed ? 'w-0 opacity-0' : 'w-auto opacity-100'}`}>
      {label}
    </span>
  </button>
);

// --- DASHBOARD COMPONENT ---
const Dashboard: React.FC<{ onViewChange: (view: any) => void, onStartLive: () => void, user: User }> = ({ onViewChange, onStartLive, user }) => {
  const [stats, setStats] = useState({ streak: 0, minutes: 0 });
  const [searchQuery, setSearchQuery] = useState('');
  const [debouncedQuery, setDebouncedQuery] = useState('');
  const [isSearching, setIsSearching] = useState(false);
  const [searchData, setSearchData] = useState<SearchResponse | null>(null);
  const [searchError, setSearchError] = useState<string | null>(null);

  useEffect(() => {
     const p = progressService.getProgress(user.id);
     setStats({ streak: p.streakDays, minutes: p.dailyMinutes });
  }, [user.id]);

  // Debounce Effect
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedQuery(searchQuery);
    }, 600);
    return () => clearTimeout(timer);
  }, [searchQuery]);

  // Search API Call
  useEffect(() => {
    const performSearch = async () => {
      if (!debouncedQuery.trim()) {
        setSearchData(null);
        setIsSearching(false);
        return;
      }
      
      setIsSearching(true);
      setSearchError(null);
      
      try {
        const results = await searchService.searchWeb(debouncedQuery);
        setSearchData(results);
      } catch (err) {
        console.error(err);
        setSearchError('Failed to fetch results');
      } finally {
        setIsSearching(false);
      }
    };

    performSearch();
  }, [debouncedQuery]);

  const getDateString = () => new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' });

  return (
    <div className="p-6 lg:p-10 max-w-[1600px] mx-auto space-y-8 animate-fade-in pb-20">
      
      {/* Header & Search */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-6">
        <div>
          <p className="text-[#FF6F61] font-bold uppercase tracking-widest text-xs mb-2">{getDateString()}</p>
          <h2 className="text-4xl lg:text-5xl font-extrabold text-[#003C5A] tracking-tight">
            Hello, {user.name.split(' ')[0]}
          </h2>
        </div>
        
        {/* Search Bar */}
        <div className="w-full md:max-w-xl relative z-30">
           <div className="relative group">
              <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                {isSearching ? (
                   <Loader2 className="h-5 w-5 text-[#FF6F61] animate-spin" />
                ) : (
                   <Search className="h-5 w-5 text-[#5D7B8C] group-focus-within:text-[#FFA77F] transition-colors" />
                )}
              </div>
              <input 
                type="text" 
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search web for facts, formulas, or news..." 
                className="block w-full pl-11 pr-4 py-3.5 bg-white border border-white rounded-2xl shadow-sm text-[#003C5A] placeholder-[#D1C4B5] focus:ring-2 focus:ring-[#FFA77F] focus:border-[#FFA77F] outline-none transition-all hover:shadow-md"
              />
              {searchQuery && (
                <button 
                  onClick={() => setSearchQuery('')}
                  className="absolute inset-y-0 right-0 pr-3 flex items-center text-gray-400 hover:text-gray-600"
                >
                  <X size={16} />
                </button>
              )}
           </div>

           {/* Search Results Dropdown */}
           <SearchResults 
              data={searchData} 
              isLoading={isSearching} 
              error={searchError} 
              isVisible={!!searchQuery}
              query={debouncedQuery}
           />
        </div>
      </div>

      {/* Main Bento Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-4 gap-6 auto-rows-[minmax(180px,auto)] relative z-0">
        
        {/* 1. Daily Focus / Hero (Span 2 cols, 2 rows) */}
        <div className="md:col-span-2 lg:col-span-2 md:row-span-2 bg-[#003C5A] rounded-[2.5rem] p-8 text-white relative overflow-hidden group shadow-xl flex flex-col justify-between transition-transform hover:scale-[1.01] duration-500">
           {/* Background decorations */}
           <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-gradient-to-br from-[#76C7FF]/20 to-transparent rounded-full -mr-20 -mt-20 blur-3xl pointer-events-none group-hover:scale-110 transition-transform duration-700"></div>
           
           <div className="relative z-10">
             <div className="inline-flex items-center gap-2 px-3 py-1 bg-white/10 rounded-full text-xs font-bold uppercase tracking-wider mb-6 border border-white/20 backdrop-blur-md">
               <Zap className="w-3 h-3 fill-[#FF6F61] text-[#FF6F61]" /> Daily Goal
             </div>
             <h3 className="text-3xl lg:text-4xl font-bold leading-tight mb-4">Master Concepts <br/>& Build Knowledge</h3>
             <p className="text-gray-300 text-lg max-w-md">You're on a roll. Complete a study session today to keep your {stats.streak}-day streak alive.</p>
           </div>

           <div className="relative z-10 mt-8">
             <button 
               onClick={() => onViewChange('stem')}
               className="px-8 py-4 bg-[#FFA77F] text-[#003C5A] rounded-2xl font-bold text-lg hover:bg-white hover:scale-105 transition-all shadow-lg flex items-center gap-2 w-fit"
             >
               Start Session <ArrowRight size={20} />
             </button>
           </div>
        </div>

        {/* 2. Quick Stats (Span 1 col) */}
        <div className="bg-white rounded-[2.5rem] p-6 shadow-sm border border-white relative overflow-hidden group hover:shadow-md transition-all hover:-translate-y-1">
           <div className="flex flex-col h-full justify-between">
              <div className="w-12 h-12 bg-[#FFF6F3] rounded-2xl flex items-center justify-center text-[#FF6F61] mb-4 group-hover:scale-110 transition-transform">
                <TrendingUp size={24} />
              </div>
              <div>
                <p className="text-[#5D7B8C] text-sm font-bold uppercase tracking-wide">Current Streak</p>
                <p className="text-4xl font-extrabold text-[#003C5A]">{stats.streak} <span className="text-lg text-[#5D7B8C]">days</span></p>
              </div>
           </div>
        </div>

        {/* 3. Time Studied (Span 1 col) */}
        <div className="bg-white rounded-[2.5rem] p-6 shadow-sm border border-white relative overflow-hidden group hover:shadow-md transition-all hover:-translate-y-1">
           <div className="flex flex-col h-full justify-between">
              <div className="w-12 h-12 bg-[#E0F7FA] rounded-2xl flex items-center justify-center text-[#00ACC1] mb-4 group-hover:scale-110 transition-transform">
                <Clock size={24} />
              </div>
              <div>
                <p className="text-[#5D7B8C] text-sm font-bold uppercase tracking-wide">Time Today</p>
                <p className="text-4xl font-extrabold text-[#003C5A]">{stats.minutes} <span className="text-lg text-[#5D7B8C]">min</span></p>
              </div>
           </div>
        </div>

        {/* 4. Tools Grid - STEM Tutor */}
        <div 
          onClick={() => onViewChange('stem')}
          className="bg-white rounded-[2.5rem] p-6 shadow-sm border border-white cursor-pointer hover:shadow-xl hover:-translate-y-1 transition-all group relative overflow-hidden"
        >
           <div className="absolute right-0 top-0 p-6 opacity-10 group-hover:opacity-20 transition-opacity transform translate-x-2 -translate-y-2">
             <Cpu size={80} className="text-[#76C7FF]" />
          </div>
          <div className="w-14 h-14 bg-[#E1F5FE] rounded-2xl flex items-center justify-center text-[#0288D1] mb-6 shadow-inner group-hover:scale-110 transition-transform">
             <Cpu size={28} />
          </div>
          <h3 className="text-xl font-bold text-[#003C5A] mb-1">STEM Tutor</h3>
          <p className="text-sm text-[#5D7B8C]">Math & Logic</p>
        </div>

        {/* 5. Tools Grid - Creative Lab */}
        <div 
          onClick={() => onViewChange('creative')}
          className="bg-white rounded-[2.5rem] p-6 shadow-sm border border-white cursor-pointer hover:shadow-xl hover:-translate-y-1 transition-all group relative overflow-hidden"
        >
           <div className="absolute right-0 top-0 p-6 opacity-10 group-hover:opacity-20 transition-opacity transform translate-x-2 -translate-y-2">
             <Palette size={80} className="text-[#FF6F61]" />
          </div>
          <div className="w-14 h-14 bg-[#FFEBEE] rounded-2xl flex items-center justify-center text-[#D32F2F] mb-6 shadow-inner group-hover:scale-110 transition-transform">
             <Palette size={28} />
          </div>
          <h3 className="text-xl font-bold text-[#003C5A] mb-1">Creative Lab</h3>
          <p className="text-sm text-[#5D7B8C]">Visual Generation</p>
        </div>

        {/* 6. Tools Grid - Notepad */}
        <div 
          onClick={() => onViewChange('notepad')}
          className="bg-white rounded-[2.5rem] p-6 shadow-sm border border-white cursor-pointer hover:shadow-xl hover:-translate-y-1 transition-all group relative overflow-hidden"
        >
           <div className="absolute right-0 top-0 p-6 opacity-10 group-hover:opacity-20 transition-opacity transform translate-x-2 -translate-y-2">
             <NotebookPen size={80} className="text-[#9C27B0]" />
          </div>
          <div className="w-14 h-14 bg-[#F3E5F5] rounded-2xl flex items-center justify-center text-[#7B1FA2] mb-6 shadow-inner group-hover:scale-110 transition-transform">
             <NotebookPen size={28} />
          </div>
          <h3 className="text-xl font-bold text-[#003C5A] mb-1">Notepad</h3>
          <p className="text-sm text-[#5D7B8C]">Quick Notes</p>
        </div>

         {/* 7. Live Tutor Call-to-Action (Span 2 or 3 depending on layout, maybe bottom row) */}
         <div 
           onClick={onStartLive}
           className="md:col-span-2 lg:col-span-2 bg-gradient-to-r from-[#FF6F61] to-[#FFA77F] rounded-[2.5rem] p-8 text-white relative overflow-hidden cursor-pointer hover:shadow-lg hover:scale-[1.01] transition-all flex items-center justify-between group"
         >
            <div className="relative z-10">
              <h3 className="text-2xl font-bold mb-2">Need Help? Ask Live.</h3>
              <p className="text-white/90">Start a real-time voice session with your AI tutor.</p>
            </div>
            <div className="w-16 h-16 bg-white/20 rounded-full flex items-center justify-center backdrop-blur-sm group-hover:bg-white group-hover:text-[#FF6F61] transition-all shadow-inner">
               <Mic size={32} />
            </div>
            {/* Decoration */}
            <div className="absolute -left-10 -bottom-10 w-40 h-40 bg-white/10 rounded-full blur-2xl"></div>
         </div>

      </div>
    </div>
  );
};

// --- STUDY VIEW ---
const StudyView: React.FC<{ user: User }> = ({ user }) => {
  const [isLoading, setIsLoading] = useState(false);
  const [result, setStudyResult] = useState<ProcessedResult | null>(null);
  const [activeTab, setActiveTab] = useState<'text' | 'file' | 'audio'>('text');
  const [textInput, setTextInput] = useState('');
  const [file, setFile] = useState<File | null>(null);
  const [audioBlob, setAudioBlob] = useState<Blob | null>(null);
  const [isPlayingTTS, setIsPlayingTTS] = useState(false);
  const stopAudioRef = useRef<(() => void) | null>(null);

  const handleProcess = async () => {
    if (!file && !audioBlob && !textInput.trim()) return;
    setIsLoading(true);
    setStudyResult(null);
    try {
      // Log Activity
      const title = file ? `Analyzing ${file.name}` : textInput.slice(0, 30) + '...';
      progressService.logActivity(user.id, 'study', title, 'Generated summary and quiz');

      const res = await processStudyMaterial(textInput, file, audioBlob);
      setStudyResult(res);
    } catch (e) {
      console.error(e);
    } finally {
      setIsLoading(false);
    }
  };

  const playSummary = async () => {
    if (!result?.summary) return;
    try {
      if (isPlayingTTS) {
        if (stopAudioRef.current) stopAudioRef.current();
        setIsPlayingTTS(false);
        return;
      }

      setIsPlayingTTS(true);
      const text = result.summary.join('. ');
      
      const { stop } = await playTTS(
        text,
        () => setIsPlayingTTS(true),
        () => setIsPlayingTTS(false)
      );
      stopAudioRef.current = stop;
      
    } catch (e) {
      console.error(e);
      setIsPlayingTTS(false);
    }
  };

  // Cleanup audio on unmount
  useEffect(() => {
    return () => {
      if (stopAudioRef.current) stopAudioRef.current();
    };
  }, []);

  return (
    <div className="h-full flex flex-col">
      <header className="h-20 border-b border-[#003C5A]/5 bg-white/80 backdrop-blur-md flex items-center justify-between px-8 sticky top-0 z-10 animate-fade-in">
        <h2 className="text-xl font-bold text-[#003C5A] flex items-center gap-3">
          <BookOpen className="w-6 h-6 text-[#FF6F61]" /> Study Coach
        </h2>
        <button 
          className="text-sm font-semibold px-5 py-2 rounded-full bg-[#EDEDED] hover:bg-[#E0E0E0] text-[#003C5A] transition-colors"
          onClick={() => { setStudyResult(null); setTextInput(''); setFile(null); }}
        >
          New Session
        </button>
      </header>

      <div className="flex-1 overflow-auto p-8">
        <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-8">
          
          {/* Input Panel */}
          <div className="lg:col-span-4 space-y-6">
            <div className="bg-white rounded-[2rem] border border-white shadow-sm p-6 sticky top-24 animate-fade-in delay-100">
              <div className="flex space-x-1 bg-[#F5E9DE] p-1 rounded-xl mb-6">
                {['text', 'file', 'audio'].map((tab) => (
                  <button
                    key={tab}
                    onClick={() => setActiveTab(tab as any)}
                    className={`flex-1 py-2 text-xs font-bold rounded-lg capitalize transition-all ${
                      activeTab === tab 
                        ? 'bg-white text-[#FF6F61] shadow-md' 
                        : 'text-[#5D7B8C] hover:text-[#003C5A]'
                    }`}
                  >
                    {tab}
                  </button>
                ))}
              </div>

              <div className="min-h-[240px]">
                {activeTab === 'text' && (
                  <textarea
                    className="w-full h-72 p-5 bg-[#FAFAFA] border border-[#EDEDED] rounded-2xl focus:ring-2 focus:ring-[#FFA77F] focus:border-[#FFA77F] outline-none resize-none text-sm leading-relaxed text-[#003C5A] placeholder:text-gray-400 shadow-inner"
                    placeholder="Paste lecture notes or text here..."
                    value={textInput}
                    onChange={(e) => setTextInput(e.target.value)}
                  />
                )}
                {activeTab === 'file' && (
                  <FileUploader onFileSelect={setFile} selectedFile={file} />
                )}
                {activeTab === 'audio' && (
                  <AudioRecorder onAudioRecorded={setAudioBlob} existingAudio={audioBlob} />
                )}
              </div>

              <button
                onClick={handleProcess}
                disabled={isLoading}
                className={`w-full mt-6 py-4 px-4 rounded-xl flex items-center justify-center gap-2 text-white font-bold text-lg transition-all shadow-lg ${
                  isLoading 
                    ? 'bg-gray-400 cursor-not-allowed opacity-70' 
                    : 'peach-gradient hover:shadow-[#FF6F61]/30 hover:scale-[1.02]'
                }`}
              >
                {isLoading ? (
                  <>
                    <RefreshCw className="w-5 h-5 animate-spin" />
                    Analyzing...
                  </>
                ) : (
                  <>
                    <Sparkles className="w-5 h-5" />
                    Process Material
                  </>
                )}
              </button>
            </div>
          </div>

          {/* Output Panel */}
          <div className="lg:col-span-8 space-y-8">
             {!result && !isLoading && (
              <div className="flex flex-col items-center justify-center h-[500px] text-[#5D7B8C] border-2 border-dashed border-[#D1C4B5] rounded-[2.5rem] bg-white/50 animate-fade-in delay-200">
                <BookOpen className="w-16 h-16 mb-4 opacity-20 text-[#003C5A]" />
                <p className="text-lg font-medium">Upload material to generate study aids</p>
              </div>
            )}
            
            {result && (
              <>
                <div className="bg-white rounded-[2.5rem] border border-white shadow-sm p-10 animate-fade-in relative overflow-hidden">
                   <div className="absolute top-0 left-0 w-1 h-full bg-gradient-to-b from-[#FFA77F] to-[#FF6F61]"></div>
                   <div className="flex justify-between items-center mb-8">
                     <h3 className="text-2xl font-bold text-[#003C5A] flex items-center gap-3">
                       <FileText className="w-8 h-8 text-[#FF6F61]" /> Summary
                     </h3>
                     <button 
                       onClick={playSummary}
                       className={`flex items-center gap-2 px-4 py-2 rounded-full text-sm font-bold transition-colors ${
                         isPlayingTTS 
                           ? 'bg-[#FF6F61] text-white shadow-lg'
                           : 'bg-[#F5E9DE] text-[#003C5A] hover:bg-[#FFA77F] hover:text-white'
                       }`}
                     >
                       {isPlayingTTS ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Volume2 className="w-4 h-4" />}
                       {isPlayingTTS ? 'Stop Audio' : 'Read Aloud'}
                     </button>
                   </div>
                   <ul className="space-y-4">
                      {result.summary.map((point, i) => (
                        <li key={i} className="flex items-start gap-4 text-[#003C5A] leading-relaxed text-lg group">
                          <span className="mt-2.5 w-2 h-2 bg-[#FFA77F] rounded-full flex-shrink-0" />
                          <span>{point}</span>
                        </li>
                      ))}
                   </ul>
                </div>

                <div className="grid grid-cols-1 gap-8">
                  <div className="bg-white rounded-[2.5rem] border border-white shadow-sm p-10 animate-fade-in delay-100">
                    <h3 className="text-2xl font-bold text-[#003C5A] mb-8 flex items-center gap-3">
                       <ImageIcon className="w-8 h-8 text-[#76C7FF]" /> Concept Map
                    </h3>
                    <div className="h-[500px] bg-[#F5E9DE] rounded-3xl overflow-hidden relative shadow-inner border border-[#D1C4B5]">
                      <MindMap data={result.mindMap} />
                    </div>
                  </div>

                  <div className="bg-white rounded-[2.5rem] border border-white shadow-sm p-10 animate-fade-in delay-200">
                    <h3 className="text-2xl font-bold text-[#003C5A] mb-8 flex items-center gap-3">
                       <CheckCircle className="w-8 h-8 text-[#4CAF50]" /> Quiz
                    </h3>
                    <Quiz questions={result.quiz.questions} />
                  </div>
                </div>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

// --- STEM VIEW (SPLIT SCREEN) ---
const StemView: React.FC<{ user: User }> = ({ user }) => {
  const [question, setQuestion] = useState('');
  const [difficulty, setDifficulty] = useState<DifficultyLevel>('Intermediate');
  const [file, setFile] = useState<File | null>(null);
  const [userAnswer, setUserAnswer] = useState('');
  const [result, setResult] = useState<StemResult | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const handleSolve = async () => {
    if (!question.trim()) return;
    setIsLoading(true);
    setResult(null);
    try {
      // Log Activity
      progressService.logActivity(user.id, 'stem', `Solving: ${question.slice(0, 20)}...`, `Difficulty: ${difficulty}`);

      const res = await solveStemProblem(question, difficulty, file, userAnswer.trim() || undefined);
      setResult(res);
    } catch (e) {
      console.error(e);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="h-full flex flex-col bg-[#F5E9DE]">
      {/* Stem Header */}
      <header className="h-16 border-b border-[#003C5A]/10 flex items-center justify-between px-6 bg-white/90 backdrop-blur sticky top-0 z-20 shadow-sm animate-fade-in">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-[#003C5A] flex items-center justify-center text-white shadow-lg">
             <Cpu className="w-5 h-5" />
          </div>
          <span className="font-bold text-lg text-[#003C5A] tracking-wide">STEM Tutor</span>
        </div>
        <div className="flex items-center gap-4">
           {difficulty === 'Advanced' && (
             <div className="flex items-center gap-1 text-[10px] font-bold text-purple-600 bg-purple-100 px-2 py-1 rounded border border-purple-200">
               <Brain size={12} /> THINKING MODE
             </div>
           )}
           <span className="text-[10px] font-extrabold text-[#5D7B8C] uppercase tracking-widest">Difficulty</span>
           <div className="relative">
             <select 
               value={difficulty}
               onChange={(e) => setDifficulty(e.target.value as DifficultyLevel)}
               className="appearance-none pl-3 pr-8 py-1.5 text-sm border border-[#D1C4B5] bg-white rounded-lg font-bold text-[#FF6F61] focus:ring-1 focus:ring-[#FF6F61] cursor-pointer hover:bg-[#F9F9F9] outline-none transition-all"
             >
               <option value="Beginner">Beginner</option>
               <option value="Intermediate">Intermediate</option>
               <option value="Advanced">Advanced (Reasoning)</option>
             </select>
             <ChevronRight className="absolute right-2 top-1/2 -translate-x-1/2 w-3.5 h-3.5 text-[#5D7B8C] pointer-events-none rotate-90" />
           </div>
        </div>
      </header>

      {/* Split Layout */}
      <div className="flex-1 flex overflow-hidden">
        
        {/* LEFT: Chat / Input Area */}
        <div className="w-[450px] border-r border-[#D1C4B5] bg-white flex flex-col z-10 animate-fade-in delay-100">
          <div className="flex-1 overflow-y-auto p-6 space-y-6">
             {/* Chat Bubble Instruction */}
             <div className="flex gap-4 animate-fade-in">
               <div className="w-10 h-10 rounded-full bg-[#003C5A] flex items-center justify-center flex-shrink-0 shadow-lg text-white mt-1">
                 <SmartStudyLogo className="w-6 h-6" />
               </div>
               <div className="bg-[#F5E9DE] p-4 rounded-2xl rounded-tl-none text-sm text-[#003C5A] leading-relaxed shadow-sm">
                 <p className="font-bold mb-1">Ready to learn.</p>
                 I can explain concepts step-by-step or simulate code. Use 'Advanced' difficulty for deep reasoning.
               </div>
             </div>

             {/* User Input Form */}
             <div className="space-y-4">
                <div className="bg-[#FAFAFA] p-5 rounded-2xl border border-[#EDEDED] hover:border-[#FFA77F] transition-colors shadow-inner">
                   <label className="block text-xs font-bold text-[#FF6F61] mb-3 uppercase tracking-widest flex items-center gap-2">
                     <MessageSquare size={14} /> Problem Statement
                   </label>
                   <textarea
                     value={question}
                     onChange={(e) => setQuestion(e.target.value)}
                     className="w-full h-32 p-3 bg-white border border-[#EDEDED] rounded-xl text-sm focus:ring-1 focus:ring-[#FF6F61] outline-none resize-none transition-all placeholder:text-gray-400 text-[#003C5A]"
                     placeholder="Type a math problem, physics question, or coding task..."
                   />
                   <div className="mt-4">
                     <FileUploader onFileSelect={setFile} selectedFile={file} compact />
                   </div>
                </div>

                <div className="bg-[#FAFAFA] p-5 rounded-2xl border border-[#EDEDED] hover:border-[#76C7FF] transition-colors shadow-inner">
                   <label className="block text-xs font-bold text-[#76C7FF] mb-3 uppercase tracking-widest flex items-center gap-2">
                     <CheckCircle size={14} /> Verify Solution (Optional)
                   </label>
                   <textarea
                     value={userAnswer}
                     onChange={(e) => setUserAnswer(e.target.value)}
                     className="w-full h-20 p-3 bg-white border border-[#EDEDED] rounded-xl text-sm focus:ring-1 focus:ring-[#76C7FF] outline-none resize-none placeholder:text-gray-400 text-[#003C5A]"
                     placeholder="Enter your answer to check it..."
                   />
                </div>
             </div>
          </div>

          <div className="p-6 bg-white border-t border-[#EDEDED]">
            <button
              onClick={handleSolve}
              disabled={isLoading || !question.trim()}
              className={`w-full py-3.5 rounded-xl font-bold flex items-center justify-center gap-3 transition-all text-sm uppercase tracking-wider shadow-lg ${
                isLoading || !question.trim()
                  ? 'bg-gray-100 text-gray-400 cursor-not-allowed'
                  : 'peach-gradient text-white hover:scale-[1.02] hover:shadow-xl'
              }`}
            >
              {isLoading ? <RefreshCw className="animate-spin w-5 h-5" /> : <Send className="w-5 h-5" />}
              {isLoading ? 'Thinking...' : userAnswer ? 'Verify Answer' : 'Solve Problem'}
            </button>
          </div>
        </div>

        {/* RIGHT: Dynamic Workspace */}
        <div className="flex-1 overflow-y-auto bg-[#F5E9DE] p-8 relative animate-fade-in delay-200">
           {!result && (
             <div className="absolute inset-0 flex flex-col items-center justify-center text-[#5D7B8C] pointer-events-none opacity-40">
               <Cpu className="w-24 h-24 mb-6" />
               <p className="text-2xl font-bold">Workspace Empty</p>
             </div>
           )}

           {/* Solution View */}
           {result?.type === 'solution' && (
             <div className="max-w-4xl mx-auto space-y-10 animate-fade-in pb-20">
               
               {/* Concept Visual (Top Priority) */}
               {result.diagramUrl && (
                 <div className="bg-white p-2 rounded-3xl shadow-xl border border-white">
                   <img src={result.diagramUrl} alt="Generated Visual" className="w-full h-[350px] object-contain rounded-2xl bg-[#F5E9DE]" />
                 </div>
               )}

               {/* Reasoning Steps */}
               <div>
                 <h3 className="text-xl font-bold text-[#003C5A] mb-6 flex items-center gap-3 border-b border-[#003C5A]/10 pb-4">
                   <Layers className="w-6 h-6 text-[#FF6F61]" /> Analysis & Reasoning
                 </h3>
                 <div className="space-y-6">
                   {result.steps?.map((step, idx) => (
                     <div key={idx} className="bg-white p-6 rounded-2xl border border-white shadow-sm relative group hover:shadow-md transition-all">
                       <div className="absolute -left-3 top-6 w-8 h-8 rounded-lg bg-[#003C5A] text-white flex items-center justify-center font-bold text-sm shadow-md">
                         {step.stepNumber}
                       </div>
                       <div className="pl-8">
                         <p className="text-lg font-bold text-[#003C5A] mb-2">{step.explanation}</p>
                         <p className="text-[#5D7B8C] text-base mb-4 leading-relaxed border-l-2 border-[#EDEDED] pl-4">{step.reasoning}</p>
                         
                         <div className="flex flex-wrap gap-3">
                            {step.commonMistake && (
                              <div className="inline-flex items-center gap-2 px-3 py-1.5 bg-red-50 text-[#F44336] text-xs font-bold rounded-lg border border-red-100">
                                <AlertTriangle className="w-3.5 h-3.5" /> Avoid: {step.commonMistake}
                              </div>
                            )}
                            {step.tip && (
                              <div className="inline-flex items-center gap-2 px-3 py-1.5 bg-amber-50 text-[#FFC107] text-xs font-bold rounded-lg border border-amber-100">
                                <Lightbulb className="w-3.5 h-3.5" /> Tip: {step.tip}
                              </div>
                            )}
                         </div>
                       </div>
                     </div>
                   ))}
                 </div>
               </div>

               {/* Code Simulation */}
               {result.codeSimulation && (
                 <div className="rounded-2xl overflow-hidden shadow-xl border border-[#D1C4B5] bg-[#0A0F14] mt-8">
                   <div className="bg-[#2A2F33] px-5 py-3 border-b border-gray-700 flex justify-between items-center">
                     <span className="text-xs font-mono text-[#76C7FF] flex items-center gap-2 font-bold uppercase tracking-wider">
                       <Code className="w-4 h-4" /> {result.codeSimulation.language}
                     </span>
                     <div className="flex gap-1.5">
                       <div className="w-2.5 h-2.5 rounded-full bg-red-500"></div>
                       <div className="w-2.5 h-2.5 rounded-full bg-yellow-500"></div>
                       <div className="w-2.5 h-2.5 rounded-full bg-green-500"></div>
                     </div>
                   </div>
                   <div className="p-6 font-mono text-sm text-gray-300 overflow-x-auto bg-[#0A0F14] scrollbar-hide">
                     <pre>{result.codeSimulation.code}</pre>
                   </div>
                   <div className="bg-black/30 p-4 border-t border-gray-800 font-mono text-sm flex items-start gap-3">
                     <span className="text-[#4CAF50] font-bold">➜</span>
                     <span className="text-white font-semibold">{result.codeSimulation.output}</span>
                   </div>
                 </div>
               )}

               {/* Final Answer */}
               <div className="peach-gradient p-[2px] rounded-2xl shadow-xl">
                 <div className="bg-white rounded-[14px] p-8 text-center backdrop-blur-xl">
                    <p className="text-xs font-extrabold text-[#FF6F61] uppercase tracking-[0.2em] mb-3">Computed Result</p>
                    <p className="text-3xl font-bold text-[#003C5A] tracking-tight">{result.finalAnswer}</p>
                 </div>
               </div>
             </div>
           )}

           {/* Feedback View */}
           {result?.type === 'feedback' && result.feedback && (
             <div className="max-w-3xl mx-auto mt-12 animate-fade-in">
               <div className={`p-10 rounded-[2.5rem] border text-center relative overflow-hidden bg-white shadow-xl ${
                 result.feedback.isCorrect 
                   ? 'border-[#4CAF50]/30' 
                   : 'border-[#F44336]/30'
               }`}>
                 <div className={`mx-auto w-24 h-24 rounded-full flex items-center justify-center mb-6 shadow-md relative z-10 ${
                   result.feedback.isCorrect ? 'bg-[#4CAF50]/10 text-[#4CAF50]' : 'bg-[#F44336]/10 text-[#F44336]'
                 }`}>
                   {result.feedback.isCorrect ? <CheckCircle size={48} /> : <AlertTriangle size={48} />}
                 </div>
                 
                 <h2 className="text-4xl font-bold mb-4 text-[#003C5A] tracking-tight relative z-10">
                   {result.feedback.isCorrect ? 'Correct Solution' : 'Incorrect Solution'}
                 </h2>
                 <p className="text-lg mb-8 text-[#5D7B8C] font-medium max-w-2xl mx-auto relative z-10">{result.feedback.feedbackText}</p>

                 {!result.feedback.isCorrect && (
                   <div className="text-left bg-[#F9F9F9] rounded-2xl p-6 space-y-4 border border-[#EDEDED] max-w-lg mx-auto relative z-10">
                      {result.feedback.hint && (
                        <div>
                          <p className="text-[10px] font-extrabold uppercase text-[#FFC107] mb-1 tracking-wider">Hint</p>
                          <p className="text-[#003C5A] text-sm">{result.feedback.hint}</p>
                        </div>
                      )}
                      {result.feedback.correctAnswer && (
                        <div>
                          <p className="text-[10px] font-extrabold uppercase text-[#4CAF50] mb-1 tracking-wider">Correct Answer</p>
                          <p className="font-mono text-lg text-[#003C5A] font-bold">{result.feedback.correctAnswer}</p>
                        </div>
                      )}
                   </div>
                 )}
               </div>
             </div>
           )}

        </div>
      </div>
    </div>
  );
};

export default App;
