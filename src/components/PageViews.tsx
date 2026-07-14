import React, { useState, useEffect } from 'react';
import { useApp, PageType } from '../context/AppContext';
import { HolographicSphere } from './HolographicSphere';
import { InteractiveGraph } from './InteractiveGraph';
import { UploadPortal } from './UploadPortal';
import { ProcessingView } from './ProcessingView';
import {
  Sparkles,
  ArrowRight,
  TrendingUp,
  Cpu,
  Layers,
  Search,
  Plus,
  Trash2,
  ChevronRight,
  Filter,
  Check,
  Zap,
  Lock,
  Globe,
  Sliders,
  Bell,
  HelpCircle,
  FileText,
  Clock,
  Briefcase,
  Quote,
  Flame,
  MousePointer,
  RotateCcw,
  CheckCircle2,
  AlertOctagon,
  BookOpen
} from 'lucide-react';
import { Concept, Interview } from '../types';

// ========================================================
// REUSABLE BRAND LOGO (SYNAPSE CLUSTER SYNTHESIS ICON)
// ========================================================
export const BrandLogo: React.FC<{ size?: string }> = ({ size = "w-9 h-9" }) => {
  return (
    <div className={`${size} relative flex items-center justify-center select-none group`}>
      {/* Ambient background glow ring */}
      <div className="absolute inset-0 rounded-xl bg-gradient-to-tr from-glow-blue via-indigo-600 to-glow-purple opacity-35 blur-sm group-hover:opacity-75 transition-opacity duration-300" />

      {/* High-contrast gradient border frame */}
      <div className="absolute inset-0 rounded-xl p-[1px] bg-gradient-to-tr from-glow-blue via-glow-purple to-pink-500 shadow-lg shadow-indigo-500/10">
        <div className="w-full h-full rounded-[11px] bg-slate-950/90 backdrop-blur-sm" />
      </div>

      {/* Futuristic Converging Synaptic Node SVG */}
      <svg className="w-[60%] h-[60%] relative z-10 text-white" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
        {/* Converging outer nodes */}
        <circle cx="12" cy="5" r="1.5" className="fill-glow-blue stroke-glow-blue" />
        <circle cx="6" cy="16" r="1.5" className="fill-glow-purple stroke-glow-purple" />
        <circle cx="18" cy="16" r="1.5" className="fill-pink-500 stroke-pink-500" />

        {/* Synaptic link paths converging to nucleus */}
        <path d="M12 6.5 L12 11" className="stroke-glow-blue/80" strokeDasharray="1 1" />
        <path d="M7.5 15 L10.5 13" className="stroke-glow-purple/80" strokeDasharray="1 1" />
        <path d="M16.5 15 L13.5 13" className="stroke-pink-500/80" strokeDasharray="1 1" />

        {/* Central glowing pattern nucleus (rhombus/diamond) */}
        <path d="M12 9.5 L14.5 12 L12 14.5 L9.5 12 Z" className="fill-glow-purple stroke-white" strokeWidth="1.5" />
      </svg>
    </div>
  );
};

// Simple Markdown helper to render the syntheses beautifully
const renderSimpleMarkdown = (markdown: string) => {
  if (!markdown) return null;
  const lines = markdown.split('\n');
  return (
    <div className="flex flex-col gap-3 font-sans text-slate-300 text-xs sm:text-sm leading-relaxed">
      {lines.map((line, idx) => {
        if (line.startsWith('### ')) {
          return <h3 key={idx} className="text-sm font-semibold font-display text-white mt-4 border-b border-white/5 pb-1 uppercase tracking-wider">{line.replace('### ', '')}</h3>;
        }
        if (line.startsWith('#### ')) {
          return <h4 key={idx} className="text-xs font-semibold text-glow-cyan font-display mt-2 uppercase tracking-wide">{line.replace('#### ', '')}</h4>;
        }
        if (line.startsWith('- ') || line.startsWith('* ')) {
          return (
            <div key={idx} className="flex items-start gap-2 pl-2">
              <span className="text-glow-purple mt-1.5 shrink-0">•</span>
              <span>{line.substring(2)}</span>
            </div>
          );
        }
        if (line.match(/^\d+\.\s/)) {
          return (
            <div key={idx} className="flex items-start gap-2 pl-2">
              <span className="text-glow-blue font-mono text-[10px] mt-0.5">{line.match(/^\d+/)?.[0]}.</span>
              <span>{line.replace(/^\d+\.\s/, '')}</span>
            </div>
          );
        }
        // Bold parsing
        const boldRegex = /\*\*(.*?)\*\*/g;
        if (boldRegex.test(line)) {
          const parts = line.split('**');
          return (
            <p key={idx}>
              {parts.map((part, i) => i % 2 === 1 ? <strong key={i} className="text-white font-semibold">{part}</strong> : part)}
            </p>
          );
        }
        if (line.trim() === '') return <div key={idx} className="h-2" />;
        return <p key={idx}>{line}</p>;
      })}
    </div>
  );
};

