import { useState, useEffect, useRef } from "react";

const apps = [
  {
    id: 1,
    name: "AntPath",
    tagline: "Watch ACO solve the Traveling Salesman Problem in real time",
    category: "Algorithm Visualizer",
    icon: "🐜",
    color: "#00c896",
    accent: "#004d3a",
    difficulty: "Medium",
    techStack: ["Canvas API", "Vanilla JS", "No libraries"],
    mechanic: "Ant Colony Optimization",
    description:
      "Drop cities on an infinite canvas. Watch hundreds of virtual ants fan out, deposit pheromone trails as glowing threads, and collectively converge on the shortest route — all animated in real time. Users control colony size, evaporation rate, and pheromone strength via sliders, seeing directly how each parameter changes convergence speed and solution quality.",
    keyFeatures: [
      "Drag-to-place cities on a live canvas",
      "Animated pheromone trails that glow and fade",
      "Sliders for evaporation rate, alpha, beta parameters",
      "Live iteration counter and current-best-tour display",
      "Compare ACO solution vs. greedy nearest-neighbor",
      "Export the final trail map as SVG",
    ],
    whyItWorks:
      "The algorithm is inherently visual — pheromone convergence is mesmerizing to watch and immediately builds intuition for why evaporation matters. The interactivity makes it a teaching tool, a demo, and a sandbox all in one.",
    buildNotes:
      "Core loop runs in a Web Worker to keep the canvas smooth. Canvas 2D API with requestAnimationFrame. Pheromone matrix stored as a typed Float32Array for performance. All state in a single reducer — no framework needed.",
    audience: "CS students, algorithm enthusiasts, educators",
  },
  {
    id: 2,
    name: "HiveMind",
    tagline: "Multi-agent AI chatroom — watch agents debate, specialize, and decide",
    category: "AI Playground",
    icon: "🐝",
    color: "#f5a623",
    accent: "#5c3a00",
    difficulty: "Advanced",
    techStack: ["Claude API", "React", "Streaming SSE"],
    mechanic: "Division of Labor / Quorum Sensing",
    description:
      "A visual chatroom where the user poses a question and watches three specialized AI agents — a Researcher, a Critic, and a Synthesizer — respond to each other in real time. The Researcher retrieves and summarizes; the Critic challenges and probes; the Synthesizer waits for quorum before producing a final answer. The conversation streams live with role badges and confidence scores.",
    keyFeatures: [
      "Three distinct agent personas with different system prompts",
      "Streaming responses rendered with typewriter effect",
      "Quorum meter — Synthesizer unlocks only when Researcher and Critic agree",
      "Visual confidence scores on each agent's claim",
      "User can inject a new challenge mid-debate",
      "Full conversation export as structured JSON",
    ],
    whyItWorks:
      "Makes the abstract concept of multi-agent AI tangible and entertaining. Users understand division of labor and quorum sensing by watching it happen rather than reading about it.",
    buildNotes:
      "Three parallel fetch calls to the Anthropic API with distinct system prompts. Each stream writes to its own message queue in React state. Quorum logic compares semantic similarity of Researcher and Critic conclusions using a simple embedding cosine similarity call.",
    audience: "AI enthusiasts, researchers, product teams evaluating multi-agent workflows",
  },
  {
    id: 3,
    name: "StigmergyBoard",
    tagline: "A collaborative whiteboard where your marks guide others",
    category: "Collaboration Tool",
    icon: "✏️",
    color: "#7c6ff7",
    accent: "#1a0d5c",
    difficulty: "Medium",
    techStack: ["Canvas API", "LocalStorage", "BroadcastChannel API"],
    mechanic: "Stigmergy",
    description:
      "A shared drawing surface where every mark fades over time unless reinforced by additional strokes in the same area. Strokes made frequently by multiple users glow brighter and persist longer; strokes made once fade within minutes. The board self-organizes around what the group cares about — popular regions intensify while abandoned areas dissolve, exactly like pheromone trails.",
    keyFeatures: [
      "Fading strokes with configurable half-life",
      "Multi-user sync via BroadcastChannel (same-origin tabs) or SharedWorker",
      "Stroke intensity correlates with reinforcement count",
      "Time-lapse replay showing how the board evolved",
      "Heatmap overlay showing collaborative focus areas",
      "Export final state as PNG with decay overlay",
    ],
    whyItWorks:
      "Turns the usually abstract concept of stigmergy into something viscerally felt — you can see the board remembering what matters and forgetting what doesn't, like a living surface.",
    buildNotes:
      "Each stroke stored as { path, timestamp, reinforcementCount }. A RAF loop redraws the canvas computing opacity from age and reinforcementCount. BroadcastChannel handles cross-tab sync without a server. LocalStorage persists the stroke array across sessions.",
    audience: "Design teams, brainstorming groups, UX researchers studying collaborative behavior",
  },
  {
    id: 4,
    name: "SwarmSort",
    tagline: "Sorting algorithms visualized as competing ant colonies",
    category: "CS Education",
    icon: "🔢",
    color: "#ff6b6b",
    accent: "#5c0000",
    difficulty: "Medium",
    techStack: ["Canvas API", "Web Workers", "Vanilla JS"],
    mechanic: "Ant Colony Optimization",
    description:
      "An array of numbers is visualized as a row of columns. Each sorting algorithm is a colony of colored ants crawling over the columns, swapping and comparing. Watch Merge Sort, Quick Sort, and Heap Sort run simultaneously as competing colonies with their own pheromone color. The colony that finishes first releases a victory chemical cascade across the canvas.",
    keyFeatures: [
      "Three algorithms run side by side as distinct colonies",
      "Each comparison and swap animated as ant movement",
      "Colony color = algorithm identity",
      "Speed control from 1× to 100× without losing correctness",
      "Step-by-step mode for classroom use",
      "Complexity counter showing real-time O(n) comparison count",
    ],
    whyItWorks:
      "Sorting visualizers are a proven teaching genre. The colony metaphor adds narrative — the algorithms have personality and compete — which makes the comparison between algorithms memorable.",
    buildNotes:
      "Each algorithm runs in a separate Web Worker, yielding a state snapshot after every operation. Main thread receives snapshots and renders them. Animation timing is decoupled from algorithm execution so speed control is smooth.",
    audience: "CS students, instructors, coding bootcamp attendees",
  },
  {
    id: 5,
    name: "QueenConsole",
    tagline: "Build and test multi-agent AI pipelines with a drag-and-drop interface",
    category: "Developer Tool",
    icon: "👑",
    color: "#e879f9",
    accent: "#3a0048",
    difficulty: "Advanced",
    techStack: ["React", "Claude API", "React Flow (graph UI)"],
    mechanic: "Division of Labor / Caste Architecture",
    description:
      "A node-based pipeline builder for multi-agent AI systems. Users drag agent nodes onto a canvas — Planner, Researcher, Writer, Critic, Formatter — connect them with edges defining message flow, and hit Run. The pipeline executes, with each node lighting up as it activates and passing output to the next. Users can inspect every inter-agent message and replay the execution step by step.",
    keyFeatures: [
      "Drag-and-drop agent nodes with configurable system prompts",
      "Edge connections defining message routing",
      "Live execution with node state indicators (idle / running / done / error)",
      "Message inspector showing exact inter-agent payloads",
      "Step-by-step replay of any completed pipeline run",
      "Export pipeline as JSON for reproduction or sharing",
    ],
    whyItWorks:
      "Makes the abstract architecture of multi-agent systems tangible. Engineers can prototype and test pipelines without writing code; researchers can visualize how information flows through agent networks.",
    buildNotes:
      "React Flow for the graph canvas. Each node stores a system prompt and receives the upstream node's output as its user message. Pipeline execution is a topological sort of the node graph, each step awaiting the Claude API response before triggering downstream nodes.",
    audience: "AI engineers, researchers, product teams building agent pipelines",
  },
  {
    id: 6,
    name: "ColonyClicker",
    tagline: "An idle game where you build an ant colony using real ACO mechanics",
    category: "Educational Game",
    icon: "🏗️",
    color: "#34d399",
    accent: "#003d22",
    difficulty: "Medium",
    techStack: ["React", "useReducer", "LocalStorage"],
    mechanic: "Eusociality / Caste Division",
    description:
      "An idle clicker where you start as a single queen ant and grow a colony through genuine eusocial mechanics. Assign workers to foraging, nursing, building, or defense. Each caste generates resources that unlock upgrades. Forager allocation drives food income; nurse allocation drives birth rate; builder allocation unlocks new nest chambers. Hamilton's Rule appears as a visible game mechanic — the colony's genetic relatedness score modifies all output multipliers.",
    keyFeatures: [
      "Four worker castes with allocation sliders",
      "Resource loop: food → eggs → workers → more castes",
      "Hamilton's Rule relatedness multiplier on all outputs",
      "Nest map that grows as builder caste is allocated",
      "Prestige system unlocking real ACO pathfinding mechanics in late game",
      "All state persisted to LocalStorage for session continuity",
    ],
    whyItWorks:
      "Idle games are an excellent vehicle for teaching systems thinking. Players internalize the caste trade-offs, the value of diversification, and the concept of genetic relatedness through play rather than instruction.",
    buildNotes:
      "Pure React with useReducer for all game state. A setInterval tick fires every 500ms computing resource deltas from current caste allocations. LocalStorage serializes the full state on every tick. No framework beyond React — keeps the bundle tiny for a game that may run for hours.",
    audience: "Casual gamers, students, anyone curious about ant biology",
  },
  {
    id: 7,
    name: "PheromoneSketch",
    tagline: "Draw with fading ink that responds to repetition and reinforcement",
    category: "Creative Tool",
    icon: "🎨",
    color: "#60a5fa",
    accent: "#001440",
    difficulty: "Low",
    techStack: ["Canvas API", "Vanilla JS", "CSS Variables"],
    mechanic: "Pheromone Trails / Evaporation",
    description:
      "A drawing app where ink behaves like pheromone. Every stroke starts bright and fades exponentially over time. Drawing over the same path reinforces it — the line intensifies and its decay rate slows, exactly as pheromone reinforcement works in ACO. Repeated strokes build up into vivid, permanent marks; single strokes dissolve into the canvas like memories fading.",
    keyFeatures: [
      "Fading strokes with configurable evaporation speed",
      "Reinforcement mode: drawing over a path doubles its persistence",
      "Multiple ink colors each with independent decay rates",
      "Ghost mode showing where strokes have recently faded",
      "Time-lapse export as animated GIF using Canvas frames",
      "Shareable URL encoding the stroke history as compressed state",
    ],
    whyItWorks:
      "The pheromone metaphor adds a temporal dimension to drawing that no other tool provides. It changes how you think about mark-making — you must commit to lines by repeating them, exactly as ant colonies commit to paths through use.",
    buildNotes:
      "Strokes stored as arrays of { points, birthTime, reinforcementCount }. RAF loop computes current alpha from (now - birthTime) / halfLife * 2^(-reinforcementCount). Canvas cleared and redrawn each frame. State compressed with LZ-string for URL sharing.",
    audience: "Designers, artists, educators teaching about reinforcement learning",
  },
  {
    id: 8,
    name: "EmergencySwarm",
    tagline: "Simulate eusocial robot swarms navigating a disaster map",
    category: "Simulation",
    icon: "🤖",
    color: "#fbbf24",
    accent: "#3d2600",
    difficulty: "Advanced",
    techStack: ["Canvas API", "Web Workers", "Vanilla JS"],
    mechanic: "Eusocial Caste Swarms",
    description:
      "A top-down simulation of a disaster response swarm. Users place a collapsed building on a grid, position entry points, and deploy a mixed swarm of Scout, Worker, and Support robots. Each robot type follows simple behavioral rules: Scouts explore and mark survivor positions; Workers navigate to marked positions and extract; Support robots maintain communication relays between Scouts and base. Watch the swarm coordinate without any central controller.",
    keyFeatures: [
      "Tile-based grid with placeable rubble, survivors, and hazards",
      "Three robot castes with distinct behavioral rules",
      "Digital pheromone layer visualized as colored heat map",
      "Real-time survivor extraction counter and time-to-clear",
      "Caste ratio slider to explore optimal allocation",
      "Side-by-side comparison: swarm vs. single-robot teleoperation",
    ],
    whyItWorks:
      "Connects the research idea from the article directly to an interactive experience. Users discover through experimentation that the caste ratio matters — too many Scouts and extraction stalls; too many Workers and search coverage collapses.",
    buildNotes:
      "Grid state in a SharedArrayBuffer, updated by Web Workers running each robot's behavior loop. Main thread renders the grid and pheromone overlay onto a Canvas element using ImageData for performance. Robot count up to 500 without frame drops.",
    audience: "Engineers, students interested in swarm robotics, disaster response researchers",
  },
  {
    id: 9,
    name: "NestArchitect",
    tagline: "Grow generative art using stigmergic construction rules",
    category: "Generative Art",
    icon: "🏛️",
    color: "#f472b6",
    accent: "#3d001e",
    difficulty: "Medium",
    techStack: ["Canvas API", "Vanilla JS", "Web Workers"],
    mechanic: "Stigmergic Construction / Termite Mound Logic",
    description:
      "A generative art tool where virtual termites build intricate structures on a canvas using Grassé's stigmergy rules. Each agent deposits material when it detects existing material nearby; deposits produce more deposits; the structure self-organizes into complex branching architectures that echo real termite mound cross-sections. Users adjust agent density, material viscosity, and evaporation rate to explore the generative space.",
    keyFeatures: [
      "Thousands of agents running stigmergic construction rules",
      "Parameter controls: density, viscosity, evaporation, gravity bias",
      "Color mapping from material age — older deposits glow warmer",
      "Seed field for reproducible structures",
      "High-resolution PNG export at 4× canvas size",
      "Gallery of preset parameter combinations producing distinct architectures",
    ],
    whyItWorks:
      "Generates genuinely beautiful, surprising images from three simple rules. Every parameter combination produces a distinct visual world, giving users the sense of exploring a creative space rather than adjusting a slider.",
    buildNotes:
      "Agents run in a Web Worker on a Uint8 grid. Main thread reads grid state and renders to canvas using a color ramp mapped to cell age. 4× export uses OffscreenCanvas. Gallery presets are just JSON objects encoding parameter values and seed.",
    audience: "Designers, generative artists, researchers, anyone who finds termite mounds beautiful",
  },
  {
    id: 10,
    name: "SuperorganismTest",
    tagline: "Run the Superorganism Test on any AI system — or yourself",
    category: "Research Tool",
    icon: "🧬",
    color: "#a78bfa",
    accent: "#1a0040",
    difficulty: "Medium",
    techStack: ["React", "Claude API", "Chart.js"],
    mechanic: "Superorganism Test / Collective Intelligence Assessment",
    description:
      "An interactive assessment tool implementing the Superorganism Test proposed in Research Idea 10. The tool runs three evaluation scenarios on any AI system — or a human group — testing for graceful degradation (does the system work when components fail?), dynamic labor redistribution (does it adapt when task load shifts?), and emergent capability (does the group produce solutions no individual member could?). Results are visualized on a radar chart and compared against known biological superorganisms.",
    keyFeatures: [
      "Three structured assessment scenarios with configurable parameters",
      "Graceful degradation test: progressively disable components and measure output",
      "Labor redistribution test: shift task type mid-session and measure adaptation",
      "Emergence test: compare individual vs. group performance on novel problems",
      "Radar chart scoring with benchmark overlays for known systems",
      "Exportable assessment report as formatted PDF",
    ],
    whyItWorks:
      "Directly implements the research idea from the article as a usable tool. Researchers and AI engineers can run the test on their own systems, contributing to a growing understanding of what collective intelligence actually looks like in practice.",
    buildNotes:
      "Three assessment flows, each a React state machine with configurable parameters. Graceful degradation scenario progressively removes agents from a multi-agent Claude pipeline and measures output similarity. Results computed client-side; Chart.js renders the radar comparison. jsPDF handles report export.",
    audience: "AI researchers, cognitive scientists, teams evaluating multi-agent systems",
  },
];

