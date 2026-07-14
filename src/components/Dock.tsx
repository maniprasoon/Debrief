import React, { useState } from 'react';
import { useApp, PageType } from '../context/AppContext';
import {
  LayoutDashboard,
  MessageSquareText,
  Network,
  Lightbulb,
  Cpu,
  CreditCard,
  User,
  Settings,
  HelpCircle,
  LogOut,
  Sparkles
} from 'lucide-react';

interface DockItem {
  id: PageType;
  label: string;
  icon: React.ComponentType<any>;
  glowColor: string;
}

export const Dock: React.FC = () => {
  const { currentPage, navigate, isProUser, logoutUser } = useApp();
  const [hoveredId, setHoveredId] = useState<PageType | null>(null);

  const items: DockItem[] = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard, glowColor: 'rgba(79, 141, 255, 0.5)' },
    { id: 'interviews', label: 'Interviews', icon: MessageSquareText, glowColor: 'rgba(93, 224, 255, 0.5)' },
    { id: 'knowledge-graph', label: 'Knowledge Graph', icon: Network, glowColor: 'rgba(127, 92, 255, 0.5)' },
    { id: 'concepts', label: 'Concepts', icon: Lightbulb, glowColor: 'rgba(251, 191, 36, 0.5)' },
    { id: 'analytics', label: 'Analytics', icon: Cpu, glowColor: 'rgba(16, 185, 129, 0.5)' },
    { id: 'billing', label: 'Billing', icon: CreditCard, glowColor: 'rgba(236, 72, 153, 0.5)' },
    { id: 'profile', label: 'Profile', icon: User, glowColor: 'rgba(99, 102, 241, 0.5)' },
    { id: 'settings', label: 'Settings', icon: Settings, glowColor: 'rgba(107, 114, 128, 0.5)' },
    { id: 'help', label: 'Help', icon: HelpCircle, glowColor: 'rgba(59, 130, 246, 0.5)' },
  ];

  // Do not render the navigation dock on auth pages or landing page
  const hideDockPages: PageType[] = ['landing', 'login', 'signup', 'forgot-password', 'verification'];
  if (hideDockPages.includes(currentPage)) {
    return null;
  }

  return (
    <div className="fixed bottom-8 left-1/2 -translate-x-1/2 z-50 px-4 w-full max-w-fit">
      <div 
        id="dock-nav"
        className="flex items-center py-2 px-3 sm:px-5 bg-white/5 border border-white/10 backdrop-blur-2xl rounded-full shadow-[0_20px_50px_rgba(0,0,0,0.5)] justify-center gap-1.5 sm:gap-3 transition-all duration-300 hover:border-white/20"
      >
        {items.map((item) => {
          const Icon = item.icon;
          const isActive = currentPage === item.id || 
            (item.id === 'interviews' && currentPage === 'interview-detail') ||
            (item.id === 'concepts' && currentPage === 'concept-detail');
          const isHovered = hoveredId === item.id;

          return (
            <button
              key={item.id}
              onClick={() => navigate(item.id)}
              onMouseEnter={() => setHoveredId(item.id)}
              onMouseLeave={() => setHoveredId(null)}
              className={`relative group p-2.5 sm:p-3 transition-all duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] flex items-center justify-center focus:outline-none focus:ring-2 focus:ring-glow-blue/40 border ${
                isActive 
                  ? 'bg-indigo-600/25 border-indigo-500/40 text-white rounded-full shadow-[0_0_15px_rgba(127,92,255,0.25)]' 
                  : 'bg-transparent border-transparent text-slate-400 hover:text-white rounded-2xl'
              }`}
              style={{
                transform: isHovered ? 'scale(1.15) translateY(-6px)' : 'scale(1) translateY(0)',
              }}
              aria-label={item.label}
            >
              {/* Core Glow when active */}
              {isActive && (
                <div 
                  className="absolute inset-0.5 rounded-xl -z-10 animate-pulse"
                  style={{
                    background: `radial-gradient(circle, ${item.glowColor} 0%, rgba(0,0,0,0) 70%)`,
                    filter: 'blur(4px)'
                  }}
                />
              )}

              {/* Icon component */}
              <Icon
                className={`w-5 h-5 sm:w-5.5 sm:h-5.5 transition-all duration-300 ${
                  isActive 
                    ? 'text-white drop-shadow-[0_0_8px_rgba(255,255,255,0.5)]' 
                    : 'text-gray-400 group-hover:text-white'
                }`}
              />

              {/* Dynamic tooltips and labels expanding upward */}
              <div
                className={`absolute bottom-14 left-1/2 -translate-x-1/2 px-2.5 py-1.5 rounded-lg bg-black/85 border border-white/10 text-xs text-white whitespace-nowrap pointer-events-none transition-all duration-200 shadow-xl ${
                  isHovered ? 'opacity-100 scale-100 translate-y-0' : 'opacity-0 scale-95 translate-y-2'
                }`}
              >
                <div className="font-medium tracking-wide flex items-center gap-1">
                  {item.label}
                  {item.id === 'knowledge-graph' && isProUser && (
                    <Sparkles className="w-3 h-3 text-glow-cyan animate-pulse" />
                  )}
                </div>
                {/* Arrow pointing down */}
                <div className="absolute top-full left-1/2 -translate-x-1/2 border-4 border-transparent border-t-black/85" />
              </div>


            </button>
          );
        })}

        {/* Divider line before action button */}
        <div className="w-[1px] h-6 bg-white/10 mx-1 hidden sm:block" />

        {/* Home/Exit button */}
        <button
          onClick={async () => {
            await logoutUser();
          }}
          onMouseEnter={() => setHoveredId('landing')}
          onMouseLeave={() => setHoveredId(null)}
          className="relative group p-2.5 sm:p-3 rounded-2xl transition-all duration-300 flex items-center justify-center text-red-400 hover:text-red-300 focus:outline-none cursor-pointer"
          style={{
            transform: hoveredId === 'landing' ? 'scale(1.1) translateY(-4px)' : 'scale(1) translateY(0)'
          }}
          aria-label="Exit App / Sign Out"
        >
          <LogOut className="w-5 h-5" />
          <div
            className={`absolute bottom-14 left-1/2 -translate-x-1/2 px-2.5 py-1.5 rounded-lg bg-black/85 border border-white/10 text-xs text-white whitespace-nowrap pointer-events-none transition-all duration-200 shadow-xl ${
              hoveredId === 'landing' ? 'opacity-100 scale-100' : 'opacity-0 scale-95'
            }`}
          >
            <span className="font-medium">Sign Out</span>
            <div className="absolute top-full left-1/2 -translate-x-1/2 border-4 border-transparent border-t-black/85" />
          </div>
        </button>
      </div>
    </div>
  );
};