// ========================================================
// 1. LANDING PAGE VIEW
// ========================================================
export const LandingPageView: React.FC = () => {
  const { navigate, resetToDefault, showToast, setSelectedPlan, isLoggedIn } = useApp();
  const [activeFaq, setActiveFaq] = useState<number | null>(null);
  const [billingCycle, setBillingCycle] = useState<'monthly' | 'yearly'>('monthly');

  const faqs = [
    { q: "Is Debrief a meeting notes or transcription recorder?", a: "No. Tools like Otter, Fathom, and Fireflies record and summarize individual meetings. Debrief is an intelligence synthesis platform. It sits on top of your existing transcripts, analyzing all customer research sessions collectively to isolate recurring insights. It shows you what you are hearing again." },
    { q: "How does the Knowledge Graph discover semantic patterns?", a: "Using custom LangGraph clusters and 768-dimension vector embeddings, we map every transcript quote into a mathematical high-dimensional space. Quotes that discuss similar frustrations (e.g., 'pricing complexity' or 'manual CSV steps') automatically aggregate into high-density Concept nodes, regardless of the exact vocabulary used by different customers." },
    { q: "Can we integrate this with our task backlogs?", a: "Yes. Debrief features native workspace synchronization. Once a concept is synthesized, you can push the insight directly into task manager workflows with one click. The ticket includes automatic backlinks to the raw customer quotes." },
    { q: "Is our data secure and private?", a: "Absolutely. We are fully SOC-2 compliant. Your uploaded data is stored securely using user-isolated, encrypted PostgreSQL columns. We do not train base foundational models on your proprietary customer conversations." }
  ];

  return (
    <div className="w-full relative min-h-screen text-slate-300 overflow-hidden flex flex-col justify-between">
      {/* Top Navigation Header bar */}
      <header className="w-full py-5 px-6 max-w-[96%] xl:max-w-[98%] mx-auto flex items-center justify-between border-b border-white/5 relative z-10">
        <div className="flex items-center gap-2">
          <BrandLogo />
          <span className="font-display font-bold text-white tracking-widest text-lg">DEBRIEF</span>
        </div>

        <nav className="hidden md:flex items-center gap-8 text-xs font-mono tracking-wider uppercase">
          <a href="#features" className="hover:text-white transition-all">Features</a>
          <a href="#pipeline" className="hover:text-white transition-all">AI Pipeline</a>
          <a href="#pricing" className="hover:text-white transition-all">Pricing</a>
          <a href="#faq" className="hover:text-white transition-all">FAQ</a>
        </nav>

        <div className="flex items-center gap-3.5">
          <button
            onClick={resetToDefault}
            className="hidden sm:block text-[10px] font-mono border border-white/5 bg-white/5 px-2.5 py-1 rounded-lg text-slate-400 hover:text-white transition-all"
            title="Reset dataset to default"
          >
            Reset Demo
          </button>
          <button
            onClick={() => navigate('login')}
            className="text-xs font-semibold px-4 py-2 hover:bg-white/5 rounded-xl transition-all border border-white/5 text-slate-300 hover:text-white cursor-pointer"
          >
            Log In
          </button>
          <button
            onClick={() => navigate('signup')}
            className="text-xs font-bold px-4 py-2 bg-white text-black hover:bg-slate-200 rounded-xl transition-all shadow-md cursor-pointer"
          >
            Start Free
          </button>
        </div>
      </header>

      {/* Hero Section */}
      <section className="max-w-[96%] xl:max-w-[98%] mx-auto px-6 pt-12 md:pt-20 grid grid-cols-1 lg:grid-cols-12 gap-12 items-center relative z-10">
        <div className="lg:col-span-6 flex flex-col gap-6 text-left">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full border border-glow-blue/20 bg-blue-950/20 text-[10px] font-mono text-glow-cyan uppercase tracking-wider w-fit animate-pulse">
            <Sparkles className="w-3.5 h-3.5 text-glow-cyan" />
            <span>SaaS Production Engine · Continuous Neural Synthesis</span>
          </div>

          <h1 className="text-4xl sm:text-5xl lg:text-6xl font-display font-extrabold tracking-tight text-white leading-tight">
            Every notes tool tells you <span className="bg-gradient-to-r from-glow-blue via-glow-purple to-glow-cyan bg-clip-text text-transparent">what was said.</span>
          </h1>

          <p className="text-xl font-display font-medium text-slate-200 leading-relaxed border-l-2 border-glow-purple pl-4">
            Debrief tells you what you're hearing again.
          </p>

          <p className="text-sm text-slate-400 leading-relaxed max-w-lg">
            An AI-powered research synthesis brain for solo founders, PMs, and designers. Upload transcripts, watch neural vectors cluster automatically, and isolate recurring customer feedback across months of conversations.
          </p>

          <div className="flex flex-wrap items-center gap-4 pt-4">
            <button
              onClick={() => {
                if (isLoggedIn) {
                  navigate('dashboard');
                } else {
                  showToast('Please sign in or create an account to access the dashboard.', 'info');
                  navigate('signup');
                }
              }}
              className="px-6 py-3.5 bg-gradient-to-r from-glow-blue to-glow-purple hover:opacity-90 text-white font-bold text-sm rounded-2xl flex items-center gap-2 shadow-lg shadow-blue-500/15 cursor-pointer transform hover:scale-[1.02] transition-all"
            >
              <span>Enter Cognitive Hub</span>
              <ArrowRight className="w-4 h-4" />
            </button>
            <button
              onClick={() => navigate('pricing')}
              className="px-6 py-3.5 bg-slate-900 hover:bg-slate-800 border border-white/5 text-slate-300 hover:text-white font-semibold text-sm rounded-2xl transition-all cursor-pointer"
            >
              Check Pricing Tiers
            </button>
          </div>

          {/* Bullet proofs */}
          <div className="grid grid-cols-3 gap-4 pt-8 border-t border-white/5 mt-4">
            <div>
              <div className="text-2xl font-bold text-white font-display">10x</div>
              <div className="text-[10px] font-mono text-slate-500 uppercase">Faster Synthesis</div>
            </div>
            <div>
              <div className="text-2xl font-bold text-white font-display">60 FPS</div>
              <div className="text-[10px] font-mono text-slate-500 uppercase">Neural Parallax</div>
            </div>
            <div>
              <div className="text-2xl font-bold text-white font-display">SOC-2</div>
              <div className="text-[10px] font-mono text-slate-500 uppercase">Secure Ingestion</div>
            </div>
          </div>
        </div>

        {/* Right Column: Rotating Holographic Sphere with orbiting elements */}
        <div className="lg:col-span-6 flex items-center justify-center relative">
          <HolographicSphere />
        </div>
      </section>

      {/* Features Grid */}
      <section id="features" className="max-w-[96%] xl:max-w-[98%] mx-auto px-6 py-20 relative z-10 w-full">
        <div className="text-center flex flex-col items-center gap-3 mb-16">
          <span className="text-[10px] font-mono uppercase text-glow-purple tracking-widest">Architectural design</span>
          <h2 className="text-3xl font-display font-bold text-white tracking-tight">
            Designed for those who translate pain to code
          </h2>
          <p className="text-sm text-slate-400 max-w-lg">
            A traditional dashboard lists files. Debrief constructs an interactive neural memory of your target audience.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Feature Card 1 */}
          <div className="glass-panel p-6 rounded-3xl border-white/5 flex flex-col gap-4 group hover:border-glow-blue/20 transition-all duration-300">
            <div className="w-10 h-10 rounded-2xl bg-blue-500/10 border border-blue-500/20 flex items-center justify-center text-glow-blue">
              <Layers className="w-5 h-5" />
            </div>
            <h3 className="font-display font-semibold text-white text-base">Semantic Ingestion Portal</h3>
            <p className="text-xs text-slate-400 leading-relaxed">
              Drag conversation transcripts or paste raw Zoom/Meet files. Our pipeline instantly dissolves text blocks into glowing conceptual vectors.
            </p>
          </div>

          {/* Feature Card 2 */}
          <div className="glass-panel p-6 rounded-3xl border-white/5 flex flex-col gap-4 group hover:border-glow-purple/20 transition-all duration-300">
            <div className="w-10 h-10 rounded-2xl bg-purple-500/10 border border-purple-500/20 flex items-center justify-center text-glow-purple">
              <Cpu className="w-5 h-5" />
            </div>
            <h3 className="font-display font-semibold text-white text-base">Vectorized Knowledge Graph</h3>
            <p className="text-xs text-slate-400 leading-relaxed">
              An interactive, force-directed canvas. Node diameters correspond directly to topic frequencies. Double-click to zoom into cross-interview quotes.
            </p>
          </div>

          {/* Feature Card 3 */}
          <div className="glass-panel p-6 rounded-3xl border-white/5 flex flex-col gap-4 group hover:border-glow-cyan/20 transition-all duration-300">
            <div className="w-10 h-10 rounded-2xl bg-cyan-500/10 border border-cyan-500/20 flex items-center justify-center text-glow-cyan">
              <TrendingUp className="w-5 h-5" />
            </div>
            <h3 className="font-display font-semibold text-white text-base">Automatic Pattern Synthesis</h3>
            <p className="text-xs text-slate-400 leading-relaxed">
              No manual spreadsheets or copy-paste taxes. Our LangGraph layer writes contextual, markdown-formatted pattern briefs highlighting developer pathways.
            </p>
          </div>
        </div>
      </section>

      {/* AI Ingestion Pipeline Timeline section */}
      <section id="pipeline" className="w-full bg-slate-950/40 border-y border-white/5 py-20 relative z-10">
        <div className="max-w-[96%] xl:max-w-[98%] mx-auto px-6 grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          <div className="lg:col-span-5 text-left flex flex-col gap-4">
            <span className="text-[10px] font-mono text-glow-cyan uppercase tracking-widest">Synthesis flow</span>
            <h2 className="text-3xl font-display font-bold text-white tracking-tight">
              Watch the AI think in real time
            </h2>
            <p className="text-xs sm:text-sm text-slate-400 leading-relaxed">
              When you submit an interview, you don't just wait behind a sterile loading spinner. Debrief opens an interactive telemetry window, allowing you to see quotes transition into high-dimensional particles and stitch onto the Knowledge Graph.
            </p>
            <div className="pt-2">
              <button
                onClick={() => {
                  if (isLoggedIn) {
                    navigate('dashboard');
                  } else {
                    showToast('Please sign in or create an account to launch the workspace.', 'info');
                    navigate('login');
                  }
                }}
                className="px-5 py-2.5 bg-slate-900 border border-white/10 text-xs font-bold text-white rounded-xl hover:bg-slate-800 transition-all cursor-pointer flex items-center gap-1.5"
              >
                <span>Launch Portal Workspace</span>
                <ArrowRight className="w-3.5 h-3.5 text-glow-blue" />
              </button>
            </div>
          </div>

          <div className="lg:col-span-7">
            <div className="glass-panel p-6 rounded-3xl border-white/5 flex flex-col gap-4">
              <div className="flex items-center justify-between border-b border-white/5 pb-2">
                <span className="font-mono text-[10px] text-slate-500">INGESTION TIMELINE TELEMETRY</span>
                <span className="w-2 h-2 rounded-full bg-glow-cyan animate-ping" />
              </div>

              <div className="flex flex-col gap-3">
                <div className="flex items-center gap-3 py-2 border-b border-white/5">
                  <div className="w-6 h-6 rounded-full bg-blue-500/10 border border-blue-500/30 flex items-center justify-center font-mono text-[10px] text-glow-blue">1</div>
                  <span className="text-xs text-white font-medium">Extracting customer verbatim statements</span>
                </div>
                <div className="flex items-center gap-3 py-2 border-b border-white/5">
                  <div className="w-6 h-6 rounded-full bg-purple-500/10 border border-purple-500/30 flex items-center justify-center font-mono text-[10px] text-glow-purple">2</div>
                  <span className="text-xs text-white font-medium">Generating 768-D semantic vectors</span>
                </div>
                <div className="flex items-center gap-3 py-2 border-b border-white/5">
                  <div className="w-6 h-6 rounded-full bg-pink-500/10 border border-pink-500/30 flex items-center justify-center font-mono text-[10px] text-glow-pink">3</div>
                  <span className="text-xs text-white font-medium">Measuring multi-dimensional cosine similarity</span>
                </div>
                <div className="flex items-center gap-3 py-2">
                  <div className="w-6 h-6 rounded-full bg-yellow-500/10 border border-yellow-500/30 flex items-center justify-center font-mono text-[10px] text-yellow-400">4</div>
                  <span className="text-xs text-slate-400 font-medium">Stitching concepts & outputting Markdown syntheses</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Pricing Tiers Selection Section */}
      <section id="pricing" className="max-w-[96%] xl:max-w-[98%] mx-auto px-6 py-20 relative z-10 w-full">
        <div className="text-center flex flex-col items-center gap-3 mb-16">
          <span className="text-[10px] font-mono uppercase text-glow-blue tracking-widest">Predictable scaling</span>
          <h2 className="text-3xl font-display font-bold text-white tracking-tight">
            Flexible plans for builder minds
          </h2>

          {/* Monthly / Yearly Toggle */}
          <div className="mt-4 p-1 rounded-xl bg-slate-900 border border-white/5 flex items-center gap-1">
            <button
              onClick={() => setBillingCycle('monthly')}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${billingCycle === 'monthly' ? 'bg-white text-black' : 'text-slate-400 hover:text-white'
                }`}
            >
              Monthly billing
            </button>
            <button
              onClick={() => setBillingCycle('yearly')}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all flex items-center gap-1 ${billingCycle === 'yearly' ? 'bg-white text-black' : 'text-slate-400 hover:text-white'
                }`}
            >
              <span>Yearly billing</span>
              <span className="text-[9px] bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 px-1.5 py-0.5 rounded-full font-bold">SAVE 20%</span>
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-stretch max-w-3xl mx-auto">
          {/* Plan 1 */}
          <div className="glass-panel p-6 rounded-3xl border-white/5 flex flex-col justify-between relative">
            <div>
              <span className="text-slate-500 text-[10px] font-mono uppercase">Developer sandbox</span>
              <h3 className="text-xl font-display font-bold text-white mt-1">Sandbox Plan</h3>
              <p className="text-3xl font-display font-bold text-white mt-4">₹0 <span className="text-xs text-slate-500 font-mono">/ mo</span></p>
              <p className="text-xs text-slate-400 mt-2 leading-relaxed">
                Explore the semantic layout and map up to 3 client interview transcripts securely.
              </p>

              <div className="flex flex-col gap-2.5 mt-6 border-t border-white/5 pt-6 text-xs text-slate-300">
                <div className="flex items-center gap-2"><Check className="w-3.5 h-3.5 text-glow-blue" /><span>3 Interview Transcripts</span></div>
                <div className="flex items-center gap-2"><Check className="w-3.5 h-3.5 text-glow-blue" /><span>Interactive Knowledge Graph</span></div>
                <div className="flex items-center gap-2"><Check className="w-3.5 h-3.5 text-glow-blue" /><span>3 Core Concepts extraction</span></div>
                <div className="flex items-center gap-2 text-slate-500"><Check className="w-3.5 h-3.5" /><span>Task manager connections</span></div>
              </div>
            </div>

            <button
              onClick={() => {
                if (isLoggedIn) {
                  navigate('dashboard');
                } else {
                  showToast('Please establish a connection profile first.', 'info');
                  navigate('signup');
                }
              }}
              className="mt-8 w-full py-2.5 bg-slate-900 border border-white/5 text-xs text-white hover:bg-slate-800 font-semibold rounded-xl transition-all cursor-pointer"
            >
              Boot Free Workspace
            </button>
          </div>

          {/* Plan 2: Pro */}
          <div className="glass-panel p-6 rounded-3xl border-glow-blue/20 bg-[#070b1a]/80 flex flex-col justify-between relative shadow-[0_0_30px_rgba(79,141,255,0.15)]">
            <div className="absolute -top-3.5 left-1/2 -translate-x-1/2 px-3 py-1 rounded-full bg-gradient-to-r from-glow-blue to-glow-purple border border-white/10 text-[9px] font-mono text-white uppercase tracking-wider font-bold">
              RECOMMENDED BUILDER
            </div>

            <div>
              <span className="text-glow-cyan text-[10px] font-mono uppercase font-semibold">Continuous brain</span>
              <h3 className="text-xl font-display font-bold text-glow-blue mt-1">Synthesizer Pro</h3>
              <p className="text-3xl font-display font-bold text-white mt-4">
                {billingCycle === 'yearly' ? '₹1,600' : '₹2,000'} <span className="text-xs text-slate-500 font-mono">/ mo</span>
              </p>
              <p className="text-xs text-slate-300 mt-2 leading-relaxed">
                Unlock unlimited ingestion, advanced 3D clusters, and real-time task manager sync.
              </p>

              <div className="flex flex-col gap-2.5 mt-6 border-t border-white/5 pt-6 text-xs text-slate-200">
                <div className="flex items-center gap-2"><Check className="w-3.5 h-3.5 text-glow-cyan" /><span>Unlimited Ingestion</span></div>
                <div className="flex items-center gap-2"><Check className="w-3.5 h-3.5 text-glow-cyan" /><span>Advanced 3D Knowledge Graph</span></div>
                <div className="flex items-center gap-2"><Check className="w-3.5 h-3.5 text-glow-cyan" /><span>Unlimited Concept clustering</span></div>
                <div className="flex items-center gap-2"><Check className="w-3.5 h-3.5 text-glow-cyan" /><span>Automated workflow sync</span></div>
                <div className="flex items-center gap-2"><Check className="w-3.5 h-3.5 text-glow-cyan" /><span>Custom Markdown export formats</span></div>
              </div>
            </div>

            <button
              onClick={() => {
                setSelectedPlan({
                  name: 'Synthesizer Pro',
                  price: billingCycle === 'yearly' ? 1600 : 2000,
                  interval: billingCycle === 'yearly' ? 'year' : 'month'
                });
                if (isLoggedIn) {
                  navigate('payment-checkout');
                  showToast('Initiating secure checkout node...', 'info');
                } else {
                  showToast('Please sign up or log in to subscribe to Synthesizer Pro.', 'info');
                  navigate('signup');
                }
              }}
              className="mt-8 w-full py-2.5 bg-gradient-to-r from-glow-blue to-glow-purple text-xs text-white hover:opacity-90 font-bold rounded-xl shadow-md cursor-pointer animate-pulse"
            >
              Activate Pro Mode
            </button>
          </div>
        </div>
      </section>

      {/* Accordion FAQ section */}
      <section id="faq" className="max-w-4xl mx-auto px-6 py-12 w-full relative z-10">
        <div className="text-center flex flex-col items-center gap-3 mb-12">
          <h2 className="text-2xl font-display font-bold text-white tracking-tight">Frequently Answered Queries</h2>
          <p className="text-xs text-slate-400">Everything you need to understand about Debrief's operational paradigm.</p>
        </div>

        <div className="flex flex-col gap-3">
          {faqs.map((faq, index) => {
            const isOpen = activeFaq === index;
            return (
              <div
                key={index}
                className="glass-panel rounded-2xl border-white/5 overflow-hidden transition-all duration-350 cursor-pointer"
                onClick={() => setActiveFaq(isOpen ? null : index)}
              >
                <div className="px-5 py-4 flex items-center justify-between text-white text-xs sm:text-sm font-semibold hover:bg-white/5 transition-all">
                  <span>{faq.q}</span>
                  <span className="text-slate-400 font-bold">{isOpen ? '−' : '+'}</span>
                </div>
                {isOpen && (
                  <div className="px-5 pb-5 pt-1 text-xs sm:text-sm text-slate-400 leading-relaxed border-t border-white/5 bg-slate-900/10">
                    {faq.a}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>

      {/* Footer CTA */}
      <footer className="w-full border-t border-white/5 py-10 mt-16 relative z-10 bg-slate-950/80 backdrop-blur-md">
        <div className="max-w-[96%] xl:max-w-[98%] mx-auto px-6 flex flex-col sm:flex-row items-center justify-between gap-6 text-xs text-slate-500 font-mono">
          <div className="flex items-center gap-2">
            <BrandLogo size="w-6 h-6" />
            <span className="font-display font-bold text-white tracking-widest">DEBRIEF INC</span>
          </div>

          <p>© 2026 Debrief Inc. All rights reserved. Secure Cloud Ingress.</p>

          <div className="flex items-center gap-4">
            <a href="#features" className="hover:text-white transition-all">Privacy</a>
            <a href="#pricing" className="hover:text-white transition-all">Terms</a>
          </div>
        </div>
      </footer>
    </div>
  );
};


// ========================================================
// 2. LOGIN / SIGNUP / FORGOT PASSWORD / VERIFICATION
// ========================================================
export const LoginView: React.FC = () => {
  const { navigate, showToast, loginUser, signupUser, selectedPlan } = useApp();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  const handleSignIn = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password) {
      showToast('Please fulfill all credentials.', 'error');
      return;
    }
    const success = await loginUser(email, password);
    if (success) {
      if (selectedPlan) {
        navigate('payment-checkout');
      } else {
        navigate('dashboard');
      }
    }
  };

  return (
    <div className="w-full min-h-screen flex items-center justify-center px-4 relative z-10 animate-in fade-in zoom-in duration-300">
      <div className="glass-panel-heavy p-8 rounded-3xl border-white/10 w-full max-w-md shadow-2xl relative">
        {/* Absolute top badge branding */}
        <div className="flex items-center gap-1.5 justify-center mb-6">
          <BrandLogo size="w-8 h-8" />
          <span className="font-display font-extrabold text-white tracking-widest text-base">DEBRIEF</span>
        </div>

        <h2 className="text-xl font-display font-bold text-white text-center tracking-tight">
          Enter Ingress Terminal
        </h2>
        <p className="text-[11px] text-slate-400 text-center mt-1 leading-normal">
          Provide authorization tokens to synchronize your customer brain.
        </p>

        <form onSubmit={handleSignIn} className="flex flex-col gap-4 mt-6">
          <div className="flex flex-col gap-1">
            <label className="text-[10px] font-mono uppercase text-slate-500">Workspace Email</label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="alex@debrief.ai"
              className="glass-input px-3.5 py-2 text-xs"
            />
          </div>

          <div className="flex flex-col gap-1">
            <div className="flex justify-between items-center">
              <label className="text-[10px] font-mono uppercase text-slate-500">Security Password</label>
              <button
                type="button"
                onClick={() => navigate('forgot-password')}
                className="text-[10px] text-glow-blue hover:underline focus:outline-none"
              >
                Forgot tokens?
              </button>
            </div>
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••••••"
              className="glass-input px-3.5 py-2 text-xs"
            />
          </div>

          <div className="flex items-center gap-2 py-1">
            <input type="checkbox" id="remember" className="rounded bg-slate-900 border-white/10 text-glow-blue focus:ring-glow-blue/40" />
            <label htmlFor="remember" className="text-[10px] text-slate-400 select-none">Remember this browser node</label>
          </div>

          <button
            type="submit"
            className="w-full py-2.5 bg-gradient-to-r from-glow-blue to-glow-purple text-xs text-white font-bold rounded-xl shadow-lg cursor-pointer"
          >
            Authenticate Credentials
          </button>
        </form>

        <div className="relative flex py-4 items-center">
          <div className="flex-grow border-t border-white/5"></div>
          <span className="flex-shrink mx-3 text-[9px] font-mono uppercase text-slate-500">Or integrate via</span>
          <div className="flex-grow border-t border-white/5"></div>
        </div>

        <button
          onClick={async () => {
            const name = "Google Explorer";
            const email = "google-user@debrief.ai";
            const password = "google-password-123";
            try {
              let success = await loginUser(email, password);
              if (!success) {
                success = await signupUser(name, email, password);
              }
              if (success) {
                showToast('Google Authentication completed!', 'success');
                if (selectedPlan) {
                  navigate('payment-checkout');
                } else {
                  navigate('dashboard');
                }
              }
            } catch (err) {
              showToast('Google Auth Simulation failed.', 'error');
            }
          }}
          className="w-full py-2.5 bg-slate-900 hover:bg-slate-800 border border-white/5 text-xs text-slate-300 hover:text-white font-semibold rounded-xl flex items-center justify-center gap-2 transition-all cursor-pointer"
        >
          <span>🔐 Sign in with Google Auth</span>
        </button>

        <p className="text-center text-[10px] text-slate-400 mt-6">
          New node explorer?{' '}
          <button onClick={() => navigate('signup')} className="text-glow-purple font-semibold hover:underline">
            Establish connection profile
          </button>
        </p>
      </div>
    </div>
  );
};

export const SignupView: React.FC = () => {
  const { navigate, showToast, signupUser, selectedPlan } = useApp();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  const handleSignUp = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !email || !password) {
      showToast('Please fulfill all credentials.', 'error');
      return;
    }
    if (password !== confirmPassword) {
      showToast('Passwords do not match.', 'error');
      return;
    }
    const success = await signupUser(name, email, password);
    if (success) {
      if (selectedPlan) {
        navigate('payment-checkout');
      } else {
        navigate('dashboard');
      }
    }
  };

  return (
    <div className="w-full min-h-screen flex items-center justify-center px-4 relative z-10 animate-in fade-in zoom-in duration-300">
      <div className="glass-panel-heavy p-8 rounded-3xl border-white/10 w-full max-w-md shadow-2xl">
        <div className="flex items-center gap-1.5 justify-center mb-6">
          <BrandLogo size="w-8 h-8" />
          <span className="font-display font-extrabold text-white tracking-widest text-base">DEBRIEF</span>
        </div>

        <h2 className="text-xl font-display font-bold text-white text-center tracking-tight">
          Initialize Brain Profile
        </h2>
        <p className="text-[11px] text-slate-400 text-center mt-1 leading-normal">
          Begin map extraction cycles on customer conversations.
        </p>

        <form onSubmit={handleSignUp} className="flex flex-col gap-3.5 mt-6">
          <div className="flex flex-col gap-1">
            <label className="text-[10px] font-mono uppercase text-slate-500">Explorer Full Name</label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Alex Rivera"
              className="glass-input px-3.5 py-2 text-xs"
            />
          </div>

          <div className="flex flex-col gap-1">
            <label className="text-[10px] font-mono uppercase text-slate-500">Corporate Email</label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="alex@debrief.ai"
              className="glass-input px-3.5 py-2 text-xs"
            />
          </div>

          <div className="flex flex-col gap-1">
            <label className="text-[10px] font-mono uppercase text-slate-500">Access Key</label>
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Minimum 8 characters"
              className="glass-input px-3.5 py-2 text-xs"
            />
          </div>

          <div className="flex flex-col gap-1">
            <label className="text-[10px] font-mono uppercase text-slate-500">Re-enter Access Key</label>
            <input
              type="password"
              required
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              placeholder="••••••••••••"
              className="glass-input px-3.5 py-2 text-xs"
            />
          </div>

          <div className="flex items-start gap-2 py-1">
            <input required type="checkbox" id="terms" className="mt-0.5 rounded bg-slate-900 border-white/10 text-glow-blue" />
            <label htmlFor="terms" className="text-[10px] text-slate-400 leading-normal select-none">
              I accept the Debrief terms of service & data privacy compliance charters.
            </label>
          </div>

          <button
            type="submit"
            className="w-full py-2.5 bg-gradient-to-r from-glow-blue to-glow-purple text-xs text-white font-bold rounded-xl shadow-lg cursor-pointer"
          >
            Deploy My Node Profile
          </button>
        </form>

        <p className="text-center text-[10px] text-slate-400 mt-6">
          Already established?{' '}
          <button onClick={() => navigate('login')} className="text-glow-blue font-semibold hover:underline">
            Decrypt and enter
          </button>
        </p>
      </div>
    </div>
  );
};

