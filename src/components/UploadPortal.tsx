import React, { useState, useRef, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import { UploadCloud, Sparkles, FileText, Clipboard, ArrowRight, X, Layers } from 'lucide-react';

const API_BASE = import.meta.env.VITE_API_URL || '';

export const UploadPortal: React.FC = () => {
  const { triggerUpload, processingState, simulateProcessingStep, cancelUpload, showToast } = useApp();
  const [dragActive, setDragActive] = useState(false);
  const [pasteMode, setPasteMode] = useState(false);
  const [pastedText, setPastedText] = useState('');
  const [intervieweeName, setIntervieweeName] = useState('');
  const [companyName, setCompanyName] = useState('');
  const [interviewTitle, setInterviewTitle] = useState('');
  const [interviewDate, setInterviewDate] = useState(new Date().toISOString().split('T')[0]);
  const [interviewType, setInterviewType] = useState('1-on-1 interview');
  const [interviewDuration, setInterviewDuration] = useState('30 min');
  const [interviewerName, setInterviewerName] = useState('Alex Rivera');

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [isAnimating, setIsAnimating] = useState(false);

  // Handle drag events
  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  // Handle drop events
  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);

    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      const file = e.dataTransfer.files[0];
      readAndUploadFile(file);
    }
  };

  // Handle standard input change
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      readAndUploadFile(e.target.files[0]);
    }
  };

  const readAndUploadFile = async (file: File) => {
    const cleanTitle = file.name.replace(/\.[^/.]+$/, "");
    setInterviewTitle(`Interview: ${cleanTitle}`);
    setIntervieweeName(cleanTitle.split('-')[0] || 'Unknown Customer');
    setCompanyName(cleanTitle.split('-')[1] || 'NexusGroup');
    
    const ext = file.name.split('.').pop()?.toLowerCase();
    const useServerParser = ['pdf', 'docx', 'json', 'md', 'markdown', 'text', 'txt'].includes(ext || '');
    if (useServerParser) {
      showToast('Extracting text content from document...', 'info');
      try {
        const formData = new FormData();
        formData.append('file', file);
        const res = await fetch(`${API_BASE}/api/interviews/upload`, {
          method: 'POST',
          body: formData,
          credentials: 'include'
        });
        if (res.ok) {
          const data = await res.json();
          setPastedText(data.raw_transcript || data.text || '');
          setPasteMode(true);
          showToast('Document text extracted successfully!', 'success');
        } else {
          const err = await res.json();
          showToast(err.detail || 'Failed to extract text from document.', 'error');
        }
      } catch (err) {
        console.error(err);
        showToast('Connection error during text extraction.', 'error');
      }
    } else {
      const reader = new FileReader();
      reader.onload = (event) => {
        const text = event.target?.result as string;
        setPastedText(text || 'Customer discussed onboarding gaps and pricing tiers.');
        setPasteMode(true);
      };
      reader.readAsText(file);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!pastedText.trim()) return;

    // Trigger the portal particle absorption animation!
    setIsAnimating(true);
    setTimeout(() => {
      setIsAnimating(false);
      triggerUpload(
        interviewTitle || `Interview with ${intervieweeName || 'Prospect'}`,
        intervieweeName || 'Prospect',
        companyName || 'Synapse',
        pastedText,
        interviewDate,
        interviewDuration,
        interviewType,
        interviewerName
      );
    }, 2200); // 2.2 seconds animation
  };

  // Render particle explosion and energy beam onto Canvas when isAnimating is true
  useEffect(() => {
    if (!isAnimating) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let width = (canvas.width = 300);
    let height = (canvas.height = 300);
    let animationId: number;

    interface Fragment {
      x: number;
      y: number;
      vx: number;
      vy: number;
      size: number;
      color: string;
      alpha: number;
    }

    const fragments: Fragment[] = [];
    const colors = ['#4f8dff', '#7f5cff', '#5de0ff', '#ef4444', '#fbbf24'];

    const createFragments = (cx: number, cy: number) => {
      for (let i = 0; i < 80; i++) {
        const angle = Math.random() * Math.PI * 2;
        const speed = Math.random() * 5 + 1.5;
        fragments.push({
          x: cx,
          y: cy,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          size: Math.random() * 3 + 1,
          color: colors[Math.floor(Math.random() * colors.length)],
          alpha: 1.0,
        });
      }
    };

    const cx = width / 2;
    const cy = height / 2;
    createFragments(cx, cy);

    let frame = 0;

    const renderLoop = () => {
      ctx.clearRect(0, 0, width, height);
      frame++;

      // Draw absorbing circular gravity well
      const radius = 90 - (frame % 20) * 1.5;
      ctx.strokeStyle = `rgba(93, 224, 255, ${0.1 + (frame % 20) * 0.02})`;
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.arc(cx, cy, radius, 0, Math.PI * 2);
      ctx.stroke();

      // Energy beam shooting upwards/downwards
      ctx.shadowBlur = 15;
      ctx.shadowColor = '#5de0ff';
      const beamGrad = ctx.createLinearGradient(cx, 0, cx, height);
      beamGrad.addColorStop(0, 'rgba(127, 92, 255, 0)');
      beamGrad.addColorStop(0.5, 'rgba(93, 224, 255, 0.7)');
      beamGrad.addColorStop(1, 'rgba(79, 141, 255, 0)');
      ctx.fillStyle = beamGrad;
      ctx.fillRect(cx - 15, 0, 30, height);
      ctx.shadowBlur = 0;

      // Draw exploding particles moving outwards and then sucking upwards
      fragments.forEach((f) => {
        f.x += f.vx;
        f.y += f.vy;

        // Slow them down and pull to vertical center beam
        f.vx *= 0.95;
        f.vy *= 0.95;

        // Sucking upward gravity force
        f.y -= 1.8;
        f.alpha -= 0.014;

        ctx.beginPath();
        ctx.arc(f.x, f.y, f.size, 0, Math.PI * 2);
        ctx.fillStyle = f.color;
        ctx.globalAlpha = Math.max(0, f.alpha);
        ctx.fill();
      });

      if (frame < 120) {
        animationId = requestAnimationFrame(renderLoop);
      }
    };

    renderLoop();

    return () => {
      cancelAnimationFrame(animationId);
    };
  }, [isAnimating]);

  return (
    <div className="w-full max-w-xl mx-auto">
      {/* Dynamic Animated circular portal or Review/Form panel */}
      {!pasteMode ? (
        <div
          onDragEnter={handleDrag}
          onDragOver={handleDrag}
          onDragLeave={handleDrag}
          onDrop={handleDrop}
          onClick={() => fileInputRef.current?.click()}
          className={`relative py-12 px-6 rounded-3xl border-2 border-dashed transition-all duration-300 flex flex-col items-center justify-center min-h-[300px] text-center cursor-pointer z-0 ${dragActive
              ? 'border-glow-blue bg-blue-500/10 shadow-[0_0_30px_rgba(79,141,255,0.25)] scale-[1.02]'
              : 'border-white/10 hover:border-white/20 bg-slate-950/40 hover:bg-slate-900/40'
            }`}
        >
          {/* Circular Glowing Portal Gate */}
          <div
            onClick={(e) => {
              e.stopPropagation();
              fileInputRef.current?.click();
            }}
            className="relative z-10 w-36 h-36 rounded-full flex items-center justify-center mb-6 cursor-pointer hover:scale-105 transition-all duration-300"
          >
            <div className="absolute inset-0 rounded-full bg-radial from-glow-blue/25 via-transparent to-transparent animate-pulse filter blur-xl pointer-events-none" />

            {/* Pulsing ring */}
            <div className="absolute inset-0 rounded-full border border-glow-blue/40 animate-ping opacity-35 pointer-events-none" />

            {/* Spinning gradient orb border */}
            <div className="absolute inset-0.5 rounded-full border-2 border-transparent border-t-glow-blue border-r-glow-purple animate-spin pointer-events-none" style={{ animationDuration: '3s' }} />
            <div className="absolute inset-2.5 rounded-full border border-transparent border-b-glow-cyan border-l-glow-blue animate-spin pointer-events-none" style={{ animationDuration: '5s' }} />

            {/* Core Portal center */}
            <div className="absolute inset-4 rounded-full bg-slate-900 border border-white/10 flex flex-col items-center justify-center shadow-inner pointer-events-none">
              {isAnimating ? (
                <canvas ref={canvasRef} className="absolute inset-0 w-full h-full pointer-events-none rounded-full" />
              ) : (
                <UploadCloud className="w-8 h-8 text-glow-cyan animate-bounce" />
              )}
            </div>
          </div>

          <h3 className="text-lg font-display font-semibold text-white mb-2 tracking-wide pointer-events-none">
            {isAnimating ? "Transmuting research data..." : "Initialize Synthesis Portal"}
          </h3>
          <p className="text-xs text-slate-400 max-w-sm leading-relaxed mb-6 pointer-events-none">
            Drag & drop raw customer interview transcripts, upload a text file, or paste text to integrate facts into the semantic brain.
          </p>

          <div className="flex flex-wrap items-center justify-center gap-3 pointer-events-auto" onClick={(e) => e.stopPropagation()}>
            {/* Hidden file input */}
            <label className="px-4 py-2 bg-slate-900/80 hover:bg-slate-800 border border-white/5 rounded-xl text-xs font-semibold text-slate-300 hover:text-white transition-all flex items-center gap-1.5 cursor-pointer shadow-md">
              <FileText className="w-3.5 h-3.5 text-glow-blue" />
              <span>Select Transcript File</span>
              <input
                ref={fileInputRef}
                type="file"
                accept=".txt,.md,.json,.pdf,.docx"
                onChange={handleFileChange}
                className="hidden"
              />
            </label>

            <button
              onClick={() => setPasteMode(true)}
              className="px-4 py-2 bg-slate-900/80 hover:bg-slate-800 border border-white/5 rounded-xl text-xs font-semibold text-slate-300 hover:text-white transition-all flex items-center gap-1.5 shadow-md cursor-pointer"
            >
              <Clipboard className="w-3.5 h-3.5 text-glow-purple" />
              <span>Paste Plain Transcript</span>
            </button>
          </div>
        </div>
      ) : (
        /* Paste Mode Details Entry Form */
        <form onSubmit={handleSubmit} className="glass-panel-heavy p-6 rounded-3xl border-white/10 flex flex-col gap-4 animate-in fade-in slide-in-from-bottom-4 duration-300">
          <div className="flex items-center justify-between border-b border-white/5 pb-3">
            <div className="flex items-center gap-2">
              <Layers className="w-4 h-4 text-glow-purple" />
              <h3 className="font-display font-semibold text-white text-sm tracking-wide">
                Ingestion metadata review
              </h3>
            </div>
            <button
              type="button"
              onClick={() => {
                setPasteMode(false);
                setPastedText('');
              }}
              className="p-1 rounded-lg hover:bg-white/5 text-slate-400 hover:text-white transition-all"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div className="flex flex-col gap-1">
              <label className="text-[10px] font-mono uppercase text-slate-500">Interview Title</label>
              <input
                type="text"
                required
                value={interviewTitle}
                onChange={(e) => setInterviewTitle(e.target.value)}
                placeholder="e.g. Acme PM Tooling Pain"
                className="glass-input px-3.5 py-2 text-xs"
              />
            </div>

            <div className="flex flex-col gap-1">
              <label className="text-[10px] font-mono uppercase text-slate-500">Interviewee Name</label>
              <input
                type="text"
                required
                value={intervieweeName}
                onChange={(e) => setIntervieweeName(e.target.value)}
                placeholder="e.g. Sarah Jenkins"
                className="glass-input px-3.5 py-2 text-xs"
              />
            </div>

            <div className="flex flex-col gap-1">
              <label className="text-[10px] font-mono uppercase text-slate-500">Company Name</label>
              <input
                type="text"
                required
                value={companyName}
                onChange={(e) => setCompanyName(e.target.value)}
                placeholder="e.g. Acme Analytics"
                className="glass-input px-3.5 py-2 text-xs"
              />
            </div>

            <div className="flex flex-col gap-1">
              <label className="text-[10px] font-mono uppercase text-slate-500">Source Platform</label>
              <div className="glass-panel py-2 px-3.5 rounded-xl border-white/5 text-xs text-slate-400 flex items-center gap-2">
                <Sparkles className="w-3.5 h-3.5 text-glow-cyan animate-pulse" />
                <span>Auto-detected: Raw Zoom Audio TXT</span>
              </div>
            </div>

            <div className="flex flex-col gap-1">
              <label className="text-[10px] font-mono uppercase text-slate-500">Interview Date</label>
              <input
                type="date"
                required
                value={interviewDate}
                onChange={(e) => setInterviewDate(e.target.value)}
                className="glass-input px-3.5 py-2 text-xs text-white"
              />
            </div>

            <div className="flex flex-col gap-1">
              <label className="text-[10px] font-mono uppercase text-slate-500">Interview Type</label>
              <select
                value={interviewType}
                onChange={(e) => setInterviewType(e.target.value)}
                className="glass-input px-3.5 py-2 text-xs text-white bg-slate-950 focus:outline-none"
              >
                <option value="1-on-1 interview">1-on-1 Interview</option>
                <option value="Focus Group">Focus Group</option>
                <option value="Remote Video Call">Remote Video Call</option>
                <option value="Phone Interview">Phone Interview</option>
                <option value="In-person Session">In-person Session</option>
              </select>
            </div>

            <div className="flex flex-col gap-1">
              <label className="text-[10px] font-mono uppercase text-slate-500">Duration</label>
              <input
                type="text"
                required
                value={interviewDuration}
                onChange={(e) => setInterviewDuration(e.target.value)}
                placeholder="e.g. 45 min"
                className="glass-input px-3.5 py-2 text-xs"
              />
            </div>

            <div className="flex flex-col gap-1">
              <label className="text-[10px] font-mono uppercase text-slate-500">Interviewer Name</label>
              <input
                type="text"
                required
                value={interviewerName}
                onChange={(e) => setInterviewerName(e.target.value)}
                placeholder="e.g. Alex Rivera"
                className="glass-input px-3.5 py-2 text-xs"
              />
            </div>
          </div>

          <div className="flex flex-col gap-1">
            <label className="text-[10px] font-mono uppercase text-slate-500">Transcript Content</label>
            <textarea
              required
              rows={6}
              value={pastedText}
              onChange={(e) => setPastedText(e.target.value)}
              placeholder="Paste raw conversation transcript here..."
              className="glass-input p-3.5 text-xs font-sans leading-relaxed resize-none"
            />
          </div>

          <div className="flex items-center justify-between pt-2 border-t border-white/5">
            <button
              type="button"
              onClick={() => {
                setPasteMode(false);
                setPastedText('');
              }}
              className="px-4 py-2 bg-transparent hover:bg-white/5 rounded-xl text-xs font-semibold text-slate-400 hover:text-white transition-all cursor-pointer"
            >
              Back
            </button>

            <button
              type="submit"
              disabled={isAnimating}
              className="px-5 py-2.5 bg-gradient-to-r from-glow-blue to-glow-purple disabled:opacity-50 text-white font-semibold rounded-xl text-xs flex items-center gap-1.5 shadow-lg shadow-blue-500/10 cursor-pointer"
            >
              {isAnimating ? (
                <>
                  <div className="w-3.5 h-3.5 rounded-full border-2 border-transparent border-t-white animate-spin" />
                  <span>Integrating fact particles...</span>
                </>
              ) : (
                <>
                  <span>Fire Synthesis Ray</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </>
              )}
            </button>
          </div>
        </form>
      )}
    </div>
  );
};
