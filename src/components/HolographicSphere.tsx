import React, { useEffect, useRef, useState } from 'react';
import { useApp } from '../context/AppContext';
import { Sparkles, ArrowUpRight } from 'lucide-react';

export const HolographicSphere: React.FC = () => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [hoveredCardIndex, setHoveredCardIndex] = useState<number | null>(null);
  const { navigate } = useApp();

  // Simulated orbiting customer statement cards
  const orbitCards = [
    { title: "Manual CSV exports into Jira", author: "Sarah Jenkins, PM", icon: "📊", concept: "Manual Export Tax" },
    { title: "Drop-off at step 3 DNS setup", author: "Chloe Dubois, Growth", icon: "🌐", concept: "Activation Friction" },
    { title: "Checkout drop-off of 35%", author: "Marcus Vance, Founder", icon: "💳", concept: "Pricing Anxiety" },
    { title: "Dashboard has too many charts", author: "Elena Rostova, Designer", icon: "📉", concept: "Cognitive Overwhelm" },
  ];

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let width = (canvas.width = 500);
    let height = (canvas.height = 500);

    const resizeObserver = new ResizeObserver((entries) => {
      for (const entry of entries) {
        const { width: w, height: h } = entry.contentRect;
        width = canvas.width = w || 500;
        height = canvas.height = h || 500;
      }
    });

    if (containerRef.current) {
      resizeObserver.observe(containerRef.current);
    }

    interface Point3D {
      x: number;
      y: number;
      z: number;
      ox: number;
      oy: number;
      oz: number;
      color: string;
      size: number;
    }

    const points: Point3D[] = [];
    const maxPoints = 250;
    const sphereRadius = 150;

    // Distribute points evenly on a sphere using Fibonacci lattice
    for (let i = 0; i < maxPoints; i++) {
      const phi = Math.acos(1 - (2 * i) / maxPoints);
      const theta = Math.sqrt(maxPoints * Math.PI) * phi;

      const x = sphereRadius * Math.sin(phi) * Math.cos(theta);
      const y = sphereRadius * Math.sin(phi) * Math.sin(theta);
      const z = sphereRadius * Math.cos(phi);

      points.push({
        x, y, z,
        ox: x, oy: y, oz: z,
        color: i % 3 === 0 ? '#5de0ff' : i % 3 === 1 ? '#7f5cff' : '#4f8dff',
        size: Math.random() * 2 + 0.8
      });
    }

    let angleX = 0.003;
    let angleY = 0.005;

    // Orbit paths for visual flare
    interface OrbitRing {
      rx: number;
      ry: number;
      rz: number;
      color: string;
    }
    const rings: OrbitRing[] = [
      { rx: 0.2, ry: 0.1, rz: 0.5, color: 'rgba(79, 141, 255, 0.15)' },
      { rx: -0.4, ry: 0.3, rz: -0.2, color: 'rgba(127, 92, 255, 0.15)' }
    ];

    let animationId: number;

    const render = () => {
      ctx.clearRect(0, 0, width, height);

      const cx = width / 2;
      const cy = height / 2;
      const fov = 350;

      // Slow down rotation slightly if hovering cards to ease focus
      const speedMultiplier = hoveredCardIndex !== null ? 0.3 : 1.0;
      const radX = angleX * speedMultiplier;
      const radY = angleY * speedMultiplier;

      // Rotate points
      points.forEach((p) => {
        // Y-axis rotation
        let cosY = Math.cos(radY);
        let sinY = Math.sin(radY);
        let x1 = p.ox * cosY - p.oz * sinY;
        let z1 = p.ox * sinY + p.oz * cosY;

        // X-axis rotation
        let cosX = Math.cos(radX);
        let sinX = Math.sin(radX);
        let y2 = p.oy * cosX - z1 * sinX;
        let z2 = p.oy * sinX + z1 * cosX;

        p.ox = x1;
        p.oy = y2;
        p.oz = z2;

        // Perspective projection
        const scale = fov / (fov + z2);
        p.x = cx + x1 * scale;
        p.y = cy + y2 * scale;
      });

      // Sort points back-to-front (depth-buffer)
      const sortedPoints = [...points].sort((a, b) => b.oz - a.oz);

      // Draw connections first
      ctx.lineWidth = 0.5;
      const maxDist = 45;
      for (let i = 0; i < sortedPoints.length; i += 3) {
        const p1 = sortedPoints[i];
        for (let j = i + 1; j < Math.min(i + 15, sortedPoints.length); j++) {
          const p2 = sortedPoints[j];
          const distance = Math.hypot(p1.ox - p2.ox, p1.oy - p2.oy, p1.oz - p2.oz);

          if (distance < maxDist) {
            const alpha = (1 - distance / maxDist) * 0.18 * (fov / (fov + (p1.oz + p2.oz) / 2));
            ctx.beginPath();
            ctx.moveTo(p1.x, p1.y);
            ctx.lineTo(p2.x, p2.y);
            ctx.strokeStyle = `rgba(127, 92, 255, ${alpha})`;
            ctx.stroke();
          }
        }
      }

      // Draw points with glowing properties
      sortedPoints.forEach((p) => {
        const projScale = fov / (fov + p.oz);
        const radius = p.size * projScale;

        if (radius > 0) {
          ctx.beginPath();
          ctx.arc(p.x, p.y, radius, 0, Math.PI * 2);
          ctx.fillStyle = p.color;
          ctx.globalAlpha = projScale * 0.8;
          ctx.fill();
        }
      });

      ctx.globalAlpha = 1.0;
      animationId = requestAnimationFrame(render);
    };

    render();

    return () => {
      cancelAnimationFrame(animationId);
      resizeObserver.disconnect();
    };
  }, [hoveredCardIndex]);

  return (
    <div ref={containerRef} className="relative w-full h-[380px] md:h-[480px] flex items-center justify-center">
      {/* Background radial glow */}
      <div className="absolute inset-0 bg-radial from-[#4f8dff]/10 via-transparent to-transparent pointer-events-none filter blur-2xl" />
      
      {/* Canvas */}
      <canvas
        ref={canvasRef}
        className="max-w-full max-h-full cursor-pointer transition-transform duration-300 hover:scale-105"
      />

      {/* Embedded orbiting tags on top / around the sphere */}
      <div className="absolute inset-0 pointer-events-none">
        {orbitCards.map((card, idx) => {
          // Calculate floating coordinates based on index and sine waves
          const topPercent = 15 + idx * 22;
          const leftPercent = idx % 2 === 0 ? 8 : 60;
          const isHovered = hoveredCardIndex === idx;

          return (
            <div
              key={idx}
              className="absolute pointer-events-auto transition-all duration-300 ease-out"
              style={{
                top: `${topPercent}%`,
                left: `${leftPercent}%`,
                transform: isHovered ? 'scale(1.06) translateY(-4px)' : 'scale(0.95) translateY(0)',
                zIndex: isHovered ? 20 : 10,
              }}
              onMouseEnter={() => setHoveredCardIndex(idx)}
              onMouseLeave={() => setHoveredCardIndex(null)}
            >
              <div 
                className={`glass-panel p-3.5 rounded-2xl max-w-[200px] shadow-lg border-white/5 backdrop-blur-md transition-all duration-300 cursor-pointer ${
                  isHovered ? 'border-glow-blue/40 bg-slate-900/80 shadow-[0_0_20px_rgba(79,141,255,0.15)]' : 'bg-[#090f1f]/50'
                }`}
                onClick={() => {
                  showToast('Entering debrief mind-mapping engine...', 'info');
                  navigate('dashboard');
                }}
              >
                <div className="flex items-center gap-1.5 mb-1 text-xs text-slate-400">
                  <span>{card.icon}</span>
                  <span className="font-mono text-[10px] tracking-tight">{card.author}</span>
                </div>
                <p className="text-xs font-semibold text-white tracking-wide line-clamp-2">
                  "{card.title}"
                </p>
                <div className="mt-2 pt-1.5 border-t border-white/5 flex items-center justify-between">
                  <span className="text-[9px] font-mono font-semibold uppercase text-glow-cyan">
                    {card.concept}
                  </span>
                  <ArrowUpRight className="w-3 h-3 text-glow-blue" />
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Bottom overlay labeling */}
      <div className="absolute bottom-4 px-4 py-1.5 rounded-full border border-white/5 bg-slate-950/80 backdrop-blur-md flex items-center gap-2 text-xs text-slate-300 font-mono">
        <Sparkles className="w-3 h-3 text-glow-cyan animate-pulse" />
        <span>768-D Semantic Hypersphere Simulation</span>
      </div>
    </div>
  );
};

// Simple global toast trigger from component
const showToast = (text: string, type: 'success' | 'info' = 'info') => {
  const event = new CustomEvent('show-toast', { detail: { text, type } });
  window.dispatchEvent(event);
};