export const ForgotPasswordView: React.FC = () => {
  const { navigate, showToast } = useApp();
  const [email, setEmail] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) return;
    showToast('Password reset link sent to your workspace node.', 'success');
    navigate('login');
  };

  return (
    <div className="w-full min-h-screen flex items-center justify-center px-4 relative z-10 animate-in fade-in zoom-in duration-300">
      <div className="glass-panel-heavy p-8 rounded-3xl border-white/10 w-full max-w-md shadow-2xl">
        <h2 className="text-xl font-display font-bold text-white text-center tracking-tight">
          Recover Crypt-Keys
        </h2>
        <p className="text-[11px] text-slate-400 text-center mt-1 leading-normal">
          Specify your registered email. We will transmit token resets instantly.
        </p>

        <form onSubmit={handleSubmit} className="flex flex-col gap-4 mt-6">
          <div className="flex flex-col gap-1">
            <label className="text-[10px] font-mono uppercase text-slate-500">Registered Email</label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="alex@debrief.ai"
              className="glass-input px-3.5 py-2 text-xs"
            />
          </div>

          <button
            type="submit"
            className="w-full py-2.5 bg-gradient-to-r from-glow-blue to-glow-purple text-xs text-white font-bold rounded-xl shadow-lg cursor-pointer"
          >
            Transmit Keys Reset
          </button>
        </form>

        <button
          onClick={() => navigate('login')}
          className="w-full text-center text-xs text-slate-400 mt-6 hover:text-white transition-all underline"
        >
          Cancel and return to Ingress
        </button>
      </div>
    </div>
  );
};

export const EmailVerificationView: React.FC = () => {
  const { navigate, showToast } = useApp();

  return (
    <div className="w-full min-h-screen flex items-center justify-center px-4 relative z-10 animate-in fade-in zoom-in duration-300">
      <div className="glass-panel-heavy p-8 rounded-3xl border-white/10 w-full max-w-md text-center shadow-2xl">
        <div className="w-16 h-16 rounded-full bg-blue-500/10 border border-blue-500/20 flex items-center justify-center text-glow-cyan mx-auto mb-4 animate-bounce">
          <Sparkles className="w-8 h-8" />
        </div>

        <h2 className="text-xl font-display font-bold text-white tracking-tight">
          Dispatched Activation Token
        </h2>

        <p className="text-xs text-slate-400 leading-relaxed mt-2.5 max-w-sm mx-auto">
          We have routed a verification link to your corporate mailbox. Click it to authorize your browser node for synthesis extraction tasks.
        </p>

        <div className="mt-8 flex flex-col gap-3">
          <button
            onClick={() => {
              showToast('Account Node activated! Welcome aboard, Alex Rivera.', 'success');
              navigate('dashboard');
            }}
            className="w-full py-2.5 bg-gradient-to-r from-glow-blue to-glow-purple text-xs text-white font-bold rounded-xl shadow-md cursor-pointer"
          >
            Simulate Verification Complete
          </button>

          <button
            onClick={() => showToast('Dispatched verification token again.', 'info')}
            className="text-xs text-slate-400 hover:text-white transition-all focus:outline-none underline"
          >
            Resend token packet
          </button>
        </div>
      </div>
    </div>
  );
};


