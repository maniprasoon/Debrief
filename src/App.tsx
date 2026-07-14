import React, { useEffect } from 'react';
import { AppProvider, useApp } from './context/AppContext';
import { NeuralBackground } from './components/NeuralBackground';
import ErrorBoundary from './components/ErrorBoundary';
import { Dock } from './components/Dock';
import { Toast } from './components/Toast';
import { motion, AnimatePresence } from 'motion/react';
import {
  LandingPageView,
  LoginView,
  SignupView,
  ForgotPasswordView,
  EmailVerificationView,
  DashboardView,
  InterviewsListView,
  InterviewDetailView,
  ConceptsListView,
  ConceptDetailView,
  AnalyticsView,
  BillingView,
  ProfileView,
  SettingsView,
  HelpView,
  PaymentCheckoutView,
  BrandLogo
} from './components/PageViews';
import { InteractiveGraph } from './components/InteractiveGraph';
import { ProcessingView } from './components/ProcessingView';
import { Sparkles, RefreshCw, AlertTriangle, ArrowLeft } from 'lucide-react';

const AppContent: React.FC = () => {
  const { currentPage, processingState, showToast, navigate, isLoggedIn, isAuthLoading, setSelectedPlan, userProfile } = useApp();

  const publicPages = ['landing', 'login', 'signup', 'forgot-password', 'verification', 'pricing'];

  useEffect(() => {
    console.log(`[App Guard Check] isAuthLoading: ${isAuthLoading}, isLoggedIn: ${isLoggedIn}, currentPage: ${currentPage}`);
    if (!isAuthLoading && !isLoggedIn && !publicPages.includes(currentPage)) {
      console.log(`[App Guard Redirect] Redirecting to landing. Current: ${currentPage}`);
      showToast('Authentication required. Connecting to secure node...', 'info');
      navigate('landing');
    }
  }, [isLoggedIn, isAuthLoading, currentPage]);

  // Custom global toast listeners to communicate between components
  useEffect(() => {
    const handleToastEvent = (e: any) => {
      if (e.detail) {
        showToast(e.detail.text, e.detail.type);
      }
    };
    window.addEventListener('show-toast', handleToastEvent);
    return () => window.removeEventListener('show-toast', handleToastEvent);
  }, [showToast]);

  // Global runtime error handlers — surfaces uncaught errors as toasts
  useEffect(() => {
    const onError = (message: any, source?: any, lineno?: any, colno?: any, error?: any) => {
      console.error('Global onerror:', message, source, lineno, colno, error);
      showToast((error && error.message) || String(message || 'Unknown error'), 'error');
      return false;
    };
    const onUnhandled = (e: any) => {
      console.error('Unhandled promise rejection:', e);
      showToast((e && e.reason && e.reason.message) || 'Unhandled promise rejection', 'error');
    };
    window.addEventListener('error', onError as any);
    window.addEventListener('unhandledrejection', onUnhandled as any);
    return () => {
      window.removeEventListener('error', onError as any);
      window.removeEventListener('unhandledrejection', onUnhandled as any);
    };
  }, [showToast]);

  // Page Routing block
  const renderActivePage = () => {
    if (isAuthLoading) {
      return (
        <div className="w-full min-h-screen bg-slate-950 flex flex-col items-center justify-center relative">
          <div className="relative z-10 flex flex-col items-center gap-4">
            <div className="w-16 h-16 rounded-full border-4 border-indigo-500/20 border-t-glow-blue animate-spin" />
            <div className="flex flex-col items-center gap-1.5 mt-2">
              <span className="font-display font-extrabold text-white tracking-widest text-lg">DEBRIEF NEURAL SYNAPSE</span>
              <span className="text-[10px] font-mono text-slate-500 uppercase tracking-wider animate-pulse">Syncing active session nodes...</span>
            </div>
          </div>
        </div>
      );
    }

    // If upload is in processing stage, force render the processing pipeline view
    if (processingState.status === 'uploading' || processingState.status === 'processing') {
      return <ProcessingView />;
    }

    switch (currentPage) {
      case 'landing':
        return <LandingPageView />;
      case 'login':
        return <LoginView />;
      case 'signup':
        return <SignupView />;
      case 'forgot-password':
        return <ForgotPasswordView />;
      case 'verification':
        return <EmailVerificationView />;
      case 'dashboard':
        return <DashboardView />;
      case 'interviews':
        return <InterviewsListView />;
      case 'interview-detail':
        return <InterviewDetailView />;
      case 'knowledge-graph':
        return (
          <div className="w-full max-w-[96%] xl:max-w-[98%] mx-auto px-6 py-8 flex flex-col gap-4 h-[calc(100vh-140px)] animate-in fade-in slide-in-from-bottom-4 duration-500 pb-28">
            <div>
              <h1 className="text-2xl font-display font-extrabold text-white tracking-tight">Unified Semantic net</h1>
              <p className="text-xs text-slate-400">Navigate your target customers' minds. Click and drag nodes, zoom camera or pan coordinates.</p>
            </div>
            <div className="flex-grow min-h-0 relative">
              <InteractiveGraph />
            </div>
          </div>
        );
      case 'concepts':
        return <ConceptsListView />;
      case 'concept-detail':
        return <ConceptDetailView />;
      case 'analytics':
        return <AnalyticsView />;
      case 'billing':
        return <BillingView />;
      case 'profile':
        return <ProfileView />;
      case 'settings':
        return (
          <div className="flex flex-col gap-6">
            <SettingsView />
            {/* Added demonstration toggle options for diagnostic Empty/Error states */}
            <div className="w-full max-w-[96%] xl:max-w-[98%] mx-auto px-6 pb-20 flex flex-col gap-4">
              <h3 className="font-display font-bold text-sm text-indigo-400 uppercase tracking-wider">
                System Diagnostics & Simulations
              </h3>
              <p className="text-xs text-slate-400 leading-relaxed">
                Simulate platform states and test similarity threshold boundaries:
              </p>
              <div className="flex flex-wrap gap-3">
                <button
                  onClick={() => navigate('empty-state-demo')}
                  className="px-4 py-2 border border-white/5 bg-slate-900/50 hover:bg-slate-900 text-xs font-semibold text-slate-300 rounded-xl cursor-pointer"
                >
                  Show Ingestion Empty State
                </button>
                <button
                  onClick={() => showToast('CRITICAL_VEC_STITCH_ERR: Similarity resolution threshold failed. Retrying neural align...', 'error')}
                  className="px-4 py-2 border border-red-500/20 bg-red-950/20 hover:bg-red-950/40 text-xs font-semibold text-red-300 rounded-xl flex items-center gap-1.5 cursor-pointer"
                >
                  <AlertTriangle className="w-3.5 h-3.5" />
                  <span>Simulate Neural Ingestion Error</span>
                </button>
              </div>
            </div>
          </div>
        );
      case 'help':
        return <HelpView />;
      case 'payment-checkout':
        return <PaymentCheckoutView />;
      
      // Demonstrative Empty State View
      case 'empty-state-demo':
        return (
          <div className="w-full max-w-xl mx-auto py-16 px-6 text-center flex flex-col items-center justify-center gap-6 animate-in fade-in duration-300 pb-28">
            <div className="relative w-28 h-28 rounded-full border border-white/5 bg-slate-900/30 flex items-center justify-center text-glow-cyan animate-pulse">
              <Sparkles className="w-10 h-10" />
            </div>
            <div>
              <h2 className="text-xl font-display font-bold text-white tracking-tight">Paste your first interview</h2>
              <p className="text-xs text-slate-400 max-w-sm mx-auto leading-relaxed mt-2">
                Your neural database is currently clear. Initialize our ingestion portal to translocate raw customer interviews into high-density conceptual nodes.
              </p>
            </div>
            <button
              onClick={() => navigate('interviews')}
              className="px-5 py-2.5 bg-gradient-to-r from-glow-blue to-glow-purple text-xs font-bold text-white rounded-xl shadow-lg"
            >
              Open Ingestion Portal
            </button>
            <button
              onClick={() => navigate('dashboard')}
              className="text-xs text-slate-500 hover:text-white transition-all underline"
            >
              Cancel and return
            </button>
          </div>
        );

      case 'pricing':
        return (
          <div className="w-full max-w-[96%] xl:max-w-[98%] mx-auto px-6 py-8 flex flex-col gap-6 animate-in fade-in slide-in-from-bottom-4 duration-500 pb-28">
            <button
              onClick={() => navigate('landing')}
              className="text-[10px] font-mono text-slate-500 hover:text-white uppercase tracking-wider self-start flex items-center gap-1 mb-1 cursor-pointer"
            >
              ← Back to landing
            </button>
            <div className="border-b border-white/5 pb-4">
              <h1 className="text-2xl font-display font-extrabold text-white tracking-tight">Pricing Paradigms</h1>
              <p className="text-xs text-slate-400">Inspect full capabilities across standard sandbox and continuous synthesizer pro tiers.</p>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-stretch mt-6 w-full max-w-4xl mx-auto">
              {/* Sandbox */}
              <div className="glass-panel p-6 rounded-3xl border-white/5 flex flex-col justify-between bg-slate-950/20">
                <div>
                  <span className="text-slate-500 text-[10px] font-mono uppercase">Developer sandbox</span>
                  <h3 className="text-lg font-display font-bold text-white mt-1">Sandbox Plan</h3>
                  <p className="text-2xl font-display font-bold text-white mt-4">₹0 <span className="text-xs text-slate-500 font-mono">/ mo</span></p>
                  <p className="text-xs text-slate-400 mt-2 leading-relaxed">
                    Map up to 3 raw customer interview transcripts securely. Includes basic graph.
                  </p>
                  <ul className="text-[11px] text-slate-500 mt-4 space-y-2 border-t border-white/5 pt-4">
                    <li>• 3 Customer Interviews</li>
                    <li>• Interactive Knowledge Graph (Basic)</li>
                    <li>• 3 Core Concept Extractions</li>
                  </ul>
                </div>
                <button
                  onClick={() => {
                    if (isLoggedIn) {
                      navigate('dashboard');
                    } else {
                      showToast('Please sign up or log in first.', 'info');
                      navigate('signup');
                    }
                  }}
                  className="mt-8 w-full py-2 bg-slate-900 border border-white/5 text-xs text-white font-semibold rounded-xl hover:bg-slate-800 cursor-pointer"
                >
                  Boot Free Workspace
                </button>
              </div>

              {/* Pro */}
              <div className="glass-panel p-6 rounded-3xl border-glow-blue/30 bg-[#070b1a]/80 flex flex-col justify-between shadow-[0_0_20px_rgba(79,141,255,0.15)] relative overflow-hidden">
                <div className="absolute top-3 right-3 bg-indigo-600/30 text-indigo-300 border border-indigo-500/30 text-[9px] font-mono uppercase px-2 py-0.5 rounded-full animate-pulse">
                  Most Popular
                </div>
                <div>
                  <span className="text-glow-cyan text-[10px] font-mono uppercase font-semibold">Continuous brain</span>
                  <h3 className="text-lg font-display font-bold text-glow-blue mt-1">Synthesizer Pro</h3>
                  <p className="text-2xl font-display font-bold text-white mt-4">₹2,000 <span className="text-xs text-slate-500 font-mono">/ mo</span></p>
                  <p className="text-xs text-slate-300 mt-2 leading-relaxed">
                    Unlock unlimited uploads, high-fidelity 3D clusters, and workflow syncing hooks.
                  </p>
                  <ul className="text-[11px] text-slate-400 mt-4 space-y-2 border-t border-white/5 pt-4">
                    <li>• Unlimited Customer Interviews</li>
                    <li>• Advanced 3D Knowledge Graph</li>
                    <li>• Automatic workflow syncing</li>
                    <li>• Full History Backups</li>
                  </ul>
                </div>
                <button
                  onClick={() => {
                    setSelectedPlan({
                      name: 'Synthesizer Pro',
                      price: 2000,
                      interval: 'month'
                    });
                    if (isLoggedIn) {
                      navigate('payment-checkout');
                    } else {
                      showToast('Please sign up or log in first to purchase Synthesizer Pro.', 'info');
                      navigate('signup');
                    }
                  }}
                  className="mt-8 w-full py-2.5 bg-gradient-to-r from-glow-blue to-glow-purple text-xs text-white font-bold rounded-xl hover:opacity-90 cursor-pointer"
                >
                  Activate Pro Mode
                </button>
              </div>
            </div>
          </div>
        );

      default:
        // 404 - Lost in Knowledge Graph
        return (
          <div className="w-full max-w-xl mx-auto py-20 px-6 text-center flex flex-col items-center justify-center gap-6 animate-in fade-in duration-300">
            <div className="relative w-28 h-28 rounded-full border border-red-500/10 bg-red-950/10 flex items-center justify-center text-red-500">
              <AlertTriangle className="w-10 h-10 animate-bounce" />
            </div>
            <div>
              <h2 className="text-xl font-display font-bold text-white tracking-tight">Lost in the Knowledge Graph</h2>
              <p className="text-xs text-slate-400 max-w-sm mx-auto leading-relaxed mt-2">
                The coordinates you specified resolved outside our current semantic clusters bounds. Let's return you back to central telemetry dashboards safely.
              </p>
            </div>
            <button
              onClick={() => navigate('dashboard')}
              className="px-5 py-2.5 bg-gradient-to-r from-glow-blue to-glow-purple text-xs font-bold text-white rounded-xl shadow-lg cursor-pointer"
            >
              Return Home Node
            </button>
          </div>
        );
    }
  };

  const hideHeaderPages: string[] = ['landing', 'login', 'signup', 'forgot-password', 'verification'];
  const showHeader = !hideHeaderPages.includes(currentPage) && processingState.status !== 'uploading' && processingState.status !== 'processing';

  return (
    <div className="relative min-h-screen pb-16">
      {/* 60 FPS Animated Background Canvas */}
      <NeuralBackground />

      {/* Persistent Immersive UI Header */}
      {showHeader && (
        <header className="relative z-20 flex justify-between items-center px-6 md:px-12 py-6 max-w-[96%] xl:max-w-[98%] mx-auto w-full animate-in fade-in duration-500">
          <div className="flex items-center gap-3 cursor-pointer" onClick={() => navigate('dashboard')}>
            <BrandLogo size="w-10 h-10" />
            <span className="text-xl sm:text-2xl font-bold tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-white to-slate-400 font-display">Debrief</span>
          </div>
          <div className="flex items-center gap-4 sm:gap-6">
            <div className="px-3.5 py-1.5 rounded-full border border-white/10 bg-white/5 backdrop-blur-md flex items-center gap-2">
              <div className="w-1.5 h-1.5 rounded-full bg-green-400 animate-pulse"></div>
              <span className="text-[10px] sm:text-xs font-medium uppercase tracking-widest text-slate-400 font-mono">Neural Link Active</span>
            </div>
            <div className="w-10 h-10 rounded-full border-2 border-indigo-500/30 p-0.5 flex items-center justify-center bg-slate-900 cursor-pointer overflow-hidden" onClick={() => navigate('profile')}>
              {userProfile?.avatar ? (
                <img src={userProfile.avatar} alt={userProfile.name} className="w-full h-full rounded-full object-cover" referrerPolicy="no-referrer" />
              ) : (
                <div className="w-full h-full rounded-full bg-slate-800 flex items-center justify-center font-display font-bold text-xs text-indigo-300">
                  {userProfile?.name?.slice(0, 2).toUpperCase() || 'AR'}
                </div>
              )}
            </div>
          </div>
        </header>
      )}

      {/* Main Core View Area with smooth Framer Motion transitions */}
      <main className="relative z-10 w-full min-h-screen flex flex-col justify-between">
        <AnimatePresence mode="wait">
          <motion.div
            key={currentPage + (processingState.status === 'processing' ? '-processing' : '')}
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -15 }}
            transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
            className="w-full flex-grow flex flex-col"
          >
            {renderActivePage()}
          </motion.div>
        </AnimatePresence>
      </main>

      {/* Floating Center Dock Navigation Menu */}
      <Dock />

      {/* Global floating alerts / Toast alerts */}
      <Toast />
    </div>
  );
};

export default function App() {
  return (
    <AppProvider>
      <ErrorBoundary>
        <AppContent />
      </ErrorBoundary>
    </AppProvider>
  );
}