const CATS = ["All", ...Array.from(new Set(apps.map((a) => a.category)))];
const DIFF = ["All difficulties", "Low", "Medium", "Advanced"];

export default function App() {
  const [selected, setSelected] = useState(null);
  const [filter, setFilter] = useState("All");
  const [diff, setDiff] = useState("All difficulties");
  const [hover, setHover] = useState(null);
  const canvasRef = useRef(null);

  // Particle background
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    let W, H, particles, raf;

    function resize() {
      W = canvas.width = canvas.offsetWidth;
      H = canvas.height = canvas.offsetHeight;
    }

    function init() {
      resize();
      particles = Array.from({ length: 60 }, () => ({
        x: Math.random() * W,
        y: Math.random() * H,
        vx: (Math.random() - 0.5) * 0.3,
        vy: (Math.random() - 0.5) * 0.3,
        r: Math.random() * 1.5 + 0.5,
        color: ["#00c896", "#7c6ff7", "#f5a623", "#e879f9", "#60a5fa"][Math.floor(Math.random() * 5)],
        alpha: Math.random() * 0.4 + 0.1,
      }));
    }

    function draw() {
      ctx.clearRect(0, 0, W, H);
      // draw connections
      for (let i = 0; i < particles.length; i++) {
        for (let j = i + 1; j < particles.length; j++) {
          const dx = particles[i].x - particles[j].x;
          const dy = particles[i].y - particles[j].y;
          const d = Math.sqrt(dx * dx + dy * dy);
          if (d < 100) {
            ctx.beginPath();
            ctx.strokeStyle = `rgba(100,120,180,${0.06 * (1 - d / 100)})`;
            ctx.lineWidth = 0.5;
            ctx.moveTo(particles[i].x, particles[i].y);
            ctx.lineTo(particles[j].x, particles[j].y);
            ctx.stroke();
          }
        }
      }
      particles.forEach((p) => {
        p.x += p.vx; p.y += p.vy;
        if (p.x < 0) p.x = W; if (p.x > W) p.x = 0;
        if (p.y < 0) p.y = H; if (p.y > H) p.y = 0;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = p.color + Math.round(p.alpha * 255).toString(16).padStart(2, "0");
        ctx.fill();
      });
      raf = requestAnimationFrame(draw);
    }

    init();
    draw();
    window.addEventListener("resize", resize);
    return () => { cancelAnimationFrame(raf); window.removeEventListener("resize", resize); };
  }, []);

  const visible = apps.filter((a) => {
    if (filter !== "All" && a.category !== filter) return false;
    if (diff !== "All difficulties" && a.difficulty !== diff) return false;
    return true;
  });

  const sel = apps.find((a) => a.id === selected);

  const diffColor = { Low: "#34d399", Medium: "#f5a623", Advanced: "#e879f9" };

  return (
    <div style={{ fontFamily: "'Inter', 'Segoe UI', sans-serif", background: "#050c18", minHeight: "100vh", color: "#dde6f5", position: "relative" }}>
      {/* particle canvas */}
      <canvas ref={canvasRef} style={{ position: "fixed", inset: 0, width: "100%", height: "100%", zIndex: 0, pointerEvents: "none" }} />

      <div style={{ position: "relative", zIndex: 1 }}>
        {/* ── HEADER ── */}
        <div style={{ padding: "52px 40px 40px", maxWidth: 1160, margin: "0 auto" }}>
          <div style={{ fontSize: 10, fontWeight: 600, letterSpacing: "3px", textTransform: "uppercase", color: "#00c896", marginBottom: 14 }}>
            Colony Intelligence · Web App Ideas
          </div>
          <h1 style={{ fontSize: "clamp(28px, 5vw, 56px)", fontWeight: 800, lineHeight: 1.05, letterSpacing: "-1.5px", color: "#fff", marginBottom: 16 }}>
            10 Client-Side<br />
            <span style={{ color: "#00c896" }}>Web Apps</span>
          </h1>
          <p style={{ fontSize: 15, color: "#4a6a96", lineHeight: 1.7, maxWidth: 520, marginBottom: 40 }}>
            Each app brings one mechanism from the article to life in the browser — no server, no backend, pure client-side. ACO solvers, stigmergic canvases, eusocial games, and more.
          </p>

          {/* stat pills */}
          <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
            {[
              { label: "10 apps", sub: "fully specified" },
              { label: "No server", sub: "100% client-side" },
              { label: "6 mechanics", sub: "from the article" },
              { label: "3 difficulty tiers", sub: "Low → Advanced" },
            ].map((s) => (
              <div key={s.label} style={{
                background: "rgba(255,255,255,0.04)", border: "0.5px solid rgba(255,255,255,0.08)",
                borderRadius: 8, padding: "8px 16px", fontSize: 12,
              }}>
                <span style={{ fontWeight: 700, color: "#fff" }}>{s.label}</span>
                <span style={{ color: "#2a4060", marginLeft: 6 }}>{s.sub}</span>
              </div>
            ))}
          </div>
        </div>

        {/* ── FILTERS ── */}
        <div style={{ padding: "0 40px 28px", maxWidth: 1160, margin: "0 auto" }}>
          <div style={{ display: "flex", gap: 8, flexWrap: "wrap", alignItems: "center" }}>
            <div style={{ display: "flex", gap: 6, flexWrap: "wrap", flex: 1 }}>
              {CATS.map((c) => (
                <button key={c} onClick={() => setFilter(c)} style={{
                  padding: "5px 14px", border: "0.5px solid", borderRadius: 999,
                  fontSize: 11, fontWeight: 600, cursor: "pointer",
                  borderColor: filter === c ? "#00c896" : "rgba(255,255,255,0.1)",
                  background: filter === c ? "rgba(0,200,150,0.12)" : "transparent",
                  color: filter === c ? "#00c896" : "#2a4060",
                  transition: "all 0.12s",
                }}>{c}</button>
              ))}
            </div>
            <select value={diff} onChange={(e) => setDiff(e.target.value)} style={{
              background: "rgba(255,255,255,0.05)", border: "0.5px solid rgba(255,255,255,0.1)",
              borderRadius: 8, color: "#4a6a96", fontSize: 11, fontWeight: 600,
              padding: "5px 12px", cursor: "pointer",
            }}>
              {DIFF.map((d) => <option key={d} value={d}>{d}</option>)}
            </select>
          </div>
        </div>

        {/* ── GRID ── */}
        <div style={{ padding: "0 40px", maxWidth: 1160, margin: "0 auto" }}>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(280px, 1fr))", gap: 14 }}>
            {visible.map((app) => {
              const isHov = hover === app.id;
              const isSel = selected === app.id;
              return (
                <div key={app.id}
                  onMouseEnter={() => setHover(app.id)}
                  onMouseLeave={() => setHover(null)}
                  onClick={() => setSelected(isSel ? null : app.id)}
                  style={{
                    background: isSel ? `${app.color}0d` : isHov ? "rgba(255,255,255,0.04)" : "rgba(255,255,255,0.02)",
                    border: `0.5px solid ${isSel ? app.color + "66" : isHov ? "rgba(255,255,255,0.12)" : "rgba(255,255,255,0.06)"}`,
                    borderRadius: 14, padding: "22px 20px 18px", cursor: "pointer",
                    transition: "all 0.18s", position: "relative", overflow: "hidden",
                  }}>
                  {/* top accent */}
                  <div style={{ position: "absolute", top: 0, left: 0, right: 0, height: 2, background: app.color, opacity: isSel ? 1 : 0.3 }} />

                  {/* icon + number */}
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 12 }}>
                    <div style={{ fontSize: 26, lineHeight: 1 }}>{app.icon}</div>
                    <span style={{ fontSize: 11, fontWeight: 800, color: "rgba(255,255,255,0.08)", letterSpacing: "-0.5px" }}>
                      {String(app.id).padStart(2, "0")}
                    </span>
                  </div>

                  {/* category + difficulty */}
                  <div style={{ display: "flex", gap: 6, marginBottom: 10, flexWrap: "wrap" }}>
                    <span style={{
                      fontSize: 9, fontWeight: 700, letterSpacing: "1.5px", textTransform: "uppercase",
                      background: `${app.color}18`, color: app.color, padding: "2px 8px", borderRadius: 4,
                    }}>{app.category}</span>
                    <span style={{
                      fontSize: 9, fontWeight: 700, letterSpacing: "1px", textTransform: "uppercase",
                      color: diffColor[app.difficulty], background: `${diffColor[app.difficulty]}14`,
                      padding: "2px 8px", borderRadius: 4,
                    }}>{app.difficulty}</span>
                  </div>

                  <h3 style={{ fontSize: 17, fontWeight: 800, color: "#fff", letterSpacing: "-0.3px", marginBottom: 5 }}>{app.name}</h3>
                  <p style={{ fontSize: 12, color: app.color, fontStyle: "italic", marginBottom: 10, lineHeight: 1.4 }}>{app.tagline}</p>
                  <p style={{ fontSize: 12, color: "#3a5070", lineHeight: 1.6,
                    display: "-webkit-box", WebkitLineClamp: 3, WebkitBoxOrient: "vertical", overflow: "hidden",
                  }}>{app.description}</p>

                  {/* mechanic tag */}
                  <div style={{ marginTop: 14, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                    <span style={{ fontSize: 10, color: "#1a3050", fontWeight: 600 }}>
                      Based on: {app.mechanic}
                    </span>
                    <div style={{
                      width: 22, height: 22, borderRadius: "50%",
                      border: `1px solid ${app.color}44`, display: "flex",
                      alignItems: "center", justifyContent: "center",
                      fontSize: 13, color: app.color, fontWeight: 700,
                      transform: isSel ? "rotate(45deg)" : "none", transition: "transform 0.18s",
                    }}>+</div>
                  </div>
                </div>
              );
            })}
          </div>

          {visible.length === 0 && (
            <div style={{ textAlign: "center", padding: "60px 0", color: "#1a3050", fontSize: 14 }}>
              No apps match this filter combination.
            </div>
          )}
        </div>

        {/* ── DETAIL PANEL ── */}
        {sel && (
          <div style={{ padding: "28px 40px 0", maxWidth: 1160, margin: "0 auto" }}>
            <div style={{
              background: "rgba(5,12,24,0.95)", border: `0.5px solid ${sel.color}44`,
              borderRadius: 18, overflow: "hidden",
            }}>
              {/* panel header */}
              <div style={{
                background: `linear-gradient(120deg, ${sel.color}0f 0%, transparent 60%)`,
                borderBottom: `0.5px solid ${sel.color}22`, padding: "32px 36px",
              }}>
                <div style={{ display: "flex", gap: 12, alignItems: "flex-start", flexWrap: "wrap" }}>
                  <div style={{ fontSize: 48, lineHeight: 1, marginRight: 8 }}>{sel.icon}</div>
                  <div style={{ flex: 1 }}>
                    <div style={{ display: "flex", gap: 8, marginBottom: 10, flexWrap: "wrap" }}>
                      <span style={{ fontSize: 9, fontWeight: 700, letterSpacing: "1.5px", textTransform: "uppercase", color: sel.color, background: `${sel.color}18`, padding: "3px 10px", borderRadius: 4 }}>{sel.category}</span>
                      <span style={{ fontSize: 9, fontWeight: 700, letterSpacing: "1px", textTransform: "uppercase", color: diffColor[sel.difficulty], background: `${diffColor[sel.difficulty]}14`, padding: "3px 10px", borderRadius: 4 }}>{sel.difficulty}</span>
                    </div>
                    <h2 style={{ fontSize: "clamp(22px, 3vw, 34px)", fontWeight: 800, color: "#fff", letterSpacing: "-0.5px", lineHeight: 1.1, marginBottom: 8 }}>{sel.name}</h2>
                    <p style={{ fontSize: 15, color: sel.color, fontStyle: "italic", lineHeight: 1.5 }}>{sel.tagline}</p>
                  </div>
                </div>
              </div>

              {/* panel body */}
              <div style={{ padding: "32px 36px", display: "grid", gridTemplateColumns: "1fr 1fr", gap: 32 }}>

                {/* description */}
                <div>
                  <SectionHead color={sel.color}>What it does</SectionHead>
                  <p style={{ fontSize: 13.5, color: "#5a7499", lineHeight: 1.8 }}>{sel.description}</p>
                </div>

                {/* features */}
                <div>
                  <SectionHead color={sel.color}>Key features</SectionHead>
                  <ul style={{ listStyle: "none", display: "flex", flexDirection: "column", gap: 7 }}>
                    {sel.keyFeatures.map((f, i) => (
                      <li key={i} style={{ display: "flex", gap: 10, fontSize: 12.5, color: "#4a6a96", lineHeight: 1.55 }}>
                        <span style={{ color: sel.color, flexShrink: 0, marginTop: 1 }}>→</span>
                        {f}
                      </li>
                    ))}
                  </ul>
                </div>

                {/* why it works */}
                <div>
                  <SectionHead color={sel.color}>Why it works</SectionHead>
                  <p style={{ fontSize: 13.5, color: "#5a7499", lineHeight: 1.8 }}>{sel.whyItWorks}</p>
                </div>

                {/* build notes */}
                <div>
                  <SectionHead color={sel.color}>Build notes</SectionHead>
                  <p style={{ fontSize: 13.5, color: "#5a7499", lineHeight: 1.8 }}>{sel.buildNotes}</p>
                </div>
              </div>

              {/* panel footer */}
              <div style={{
                borderTop: `0.5px solid ${sel.color}22`, padding: "20px 36px",
                display: "flex", gap: 32, flexWrap: "wrap", alignItems: "center",
              }}>
                <div>
                  <div style={{ fontSize: 9, color: "#1a2d40", fontWeight: 700, letterSpacing: "1px", textTransform: "uppercase", marginBottom: 5 }}>Tech stack</div>
                  <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
                    {sel.techStack.map((t) => (
                      <span key={t} style={{ fontSize: 10, fontWeight: 600, color: sel.color, background: `${sel.color}10`, border: `0.5px solid ${sel.color}33`, padding: "2px 8px", borderRadius: 4 }}>{t}</span>
                    ))}
                  </div>
                </div>
                <div>
                  <div style={{ fontSize: 9, color: "#1a2d40", fontWeight: 700, letterSpacing: "1px", textTransform: "uppercase", marginBottom: 5 }}>Audience</div>
                  <div style={{ fontSize: 12, color: "#3a5070" }}>{sel.audience}</div>
                </div>
                <div>
                  <div style={{ fontSize: 9, color: "#1a2d40", fontWeight: 700, letterSpacing: "1px", textTransform: "uppercase", marginBottom: 5 }}>Colony mechanic</div>
                  <div style={{ fontSize: 12, color: sel.color, fontWeight: 600 }}>{sel.mechanic}</div>
                </div>
                <button onClick={() => setSelected(null)} style={{
                  marginLeft: "auto", background: "transparent",
                  border: "0.5px solid rgba(255,255,255,0.1)", borderRadius: 7,
                  color: "#2a4060", fontSize: 12, fontWeight: 600,
                  padding: "6px 16px", cursor: "pointer",
                }}>Close ×</button>
              </div>
            </div>
          </div>
        )}

        {/* ── QUICK COMPARE TABLE ── */}
        <div style={{ padding: "36px 40px 60px", maxWidth: 1160, margin: "0 auto" }}>
          <div style={{ fontSize: 10, fontWeight: 700, letterSpacing: "2px", textTransform: "uppercase", color: "#1a2d40", marginBottom: 16, display: "flex", alignItems: "center", gap: 12 }}>
            Quick compare
            <div style={{ flex: 1, height: "0.5px", background: "rgba(255,255,255,0.06)" }} />
          </div>
          <div style={{ overflowX: "auto" }}>
            <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 12 }}>
              <thead>
                <tr>
                  {["App", "Category", "Mechanic", "Tech", "Difficulty", "Best for"].map((h) => (
                    <th key={h} style={{
                      padding: "8px 12px", textAlign: "left",
                      background: "rgba(255,255,255,0.03)", border: "0.5px solid rgba(255,255,255,0.06)",
                      color: "#1a3050", fontSize: 10, fontWeight: 700, letterSpacing: "1px", textTransform: "uppercase",
                    }}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {apps.map((a, i) => (
                  <tr key={a.id} onClick={() => setSelected(a.id === selected ? null : a.id)}
                    style={{ cursor: "pointer", background: selected === a.id ? `${a.color}08` : i % 2 === 0 ? "transparent" : "rgba(255,255,255,0.015)" }}>
                    <td style={{ padding: "9px 12px", border: "0.5px solid rgba(255,255,255,0.05)" }}>
                      <span style={{ fontWeight: 700, color: a.color }}>{a.icon} {a.name}</span>
                    </td>
                    <td style={{ padding: "9px 12px", border: "0.5px solid rgba(255,255,255,0.05)", color: "#3a5070" }}>{a.category}</td>
                    <td style={{ padding: "9px 12px", border: "0.5px solid rgba(255,255,255,0.05)", color: "#3a5070" }}>{a.mechanic}</td>
                    <td style={{ padding: "9px 12px", border: "0.5px solid rgba(255,255,255,0.05)", color: "#3a5070" }}>
                      {a.techStack.slice(0, 2).join(", ")}{a.techStack.length > 2 ? "…" : ""}
                    </td>
                    <td style={{ padding: "9px 12px", border: "0.5px solid rgba(255,255,255,0.05)" }}>
                      <span style={{ color: diffColor[a.difficulty], fontWeight: 600 }}>{a.difficulty}</span>
                    </td>
                    <td style={{ padding: "9px 12px", border: "0.5px solid rgba(255,255,255,0.05)", color: "#2a4060", fontSize: 11 }}>
                      {a.audience.split(",")[0]}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p style={{ fontSize: 11, color: "#0f1e30", marginTop: 10, textAlign: "center" }}>
            Click any row or card to expand the full specification.
          </p>
        </div>
      </div>
    </div>
  );
}

function SectionHead({ color, children }) {
  return (
    <div style={{
      fontSize: 9, fontWeight: 700, letterSpacing: "2px", textTransform: "uppercase",
      color, marginBottom: 10, display: "flex", alignItems: "center", gap: 8,
    }}>
      <span style={{ width: 12, height: 1, background: color, display: "inline-block" }} />
      {children}
    </div>
  );
}
