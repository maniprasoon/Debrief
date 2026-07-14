import React, { useEffect, useRef, useState } from 'react';
import { useApp } from '../context/AppContext';
import { GraphNode, GraphEdge } from '../types';
import { ZoomIn, ZoomOut, RotateCcw, Move, MousePointer, Info, Sparkles } from 'lucide-react';

export const InteractiveGraph: React.FC<{ limitToPreview?: boolean }> = ({ limitToPreview = false }) => {
  const { interviews, concepts, navigate, isProUser, showToast, selectedConceptId, selectedInterviewId } = useApp();
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);

  // Pan and Zoom camera states
  const [zoom, setZoom] = useState<number>(0.95);
  const [pan, setPan] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
  const [hoveredNode, setHoveredNode] = useState<GraphNode | null>(null);
  const [selectedNode, setSelectedNode] = useState<GraphNode | null>(null);
  const [isPanning, setIsPanning] = useState<boolean>(false);
  const [draggedNode, setDraggedNode] = useState<GraphNode | null>(null);

  const dragStartRef = useRef<{ x: number; y: number }>({ x: 0, y: 0 });
  const panStartRef = useRef<{ x: number; y: number }>({ x: 0, y: 0 });

  // Map database records into Graph Nodes and Edges
  const nodesRef = useRef<GraphNode[]>([]);
  const edgesRef = useRef<GraphEdge[]>([]);

  // Set responsive default zoom on mount and window resize
  useEffect(() => {
    const handleAdapt = () => {
      const containerWidth = containerRef.current?.clientWidth || 1100;
      if (containerWidth < 480) {
        setZoom(0.55); // zoom out more on mobile screens
      } else if (containerWidth < 768) {
        setZoom(0.70); // mid zoom for tablet sizes
      } else if (containerWidth < 1024) {
        setZoom(0.85); // medium desktop zoom
      } else {
        setZoom(0.95); // standard high-res desktop zoom
      }
    };

    handleAdapt();
    window.addEventListener('resize', handleAdapt);
    return () => window.removeEventListener('resize', handleAdapt);
  }, []);

  // Prepare nodes and edges
  useEffect(() => {
    const listNodes: GraphNode[] = [];
    const listEdges: GraphEdge[] = [];

    const conceptRadius = 180;

    // Create Concept Nodes
    concepts.forEach((concept, index) => {
      // Place them on a nice circle
      const angle = (index / concepts.length) * Math.PI * 2;
      listNodes.push({
        id: concept.id,
        label: concept.name,
        type: 'concept',
        // Node size corresponds to count of mentions
        size: Math.min(18 + concept.frequency * 1.5, 42),
        color: concept.category === 'friction'
          ? '#ef4444' // red
          : concept.category === 'need'
            ? '#fbbf24' // amber
            : concept.category === 'feature_request'
              ? '#5de0ff' // cyan
              : concept.category === 'delighter'
                ? '#ec4899' // pink
                : '#7f5cff', // purple
        category: concept.category,
        x: Math.cos(angle) * conceptRadius + (Math.random() - 0.5) * 20,
        y: Math.sin(angle) * conceptRadius + (Math.random() - 0.5) * 20,
      });

      // Map similarity edges between concepts if score is strong
      concept.similarityWithOthers.forEach((sim) => {
        if (sim.score > 0.6) {
          listEdges.push({
            source: concept.id,
            target: sim.conceptId,
            value: sim.score * 2.5,
            animated: true
          });
        }
      });
    });

    // Create Interview Nodes if not limited to a simple preview
    if (!limitToPreview) {
      const interviewRadius = 320;
      interviews.forEach((interview, index) => {
        const angle = ((index + 0.5) / interviews.length) * Math.PI * 2;
        const intId = interview.id;

        listNodes.push({
          id: intId,
          label: interview.interviewee,
          type: 'interview',
          size: 14,
          color: '#4f8dff', // Electric blue
          category: 'interview',
          x: Math.cos(angle) * interviewRadius + (Math.random() - 0.5) * 30,
          y: Math.sin(angle) * interviewRadius + (Math.random() - 0.5) * 30,
        });

        // Link interviews to their extracted concepts
        interview.concepts.forEach((conceptId) => {
          listEdges.push({
            source: intId,
            target: conceptId,
            value: 1.2,
            animated: false
          });
        });
      });
    }

    nodesRef.current = listNodes;
    edgesRef.current = listEdges;
  }, [interviews, concepts, limitToPreview]);

  // Sync selectedNode state with global context selections dynamically
  useEffect(() => {
    if (selectedConceptId) {
      const match = nodesRef.current.find((n) => n.id === selectedConceptId);
      if (match) {
        setSelectedNode(match);
      }
    } else if (selectedInterviewId) {
      const match = nodesRef.current.find((n) => n.id === selectedInterviewId);
      if (match) {
        setSelectedNode(match);
      }
    }
  }, [selectedConceptId, selectedInterviewId, concepts, interviews]);

  // Physics and Animation Engine
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let width = (canvas.width = canvas.parentElement?.clientWidth || 800);
    let height = (canvas.height = canvas.parentElement?.clientHeight || 500);

    let animationId: number;
    let breathTimer = 0;

    const handleResize = () => {
      width = canvas.width = canvas.parentElement?.clientWidth || 800;
      height = canvas.height = canvas.parentElement?.clientHeight || 500;
    };
    window.addEventListener('resize', handleResize);

    const simulationLoop = () => {
      // 1. Physics force simulation to space out nodes
      const nodes = nodesRef.current;
      const edges = edgesRef.current;

      // Slowly oscillating scale represents "AI brain breathing"
      breathTimer += 0.015;
      const breathScale = 1.0 + Math.sin(breathTimer) * 0.04;

      // Charge force (repulsion between all nodes)
      for (let i = 0; i < nodes.length; i++) {
        const n1 = nodes[i];
        if (n1 === draggedNode) continue;

        let fx = 0;
        let fy = 0;

        for (let j = 0; j < nodes.length; j++) {
          if (i === j) continue;
          const n2 = nodes[j];

          const dx = n1.x - n2.x;
          const dy = n1.y - n2.y;
          const dist = Math.hypot(dx, dy) || 1;

          // Coulomb repulsion
          const minRequiredDist = (n1.size + n2.size) * 2.5;
          if (dist < minRequiredDist) {
            const force = (minRequiredDist - dist) * 0.12;
            fx += (dx / dist) * force;
            fy += (dy / dist) * force;
          } else {
            // Ambient soft push
            const force = 180 / (dist * dist);
            fx += (dx / dist) * force * 0.5;
            fy += (dy / dist) * force * 0.5;
          }
        }

        // Pull toward center (gravity anchor)
        const distToCenter = Math.hypot(n1.x, n1.y) || 1;
        const gravity = distToCenter * 0.015;
        fx -= (n1.x / distToCenter) * gravity;
        fy -= (n1.y / distToCenter) * gravity;

        // Apply forces
        n1.vx = (n1.vx || 0) * 0.82 + fx;
        n1.vy = (n1.vy || 0) * 0.82 + fy;
      }

      // Link constraint (attraction along edges)
      edges.forEach((edge) => {
        const sourceNode = nodes.find((n) => n.id === edge.source);
        const targetNode = nodes.find((n) => n.id === edge.target);

        if (sourceNode && targetNode) {
          const dx = targetNode.x - sourceNode.x;
          const dy = targetNode.y - sourceNode.y;
          const dist = Math.hypot(dx, dy) || 1;

          const desiredDist = sourceNode.type === 'concept' && targetNode.type === 'concept' ? 140 : 200;
          const force = (dist - desiredDist) * 0.03 * edge.value;

          const fx = (dx / dist) * force;
          const fy = (dy / dist) * force;

          if (sourceNode !== draggedNode) {
            sourceNode.vx = (sourceNode.vx || 0) + fx;
            sourceNode.vy = (sourceNode.vy || 0) + fy;
          }
          if (targetNode !== draggedNode) {
            targetNode.vx = (targetNode.vx || 0) - fx;
            targetNode.vy = (targetNode.vy || 0) - fy;
          }
        }
      });

      // Update positions
      nodes.forEach((n) => {
        if (n === draggedNode) return;
        n.x += n.vx || 0;
        n.y += n.vy || 0;

        // Bounds hard limits
        n.x = Math.max(-500, Math.min(500, n.x));
        n.y = Math.max(-500, Math.min(500, n.y));
      });

      // 2. Rendering
      ctx.clearRect(0, 0, width, height);

      // Save context for camera pan/zoom
      ctx.save();
      // Center camera inside the viewport
      ctx.translate(width / 2 + pan.x, height / 2 + pan.y);
      ctx.scale(zoom * breathScale, zoom * breathScale);

      // Render Edges
      edges.forEach((edge) => {
        const sourceNode = nodes.find((n) => n.id === edge.source);
        const targetNode = nodes.find((n) => n.id === edge.target);

        if (sourceNode && targetNode) {
          const isHighlighted = hoveredNode
            ? (hoveredNode.id === sourceNode.id || hoveredNode.id === targetNode.id)
            : false;

          ctx.beginPath();
          ctx.moveTo(sourceNode.x, sourceNode.y);
          ctx.lineTo(targetNode.x, targetNode.y);

          if (isHighlighted) {
            ctx.strokeStyle = '#5de0ff';
            ctx.lineWidth = 1.8;
            ctx.globalAlpha = 0.85;
          } else {
            ctx.strokeStyle = sourceNode.type === 'interview' || targetNode.type === 'interview'
              ? 'rgba(79, 141, 255, 0.16)'
              : 'rgba(127, 92, 255, 0.22)';
            ctx.lineWidth = edge.value * 0.7;
            ctx.globalAlpha = 0.5;
          }
          ctx.stroke();

          // Luminous pulse animation along active concept bonds
          if (edge.animated && Math.random() > 0.985) {
            ctx.fillStyle = '#5de0ff';
            ctx.beginPath();
            const pulseProgress = (Date.now() % 3000) / 3000;
            const px = sourceNode.x + (targetNode.x - sourceNode.x) * pulseProgress;
            const py = sourceNode.y + (targetNode.y - sourceNode.y) * pulseProgress;
            ctx.arc(px, py, 3.5, 0, Math.PI * 2);
            ctx.fill();
          }
        }
      });

      // Render Nodes
      nodes.forEach((n) => {
        const isHovered = hoveredNode?.id === n.id;
        const isSelected = selectedNode?.id === n.id;

        ctx.save();
        ctx.translate(n.x, n.y);

        // Core glow radius
        if (isHovered || isSelected) {
          const glowGrad = ctx.createRadialGradient(0, 0, n.size, 0, 0, n.size * 3);
          glowGrad.addColorStop(0, n.color + '44');
          glowGrad.addColorStop(1, 'transparent');
          ctx.fillStyle = glowGrad;
          ctx.beginPath();
          ctx.arc(0, 0, n.size * 3, 0, Math.PI * 2);
          ctx.fill();
        }

        // Draw node circle
        ctx.beginPath();
        ctx.arc(0, 0, n.size, 0, Math.PI * 2);
        ctx.fillStyle = n.color;
        ctx.shadowBlur = isHovered ? 15 : 4;
        ctx.shadowColor = n.color;
        ctx.fill();
        ctx.shadowBlur = 0; // reset

        // Inner core style
        ctx.beginPath();
        ctx.arc(0, 0, n.size * 0.45, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(255, 255, 255, 0.95)';
        ctx.fill();

        // Node outline
        ctx.beginPath();
        ctx.arc(0, 0, n.size, 0, Math.PI * 2);
        ctx.strokeStyle = isSelected ? '#ffffff' : 'rgba(255,255,255,0.2)';
        ctx.lineWidth = isSelected ? 2.5 : 1.2;
        ctx.stroke();

        // Node labels
        ctx.restore();

        // Label details below node
        ctx.font = n.type === 'concept' ? 'bold 11px Inter, sans-serif' : '10px JetBrains Mono, monospace';
        ctx.fillStyle = isSelected ? '#ffffff' : isHovered ? '#efefef' : 'rgba(243, 244, 246, 0.8)';
        ctx.textAlign = 'center';
        ctx.shadowColor = 'black';
        ctx.shadowBlur = 5;

        const labelY = n.y + n.size + 14;
        ctx.fillText(n.label, n.x, labelY);

        // Show frequency text if concept
        if (n.type === 'concept' && (isHovered || n.size > 24)) {
          ctx.font = '9px JetBrains Mono, monospace';
          ctx.fillStyle = '#10b981'; // green emerald
          ctx.fillText(`[${n.size - 10} mentions]`, n.x, labelY + 11);
        }
        ctx.shadowBlur = 0;
      });

      ctx.restore();
      animationId = requestAnimationFrame(simulationLoop);
    };

    simulationLoop();

    return () => {
      cancelAnimationFrame(animationId);
      window.removeEventListener('resize', handleResize);
    };
  }, [zoom, pan, hoveredNode, selectedNode, draggedNode]);

  // Mouse coordinate translation (incorporating zoom and pan)
  const getTransformedCoords = (clientX: number, clientY: number) => {
    const canvas = canvasRef.current;
    if (!canvas) return { x: 0, y: 0 };
    const rect = canvas.getBoundingClientRect();

    // Viewport coordinates
    const vx = clientX - rect.left;
    const vy = clientY - rect.top;

    // Inverse camera matrices
    const cx = canvas.width / 2;
    const cy = canvas.height / 2;

    const x = (vx - cx - pan.x) / zoom;
    const y = (vy - cy - pan.y) / zoom;

    return { x, y };
  };

  const handleMouseDown = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const { x, y } = getTransformedCoords(e.clientX, e.clientY);

    // Check if clicked a node
    let clickedNode: GraphNode | null = null;
    for (const node of nodesRef.current) {
      const dist = Math.hypot(node.x - x, node.y - y);
      if (dist < node.size + 15) {
        clickedNode = node;
        break;
      }
    }

    if (clickedNode) {
      setDraggedNode(clickedNode);
      dragStartRef.current = { x, y };
      clickedNode.fx = clickedNode.x;
      clickedNode.fy = clickedNode.y;
      setSelectedNode(clickedNode);
    } else {
      // Background click initiates panning
      setIsPanning(true);
      panStartRef.current = { x: e.clientX, y: e.clientY };
    }
  };

  const handleMouseMove = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const { x, y } = getTransformedCoords(e.clientX, e.clientY);

    // Manage node dragging
    if (draggedNode) {
      draggedNode.fx = x;
      draggedNode.fy = y;
      draggedNode.x = x;
      draggedNode.y = y;
      return;
    }

    // Manage camera panning
    if (isPanning) {
      const dx = e.clientX - panStartRef.current.x;
      const dy = e.clientY - panStartRef.current.y;
      setPan((p) => ({ x: p.x + dx, y: p.y + dy }));
      panStartRef.current = { x: e.clientX, y: e.clientY };
      return;
    }

    // Manage node hover detection
    let hover: GraphNode | null = null;
    for (const node of nodesRef.current) {
      const dist = Math.hypot(node.x - x, node.y - y);
      if (dist < node.size + 12) {
        hover = node;
        break;
      }
    }
    setHoveredNode(hover);
  };

  const handleMouseUp = () => {
    if (draggedNode) {
      draggedNode.fx = null;
      draggedNode.fy = null;
      setDraggedNode(null);
    }
    setIsPanning(false);
  };

  const handleDoubleClick = () => {
    if (hoveredNode) {
      // Zoom into detail
      if (hoveredNode.type === 'concept') {
        showToast(`Focusing camera on: ${hoveredNode.label}`, 'success');
        navigate('concept-detail', { id: hoveredNode.id });
      } else {
        showToast(`Entering transcript view: ${hoveredNode.label}`, 'success');
        navigate('interview-detail', { id: hoveredNode.id });
      }
    }
  };

  // Zoom control triggers
  const adjustZoom = (factor: number) => {
    setZoom((z) => Math.max(0.3, Math.min(2.5, z * factor)));
  };

  const resetCamera = () => {
    setZoom(0.95);
    setPan({ x: 0, y: 0 });
    setSelectedNode(null);
    showToast('Recalibrating neural graph perspective.', 'info');
  };

  return (
    <div ref={containerRef} className="relative w-full h-full flex flex-col justify-between overflow-hidden rounded-2xl border border-white/5 bg-slate-950/45 backdrop-blur-md">

      {/* Top dashboard control panel overlays */}
      <div className="absolute top-4 left-4 right-4 z-10 pointer-events-none flex items-center justify-between gap-4">
        <div className="glass-panel px-3 py-1.5 rounded-xl pointer-events-auto flex items-center gap-2 text-xs text-slate-300">
          <Info className="w-3.5 h-3.5 text-glow-cyan" />
          <span>
            {limitToPreview
              ? "Synthesis Preview Mode"
              : `Interactive Graph: ${nodesRef.current.filter(n => n.type === 'concept').length} Concepts · ${nodesRef.current.filter(n => n.type === 'interview').length} Transcripts`}
          </span>
        </div>

        {/* Extra instruction bubble for pro user */}
        <div className="glass-panel px-3 py-1.5 rounded-xl pointer-events-auto hidden md:flex items-center gap-1.5 text-xs text-slate-400">
          <MousePointer className="w-3.5 h-3.5 text-slate-400 animate-pulse" />
          <span>Double-click a node to enter context detailed files</span>
        </div>
      </div>

      {/* Floating Sidebar Legend */}
      <div className="absolute bottom-4 left-4 z-10 glass-panel p-3 rounded-2xl flex flex-col gap-1.5 text-[10px] sm:text-xs">
        <div className="font-mono font-bold uppercase text-slate-400 mb-1 tracking-wider border-b border-white/5 pb-1 flex items-center gap-1">
          <Sparkles className="w-3 h-3 text-glow-purple" />
          <span>Legend map</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-2.5 h-2.5 rounded-full bg-red-500" />
          <span className="text-slate-300">Frictions & Barriers</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-2.5 h-2.5 rounded-full bg-amber-400" />
          <span className="text-slate-300">Latent Needs</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-2.5 h-2.5 rounded-full bg-cyan-400" />
          <span className="text-slate-300">Feature Requests</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-2.5 h-2.5 rounded-full bg-pink-500" />
          <span className="text-slate-300">Delighters</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-2.5 h-2.5 rounded-full bg-blue-500" />
          <span className="text-slate-300">Interview Transcripts</span>
        </div>
      </div>

      {/* Camera zoom / pan action utilities */}
      <div className="absolute bottom-4 right-4 z-10 flex items-center gap-1.5">
        <button
          onClick={() => adjustZoom(1.15)}
          className="p-2 rounded-xl border border-white/5 bg-slate-900/80 hover:bg-slate-800 text-slate-300 hover:text-white transition-all shadow-md"
          title="Zoom In"
        >
          <ZoomIn className="w-4 h-4" />
        </button>
        <button
          onClick={() => adjustZoom(0.85)}
          className="p-2 rounded-xl border border-white/5 bg-slate-900/80 hover:bg-slate-800 text-slate-300 hover:text-white transition-all shadow-md"
          title="Zoom Out"
        >
          <ZoomOut className="w-4 h-4" />
        </button>
        <button
          onClick={resetCamera}
          className="p-2 rounded-xl border border-white/5 bg-slate-900/80 hover:bg-slate-800 text-slate-300 hover:text-white transition-all shadow-md"
          title="Reset Camera View"
        >
          <RotateCcw className="w-4 h-4" />
        </button>
      </div>

      {concepts.length === 0 && (
        <div className="absolute inset-0 flex flex-col items-center justify-center bg-slate-950/40 backdrop-blur-[2px] z-10 text-center p-6 pointer-events-none">
          <div className="relative w-24 h-24 flex items-center justify-center">
            <div className="absolute inset-0 rounded-full border border-glow-blue/20 animate-ping" />
            <div className="absolute inset-3 rounded-full border border-glow-purple/35 animate-spin" style={{ animationDuration: '6s' }} />
            <div className="absolute inset-6 rounded-full border border-pink-500/10" />
            <Sparkles className="w-8 h-8 text-glow-cyan animate-pulse" />
          </div>
          <div className="mt-4">
            <h4 className="font-display font-extrabold text-white text-xs uppercase tracking-wider">Awaiting Node Ingestion</h4>
            <p className="text-[10px] text-slate-400 max-w-[200px] mx-auto mt-1.5 leading-relaxed font-mono">
              Upload customer transcripts to automatically compile embeddings and map semantic clusters.
            </p>
          </div>
        </div>
      )}

      {/* Main interactive Canvas */}
      <canvas
        ref={canvasRef}
        onMouseDown={handleMouseDown}
        onMouseMove={handleMouseMove}
        onMouseUp={handleMouseUp}
        onMouseLeave={handleMouseUp}
        onDoubleClick={handleDoubleClick}
        className="w-full h-full cursor-grab active:cursor-grabbing bg-slate-950/10"
      />

      {/* Selected Node overlay summary drawer (glass-panel) */}
      {selectedNode && (
        <div className="absolute top-16 right-4 z-20 w-[240px] sm:w-[280px] glass-panel-heavy p-4 rounded-2xl animate-in fade-in slide-in-from-top-4 duration-300 text-xs text-slate-300 flex flex-col gap-2.5">
          <div className="flex items-start justify-between gap-1">
            <div>
              <span className="text-[10px] font-mono uppercase text-slate-500 tracking-wider">
                Selected {selectedNode.type}
              </span>
              <h4 className="font-bold text-white text-sm tracking-wide mt-0.5">
                {selectedNode.label}
              </h4>
            </div>
            <button
              onClick={() => setSelectedNode(null)}
              className="text-slate-400 hover:text-white text-sm"
            >
              ✕
            </button>
          </div>

          <div className="border-t border-white/5 pt-2 flex flex-col gap-1.5">
            {selectedNode.type === 'concept' ? (
              <>
                <p className="text-slate-400 leading-relaxed text-[11px]">
                  This customer-pain pattern was discovered recursively. Mentions frequency is currently scaled.
                </p>
                <div className="flex items-center justify-between text-[11px] font-mono mt-1">
                  <span>Mentions Frequency:</span>
                  <span className="text-emerald-400 font-bold">{selectedNode.size - 10} interviews</span>
                </div>
                <button
                  onClick={() => navigate('concept-detail', { id: selectedNode.id })}
                  className="mt-2 w-full py-2 bg-gradient-to-r from-glow-blue to-glow-purple hover:opacity-90 text-white font-semibold rounded-xl text-center shadow-lg cursor-pointer"
                >
                  Synthesize Pattern Detail
                </button>
              </>
            ) : (
              <>
                <p className="text-slate-400 leading-relaxed text-[11px]">
                  Transcribed interview discussing structural workflows, frictions, and product integrations.
                </p>
                <div className="flex items-center justify-between text-[11px] font-mono mt-1">
                  <span>Primary Sentiment:</span>
                  <span className="text-glow-cyan uppercase font-bold">Constructive</span>
                </div>
                <button
                  onClick={() => navigate('interview-detail', { id: selectedNode.id })}
                  className="mt-2 w-full py-2 bg-slate-800 hover:bg-slate-700 text-white font-semibold rounded-xl text-center cursor-pointer"
                >
                  Analyze Transcript File
                </button>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
