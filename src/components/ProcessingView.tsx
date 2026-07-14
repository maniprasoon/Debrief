import React, { useEffect, useState } from 'react';
import { useApp } from '../context/AppContext';
import { Sparkles, Cpu, CheckCircle2, ArrowRight, RefreshCw, XCircle } from 'lucide-react';

export const ProcessingView: React.FC = () => {
  const { processingState, simulateProcessingStep, cancelUpload, navigate } = useApp();
  const [activeQuoteIndex, setActiveQuoteIndex] = useState(0);

  // Quotes that float by during synthesis
  const floatingQuotes = [
    "Sarah Jenkins: 'I scroll through Intercom conversations and export CSV...'",
    "Alex Mercer: 'We are using five different spreadsheets to track requests...'",
    "Marcus Vance: '35% drop-off was keeping me up at night...'",
    "Elena Rostova: 'This is beautiful, but I have no idea what action I take...'",
    "Chloe Dubois: 'DNS record requirements are causing setup dropout...'",
    "David Chen: 'Context switching is happening 50 times a day...'"
  ];

  useEffect(() => {
    const timer = setInterval(() => {
      setActiveQuoteIndex((prev) => (prev + 1) % floatingQuotes.length);
    }, 2800);
    return () => clearInterval(timer);
  }, []);

  const getStepIconClass = (status: 'pending' | 'active' | 'completed') => {
    switch (status) {
      case 'completed': return 'border-emerald-500 text-emerald-400 bg-emerald-500/10 shadow-[0_0_15px_rgba(16,185,129,0.25)]';
      case 'active': return 'border-glow-blue text-glow-blue bg-blue-500/10 animate-pulse shadow-[0_0_20px_rgba(79,141,255,0.4)]';
      default: return 'border-white/5 text-slate-500 bg-transparent';
    }
  };

  return (
    <div className="w-full max-w-4xl mx-auto py-6 px-4 animate-in fade-in zoom-in duration-500">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        
        {/* Left Column: Stages List */}
        <div className="lg:col-span-5 flex flex-col gap-4">
          <div className="flex flex-col gap-1">
            <span className="text-[10px] font-mono uppercase text-glow-cyan tracking-wider flex items-center gap-1.5">
              <Sparkles className="w-3 h-3 text-glow-cyan" />
              <span>LangGraph clustering engine running</span>
            </span>
            <h2 className="text-2xl font-display font-semibold text-white tracking-tight">
              Synthesizing Interview
            </h2>
          </div>

          <div className="flex flex-col gap-3 mt-4">
            {processingState.steps.map((step, idx) => {
              const isActive = step.status === 'active';
              const isCompleted = step.status === 'completed';

              return (
                <div 
                  key={idx}
                  className={`glass-panel p-4 rounded-2xl border-white/5 transition-all duration-300 flex items-start gap-3.5 relative ${
                    isActive ? 'border-glow-blue/20 bg-[#0d142c]/50' : ''
                  }`}
                >
                  {/* Progress Line connectors */}
                  {idx < processingState.steps.length - 1 && (
                    <div className={`absolute left-8 top-14 w-[1px] h-8 -z-10 ${
                      isCompleted ? 'bg-emerald-500/50' : 'bg-white/5'
                    }`} />
                  )}

                  {/* Stage indicator circle */}
                  <div className={`w-8 h-8 rounded-full flex items-center justify-center border font-mono text-xs font-bold shrink-0 transition-all duration-300 ${getStepIconClass(step.status)}`}>
                    {isCompleted ? <CheckCircle2 className="w-4 h-4" /> : idx + 1}
                  </div>

                  {/* Stage Details */}
                  <div className="flex flex-col gap-0.5">
                    <span className={`text-xs font-semibold tracking-wide transition-colors duration-300 ${
                      isActive ? 'text-glow-blue' : isCompleted ? 'text-emerald-400' : 'text-slate-400'
                    }`}>
                      {step.name}
                    </span>
                    <p className="text-[11px] text-slate-500 leading-normal max-w-xs">
                      {step.desc}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Right Column: Interactive Neural Visualization Stage details */}
        <div className="lg:col-span-7 flex flex-col gap-6">
          <div className="glass-panel p-6 rounded-3xl border-white/10 min-h-[380px] flex flex-col justify-between relative overflow-hidden">
            
            {/* Background grid and rotating sphere indicator */}
            <div className="absolute inset-0 bg-radial from-glow-purple/5 via-transparent to-transparent pointer-events-none" />
            
            {/* Top row */}
            <div className="flex items-center justify-between border-b border-white/5 pb-4 z-10">
              <div className="flex items-center gap-2">
                <Cpu className="w-4 h-4 text-glow-purple animate-spin" style={{ animationDuration: '6s' }} />
                <span className="text-[11px] font-mono uppercase text-slate-400 tracking-wide">
                  Model: Llama 3.3 70B (Groq Cloud API)
                </span>
              </div>
              <span className="text-[10px] font-mono bg-glow-blue/10 border border-glow-blue/20 px-2.5 py-1 rounded-full text-glow-blue uppercase font-bold tracking-wider animate-pulse">
                Embedding Vectors (768d)
              </span>
            </div>

            {/* Middle Segment: Cinematic Quote streams or celebrating vectors */}
            <div className="flex flex-col items-center justify-center py-10 relative">
              {processingState.status === 'processing' && (
                <div className="flex flex-col items-center justify-center text-center gap-6 w-full px-4">
                  {/* Floating Quotes carousel with fade-in effect */}
                  <div className="relative h-12 w-full flex items-center justify-center">
                    <p className="text-xs font-mono font-medium text-glow-purple italic text-slate-300 animate-in fade-in slide-in-from-top-2 duration-300 max-w-md">
                      "{floatingQuotes[activeQuoteIndex]}"
                    </p>
                  </div>

                  {/* Neural Grid Simulation */}
                  <div className="grid grid-cols-4 gap-3 w-full max-w-xs justify-center relative mt-2">
                    {Array.from({ length: 16 }).map((_, i) => {
                      const isActive = i === (activeQuoteIndex * 3) % 16 || i === (activeQuoteIndex * 2 + 1) % 16;
                      return (
                        <div
                          key={i}
                          className={`h-4.5 rounded transition-all duration-500 font-mono text-[9px] flex items-center justify-center font-bold border ${
                            isActive 
                              ? 'bg-glow-cyan/20 border-glow-cyan text-glow-cyan scale-110 shadow-[0_0_10px_rgba(93,224,255,0.4)]' 
                              : 'bg-white/5 border-white/5 text-slate-600'
                          }`}
                        >
                          {isActive ? "1" : "0"}
                        </div>
                      );
                    })}
                  </div>

                  <span className="text-slate-500 text-[10px] uppercase font-mono tracking-wider">
                    Analyzing cosine similarity thresholds...
                  </span>
                </div>
              )}

              {processingState.status === 'uploading' && (
                <div className="flex flex-col items-center gap-4 text-center">
                  <div className="w-12 h-12 rounded-full border-4 border-slate-800 border-t-glow-blue animate-spin" />
                  <span className="text-xs text-slate-400 font-mono">
                    Transferring transcript packets to remote Cloud worker...
                  </span>
                </div>
              )}

              {processingState.status === 'completed' && (
                <div className="flex flex-col items-center gap-4 text-center py-6 animate-in zoom-in duration-300">
                  <div className="w-16 h-16 rounded-full bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center text-emerald-400 shadow-[0_0_25px_rgba(16,185,129,0.3)] animate-bounce">
                    <CheckCircle2 className="w-8 h-8" />
                  </div>
                  <div>
                    <h3 className="font-display font-semibold text-white text-base">
                      Brain Network Updated!
                    </h3>
                    <p className="text-xs text-slate-400 max-w-xs mx-auto leading-relaxed mt-1">
                      New concepts isolated, frequency weights calculated, and edges securely stitched.
                    </p>
                  </div>
                </div>
              )}
            </div>

            {/* Bottom Actions Row */}
            <div className="flex items-center justify-between border-t border-white/5 pt-4 z-10 pointer-events-auto">
              <button
                type="button"
                onClick={cancelUpload}
                className="px-3.5 py-1.5 rounded-xl border border-white/5 bg-transparent hover:bg-white/5 text-slate-400 hover:text-white transition-all text-xs font-semibold flex items-center gap-1 cursor-pointer"
              >
                <XCircle className="w-3.5 h-3.5" />
                <span>Cancel Processing</span>
              </button>

              {processingState.status === 'completed' ? (
                <button
                  type="button"
                  onClick={() => {
                    cancelUpload(); // Reset state
                    navigate('dashboard');
                  }}
                  className="px-4 py-2 bg-emerald-500 hover:bg-emerald-400 text-white font-bold rounded-xl text-xs flex items-center gap-1 animate-pulse shadow-lg cursor-pointer"
                >
                  <span>Enter Synaptic Mind</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              ) : (
                <button
                  type="button"
                  onClick={simulateProcessingStep}
                  disabled={processingState.status === 'uploading'}
                  className="px-4 py-2 bg-gradient-to-r from-glow-blue to-glow-purple disabled:opacity-40 text-white font-bold rounded-xl text-xs flex items-center gap-1.5 shadow-lg cursor-pointer"
                >
                  <span>
                    {processingState.currentStep === 4 ? "Finalize Core Insights" : "Propagate Neural Step"}
                  </span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

          </div>
        </div>

      </div>
    </div>
  );
};