// ========================================================
// 3. MAIN APP: DASHBOARD VIEW
// ========================================================
export const DashboardView: React.FC = () => {
  const { userProfile, interviews, concepts, navigate, isProUser, upgradeToPro, setSelectedPlan } = useApp();

  // Dynamic streak based on number of interviews
  const streakDays = Math.max(3, Math.min(14, interviews.length * 2 + 1));

  const getDynamicLogs = () => {
    const todayStr = new Date().toISOString().split('T')[0];
    const nowTimeStr = new Date().toTimeString().split(' ')[0].substring(0, 5);
    const totalQuotes = concepts.reduce((acc, c) => acc + c.quotes.length, 0);
    const nameSlug = (userProfile?.name || 'user').toLowerCase().replace(/\s+/g, '-');
    const companySlug = (userProfile?.company || 'workspace').toLowerCase().replace(/\s+/g, '-');

    return [
      {
        time: `${todayStr} ${nowTimeStr}`,
        tag: 'ONLINE',
        color: 'text-glow-cyan',
        text: `Workspace connected node ${nameSlug}-${companySlug}`
      },
      {
        time: `${todayStr} ${nowTimeStr}`,
        tag: 'CLUSTER',
        color: 'text-glow-purple',
        text: `Recalculating node weights: "${concepts[0]?.name || 'Cognitive Overwhelm'}" size scaled +${concepts[0]?.frequency || 4}`
      },
      {
        time: `${todayStr} ${nowTimeStr}`,
        tag: 'EMBED',
        color: 'text-glow-blue',
        text: `Loaded ${totalQuotes} custom embedding vectors successfully into semantic vector index`
      },
      {
        time: `${todayStr} ${nowTimeStr}`,
        tag: 'SYNAPSE',
        color: 'text-glow-cyan',
        text: `Discovered semantic overlap score of 0.84 between "${concepts[0]?.name || 'Manual Export Tax'}" and "${concepts[1]?.name || 'Collaboration Silos'}"`
      }
    ];
  };

  return (
    <div className="w-full max-w-[96%] xl:max-w-[98%] mx-auto px-6 py-8 flex flex-col gap-8 animate-in fade-in slide-in-from-bottom-4 duration-500">

      {/* Top Greeting banner */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-white/5 pb-6">
        <div>
          <span className="text-[10px] font-mono uppercase text-glow-purple tracking-widest flex items-center gap-1.5">
            <Sparkles className="w-3.5 h-3.5 text-glow-purple animate-spin" style={{ animationDuration: '4s' }} />
            <span>Active research synthesis environment connected</span>
          </span>
          <h1 className="text-2xl sm:text-3xl font-display font-extrabold text-white tracking-tight mt-1">
            Welcome back, {userProfile.name}
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Debrief is continuously organizing patterns across <span className="text-white font-semibold">{interviews.length} conversations</span>.
          </p>
        </div>

        <div className="flex items-center gap-3">
          {!isProUser && (
            <button
              onClick={() => {
                setSelectedPlan({
                  name: 'Synthesizer Pro',
                  price: 2000,
                  interval: 'month'
                });
                navigate('payment-checkout');
              }}
              className="px-4 py-2 rounded-xl bg-gradient-to-r from-amber-400 to-pink-500 text-slate-950 font-bold text-xs flex items-center gap-1.5 shadow-lg shadow-pink-500/10 cursor-pointer"
            >
              <Zap className="w-3.5 h-3.5 fill-current text-slate-950 animate-bounce" />
              <span>Unlock 3D Clusters</span>
            </button>
          )}

          <button
            onClick={() => navigate('interviews')}
            className="px-4 py-2 rounded-xl bg-gradient-to-r from-glow-blue to-glow-purple hover:opacity-90 text-white font-bold text-xs flex items-center gap-1.5 shadow-md cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>New Synthesis Ingestion</span>
          </button>
        </div>
      </div>

      {/* Grid Stats Counters row */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="glass-panel p-4 rounded-2xl border-white/5 flex flex-col gap-0.5">
          <span className="text-[9px] font-mono uppercase text-slate-500">Transcripts analyzed</span>
          <div className="text-2xl font-bold text-white font-display mt-1">{interviews.length}</div>
          <span className="text-[9px] font-mono text-emerald-400 flex items-center gap-1 mt-1">
            <TrendingUp className="w-3 h-3" />
            <span>+100% since check-in</span>
          </span>
        </div>

        <div className="glass-panel p-4 rounded-2xl border-white/5 flex flex-col gap-0.5">
          <span className="text-[9px] font-mono uppercase text-slate-500">Concepts isolated</span>
          <div className="text-2xl font-bold text-glow-purple font-display mt-1">{concepts.length}</div>
          <span className="text-[9px] font-mono text-glow-cyan flex items-center gap-1 mt-1">
            <Sparkles className="w-3 h-3 text-glow-cyan" />
            <span>Unified semantic net</span>
          </span>
        </div>

        <div className="glass-panel p-4 rounded-2xl border-white/5 flex flex-col gap-0.5">
          <span className="text-[9px] font-mono uppercase text-slate-500">Quotes grouped</span>
          <div className="text-2xl font-bold text-white font-display mt-1">
            {concepts.reduce((acc, c) => acc + c.quotes.length, 0)}
          </div>
          <span className="text-[9px] font-mono text-slate-500 mt-1">Extracted from raw files</span>
        </div>

        <div className="glass-panel p-4 rounded-2xl border-white/5 flex flex-col gap-0.5">
          <span className="text-[9px] font-mono uppercase text-slate-500">Synthesis Streak</span>
          <div className="text-2xl font-bold text-glow-blue font-display mt-1 flex items-center gap-1">
            <span>{streakDays} days</span>
            <Flame className="w-4 h-4 text-orange-500 fill-current" />
          </div>
          <span className="text-[9px] font-mono text-emerald-400 mt-1">Active team collaborator</span>
        </div>
      </div>

      {/* Main Core split: Graph Preview vs Feed */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">

        {/* Left Column: Interactive Knowledge Graph preview (7/12) */}
        <div className="lg:col-span-7 flex flex-col gap-4">
          <div className="flex items-center justify-between">
            <h3 className="font-display font-semibold text-white text-sm flex items-center gap-1.5">
              <Layers className="w-4 h-4 text-glow-blue" />
              <span>Real-Time Conceptual Cluster preview</span>
            </h3>
            <button
              onClick={() => navigate('knowledge-graph')}
              className="text-xs text-glow-cyan font-mono flex items-center gap-0.5 hover:underline"
            >
              <span>Examine full view</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="h-[360px] w-full rounded-2xl overflow-hidden relative border border-white/5 shadow-2xl">
            <InteractiveGraph limitToPreview={true} />

            {/* Absolute overlay indicator */}
            <div className="absolute top-4 right-4 bg-slate-950/80 px-2.5 py-1 rounded-lg border border-white/10 text-[9px] font-mono text-slate-400 pointer-events-none flex items-center gap-1">
              <span className="w-1.5 h-1.5 rounded-full bg-glow-blue animate-pulse" />
              <span>Live Interactive Node Projection</span>
            </div>
          </div>
        </div>

        {/* Right Column: Key Syntheses Feed (5/12) */}
        <div className="lg:col-span-5 flex flex-col gap-4">
          <div className="flex items-center justify-between">
            <h3 className="font-display font-semibold text-white text-sm flex items-center gap-1.5">
              <Quote className="w-4 h-4 text-glow-purple" />
              <span>Recurring patterns synthesized</span>
            </h3>
            <button
              onClick={() => navigate('concepts')}
              className="text-xs text-glow-purple font-mono flex items-center gap-0.5 hover:underline"
            >
              <span>Compare all</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="flex flex-col gap-3 max-h-[360px] overflow-y-auto pr-1">
            {concepts.slice(0, 3).map((concept) => (
              <div
                key={concept.id}
                onClick={() => navigate('concept-detail', { id: concept.id })}
                className="glass-panel p-4 rounded-2xl border-white/5 hover:border-glow-purple/20 bg-[#0d142c]/20 hover:bg-[#0d142c]/40 transition-all duration-300 cursor-pointer flex flex-col gap-1 relative overflow-hidden group"
              >
                {/* Visual Category Label */}
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-mono uppercase text-slate-500 tracking-wider">
                    {concept.category.replace('_', ' ')}
                  </span>
                  <span className="text-[10px] font-mono bg-glow-purple/10 border border-glow-purple/20 px-2 py-0.5 rounded text-glow-purple font-bold">
                    {concept.frequency} occurrences
                  </span>
                </div>

                <h4 className="font-bold text-white text-xs sm:text-sm tracking-wide mt-1 group-hover:text-glow-blue transition-colors duration-200">
                  {concept.name}
                </h4>

                <p className="text-[11px] text-slate-400 leading-relaxed line-clamp-2 mt-1">
                  {concept.description}
                </p>

                <div className="mt-2.5 pt-2 border-t border-white/5 flex items-center justify-between text-[10px] text-slate-400 font-mono">
                  <span>Semantic Overlap: 82%</span>
                  <span className="text-glow-cyan flex items-center gap-0.5 opacity-0 group-hover:opacity-100 transition-opacity duration-200">
                    <span>Analyze</span>
                    <ArrowRight className="w-3 h-3" />
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>

      </div>

      {/* Recent Activity split grids: Recent transcripts vs Ingest block */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-2">
        {/* Recent transcripts */}
        <div className="flex flex-col gap-4">
          <h3 className="font-display font-semibold text-white text-sm flex items-center gap-1.5">
            <FileText className="w-4 h-4 text-glow-cyan" />
            <span>Recent Transcript records</span>
          </h3>

          <div className="glass-panel rounded-2xl border-white/5 overflow-hidden">
            <div className="divide-y divide-white/5">
              {interviews.slice(0, 3).map((interview) => (
                <div
                  key={interview.id}
                  onClick={() => navigate('interview-detail', { id: interview.id })}
                  className="px-4 py-3.5 hover:bg-white/5 transition-all cursor-pointer flex items-center justify-between gap-4"
                >
                  <div className="flex flex-col gap-0.5">
                    <span className="font-semibold text-white text-xs sm:text-sm">
                      {interview.title}
                    </span>
                    <div className="flex items-center gap-2 text-[10px] text-slate-500 font-mono mt-0.5">
                      <span>{interview.interviewee}</span>
                      <span>·</span>
                      <span>{interview.company}</span>
                      <span>·</span>
                      <span>{interview.duration}</span>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <span className={`text-[9px] font-mono px-2 py-0.5 rounded-full border ${interview.sentiment === 'positive'
                        ? 'bg-emerald-500/15 border-emerald-500/30 text-emerald-400'
                        : interview.sentiment === 'neutral'
                          ? 'bg-slate-500/15 border-slate-500/30 text-slate-400'
                          : 'bg-amber-500/15 border-amber-500/30 text-amber-400'
                      }`}>
                      {interview.sentiment}
                    </span>
                    <ChevronRight className="w-4 h-4 text-slate-500" />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Telemetry log / Quick uploader */}
        <div className="flex flex-col gap-4">
          <h3 className="font-display font-semibold text-white text-sm flex items-center gap-1.5">
            <Cpu className="w-4 h-4 text-emerald-400" />
            <span>Synthetic Telemetry Feed</span>
          </h3>

          <div className="glass-panel p-4 rounded-2xl border-white/5 font-mono text-[10px] leading-relaxed text-slate-400 flex flex-col gap-2 h-full max-h-[190px] overflow-y-auto">
            {getDynamicLogs().map((log, idx) => (
              <div key={idx} className={`flex items-start gap-1.5 ${idx === 0 ? 'border-b border-white/5 pb-1.5 text-slate-500' : ''}`}>
                <span>[{log.time}]</span>
                <span className={`${log.color} font-bold`}>[{log.tag}]</span>
                <span>{log.text}</span>
              </div>
            ))}
          </div>
        </div>

      </div>

    </div>
  );
};


// ========================================================
// 4. INTERVIEWS LIST & DETAIL VIEW
// ========================================================
export const InterviewsListView: React.FC = () => {
  const { interviews, navigate, deleteInterview } = useApp();
  const [searchTerm, setSearchTerm] = useState('');
  const [sentimentFilter, setSentimentFilter] = useState<string>('all');
  const [showPortal, setShowPortal] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  // Filter interviews
  const filtered = interviews.filter((item) => {
    const matchesSearch = item.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.interviewee.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.company.toLowerCase().includes(searchTerm.toLowerCase());

    const matchesSentiment = sentimentFilter === 'all' || item.sentiment === sentimentFilter;

    return matchesSearch && matchesSentiment;
  });

  return (
    <div className="w-full max-w-[96%] xl:max-w-[98%] mx-auto px-6 py-8 flex flex-col gap-6 animate-in fade-in slide-in-from-bottom-4 duration-500 pb-28">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-white/5 pb-4">
        <div>
          <h1 className="text-2xl font-display font-extrabold text-white tracking-tight">Customer Conversations</h1>
          <p className="text-xs text-slate-400">Manage, transcribe, and run semantic extracts on conversation data.</p>
        </div>

        <button
          onClick={() => setShowPortal(!showPortal)}
          className="px-4 py-2 bg-gradient-to-r from-glow-blue to-glow-purple hover:opacity-90 text-white font-bold text-xs rounded-xl flex items-center gap-1.5 self-start cursor-pointer shadow-md"
        >
          {showPortal ? "Close Ingestion Portal" : "Upload Conversation"}
        </button>
      </div>

      {/* Conditionally show uploader portal or active processing */}
      {showPortal && (
        <div className="border border-white/5 bg-slate-950/20 p-6 rounded-3xl">
          <UploadPortal />
        </div>
      )}

      {/* Ingestion Search and Filter block */}
      <div className="flex flex-col sm:flex-row items-center gap-3 w-full">
        <div className="relative w-full sm:flex-grow">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search interviews by keyword, name, or company..."
            className="w-full pl-10 pr-4 py-2 text-xs glass-input"
          />
        </div>

        <div className="flex items-center gap-2 shrink-0 w-full sm:w-auto">
          <Filter className="w-4 h-4 text-slate-500 hidden sm:block" />
          <select
            value={sentimentFilter}
            onChange={(e) => setSentimentFilter(e.target.value)}
            className="w-full sm:w-44 py-2 px-3 text-xs glass-input focus:outline-none"
          >
            <option value="all">All Sentiments</option>
            <option value="positive">Positive</option>
            <option value="neutral">Neutral</option>
            <option value="constructive">Constructive</option>
          </select>
        </div>
      </div>

      {/* Transcript cards list */}
      {filtered.length === 0 ? (
        <div className="glass-panel p-12 rounded-3xl border-white/5 text-center flex flex-col items-center gap-4 py-16">
          <div className="w-12 h-12 rounded-full border border-white/10 flex items-center justify-center text-slate-500">
            <Search className="w-6 h-6" />
          </div>
          <div>
            <h3 className="font-display font-semibold text-white text-sm">No matched conversations</h3>
            <p className="text-xs text-slate-400 max-w-xs mx-auto leading-relaxed mt-1">
              Try adjusting your filters or upload a new raw text transcript.
            </p>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filtered.map((item) => (
            <div
              key={item.id}
              className="glass-panel p-5 rounded-3xl border-white/5 bg-[#0a0f1e]/30 hover:bg-[#0c142c]/50 hover:border-glow-blue/20 transition-all duration-300 flex flex-col justify-between h-[230px] group cursor-pointer"
              onClick={() => navigate('interview-detail', { id: item.id })}
            >
              <div>
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-mono uppercase text-slate-500">
                    {item.company}
                  </span>
                  <span className={`text-[9px] font-mono px-2 py-0.5 rounded-full border ${item.sentiment === 'positive'
                      ? 'bg-emerald-500/15 border-emerald-500/30 text-emerald-400'
                      : item.sentiment === 'neutral'
                        ? 'bg-slate-500/15 border-slate-500/30 text-slate-400'
                        : 'bg-amber-500/15 border-amber-500/30 text-amber-400'
                    }`}>
                    {item.sentiment}
                  </span>
                </div>

                <h3 className="font-display font-bold text-white text-sm tracking-wide mt-2 group-hover:text-glow-blue transition-colors duration-200 line-clamp-1">
                  {item.title}
                </h3>

                <div className="flex items-center gap-2 mt-1 text-[10px] font-mono text-slate-400">
                  <span className="text-indigo-400 font-semibold">{item.interviewee}</span>
                  <span>·</span>
                  <span>{item.date}</span>
                </div>

                <p className="text-xs text-slate-400 leading-relaxed mt-2 line-clamp-2">
                  {item.summary}
                </p>
              </div>

              <div className="mt-4 pt-3 border-t border-white/5 flex items-center justify-between text-[10px] text-slate-500 font-mono">
                <div className="flex items-center gap-1.5">
                  <Clock className="w-3.5 h-3.5" />
                  <span>{item.duration}</span>
                </div>

                <div className="flex items-center gap-3">
                  {deletingId === item.id ? (
                    <div className="flex items-center gap-1.5 animate-in fade-in zoom-in-95 duration-200">
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          deleteInterview(item.id);
                          setDeletingId(null);
                        }}
                        className="px-2 py-0.5 bg-red-600 hover:bg-red-700 text-white rounded text-[10px] font-bold cursor-pointer transition-colors"
                      >
                        Confirm
                      </button>
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          setDeletingId(null);
                        }}
                        className="px-2 py-0.5 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded text-[10px] cursor-pointer transition-colors"
                      >
                        Cancel
                      </button>
                    </div>
                  ) : (
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        setDeletingId(item.id);
                      }}
                      className="p-1 hover:text-red-400 transition-colors cursor-pointer"
                      title="Delete Transcript File"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  )}
                  <ChevronRight className="w-4 h-4 text-slate-400 group-hover:text-white transition-colors" />
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export const InterviewDetailView: React.FC = () => {
  const { selectedInterviewId, interviews, concepts, navigate, showToast, deleteInterview, refreshInterviews } = useApp();
  const [activeSegmentIndex, setActiveSegmentIndex] = useState<number | null>(null);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);

  const interview = interviews.find((item) => item.id === selectedInterviewId);
  const [triedRefresh, setTriedRefresh] = useState(false);

  useEffect(() => {
    // If interview is missing, try refreshing interviews from server once
    if (!interview && selectedInterviewId && !triedRefresh) {
      setTriedRefresh(true);
      (async () => {
        await refreshInterviews();
      })();
    }
  }, [interview, selectedInterviewId, triedRefresh, refreshInterviews]);

  if (!interview) {
    return (
      <div className="w-full max-w-7xl mx-auto px-6 py-12 text-center flex flex-col items-center justify-center gap-4">
        <AlertOctagon className="w-12 h-12 text-amber-400 animate-pulse" />
        <h2 className="text-white font-display font-bold text-lg">Loading interview…</h2>
        <p className="text-sm text-slate-400">Attempting to locate the interview file. If this was an uploaded transcript, it may take a moment to sync.</p>
        <div className="flex gap-3 mt-4">
          <button onClick={() => navigate('interviews')} className="text-xs text-glow-blue underline">
            Return to directory list
          </button>
          <button
            onClick={async () => {
              setTriedRefresh(false);
            }}
            className="text-xs text-slate-300 underline"
          >
            Retry
          </button>
        </div>
      </div>
    );
  }

  // Draw conceptual link animation trigger
  const handleTriggerConceptSync = (conceptId: string) => {
    const concept = concepts.find((c) => c.id === conceptId);
    showToast(`Drawn animated feedback connection to graph: [${concept?.name}]`, 'success');
  };

  // Ensure transcript and concepts arrays are safe to iterate
  const transcript = Array.isArray(interview.transcript)
    ? interview.transcript
    : (typeof interview.raw_transcript === 'string' && interview.raw_transcript.length > 0)
      ? interview.raw_transcript.split('\n').map((line, idx) => {
          const parts = line.split(':');
          const speaker = parts.length > 1 ? parts[0].trim() : 'Speaker';
          const text = parts.length > 1 ? parts.slice(1).join(':').trim() : line.trim();
          return { speaker, timestamp: '', text, insightId: undefined };
        })
      : [];

  const conceptIds = Array.isArray(interview.concepts) ? interview.concepts : [];

  return (
    <div className="w-full max-w-[96%] xl:max-w-[98%] mx-auto px-6 py-8 flex flex-col gap-6 animate-in fade-in slide-in-from-bottom-4 duration-500 pb-28">

      {/* Top Header details */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-white/5 pb-4">
        <div className="flex flex-col gap-1">
          <button
            onClick={() => navigate('interviews')}
            className="text-[10px] font-mono text-slate-500 hover:text-white uppercase tracking-wider self-start flex items-center gap-1 mb-1"
          >
            ← Back to directory list
          </button>
          <span className="text-[10px] font-mono uppercase text-glow-cyan tracking-widest uppercase">
            Transcript Detail · {interview.company}
          </span>
          <h1 className="text-xl sm:text-2xl font-display font-extrabold text-white tracking-tight mt-0.5">
            {interview.title}
          </h1>
        </div>

        <div className="flex items-center gap-3">
          <span className={`text-[10px] font-mono px-3 py-1 rounded-full border uppercase tracking-wider font-semibold ${interview.sentiment === 'positive'
              ? 'bg-emerald-500/15 border-emerald-500/30 text-emerald-400'
              : interview.sentiment === 'neutral'
                ? 'bg-slate-500/15 border-slate-500/30 text-slate-400'
                : 'bg-amber-500/15 border-amber-500/30 text-amber-400'
            }`}>
            Sentiment: {interview.sentiment}
          </span>
          <button
            onClick={() => navigate('knowledge-graph', { id: interview.id })}
            className="px-3.5 py-1.5 border border-white/5 bg-slate-900/80 hover:bg-slate-800 text-slate-300 hover:text-white text-xs font-semibold rounded-xl flex items-center gap-1 cursor-pointer transition-colors"
          >
            <Sparkles className="w-3.5 h-3.5 text-glow-purple" />
            <span>Map on graph</span>
          </button>
          {showDeleteConfirm ? (
            <div className="flex items-center gap-1.5 bg-red-950/40 border border-red-500/20 p-1 px-2.5 rounded-xl animate-in fade-in zoom-in-95 duration-200">
              <span className="text-[10px] font-mono text-red-300 mr-1.5 font-bold">Purge permanent?</span>
              <button
                onClick={() => {
                  deleteInterview(interview.id);
                  setShowDeleteConfirm(false);
                }}
                className="px-2 py-0.5 bg-red-600 hover:bg-red-700 text-white text-[10px] font-bold rounded-lg cursor-pointer transition-colors"
              >
                Yes, Purge
              </button>
              <button
                onClick={() => setShowDeleteConfirm(false)}
                className="px-2 py-0.5 bg-slate-800 hover:bg-slate-700 text-slate-300 text-[10px] rounded-lg cursor-pointer transition-colors"
              >
                Cancel
              </button>
            </div>
          ) : (
            <button
              onClick={() => setShowDeleteConfirm(true)}
              className="px-3.5 py-1.5 border border-red-500/20 bg-red-950/20 hover:bg-red-950/40 text-red-400 hover:text-red-300 text-xs font-semibold rounded-xl flex items-center gap-1 cursor-pointer transition-colors"
              title="Delete Transcript File"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>Delete File</span>
            </button>
          )}
        </div>
      </div>

      {/* Grid Layout: Left Column - Floating Paper Transcript (8/12) / Right Column - AI Insights Drawer (4/12) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">

        {/* Left Column: Paper Transcript */}
        <div className="lg:col-span-8 flex flex-col gap-4">
          <div className="glass-panel p-6 rounded-3xl border-white/5 bg-[#090e1b]/40 flex flex-col gap-4 shadow-xl">
            <div className="flex items-center justify-between border-b border-white/5 pb-2.5">
              <span className="text-[10px] font-mono text-slate-500 uppercase tracking-widest">
                VERBATIM SESSION RECORD (HIGHLIGHTED PAIN POINTS)
              </span>
              <span className="text-[9px] font-mono text-slate-500">
                Duration: {interview.duration} · {interview.date}
              </span>
            </div>

            <div className="flex flex-col gap-5 mt-2">
              {transcript.map((seg, idx) => {
                const isHovered = activeSegmentIndex === idx;
                const hasInsight = !!seg.insightId;

                return (
                  <div
                    key={idx}
                    onMouseEnter={() => hasInsight && setActiveSegmentIndex(idx)}
                    onMouseLeave={() => hasInsight && setActiveSegmentIndex(null)}
                    className={`p-3.5 rounded-2xl transition-all duration-300 border border-transparent ${isHovered
                        ? 'bg-blue-950/15 border-glow-blue/10 shadow-lg'
                        : 'bg-transparent'
                      }`}
                  >
                    <div className="flex items-center justify-between mb-1 text-[10px] font-mono text-slate-500">
                      <span className="font-bold text-slate-300">{seg.speaker}</span>
                      <span>{seg.timestamp}</span>
                    </div>

                    <p className={`text-xs sm:text-sm leading-relaxed ${hasInsight
                        ? 'bg-glow-blue/5 border-b border-dotted border-glow-blue text-white cursor-pointer hover:bg-glow-blue/10 px-1 rounded transition-colors'
                        : 'text-slate-300'
                      }`}>
                      {seg.text}
                    </p>

                    {/* Pop out hover alert detailing inline extracted pattern */}
                    {isHovered && seg.insightId && (
                      <div className="mt-2.5 p-3 rounded-xl bg-slate-950/90 border border-glow-purple/20 text-[11px] text-slate-300 leading-normal flex flex-col gap-1.5 animate-in fade-in slide-in-from-top-1">
                        <div className="flex items-center justify-between">
                          <span className="font-mono text-[9px] uppercase font-bold text-glow-purple">
                            Isolated customer friction point
                          </span>
                          <span className="text-glow-cyan text-[9px] font-mono">Similarity Score: 92%</span>
                        </div>
                        <p className="text-slate-400 italic">
                          "This statement correlates with structural complaints regarding spreadsheet exports."
                        </p>
                        <button
                          onClick={() => handleTriggerConceptSync('concept-1')}
                          className="mt-1 self-start font-mono text-[9px] text-glow-cyan font-bold uppercase hover:underline"
                        >
                          → Verify semantic graph stitch line
                        </button>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Right Column: AI Insights Drawer */}
        <div className="lg:col-span-4 flex flex-col gap-4">
          <div className="glass-panel p-5 rounded-3xl border-white/5 bg-[#0e142b]/20 flex flex-col gap-4">
            <div className="border-b border-white/5 pb-2">
              <h3 className="font-display font-semibold text-white text-xs sm:text-sm flex items-center gap-1.5 uppercase tracking-wide">
                <Sparkles className="w-4 h-4 text-glow-purple" />
                <span>AI Pipeline Summary</span>
              </h3>
            </div>

            <div>
              <span className="text-[10px] font-mono uppercase text-slate-500">Isolated summary brief</span>
              <p className="text-xs text-slate-300 leading-relaxed mt-1">
                {interview.summary}
              </p>
            </div>

            <div className="border-t border-white/5 pt-3">
              <span className="text-[10px] font-mono uppercase text-slate-500">Session metadata</span>
              <div className="flex flex-col gap-2 mt-2 text-xs text-slate-300">
                <div className="flex justify-between items-center bg-slate-900/40 p-2 rounded-xl border border-white/5">
                  <span className="text-slate-500 font-mono text-[10px]">Participant:</span>
                  <span className="font-semibold">{interview.interviewee}</span>
                </div>
                <div className="flex justify-between items-center bg-slate-900/40 p-2 rounded-xl border border-white/5">
                  <span className="text-slate-500 font-mono text-[10px]">Interviewer:</span>
                  <span className="font-semibold">{interview.interviewerName || 'Alex Rivera'}</span>
                </div>
                <div className="flex justify-between items-center bg-slate-900/40 p-2 rounded-xl border border-white/5">
                  <span className="text-slate-500 font-mono text-[10px]">Date:</span>
                  <span className="font-semibold">{interview.date}</span>
                </div>
                <div className="flex justify-between items-center bg-slate-900/40 p-2 rounded-xl border border-white/5">
                  <span className="text-slate-500 font-mono text-[10px]">Type:</span>
                  <span className="font-semibold uppercase text-[10px] bg-indigo-500/10 border border-indigo-500/20 px-2 py-0.5 rounded-full text-indigo-400 font-mono">{interview.interviewType || '1-on-1 interview'}</span>
                </div>
                <div className="flex justify-between items-center bg-slate-900/40 p-2 rounded-xl border border-white/5">
                  <span className="text-slate-500 font-mono text-[10px]">Duration:</span>
                  <span className="font-semibold font-mono text-glow-cyan">{interview.duration}</span>
                </div>
              </div>
            </div>

            <div className="border-t border-white/5 pt-3 flex flex-col gap-2">
              <span className="text-[10px] font-mono uppercase text-slate-500">Connected concepts nodes</span>
              <div className="flex flex-wrap gap-2 mt-1">
                {conceptIds.map((conceptId) => {
                  const concept = concepts.find((c) => c.id === conceptId);
                  return (
                    <button
                      key={conceptId}
                      onClick={() => navigate('concept-detail', { id: conceptId })}
                      className="px-2.5 py-1 rounded-lg bg-slate-900 border border-white/5 hover:border-glow-purple/20 hover:text-glow-purple font-mono text-[10px] font-semibold text-slate-300 transition-all flex items-center gap-1"
                    >
                      <Layers className="w-3 h-3 text-glow-blue" />
                      <span>{concept?.name || 'Concept'}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="border-t border-white/5 pt-3">
              <span className="text-[10px] font-mono uppercase text-slate-500">Context telemetry details</span>
              <div className="flex flex-col gap-1.5 mt-2 text-[10px] font-mono text-slate-500">
                <div className="flex justify-between">
                  <span>Language model:</span>
                  <span className="text-slate-300">Llama 3.3 70B (Groq Cloud API)</span>
                </div>
                <div className="flex justify-between">
                  <span>Embedding matrix:</span>
                  <span className="text-slate-300">Cos-Similarity 768d</span>
                </div>
                <div className="flex justify-between">
                  <span>Ingestion speed:</span>
                  <span className="text-emerald-400">1.2 seconds</span>
                </div>
              </div>
            </div>
          </div>
        </div>

      </div>

    </div>
  );
};


// ========================================================
// 5. CONCEPTS VIEW & DETAIL VIEW
// ========================================================
export const ConceptsListView: React.FC = () => {
  const { concepts, navigate } = useApp();
  const [searchTerm, setSearchTerm] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<string>('all');

  const filtered = concepts.filter((item) => {
    const matchesSearch = item.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.description.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = categoryFilter === 'all' || item.category === categoryFilter;
    return matchesSearch && matchesCategory;
  });

  return (
    <div className="w-full max-w-[96%] xl:max-w-[98%] mx-auto px-6 py-8 flex flex-col gap-6 animate-in fade-in slide-in-from-bottom-4 duration-500 pb-28">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-white/5 pb-4">
        <div>
          <h1 className="text-2xl font-display font-extrabold text-white tracking-tight">Isolated Customer Patterns</h1>
          <p className="text-xs text-slate-400">Recurring conceptual clusters discovered automatically across target audiences.</p>
        </div>

        <button
          onClick={() => navigate('knowledge-graph')}
          className="px-4 py-2 bg-gradient-to-r from-glow-blue to-glow-purple hover:opacity-90 text-white font-bold text-xs rounded-xl flex items-center gap-1.5 self-start cursor-pointer shadow-md animate-pulse"
        >
          <Sparkles className="w-3.5 h-3.5" />
          <span>Synthesize 3D Universe</span>
        </button>
      </div>

      <div className="flex flex-col sm:flex-row items-center gap-3 w-full">
        <div className="relative w-full sm:flex-grow">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search concepts by keyword, title, or category details..."
            className="w-full pl-10 pr-4 py-2 text-xs glass-input"
          />
        </div>

        <div className="flex items-center gap-2 shrink-0 w-full sm:w-auto">
          <Filter className="w-4 h-4 text-slate-500 hidden sm:block" />
          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            className="w-full sm:w-44 py-2 px-3 text-xs glass-input"
          >
            <option value="all">All Clusters</option>
            <option value="friction">Frictions</option>
            <option value="need">Latent Needs</option>
            <option value="feature_request">Feature Requests</option>
            <option value="delighter">Delighters</option>
          </select>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filtered.map((item) => (
          <div
            key={item.id}
            onClick={() => navigate('concept-detail', { id: item.id })}
            className="glass-panel p-5 rounded-3xl border-white/5 hover:border-glow-purple/20 bg-[#0d142c]/20 hover:bg-[#0d142c]/40 transition-all duration-300 flex flex-col justify-between h-[210px] group cursor-pointer relative overflow-hidden"
          >
            <div>
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-mono uppercase text-slate-500">
                  {item.category.replace('_', ' ')}
                </span>
                <span className="text-[9px] font-mono bg-glow-blue/10 border border-glow-blue/20 px-2 py-0.5 rounded text-glow-blue font-bold">
                  {item.frequency} mentions
                </span>
              </div>

              <h3 className="font-display font-bold text-white text-sm tracking-wide mt-2 group-hover:text-glow-purple transition-colors duration-200 line-clamp-1">
                {item.name}
              </h3>

              <p className="text-xs text-slate-400 leading-relaxed mt-2 line-clamp-3">
                {item.description}
              </p>
            </div>

            <div className="mt-4 pt-3 border-t border-white/5 flex items-center justify-between text-[10px] text-slate-500 font-mono">
              <span>Quotes matched: {item.quotes.length}</span>
              <span className="text-glow-cyan flex items-center gap-0.5">
                <span>Synthesize</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export const ConceptDetailView: React.FC = () => {
  const { selectedConceptId, concepts, navigate, showToast } = useApp();

  const concept = concepts.find((item) => item.id === selectedConceptId);

  if (!concept) {
    return (
      <div className="w-full max-w-7xl mx-auto px-6 py-12 text-center flex flex-col items-center justify-center gap-4">
        <AlertOctagon className="w-12 h-12 text-red-500 animate-pulse" />
        <h2 className="text-white font-display font-bold text-lg">Concept cluster not found</h2>
        <button onClick={() => navigate('concepts')} className="text-xs text-glow-blue underline">
          Return to concept list
        </button>
      </div>
    );
  }

  return (
    <div className="w-full max-w-[96%] xl:max-w-[98%] mx-auto px-6 py-8 flex flex-col gap-6 animate-in fade-in slide-in-from-bottom-4 duration-500 pb-28">

      {/* Top Header details */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-white/5 pb-4">
        <div className="flex flex-col gap-1">
          <button
            onClick={() => navigate('concepts')}
            className="text-[10px] font-mono text-slate-500 hover:text-white uppercase tracking-wider self-start flex items-center gap-1 mb-1"
          >
            ← Back to patterns list
          </button>
          <span className="text-[10px] font-mono uppercase text-glow-purple tracking-widest">
            Isolated Concept · Category: {concept.category}
          </span>
          <h1 className="text-xl sm:text-2xl font-display font-extrabold text-white tracking-tight mt-0.5">
            {concept.name}
          </h1>
        </div>
      </div>

      {/* Main split: Left - Markdown Insight (8/12) / Right - Backlinks and Similarity (4/12) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">

        {/* Left: Beautifully synthesized Markdown content */}
        <div className="lg:col-span-8 flex flex-col gap-4">
          <div className="glass-panel p-6 rounded-3xl border-white/5 bg-[#080d1a]/55">
            {renderSimpleMarkdown(concept.markdownInsight)}
          </div>

          {/* Verbatim In-depth Quotes matched list */}
          <div className="flex flex-col gap-3 mt-4">
            <h3 className="font-display font-semibold text-white text-xs sm:text-sm uppercase tracking-wide flex items-center gap-1.5">
              <Quote className="w-4 h-4 text-glow-purple" />
              <span>Verbatim user quotes mapping</span>
            </h3>

            <div className="flex flex-col gap-3.5">
              {concept.quotes.map((q, idx) => (
                <div
                  key={idx}
                  onClick={() => navigate('interview-detail', { id: q.interviewId })}
                  className="glass-panel p-4 rounded-2xl border-white/5 bg-slate-900/10 hover:bg-slate-900/40 hover:border-glow-blue/20 transition-all duration-300 cursor-pointer flex flex-col gap-2 group"
                >
                  <p className="text-xs sm:text-sm italic text-slate-300 leading-relaxed">
                    "{q.quote}"
                  </p>

                  <div className="flex items-center justify-between text-[10px] text-slate-500 font-mono mt-1 pt-2 border-t border-white/5">
                    <div className="flex items-center gap-1.5">
                      <span className="font-bold text-slate-400">{q.interviewee}</span>
                      <span>·</span>
                      <span>{q.company}</span>
                    </div>

                    <div className="flex items-center gap-1 text-glow-cyan opacity-0 group-hover:opacity-100 transition-opacity duration-200">
                      <span>Examine transcript context</span>
                      <ChevronRight className="w-3.5 h-3.5" />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right: Backlinks sidebar details */}
        <div className="lg:col-span-4 flex flex-col gap-4">
          {/* Metadata box */}
          <div className="glass-panel p-5 rounded-3xl border-white/5 bg-[#0c1328]/30 flex flex-col gap-3.5">
            <div className="border-b border-white/5 pb-2">
              <h4 className="font-display font-semibold text-white text-xs uppercase tracking-wider">
                Neural telemetry details
              </h4>
            </div>

            <div className="flex flex-col gap-2.5 text-xs">
              <div className="flex justify-between items-center font-mono text-[10px] text-slate-500">
                <span>TOTAL MENTIONS:</span>
                <span className="text-glow-blue font-bold font-sans text-xs">{concept.frequency} cycles</span>
              </div>
              <div className="flex justify-between items-center font-mono text-[10px] text-slate-500">
                <span>INGEST DATE:</span>
                <span className="text-slate-300">July 2026</span>
              </div>
              <div className="flex justify-between items-center font-mono text-[10px] text-slate-500">
                <span>DENSITY WEIGHTS:</span>
                <span className="text-glow-purple font-bold">HIGH CLUSTER</span>
              </div>
            </div>
          </div>

          {/* Connected Similar concepts list */}
          <div className="glass-panel p-5 rounded-3xl border-white/5 bg-[#0c1328]/30 flex flex-col gap-3.5">
            <div className="border-b border-white/5 pb-2">
              <h4 className="font-display font-semibold text-white text-xs uppercase tracking-wider">
                Cross-Concept Similarity
              </h4>
            </div>

            <div className="flex flex-col gap-2 font-mono text-[10px]">
              {concept.similarityWithOthers.map((sim) => {
                const target = concepts.find((c) => c.id === sim.conceptId);
                return (
                  <button
                    key={sim.conceptId}
                    onClick={() => navigate('concept-detail', { id: sim.conceptId })}
                    className="p-2 border border-white/5 bg-slate-950/40 rounded-xl hover:border-glow-cyan hover:text-white transition-all flex items-center justify-between text-left cursor-pointer"
                  >
                    <span className="text-slate-400 font-sans font-medium line-clamp-1">{target?.name || 'Concept'}</span>
                    <span className="text-glow-cyan font-bold">{(sim.score * 100).toFixed(0)}% score</span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

      </div>

    </div>
  );
};


// ========================================================
// 6. ANALYTICS VIEW
// ========================================================
export const AnalyticsView: React.FC = () => {
  const { concepts, interviews } = useApp();

  return (
    <div className="w-full max-w-[96%] xl:max-w-[98%] mx-auto px-6 py-8 flex flex-col gap-8 animate-in fade-in slide-in-from-bottom-4 duration-500 pb-28">
      <div>
        <h1 className="text-2xl font-display font-extrabold text-white tracking-tight">Intelligence Diagnostics</h1>
        <p className="text-xs text-slate-400">Advanced 3D Concentric progress metrics and recurring conceptual analytics indicators.</p>
      </div>

      {/* Concentric progress widgets (The customized UI) */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">

        {/* Ring Widget 1 */}
        <div className="glass-panel p-6 rounded-3xl border-white/5 flex flex-col items-center text-center gap-4 relative overflow-hidden">
          <span className="text-[10px] font-mono uppercase text-slate-500">Theme saturation density</span>

          {/* Circular 3D progress visual element */}
          <div className="relative w-36 h-36 flex items-center justify-center">
            {/* Pulsing glow background */}
            <div className="absolute inset-2.5 rounded-full border-4 border-transparent border-t-glow-blue border-r-glow-purple animate-spin" style={{ animationDuration: '4s' }} />
            <div className="absolute inset-5 rounded-full border border-white/5" />
            <div className="absolute inset-10 rounded-full border border-transparent border-b-glow-cyan border-l-glow-purple animate-spin" style={{ animationDuration: '8s' }} />

            <div className="flex flex-col items-center font-display font-extrabold text-white">
              <span className="text-2xl">84%</span>
              <span className="text-[8px] font-mono text-slate-500 uppercase tracking-widest mt-0.5">Saturation</span>
            </div>
          </div>

          <p className="text-xs text-slate-400 leading-relaxed max-w-xs">
            Overlaps between manual feedback copies and tool collaboration channels reveal a unified, high-saturation friction zone.
          </p>
        </div>

        {/* Ring Widget 2 */}
        <div className="glass-panel p-6 rounded-3xl border-white/5 flex flex-col items-center text-center gap-4 relative overflow-hidden">
          <span className="text-[10px] font-mono uppercase text-slate-500">Active Concept resolution</span>

          <div className="relative w-36 h-36 flex items-center justify-center">
            <div className="absolute inset-2.5 rounded-full border-4 border-transparent border-b-glow-cyan border-t-glow-blue animate-spin" style={{ animationDuration: '6s' }} />
            <div className="absolute inset-5 rounded-full border border-white/5" />

            <div className="flex flex-col items-center font-display font-extrabold text-white">
              <span className="text-2xl">91%</span>
              <span className="text-[8px] font-mono text-slate-500 uppercase tracking-widest mt-0.5">Resolution</span>
            </div>
          </div>

          <p className="text-xs text-slate-400 leading-relaxed max-w-xs">
            Synthesizer models have mapped quotes with strong confidence metrics into our high-dimensional neural graph vectors.
          </p>
        </div>

        {/* Ring Widget 3 */}
        <div className="glass-panel p-6 rounded-3xl border-white/5 flex flex-col items-center text-center gap-4 relative overflow-hidden">
          <span className="text-[10px] font-mono uppercase text-slate-500">Workspace data index ratio</span>

          <div className="relative w-36 h-36 flex items-center justify-center">
            <div className="absolute inset-2.5 rounded-full border-4 border-transparent border-r-glow-purple border-l-glow-cyan animate-spin" style={{ animationDuration: '5s' }} />
            <div className="absolute inset-5 rounded-full border border-white/5" />

            <div className="flex flex-col items-center font-display font-extrabold text-white">
              <span className="text-2xl">72%</span>
              <span className="text-[8px] font-mono text-slate-500 uppercase tracking-widest mt-0.5">Ratio</span>
            </div>
          </div>

          <p className="text-xs text-slate-400 leading-relaxed max-w-xs">
            Ingestion queues are fully processed. Team members have resolved and verified core concept links with high consistency.
          </p>
        </div>

      </div>

      {/* Theme Evolution list bento grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Top recurring themes list */}
        <div className="flex flex-col gap-4">
          <h3 className="font-display font-semibold text-white text-sm flex items-center gap-1.5 uppercase tracking-wide">
            <Layers className="w-4 h-4 text-glow-purple" />
            <span>Top Recurring Theme Clusters</span>
          </h3>

          <div className="glass-panel p-5 rounded-3xl border-white/5 flex flex-col gap-3.5 h-full justify-between">
            {concepts.slice(0, 4).map((concept, idx) => (
              <div key={concept.id} className="flex items-center justify-between gap-4 py-2 border-b border-white/5 last:border-none">
                <div className="flex items-center gap-3">
                  <div className="w-7 h-7 rounded-lg bg-slate-900 border border-white/5 flex items-center justify-center font-mono text-xs text-slate-400 font-bold">
                    {idx + 1}
                  </div>
                  <div className="flex flex-col">
                    <span className="text-xs font-semibold text-white">{concept.name}</span>
                    <span className="text-[9px] font-mono uppercase text-slate-500 tracking-wide">{concept.category}</span>
                  </div>
                </div>

                <div className="flex items-center gap-2 font-mono text-[11px]">
                  <span className="text-glow-blue font-bold">{concept.frequency} mentions</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Upload and growth analytics */}
        <div className="flex flex-col gap-4">
          <h3 className="font-display font-semibold text-white text-sm flex items-center gap-1.5 uppercase tracking-wide">
            <TrendingUp className="w-4 h-4 text-glow-cyan" />
            <span>Neural database expansion timeline</span>
          </h3>

          <div className="glass-panel p-5 rounded-3xl border-white/5 flex flex-col justify-between min-h-[220px]">
            <p className="text-xs text-slate-400 leading-relaxed">
              Below is the vectorized indexing progression showing how many raw statements have been successfully mapped into high-density conceptual links since checkout.
            </p>

            {/* Simulated bar chart */}
            <div className="flex items-end justify-between gap-3 h-28 pt-4">
              {[12, 24, 18, 35, 48, 56].map((val, idx) => {
                const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'];
                return (
                  <div key={idx} className="flex flex-col items-center gap-2 flex-grow">
                    <div className="w-full relative rounded bg-slate-900 border border-white/5 overflow-hidden h-20 flex items-end">
                      {/* Active level indicator bar */}
                      <div
                        className="w-full bg-gradient-to-t from-glow-blue to-glow-cyan shadow-[0_0_10px_rgba(93,224,255,0.4)]"
                        style={{ height: `${val}%` }}
                      />
                    </div>
                    <span className="font-mono text-[9px] text-slate-500 uppercase">{months[idx]}</span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

      </div>

    </div>
  );
};


// ========================================================
// 7. BILLING VIEW
// ========================================================
export const BillingView: React.FC = () => {
  const { isProUser, upgradeToPro, navigate, interviews, setSelectedPlan, showToast } = useApp();
  const [showCancelConfirm, setShowCancelConfirm] = React.useState(false);
  const [canceling, setCanceling] = React.useState(false);

  const handleCancelSubscription = async () => {
    setCanceling(true);
    try {
      const res = await fetch(`${API_BASE}/api/billing/cancel`, { method: 'POST', credentials: 'include' });
      if (res.ok) {
        showToast('Subscription cancelled. Reverting to Sandbox.', 'success');
        // small delay to let toast show then reload to refresh session state
        setTimeout(() => window.location.reload(), 700);
      } else if (res.status === 401) {
        showToast('Please sign in to cancel your subscription.', 'error');
        navigate('login');
      } else {
        let errText = 'Failed to cancel subscription';
        try {
          const err = await res.json();
          errText = err.detail || err.message || errText;
        } catch (_) {}
        showToast(errText, 'error');
      }
    } catch (e) {
      console.error('Cancel request failed:', e);
      showToast('Network error cancelling subscription', 'error');
    } finally {
      setCanceling(false);
      setShowCancelConfirm(false);
    }
  };

  return (
    <div className="w-full max-w-[96%] xl:max-w-[98%] mx-auto px-6 py-8 flex flex-col gap-8 animate-in fade-in slide-in-from-bottom-4 duration-500 pb-28">
      <div>
        <h1 className="text-2xl font-display font-extrabold text-white tracking-tight font-sans">Workspace Billing</h1>
        <p className="text-xs text-slate-400">Review subscription levels, Stripe portals, metered limits, and invoices histories.</p>
      </div>

      {/* Plan summary */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">

        {/* Level diagnostics */}
        <div className="glass-panel p-6 rounded-3xl border-white/5 bg-[#0a0f1e]/30 flex flex-col justify-between min-h-[200px]">
          <div>
            <span className="text-[10px] font-mono uppercase text-slate-500">Current Workspace Plan</span>
            <h2 className="text-2xl font-display font-extrabold text-white mt-1">
              {isProUser ? "Synthesizer Pro Level" : "Sandbox Level"}
            </h2>
            <p className="text-xs text-slate-400 leading-normal mt-2">
              {isProUser
                ? "Your corporate node features unlimited transcript packet synthesis and full advanced 3D clusters."
                : "You are currently running the standard sandbox level. Upload limits are capped at 3 files."}
            </p>
          </div>

          {!isProUser ? (
            <button
              onClick={() => {
                setSelectedPlan({
                  name: 'Synthesizer Pro',
                  price: 2000,
                  interval: 'month'
                });
                navigate('payment-checkout');
              }}
              className="mt-6 px-4 py-2.5 bg-gradient-to-r from-glow-blue to-glow-purple hover:opacity-90 text-white font-bold text-xs rounded-xl flex items-center justify-center gap-1.5 shadow-lg cursor-pointer"
            >
              <Zap className="w-3.5 h-3.5 fill-current text-white animate-bounce" />
              <span>Upgrade to Synthesizer Pro</span>
            </button>
          ) : (
            <div className="mt-6 flex gap-3 items-start">
              {showCancelConfirm ? (
                <div className="flex items-center gap-2 bg-red-950/40 border border-red-500/20 p-2 px-3 rounded-2xl">
                  <span className="text-[12px] text-red-300 font-semibold">Are you sure you want to cancel?</span>
                  <button
                    onClick={handleCancelSubscription}
                    disabled={canceling}
                    className="px-3 py-1 bg-red-600 hover:bg-red-700 text-white rounded-lg text-xs font-bold"
                  >
                    {canceling ? 'Cancelling…' : 'Yes, Cancel'}
                  </button>
                  <button
                    onClick={() => setShowCancelConfirm(false)}
                    className="px-3 py-1 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-lg text-xs"
                  >
                    No
                  </button>
                </div>
              ) : (
                <>
                  <button
                    onClick={() => setShowCancelConfirm(true)}
                    className="px-4 py-2.5 bg-red-700 hover:bg-red-800 text-white font-bold text-xs rounded-xl flex items-center justify-center gap-1.5 shadow-lg cursor-pointer"
                    title="Cancel subscription and revert to Sandbox"
                  >
                    <span>Cancel Subscription</span>
                  </button>
                  <button
                    onClick={() => navigate('payment-checkout')}
                    className="px-4 py-2.5 bg-slate-800 hover:bg-slate-700 text-white font-bold text-xs rounded-xl flex items-center justify-center gap-1.5 shadow-lg cursor-pointer"
                  >
                    <span>Manage</span>
                  </button>
                </>
              )}
            </div>
          )}
        </div>

        {/* Metered usage indicators */}
        <div className="glass-panel p-6 rounded-3xl border-white/5 bg-[#0a0f1e]/30 flex flex-col justify-between min-h-[200px]">
          <div>
            <span className="text-[10px] font-mono uppercase text-slate-500">Metered API Usage limits</span>

            {/* Metres progress */}
            <div className="flex flex-col gap-1 mt-4">
              <div className="flex justify-between text-xs font-mono text-[10px] text-slate-400">
                <span>INGRESED TRANSCRIPTS:</span>
                <span className="text-white">{interviews.length} / {isProUser ? "Unlimited" : "3 files"}</span>
              </div>
              <div className="w-full bg-slate-900 border border-white/5 h-2.5 rounded-full overflow-hidden mt-1 relative">
                <div
                  className={`h-full rounded-full bg-gradient-to-r from-glow-blue to-glow-purple`}
                  style={{ width: isProUser ? `${Math.min(100, (interviews.length / 10) * 100)}%` : `${Math.min(100, (interviews.length / 3) * 100)}%` }}
                />
              </div>
            </div>

            <div className="flex flex-col gap-1 mt-4">
              <div className="flex justify-between text-xs font-mono text-[10px] text-slate-400">
                <span>SLOT INTEGRATIONS:</span>
                <span className="text-white">{isProUser ? "Active workflow sync" : "0 / 1 slot"}</span>
              </div>
              <div className="w-full bg-slate-900 border border-white/5 h-2.5 rounded-full overflow-hidden mt-1 relative">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-glow-cyan to-glow-blue"
                  style={{ width: isProUser ? '75%' : '0%' }}
                />
              </div>
            </div>
          </div>

          <p className="text-[10px] font-mono text-slate-500 mt-4 leading-normal uppercase">
            Reset cycle triggers automatically on August 1st, 2026.
          </p>
        </div>

      </div>

      {/* Invoices */}
      <div className="flex flex-col gap-4 mt-2">
        <h3 className="font-display font-semibold text-white text-sm flex items-center gap-1.5 uppercase tracking-wide">
          <FileText className="w-4 h-4 text-slate-400" />
          <span>Billing & Invoice records</span>
        </h3>

        <div className="glass-panel rounded-2xl border-white/5 overflow-hidden font-mono text-xs">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-950/40 border-b border-white/5 text-[10px] text-slate-500 uppercase tracking-wider">
                <th className="p-4">Invoice ref</th>
                <th className="p-4">Payment date</th>
                <th className="p-4">Amount</th>
                <th className="p-4">Status</th>
                <th className="p-4 text-right">Receipt</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5 text-[11px] text-slate-400">
              <tr className="hover:bg-white/5 transition-all">
                <td className="p-4 font-bold text-slate-300">#INV-2026-004</td>
                <td className="p-4">2026-07-01</td>
                <td className="p-4">₹2,000.00</td>
                <td className="p-4 text-emerald-400 font-bold">PAID VIA STRIPE</td>
                <td className="p-4 text-right">
                    <span className="text-slate-400">View record</span>
                  </td>
              </tr>
              <tr className="hover:bg-white/5 transition-all">
                <td className="p-4 font-bold text-slate-300">#INV-2026-003</td>
                <td className="p-4">2026-06-01</td>
                <td className="p-4">₹0.00</td>
                <td className="p-4 text-emerald-400 font-bold">PAID VIA FREE</td>
                  <td className="p-4 text-right">
                    <span className="text-slate-400">View record</span>
                  </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

    </div>
  );
};


function generateClientSvgAvatar(type: 'blue' | 'purple' | 'emerald' | 'amber') {
  const colorMap = {
    blue: { primary: '#4f8dff', secondary: '#5de0ff' },
    purple: { primary: '#7f5cff', secondary: '#c084fc' },
    emerald: { primary: '#10b981', secondary: '#34d399' },
    amber: { primary: '#f59e0b', secondary: '#fbbf24' }
  };
  const colors = colorMap[type] || colorMap.blue;
  
  const svg = `
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100">
      <defs>
        <linearGradient id="grad-${type}" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stop-color="${colors.primary}" />
          <stop offset="100%" stop-color="${colors.secondary}" />
        </linearGradient>
        <filter id="glow-${type}">
          <feGaussianBlur stdDeviation="3" result="blur" />
          <feComposite in="SourceGraphic" in2="blur" operator="over" />
        </filter>
      </defs>
      <style>
        @keyframes pulse {
          0% { transform: scale(1); opacity: 0.95; }
          50% { transform: scale(1.05); opacity: 1; filter: drop-shadow(0 0 8px ${colors.primary}); }
          100% { transform: scale(1); opacity: 0.95; }
        }
        @keyframes rotate-ring {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
        .core {
          transform-origin: center;
          animation: pulse 3s infinite ease-in-out;
        }
        .ring {
          transform-origin: center;
          animation: rotate-ring 8s infinite linear;
        }
      </style>
      <rect width="100%" height="100%" fill="#020617" rx="20"/>
      <path d="M 10,0 L 10,100 M 20,0 L 20,100 M 30,0 L 30,100 M 40,0 L 40,100 M 50,0 L 50,100 M 60,0 L 60,100 M 70,0 L 70,100 M 80,0 L 80,100 M 90,0 L 90,100" stroke="#1e293b" stroke-width="0.5"/>
      <path d="M 0,10 L 100,10 M 0,20 L 100,20 M 0,30 L 100,30 M 0,40 L 100,40 M 0,50 L 100,50 M 0,60 L 100,60 M 0,70 L 100,70 M 0,80 L 100,80 M 0,90 L 100,90" stroke="#1e293b" stroke-width="0.5"/>
      <circle class="ring" cx="50" cy="50" r="38" stroke="url(#grad-${type})" stroke-width="1.5" stroke-dasharray="15, 10, 5, 10" fill="none" opacity="0.8"/>
      <circle class="core" cx="50" cy="50" r="24" fill="url(#grad-${type})" filter="url(#glow-${type})"/>
      <circle cx="50" cy="50" r="16" fill="none" stroke="#ffffff" stroke-width="1" opacity="0.3"/>
      <line x1="50" y1="26" x2="50" y2="74" stroke="#ffffff" stroke-width="1" opacity="0.4"/>
      <line x1="26" y1="50" x2="74" y2="50" stroke="#ffffff" stroke-width="1" opacity="0.4"/>
      <circle cx="50" cy="50" r="6" fill="#020617"/>
      <circle cx="50" cy="50" r="3" fill="${colors.secondary}"/>
    </svg>
  `;
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}



// ========================================================
// 8. PROFILE VIEW
// ========================================================
export const ProfileView: React.FC = () => {
  const { userProfile, updateProfile, isProUser, showToast } = useApp();
  const [name, setName] = useState(userProfile.name);
  const [role, setRole] = useState(userProfile.role);
  const [company, setCompany] = useState(userProfile.company);
  const [email, setEmail] = useState(userProfile.email || 'alex.rivera@debrief.ai');
  const [gender, setGender] = useState(userProfile.gender || 'Non-binary');
  const [dob, setDob] = useState(userProfile.dob || '1995-10-14');
  const [avatar, setAvatar] = useState<string | undefined>(userProfile.avatar ?? undefined);

  useEffect(() => {
    setName(userProfile.name);
    setRole(userProfile.role);
    setCompany(userProfile.company);
    setEmail(userProfile.email || 'alex.rivera@debrief.ai');
    setGender(userProfile.gender || 'Non-binary');
    setDob(userProfile.dob || '1995-10-14');
    setAvatar(userProfile.avatar ?? undefined);
  }, [userProfile]);

  const avatarsList = [
    { name: 'Cyber Blue', url: generateClientSvgAvatar('blue') },
    { name: 'Quantum Purple', url: generateClientSvgAvatar('purple') },
    { name: 'Emerald Flux', url: generateClientSvgAvatar('emerald') },
    { name: 'Amber Core', url: generateClientSvgAvatar('amber') }
  ];

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await updateProfile({ name, role, company, email, gender, dob, avatar });
  };

  return (
    <div className="w-full max-w-[96%] xl:max-w-[98%] mx-auto px-6 py-8 flex flex-col gap-6 animate-in fade-in slide-in-from-bottom-4 duration-500 pb-28">
      <div>
        <h1 className="text-2xl font-display font-extrabold text-white tracking-tight">Personal Node Identity</h1>
        <p className="text-xs text-slate-400">Adjust personal tags, avatars, credentials, and demographics settings.</p>
      </div>

      <div className="glass-panel p-6 rounded-3xl border-white/5 bg-[#0a0f1e]/30">
        <form onSubmit={handleSubmit} className="flex flex-col gap-5">
          {/* Avatar row */}
          <div className="flex flex-col gap-4 border-b border-white/5 pb-5">
            <div className="flex items-center gap-4">
              <img
                src={avatar}
                alt="Avatar Profile"
                className="w-16 h-16 rounded-2xl object-cover border border-white/10 shadow-lg"
              />
              <div className="flex flex-col gap-1">
                <span className="text-xs font-semibold text-white">{name || 'Alex Rivera'}</span>
                <span className="text-[10px] font-mono text-slate-500 uppercase tracking-wider">
                  Subscription level: {isProUser ? "Synthesizer Pro Level" : "Sandbox Level"}
                </span>
                <span className="text-[9px] font-mono text-glow-cyan">Select avatar cluster or upload custom photo below</span>
              </div>
            </div>

            {/* Custom + predefined avatar options row */}
            <div className="flex flex-wrap items-center gap-4 mt-1">
              {/* Predefined custom avatars list */}
              <div className="flex gap-3 bg-slate-950/40 p-2.5 rounded-xl border border-white/5 w-fit">
                {avatarsList.map((av) => (
                  <button
                    key={av.name}
                    type="button"
                    onClick={async () => {
                      setAvatar(av.url);
                      await updateProfile({ avatar: av.url });
                      showToast(`Switched avatar preview to ${av.name}`, 'info');
                    }}
                    className={`relative w-10 h-10 rounded-lg overflow-hidden border-2 transition-all cursor-pointer ${avatar === av.url ? 'border-glow-cyan scale-105 shadow-[0_0_8px_rgba(93,224,255,0.4)]' : 'border-transparent opacity-60 hover:opacity-100'
                      }`}
                    title={av.name}
                  >
                    <img src={av.url} alt={av.name} className="w-full h-full object-cover" />
                  </button>
                ))}
              </div>

              {/* Photo Upload Option */}
              <div className="flex items-center gap-3 bg-slate-950/40 p-2.5 rounded-xl border border-white/5">
                <input
                  type="file"
                  id="avatar-upload"
                  accept="image/*"
                  className="hidden"
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (file) {
                      if (file.size > 5 * 1024 * 1024) {
                        showToast('File size must be below 5MB.', 'error');
                        return;
                      }
                      const reader = new FileReader();
                      reader.onload = async (event) => {
                        const base64 = event.target?.result as string;
                        if (base64) {
                          setAvatar(base64);
                          await updateProfile({ avatar: base64 });
                          showToast('Custom photo saved and synced to profile.', 'success');
                        }
                      };
                      reader.readAsDataURL(file);
                    }
                  }}
                />
                <label
                  htmlFor="avatar-upload"
                  className="w-10 h-10 rounded-lg border-2 border-dashed border-white/20 hover:border-glow-blue flex items-center justify-center cursor-pointer transition-all hover:bg-white/5"
                  title="Upload Custom Photo"
                >
                  <span className="text-sm font-mono font-bold text-slate-400 hover:text-white">+</span>
                </label>
                <div className="flex flex-col text-left">
                  <span className="text-[10px] font-semibold text-slate-300">Upload Photo</span>
                  <span className="text-[8px] font-mono text-slate-500">Supports PNG, JPG</span>
                </div>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="flex flex-col gap-1">
              <label className="text-[10px] font-mono uppercase text-slate-500">Explorer Name</label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="glass-input px-3.5 py-2 text-xs"
              />
            </div>

            <div className="flex flex-col gap-1">
              <label className="text-[10px] font-mono uppercase text-slate-500">Workspace Role</label>
              <input
                type="text"
                required
                value={role}
                onChange={(e) => setRole(e.target.value)}
                className="glass-input px-3.5 py-2 text-xs"
              />
            </div>

            <div className="flex flex-col gap-1">
              <label className="text-[10px] font-mono uppercase text-slate-500">Workspace Email (Mail ID)</label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="glass-input px-3.5 py-2 text-xs"
              />
            </div>

            <div className="flex flex-col gap-1">
              <label className="text-[10px] font-mono uppercase text-slate-500">Corporate Affiliation</label>
              <input
                type="text"
                required
                value={company}
                onChange={(e) => setCompany(e.target.value)}
                className="glass-input px-3.5 py-2 text-xs"
              />
            </div>

            <div className="flex flex-col gap-1">
              <label className="text-[10px] font-mono uppercase text-slate-500">Gender Identity</label>
              <select
                value={gender}
                onChange={(e) => setGender(e.target.value)}
                className="glass-input px-3.5 py-2 text-xs bg-slate-950 border-white/10 text-white"
              >
                <option value="Male" className="bg-slate-950 text-white">Male</option>
                <option value="Female" className="bg-slate-950 text-white">Female</option>
                <option value="Non-binary" className="bg-slate-950 text-white">Non-binary</option>
                <option value="Prefer not to say" className="bg-slate-950 text-white">Prefer not to say</option>
              </select>
            </div>

            <div className="flex flex-col gap-1">
              <label className="text-[10px] font-mono uppercase text-slate-500">Date of Birth (DOB)</label>
              <input
                type="date"
                required
                value={dob}
                onChange={(e) => setDob(e.target.value)}
                className="glass-input px-3.5 py-2 text-xs font-mono"
              />
            </div>
          </div>

          <div className="flex items-center justify-between border-t border-white/5 pt-5 mt-2">
            <button
              type="button"
              onClick={() => {
                setName(userProfile.name);
                setRole(userProfile.role);
                setCompany(userProfile.company);
                setEmail(userProfile.email || 'alex.rivera@debrief.ai');
                setGender(userProfile.gender || 'Non-binary');
                setDob(userProfile.dob || '1995-10-14');
                setAvatar(userProfile.avatar ?? undefined);
              }}
              className="text-xs text-slate-400 hover:text-white transition-all underline cursor-pointer"
            >
              Reset Changes
            </button>
            <button
              type="submit"
              className="px-5 py-2.5 bg-gradient-to-r from-glow-blue to-glow-purple text-xs text-white font-bold rounded-xl shadow-md cursor-pointer"
            >
              Save Connections Profile
            </button>
          </div>
        </form>
      </div>

    </div>
  );
};


// ========================================================
// 9. SETTINGS VIEW
// ========================================================
export const SettingsView: React.FC = () => {
  const { appSettings, updateSettings } = useApp();

  return (
    <div className="w-full max-w-[96%] xl:max-w-[98%] mx-auto px-6 py-8 flex flex-col gap-6 animate-in fade-in slide-in-from-bottom-4 duration-500 pb-28">
      <div>
        <h1 className="text-2xl font-display font-extrabold text-white tracking-tight font-sans">System Configuration</h1>
        <p className="text-xs text-slate-400">Optimize local telemetry performance parameters, keyboard hooks, and language matrix.</p>
      </div>

      <div className="glass-panel p-6 rounded-3xl border-white/5 bg-[#0a0f1e]/30 flex flex-col gap-6">

        {/* Row 1: Animation speed preset */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-white/5 pb-4">
          <div className="flex flex-col gap-0.5">
            <span className="text-xs font-semibold text-white">Cinematic motion speed</span>
            <p className="text-[11px] text-slate-500 max-w-sm">
              Adjust transitional visual weights across the knowledge graph spheres. Performance overrides render static elements.
            </p>
          </div>

          <div className="flex items-center gap-1.5 p-1 rounded-xl bg-slate-900 border border-white/5 shrink-0 self-start sm:self-auto">
            {['cinematic', 'standard', 'performance'].map((speed) => (
              <button
                key={speed}
                onClick={() => updateSettings({ animationSpeed: speed as any })}
                className={`px-3 py-1.5 rounded-lg text-[10px] font-mono font-bold uppercase transition-all ${appSettings.animationSpeed === speed ? 'bg-white text-black' : 'text-slate-400 hover:text-white'
                  }`}
              >
                {speed}
              </button>
            ))}
          </div>
        </div>

        {/* Row 2: Density mapping */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-white/5 pb-4">
          <div className="flex flex-col gap-0.5">
            <span className="text-xs font-semibold text-white">Neural background density</span>
            <p className="text-[11px] text-slate-500 max-w-sm">
              Control particle count and connection complexity thresholds mapped on the global visual canvas.
            </p>
          </div>

          <div className="flex items-center gap-1.5 p-1 rounded-xl bg-slate-900 border border-white/5 shrink-0 self-start sm:self-auto">
            {['high', 'medium', 'low'].map((density) => (
              <button
                key={density}
                onClick={() => updateSettings({ neuralDensity: density as any })}
                className={`px-3 py-1.5 rounded-lg text-[10px] font-mono font-bold uppercase transition-all ${appSettings.neuralDensity === density ? 'bg-white text-black' : 'text-slate-400 hover:text-white'
                  }`}
              >
                {density}
              </button>
            ))}
          </div>
        </div>

        {/* Row 3: shortcuts */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex flex-col gap-0.5">
            <span className="text-xs font-semibold text-white">Workspace keyboard shortcuts</span>
            <p className="text-[11px] text-slate-500 max-w-sm">
              Enable mousewheel camera panning and keyboard quick-commands inside the interactive Force-directed layout.
            </p>
          </div>

          <button
            onClick={() => updateSettings({ keyboardShortcuts: !appSettings.keyboardShortcuts })}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-all shrink-0 cursor-pointer ${appSettings.keyboardShortcuts
                ? 'bg-glow-blue/20 text-glow-blue border border-glow-blue/30'
                : 'bg-white/5 text-slate-400 border border-white/5'
              }`}
          >
            {appSettings.keyboardShortcuts ? "Shortcuts Active" : "Shortcuts Inactive"}
          </button>
        </div>

      </div>

    </div>
  );
};


// ========================================================
// 10. HELP VIEW
// ========================================================
export const HelpView: React.FC = () => {
  const { showToast } = useApp();

  const handleSupportTicket = (e: React.FormEvent) => {
    e.preventDefault();
    showToast('Support ticket dispatched successfully.', 'success');
  };

  return (
    <div className="w-full max-w-[96%] xl:max-w-[98%] mx-auto px-6 py-8 flex flex-col gap-6 animate-in fade-in slide-in-from-bottom-4 duration-500 pb-28">
      <div>
        <h1 className="text-2xl font-display font-extrabold text-white tracking-tight">Explorer Support</h1>
        <p className="text-xs text-slate-400">Dispatch queries directly to Debrief platform coordinators.</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 items-start">

        {/* Support ticket submission form */}
        <div className="glass-panel p-6 rounded-3xl border-white/5 flex flex-col gap-4">
          <h3 className="font-display font-semibold text-white text-sm uppercase tracking-wide border-b border-white/5 pb-2">
            Submit Technical query
          </h3>

          <form onSubmit={handleSupportTicket} className="flex flex-col gap-4">
            <div className="flex flex-col gap-1">
              <label className="text-[10px] font-mono uppercase text-slate-500">Query Category</label>
              <select className="glass-input p-2 text-xs focus:outline-none bg-slate-950 text-white border-white/10">
                <option className="bg-slate-950 text-white" value="ingestion">Ingestion error details</option>
                <option className="bg-slate-950 text-white" value="model">Vector spacing overlaps</option>
                <option className="bg-slate-950 text-white" value="billing">Subscription and invoices</option>
                <option className="bg-slate-950 text-white" value="other">General queries</option>
              </select>
            </div>

            <div className="flex flex-col gap-1">
              <label className="text-[10px] font-mono uppercase text-slate-500">Details</label>
              <textarea
                required
                rows={4}
                placeholder="Explain the technical barrier..."
                className="glass-input p-3 text-xs leading-relaxed resize-none"
              />
            </div>

            <button
              type="submit"
              className="w-full py-2.5 bg-gradient-to-r from-glow-blue to-glow-purple text-xs text-white font-bold rounded-xl shadow-md cursor-pointer"
            >
              Submit Ticket packet
            </button>
          </form>
        </div>

        {/* FAQ references block */}
        <div className="glass-panel p-6 rounded-3xl border-white/5 flex flex-col gap-4">
          <h3 className="font-display font-semibold text-white text-sm uppercase tracking-wide border-b border-white/5 pb-2">
            Documentation index
          </h3>

          <div className="flex flex-col gap-3 font-mono text-[10px]">
            <a href="#features" className="p-3 border border-white/5 bg-slate-950/40 rounded-xl hover:border-glow-cyan hover:text-white transition-all flex items-center justify-between text-left">
              <span className="font-sans font-medium">NLP Ingestion guidelines</span>
              <BookOpen className="w-4 h-4 text-glow-cyan" />
            </a>
            <a href="#features" className="p-3 border border-white/5 bg-slate-950/40 rounded-xl hover:border-glow-cyan hover:text-white transition-all flex items-center justify-between text-left">
              <span className="font-sans font-medium">Stitching backlogs sync rules</span>
              <BookOpen className="w-4 h-4 text-glow-purple" />
            </a>
            <a href="#features" className="p-3 border border-white/5 bg-slate-950/40 rounded-xl hover:border-glow-cyan hover:text-white transition-all flex items-center justify-between text-left">
              <span className="font-sans font-medium">Embedding similarity thresholds</span>
              <BookOpen className="w-4 h-4 text-glow-blue" />
            </a>
          </div>
        </div>

      </div>

      {/* Terms & Conditions and Privacy Policy Sections */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-4">
        <div className="glass-panel p-6 rounded-3xl border-white/5 bg-slate-950/20 text-xs">
          <h3 className="font-display font-semibold text-white text-xs uppercase tracking-wider mb-3 flex items-center gap-2">
            <span>🛡️ Privacy Policy</span>
          </h3>
          <div className="text-slate-400 space-y-2 leading-relaxed max-h-[160px] overflow-y-auto pr-2">
            <p><strong>Last Updated: July 2026</strong></p>
            <p>At Debrief, your qualitative feedback maps and transcripts are encrypted in-transit and at-rest. We do not sell or utilize customer interview data to train public LLM models.</p>
            <p>We implement SOC-2 level standards to protect access keys, auth session cookies, and profile fields. Users can request total network purging of uploaded elements at any time.</p>
          </div>
        </div>

        <div className="glass-panel p-6 rounded-3xl border-white/5 bg-slate-950/20 text-xs">
          <h3 className="font-display font-semibold text-white text-xs uppercase tracking-wider mb-3 flex items-center gap-2">
            <span>📝 Terms of Service</span>
          </h3>
          <div className="text-slate-400 space-y-2 leading-relaxed max-h-[160px] overflow-y-auto pr-2">
            <p><strong>Effective July 2026</strong></p>
            <p>Usage of the Debrief platform constitutes agreement to our fair use upload policies. Sandbox accounts are limited to three interview files securely parsed.</p>
            <p>Synthesizer Pro subscriptions are billed on a recurring monthly or yearly cycle of ₹3,499, cancelable at any time. Accounts with custom integrations hook into external backlog systems safely.</p>
          </div>
        </div>
      </div>

    </div>
  );
};


// ========================================================
// 11. PAYMENT CHECKOUT VIEW (NEW FULL-STACK INTEGRATION)
// ========================================================
export const PaymentCheckoutView: React.FC = () => {
  const { upgradeToPro, navigate, showToast, selectedPlan } = useApp();
  const [paymentMethod, setPaymentMethod] = useState<'card' | 'upi'>('card');
  const [isProcessing, setIsProcessing] = useState(false);
  const [cardNumber, setCardNumber] = useState('4242 •••• •••• 4242');
  const [expiry, setExpiry] = useState('12/28');
  const [cvv, setCvv] = useState('123');
  const [cardName, setCardName] = useState('Alex Rivera');
  const [showUPIDecl, setShowUPIDecl] = useState(false);

  // Plan info resolution
  const planName = selectedPlan?.name || 'Synthesizer Pro';
  const planPrice = selectedPlan?.price !== undefined ? selectedPlan.price : 2000;
  const planInterval = selectedPlan?.interval === 'year' ? 'Yearly' : 'Monthly';

  const handlePay = (e: React.FormEvent) => {
    e.preventDefault();
    setIsProcessing(true);
    showToast('Authorizing payment with secure Ingress node...', 'info');

    setTimeout(() => {
      setIsProcessing(false);
      upgradeToPro();
      navigate('dashboard');
    }, 2000);
  };

  const handleUPISuccess = () => {
    setIsProcessing(true);
    showToast('Stitching decentralized ledger signature...', 'info');
    setTimeout(() => {
      setIsProcessing(false);
      setShowUPIDecl(true);
    }, 1500);
  };

  const handleConfirmUPIDecl = () => {
    setShowUPIDecl(false);
    upgradeToPro();
    navigate('dashboard');
  };

  // Scannable UPI URL: upi://pay?pa=bhim_upi_debrief@paytm&pn=Debrief&am=2000&cu=INR&tn=Debrief%20Subscription
  const simulatedQrText = `DEBRIEF DEMO QR CODE - SIMULATION ONLY - NO REAL PAYMENT`;
  const qrCodeImageSrc = `https://api.qrserver.com/v1/create-qr-code/?size=250x250&data=${encodeURIComponent(simulatedQrText)}`;

  return (
    <div className="w-full max-w-[96%] xl:max-w-[98%] mx-auto px-6 py-12 flex flex-col items-center justify-center min-h-[80vh] animate-in fade-in zoom-in duration-500 pb-28">
      {/* UPI Showcase Modal */}
      {showUPIDecl && (
        <div className="fixed inset-0 bg-black/85 backdrop-blur-md z-50 flex items-center justify-center p-4">
          <div className="glass-panel-heavy max-w-md w-full p-6 rounded-3xl border-white/10 flex flex-col gap-4 text-center">
            <div className="w-16 h-16 rounded-full bg-emerald-500/15 border border-emerald-500/30 text-emerald-400 flex items-center justify-center mx-auto mb-2">
              <Sparkles className="w-8 h-8 animate-pulse" />
            </div>
            <h3 className="font-display font-bold text-white text-lg">UPI Showcase Authorization</h3>
            <p className="text-xs text-slate-300 leading-relaxed">
              This UPI QR Code is used for showcasing the payment integration and ledger registration.
              Your payment signature has been successfully simulated and verified in our secure sandbox gateway!
            </p>
            <button
              onClick={handleConfirmUPIDecl}
              className="mt-4 w-full py-2.5 bg-gradient-to-r from-glow-blue to-glow-purple hover:opacity-90 text-white text-xs font-bold rounded-xl cursor-pointer shadow-lg"
            >
              Enter Dashboard as Pro User
            </button>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 w-full items-stretch">

        {/* Left col: Invoice details (5 cols) */}
        <div className="lg:col-span-5 glass-panel p-6 rounded-3xl border-white/5 bg-[#0a0f1e]/40 flex flex-col justify-between">
          <div>
            <span className="text-[9px] font-mono uppercase text-glow-cyan tracking-widest font-semibold">Secure checkout node</span>
            <h2 className="text-xl font-display font-bold text-white mt-2">Subscribe to {planName}</h2>
            <p className="text-xs text-slate-400 leading-normal mt-1">Unlock high-fidelity 3D clusters, unlimited synthesis, and task manager integrations.</p>

            <div className="mt-8 border-t border-white/5 pt-4 space-y-3.5">
              <div className="flex justify-between items-center text-xs">
                <span className="text-slate-400 font-sans">{planName} {planInterval} Plan</span>
                <span className="text-white font-mono font-semibold">₹{planPrice.toLocaleString('en-IN')}.00</span>
              </div>
              <div className="flex justify-between items-center text-xs">
                <span className="text-slate-400 font-sans">Corporate NLP Indexing Taxes</span>
                <span className="text-white font-mono">₹0.00</span>
              </div>
              <div className="flex justify-between items-center text-xs border-t border-white/5 pt-3">
                <span className="text-slate-300 font-bold font-sans">Amount Due Today</span>
                <span className="text-glow-cyan font-mono font-extrabold text-sm">₹{planPrice.toLocaleString('en-IN')}.00</span>
              </div>
            </div>
          </div>

          <div className="mt-8 pt-4 border-t border-white/5 flex items-center gap-2.5 text-[10px] font-mono text-slate-500">
            <span>🔒 SSL encrypted session </span>
            <span>•</span>
            <span>💳 Stripe verification gateway</span>
          </div>
        </div>

        {/* Right col: Form payment details (7 cols) */}
        <div className="lg:col-span-7 glass-panel-heavy p-8 rounded-3xl border-white/10 flex flex-col gap-5 justify-between relative overflow-hidden">
          <div className="absolute top-0 right-0 w-32 h-32 bg-glow-purple/5 rounded-full filter blur-3xl pointer-events-none" />

          <div>
            <div className="flex items-center justify-between border-b border-white/5 pb-2.5">
              <h3 className="font-display font-semibold text-white text-sm uppercase tracking-wide">
                Payment information
              </h3>

              {/* Payment Method Selector Tab */}
              <div className="flex items-center bg-slate-950/80 border border-white/5 p-1 rounded-xl">
                <button
                  type="button"
                  onClick={() => setPaymentMethod('card')}
                  className={`px-3 py-1 text-[10px] font-mono uppercase font-bold rounded-lg transition-all ${paymentMethod === 'card'
                      ? 'bg-indigo-600/30 text-white border border-indigo-500/20'
                      : 'text-slate-400 hover:text-white'
                    }`}
                >
                  Stripe Card
                </button>
                <button
                  type="button"
                  onClick={() => setPaymentMethod('upi')}
                  className={`px-3 py-1 text-[10px] font-mono uppercase font-bold rounded-lg transition-all ${paymentMethod === 'upi'
                      ? 'bg-indigo-600/30 text-white border border-indigo-500/20'
                      : 'text-slate-400 hover:text-white'
                    }`}
                >
                  UPI QR Code
                </button>
              </div>
            </div>

            {paymentMethod === 'card' ? (
              <form onSubmit={handlePay} className="flex flex-col gap-4 mt-5">
                <div className="flex flex-col gap-1">
                  <label className="text-[10px] font-mono uppercase text-slate-500">Cardholder Name</label>
                  <input
                    type="text"
                    required
                    value={cardName}
                    onChange={(e) => setCardName(e.target.value)}
                    className="glass-input px-3.5 py-2 text-xs text-white"
                  />
                </div>

                <div className="flex flex-col gap-1">
                  <label className="text-[10px] font-mono uppercase text-slate-500">Credit Card Number</label>
                  <input
                    type="text"
                    required
                    value={cardNumber}
                    onChange={(e) => setCardNumber(e.target.value)}
                    className="glass-input px-3.5 py-2 text-xs text-white font-mono"
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="flex flex-col gap-1">
                    <label className="text-[10px] font-mono uppercase text-slate-500">Expiration date</label>
                    <input
                      type="text"
                      required
                      placeholder="MM/YY"
                      value={expiry}
                      onChange={(e) => setExpiry(e.target.value)}
                      className="glass-input px-3.5 py-2 text-xs text-white font-mono"
                    />
                  </div>
                  <div className="flex flex-col gap-1">
                    <label className="text-[10px] font-mono uppercase text-slate-500">CVV Security Code</label>
                    <input
                      type="text"
                      required
                      placeholder="123"
                      value={cvv}
                      onChange={(e) => setCvv(e.target.value)}
                      className="glass-input px-3.5 py-2 text-xs text-white font-mono"
                    />
                  </div>
                </div>

                <div className="flex items-center gap-4 mt-6">
                  <button
                    type="button"
                    onClick={() => navigate('billing')}
                    className="w-1/3 py-2.5 text-xs text-slate-400 hover:text-white transition-all underline text-center"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={isProcessing}
                    className="w-2/3 py-2.5 bg-gradient-to-r from-glow-blue to-glow-purple text-xs text-white font-bold rounded-xl shadow-lg cursor-pointer flex items-center justify-center gap-2"
                  >
                    {isProcessing ? (
                      <>
                        <div className="w-3.5 h-3.5 rounded-full border-2 border-white/25 border-t-white animate-spin" />
                        <span>Authorizing...</span>
                      </>
                    ) : (
                      <span>Complete Payment (₹{planPrice.toLocaleString('en-IN')})</span>
                    )}
                  </button>
                </div>
              </form>
            ) : (
              <div className="flex flex-col items-center justify-center gap-4 mt-5 animate-in fade-in slide-in-from-top-4 duration-300">
                <div className="text-center">
                  <h4 className="text-xs font-semibold text-white tracking-wide">Scan Merchant QR with UPI App</h4>
                  <p className="text-[10px] text-slate-400 max-w-sm mx-auto mt-1">
                    Scan with BHIM, GPay, PhonePe, Paytm, or any banking portal to initialize secure peer-to-peer sandbox transaction.
                  </p>
                </div>

                {/* Styled Vector QR Code - Now with a live scannable API generated code */}
                <div className="flex flex-col items-center justify-center p-5 bg-white rounded-2xl border border-slate-200 shadow-xl max-w-[240px] w-full">
                  <div className="relative p-1.5 bg-white rounded-lg">
                    <img
                      src={qrCodeImageSrc}
                      alt="UPI Payment QR Code"
                      className="w-40 h-40 object-contain"
                      referrerPolicy="no-referrer"
                    />
                  </div>
                  <p className="mt-2 text-[9px] font-mono text-slate-500 text-center font-bold">Demo QR — no real transaction</p>
                </div>

                <div className="flex flex-col items-center gap-3 w-full mt-2">
                  <p className="text-[10px] text-amber-400 font-medium text-center max-w-sm">
                    ⚠️ This is a simulated QR code for demo purposes only. Scanning it will show a demo message instead of initiating any real payment.
                  </p>

                  <div className="flex items-center gap-3 w-full">
                    <button
                      type="button"
                      onClick={() => navigate('billing')}
                      className="w-1/3 py-2 text-xs text-slate-400 hover:text-white transition-all underline text-center"
                    >
                      Cancel
                    </button>
                    <button
                      type="button"
                      onClick={handleUPISuccess}
                      disabled={isProcessing}
                      className="w-2/3 py-2 bg-gradient-to-r from-glow-blue to-glow-purple text-xs text-white font-bold rounded-xl shadow-lg cursor-pointer flex items-center justify-center gap-2"
                    >
                      {isProcessing ? (
                        <>
                          <div className="w-3.5 h-3.5 rounded-full border-2 border-white/25 border-t-white animate-spin" />
                          <span>Verifying Payment...</span>
                        </>
                      ) : (
                        <span>Simulate Scan & Pay</span>
                      )}
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>

      </div>
    </div>
  );
};

