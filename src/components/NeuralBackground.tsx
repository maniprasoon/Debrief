import React, { useEffect, useRef } from 'react';
import { useApp } from '../context/AppContext';

export const NeuralBackground: React.FC = () => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const { appSettings } = useApp();
  const mouseRef = useRef({ x: -1000, y: -1000, targetX: -1000, targetY: -1000 });

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animationId: number;
    let width = (canvas.width = window.innerWidth);
    let height = (canvas.height = window.innerHeight);

    // Particle density parameters based on settings
    const densityMap = {
      high: 120,
      medium: 70,
      low: 40,
    };
    const maxParticles = densityMap[appSettings.neuralDensity] || 90;

    interface Particle {
      x: number;
      y: number;
      baseX: number;
      baseY: number;
      vx: number;
      vy: number;
      size: number;
      alpha: number;
      color: string;
      pulseTimer: number;
      pulseSpeed: number;
    }

    const particles: Particle[] = [];

    // Create particles
    for (let i = 0; i < maxParticles; i++) {
      const isSpecial = Math.random() > 0.85;
      particles.push({
        x: Math.random() * width,
        y: Math.random() * height,
        baseX: 0,
        baseY: 0,
        vx: (Math.random() - 0.5) * 0.4,
        vy: (Math.random() - 0.5) * 0.4,
        size: isSpecial ? Math.random() * 2.5 + 1.5 : Math.random() * 1.2 + 0.5,
        alpha: Math.random() * 0.5 + 0.2,
        color: isSpecial 
          ? (Math.random() > 0.5 ? '#5de0ff' : '#7f5cff') 
          : '#4f8dff',
        pulseTimer: Math.random() * Math.PI,
        pulseSpeed: 0.01 + Math.random() * 0.02,
      });
    }

    const handleResize = () => {
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
    };

    const handleMouseMove = (e: MouseEvent) => {
      mouseRef.current.targetX = e.clientX;
      mouseRef.current.targetY = e.clientY;
    };

    const handleMouseLeave = () => {
      mouseRef.current.targetX = -1000;
      mouseRef.current.targetY = -1000;
    };

    window.addEventListener('resize', handleResize);
    window.addEventListener('mousemove', handleMouseMove);
    document.addEventListener('mouseleave', handleMouseLeave);

    // Periodic signals traversing the network
    interface Signal {
      path: Particle[];
      currentIndex: number;
      progress: number;
      speed: number;
    }
    const activeSignals: Signal[] = [];

    const spawnSignal = () => {
      if (particles.length < 3) return;
      // Pick a random starting particle
      const path: Particle[] = [];
      let current = particles[Math.floor(Math.random() * particles.length)];
      path.push(current);

      // Find nearest neighbors to form a path of 3-4 nodes
      for (let steps = 0; steps < 3; steps++) {
        let nearest: Particle | null = null;
        let minDist = 250;

        for (const p of particles) {
          if (path.includes(p)) continue;
          const dist = Math.hypot(p.x - current.x, p.y - current.y);
          if (dist < minDist) {
            minDist = dist;
            nearest = p;
          }
        }
        if (nearest) {
          path.push(nearest);
          current = nearest;
        } else {
          break;
        }
      }

      if (path.length > 1) {
        activeSignals.push({
          path,
          currentIndex: 0,
          progress: 0,
          speed: 0.03 + Math.random() * 0.04,
        });
      }
    };

    // Spawn signal every 2 seconds
    const signalInterval = setInterval(spawnSignal, 2200);

    // Main animation loop
    const render = () => {
      ctx.clearRect(0, 0, width, height);

      // Smooth mouse coordinates
      const mouse = mouseRef.current;
      if (mouse.targetX !== -1000) {
        mouse.x += (mouse.targetX - mouse.x) * 0.1;
        mouse.y += (mouse.targetY - mouse.y) * 0.1;
      } else {
        mouse.x = -1000;
        mouse.y = -1000;
      }

      // Draw subtle ambient grid glow
      const gridSpacing = 80;
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.015)';
      ctx.lineWidth = 0.5;
      for (let x = 0; x < width; x += gridSpacing) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, height);
        ctx.stroke();
      }
      for (let y = 0; y < height; y += gridSpacing) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(width, y);
        ctx.stroke();
      }

      // Update and draw particles
      particles.forEach((p) => {
        // Natural ambient drift
        p.x += p.vx;
        p.y += p.vy;

        // Wrap boundaries
        if (p.x < 0) p.x = width;
        if (p.x > width) p.x = 0;
        if (p.y < 0) p.y = height;
        if (p.y > height) p.y = 0;

        // Mouse attraction/repulsion bending effect
        if (mouse.x !== -1000) {
          const dx = p.x - mouse.x;
          const dy = p.y - mouse.y;
          const dist = Math.hypot(dx, dy);
          const forceRadius = 180;
          
          if (dist < forceRadius) {
            const force = (forceRadius - dist) / forceRadius;
            // Bend the space slightly around mouse
            p.x += (dx / dist) * force * 12;
            p.y += (dy / dist) * force * 12;
          }
        }

        // Pulse size and alpha
        p.pulseTimer += p.pulseSpeed;
        const scale = 1 + Math.sin(p.pulseTimer) * 0.15;
        const finalAlpha = p.alpha * (0.8 + Math.sin(p.pulseTimer) * 0.2);

        // Render node
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size * scale, 0, Math.PI * 2);
        ctx.fillStyle = p.color;
        ctx.globalAlpha = finalAlpha;
        ctx.shadowBlur = p.size > 1.5 ? 8 : 0;
        ctx.shadowColor = p.color;
        ctx.fill();
        ctx.shadowBlur = 0; // reset
      });

      // Draw connections
      ctx.globalAlpha = 1;
      const maxConnectDist = 150;
      for (let i = 0; i < particles.length; i++) {
        for (let j = i + 1; j < particles.length; j++) {
          const pi = particles[i];
          const pj = particles[j];
          const dist = Math.hypot(pi.x - pj.x, pi.y - pj.y);

          if (dist < maxConnectDist) {
            const alpha = (1 - dist / maxConnectDist) * 0.11;
            ctx.beginPath();
            ctx.moveTo(pi.x, pi.y);
            ctx.lineTo(pj.x, pj.y);
            
            // Create gradient line if they have different colors
            if (pi.color !== pj.color) {
              const grad = ctx.createLinearGradient(pi.x, pi.y, pj.x, pj.y);
              grad.addColorStop(0, `rgba(79, 141, 255, ${alpha})`);
              grad.addColorStop(1, `rgba(127, 92, 255, ${alpha})`);
              ctx.strokeStyle = grad;
            } else {
              ctx.strokeStyle = `rgba(79, 141, 255, ${alpha})`;
            }

            ctx.lineWidth = 0.6;
            ctx.stroke();
          }
        }
      }

      // Update and draw active pulses traversing the connections
      for (let k = activeSignals.length - 1; k >= 0; k--) {
        const sig = activeSignals[k];
        const startNode = sig.path[sig.currentIndex];
        const endNode = sig.path[sig.currentIndex + 1];

        if (!startNode || !endNode) {
          activeSignals.splice(k, 1);
          continue;
        }

        sig.progress += sig.speed;
        
        // Calculate intermediate position
        const sx = startNode.x + (endNode.x - startNode.x) * sig.progress;
        const sy = startNode.y + (endNode.y - startNode.y) * sig.progress;

        // Render pulse
        ctx.beginPath();
        ctx.arc(sx, sy, 3, 0, Math.PI * 2);
        ctx.fillStyle = '#5de0ff';
        ctx.globalAlpha = 0.8;
        ctx.shadowBlur = 12;
        ctx.shadowColor = '#5de0ff';
        ctx.fill();
        ctx.shadowBlur = 0;

        // Spark particles flying off the pulse
        if (Math.random() > 0.4) {
          ctx.beginPath();
          ctx.arc(sx + (Math.random() - 0.5) * 8, sy + (Math.random() - 0.5) * 8, 0.8, 0, Math.PI * 2);
          ctx.fillStyle = '#7f5cff';
          ctx.globalAlpha = 0.5;
          ctx.fill();
        }

        if (sig.progress >= 1) {
          sig.progress = 0;
          sig.currentIndex++;
          // If path is completed, remove signal
          if (sig.currentIndex >= sig.path.length - 1) {
            activeSignals.splice(k, 1);
          }
        }
      }

      ctx.globalAlpha = 1;
      animationId = requestAnimationFrame(render);
    };

    render();

    return () => {
      cancelAnimationFrame(animationId);
      window.removeEventListener('resize', handleResize);
      window.removeEventListener('mousemove', handleMouseMove);
      document.removeEventListener('mouseleave', handleMouseLeave);
      clearInterval(signalInterval);
    };
  }, [appSettings.neuralDensity]);

  return (
    <div className="fixed inset-0 w-full h-full -z-10 pointer-events-none bg-[#040611] overflow-hidden">
      {/* Background Neural Network Simulation Blobs */}
      <div className="absolute top-1/4 left-1/4 w-[600px] h-[600px] bg-indigo-600/10 rounded-full blur-[120px]" />
      <div className="absolute bottom-1/4 right-1/4 w-[500px] h-[500px] bg-cyan-500/10 rounded-full blur-[100px]" />
      
      {/* Animated Canvas */}
      <canvas
        ref={canvasRef}
        id="neural-canvas"
        className="absolute inset-0 w-full h-full opacity-70"
      />
    </div>
  );
};
