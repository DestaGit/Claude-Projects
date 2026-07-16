import { useState } from "react";

const ideas = [
  {
    id: 1,
    tag: "Algorithm Design",
    field: "Computer Science × Neuroscience",
    title: "Evaporation-Gated Memory in Large Language Models",
    hook: "Pheromone trails fade when they stop being used. What if neural network weights worked the same way?",
    background:
      "In ant colonies, pheromone evaporation is not a flaw — it is the correction mechanism. Trails that stop producing results disappear automatically, freeing the colony to explore new paths. Current large language models have no equivalent: once trained, their weights are fixed regardless of which knowledge is actively useful and which has become stale or counterproductive.",
    question:
      "Can a continuous evaporation-and-reinforcement mechanism be embedded in transformer attention weights, so that pathways activated frequently in recent use are strengthened while dormant pathways decay — producing a model that adapts its internal emphasis over time without full retraining?",
    method:
      "Design an attention weight modulation layer inspired by ACO pheromone dynamics. During inference, log activation frequencies across attention heads. Apply exponential decay to weights of infrequently activated pathways and proportional reinforcement to high-frequency pathways on a rolling schedule. Benchmark against standard fine-tuning on domain-shift tasks.",
    impact:
      "Persistent adaptation without catastrophic forgetting. Potential applications in clinical AI systems that must track changing treatment guidelines, legal AI that must reflect evolving case law, and any setting where the knowledge environment changes faster than full retraining cycles allow.",
    novelty: "High",
    difficulty: "High",
    timeframe: "3–5 years",
    color: "#00d4aa",
  },
  {
    id: 2,
    tag: "Healthcare AI",
    field: "Medicine × Swarm Intelligence",
    title: "Colony-Structured Diagnostic Networks for Rare Disease Identification",
    hook: "No single ant knows the whole map. No single clinician knows every rare disease. The question is how to make them collectively smarter.",
    background:
      "Rare diseases — defined as conditions affecting fewer than 1 in 2,000 people — number over 7,000 worldwide, but most clinicians encounter any given rare disease only a handful of times in a career. Diagnosis is delayed by an average of four to seven years. Ensemble learning has improved diagnostic accuracy in common diseases, but rare disease datasets are too small for standard ensemble training. Colony-based algorithms, which perform well with sparse signals and large search spaces, have not been systematically applied to this problem.",
    question:
      "Can a swarm-structured network of specialist diagnostic agents — each trained on a different rare disease cluster — coordinate through a shared stigmergic memory layer to reduce diagnostic delay in patients presenting with ambiguous symptom profiles?",
    method:
      "Train individual lightweight models on rare disease clusters (metabolic, autoimmune, neurological, connective tissue). Build a shared vector memory layer that accumulates symptom-pattern traces across patient encounters. Route new patient profiles through agents whose prior activations most closely match the incoming pattern. Measure time-to-diagnosis against standard clinical pathways in a retrospective cohort.",
    impact:
      "A four-year reduction in diagnostic delay would represent a transformative improvement in quality of life for rare disease patients and their families. The stigmergic memory layer would also allow the system to improve over time as it encounters more cases — becoming more capable precisely where clinical expertise is most sparse.",
    novelty: "High",
    difficulty: "High",
    timeframe: "4–6 years",
    color: "#ff6b9d",
  },
  {
    id: 3,
    tag: "Urban Systems",
    field: "Civil Engineering × Swarm Robotics",
    title: "Termite-Inspired Self-Repairing Infrastructure",
    hook: "A termite mound damaged in one section is repaired within hours — without any termite having a plan for the whole structure.",
    background:
      "Critical infrastructure — bridges, water distribution networks, electrical grids — currently relies on human inspection and repair crews responding to detected failures. This system is slow, expensive, and reactive. Termites repair their mounds using stigmergy: damage creates an absence of structure, which triggers building behavior in nearby workers, which fills the gap without any global damage assessment. The same principle has been demonstrated in small-scale swarm robotics, but has not been translated into city-scale infrastructure maintenance.",
    question:
      "Can a network of small autonomous repair robots, coordinating through environmental signals rather than central control, maintain structural integrity in bridges and water distribution systems with lower cost and faster response than current human inspection regimes?",
    method:
      "Instrument a test bridge section with embedded sensors that broadcast local structural stress readings. Deploy a swarm of mobile inspection-and-patching robots that respond to stress signals above a threshold. Robots deposit 'repair pheromone' — a digital signal broadcast to neighbors — when they begin work, preventing redundant effort. Measure response time, repair quality, and energy cost against baseline human maintenance over a 12-month trial.",
    impact:
      "Infrastructure failure costs the United States economy an estimated $1 trillion annually. A self-repairing infrastructure system would reduce emergency repair costs, extend asset lifespans, and improve reliability in high-risk locations — including remote areas, disaster zones, and environments too dangerous for regular human inspection.",
    novelty: "Medium–High",
    difficulty: "High",
    timeframe: "5–8 years",
    color: "#ffa94d",
  },
  {
    id: 4,
    tag: "AI Safety",
    field: "Machine Learning × Behavioral Biology",
    title: "Hamilton's Rule as a Framework for AI Agent Alignment in Multi-Agent Systems",
    hook: "Worker bees sacrifice individual interests for the colony. Can AI agents be designed with an analogous mathematical preference for collective outcomes?",
    background:
      "A core challenge in multi-agent AI systems is alignment: ensuring that individual agents behave in ways that benefit the overall system rather than pursuing local objectives that undermine collective performance. Current approaches rely on reward shaping and penalty mechanisms that are difficult to specify correctly and brittle under distribution shift. Hamilton's Rule — the evolutionary formula that explains why individual insects sacrifice personal reproduction for colony benefit — provides a mathematically precise framework for specifying when individual sacrifice produces collective gain.",
    question:
      "Can Hamilton's Rule be adapted as a formal objective function for multi-agent reinforcement learning, such that agents are incentivized to take individually costly actions whenever those actions produce sufficiently large benefits to sufficiently related (functionally similar) agents in the system?",
    method:
      "Define a 'functional relatedness' metric between agents based on shared objective functions and shared state representations. Modify the reward structure so that each agent receives a weighted share of rewards earned by agents above a functional relatedness threshold. Implement in a cooperative navigation task and compare against standard multi-agent RL baselines on metrics including collective task performance, individual deviation from group policy, and robustness to agent failure.",
    impact:
      "A biologically grounded formal framework for agent alignment could reduce the reward specification problem in multi-agent systems, a problem that currently requires enormous amounts of human engineering for each new application domain. It would also provide an interpretable account of why agents cooperate — one that could be communicated to non-technical stakeholders.",
    novelty: "High",
    difficulty: "Very High",
    timeframe: "3–5 years",
    color: "#a78bfa",
  },
  {
    id: 5,
    tag: "Climate Science",
    field: "Environmental Modeling × Distributed Computing",
    title: "Swarm-Distributed Climate Simulation Using PSO-Coordinated Sensor Networks",
    hook: "No single weather station can model the climate. But ten thousand cheap sensors coordinating like a bee swarm might.",
    background:
      "High-resolution climate modeling requires enormous computational resources currently available only at a small number of national laboratories. Meanwhile, the proliferation of cheap environmental sensors — IoT devices, agricultural monitors, ocean buoys — has produced a distributed sensing network of vast scale that is not being used for coordinated simulation. Particle Swarm Optimization provides a framework for coordinating distributed search, but has not been applied to the problem of coordinating distributed environmental data collection toward shared modeling goals.",
    question:
      "Can a PSO-inspired coordination protocol turn a heterogeneous network of distributed environmental sensors into a self-organizing climate simulation platform, where each sensor node adjusts its sampling behavior based on what neighboring nodes are measuring, collectively converging on high-resolution models of local climate dynamics?",
    method:
      "Deploy a test network of 500 low-cost environmental sensors across a geographically varied region. Implement a PSO-inspired protocol where each node's sampling rate and parameter focus is updated based on the variance in its neighborhood — nodes in high-variance areas increase sampling frequency; nodes in low-variance areas reduce it to conserve power. Aggregate data through a stigmergic shared memory layer. Compare model resolution and energy cost against a fixed-rate sampling baseline.",
    impact:
      "Climate models at the resolution needed for local adaptation planning currently cost hundreds of millions of dollars to run. A swarm-distributed approach could democratize high-resolution climate modeling, enabling municipalities, agricultural cooperatives, and conservation organizations in low-income regions to generate locally relevant climate projections without access to supercomputing resources.",
    novelty: "Medium–High",
    difficulty: "Medium",
    timeframe: "2–4 years",
    color: "#34d399",
  },
  {
    id: 6,
    tag: "Education Technology",
    field: "Learning Science × Multi-Agent AI",
    title: "Quorum-Sensing Pedagogy: AI Tutoring Systems That Wait for Genuine Understanding",
    hook: "A bee swarm does not move until enough scouts agree. What if an AI tutor worked the same way — refusing to advance until the learner's understanding is genuine?",
    background:
      "Adaptive learning systems currently advance students to new material based on performance thresholds — typically a score above a set percentage on practice problems. This approach conflates answer accuracy with genuine conceptual understanding, and fails to detect when a student has learned to pattern-match correct answers without understanding the underlying concept. Seeley and Visscher's (2004) quorum sensing model — where commitment requires independent convergent evidence from multiple sources — suggests a different approach: advance only when multiple independent indicators of understanding simultaneously exceed threshold.",
    question:
      "Can a quorum-sensing model of understanding detection — requiring convergent evidence from multiple independent assessment modalities before advancing a learner — produce better long-term retention and transfer compared to single-metric threshold advancement?",
    method:
      "Build an AI tutoring system for secondary school mathematics that maintains five independent understanding indicators: procedural accuracy, explanation quality (assessed by a language model), analogy generation, novel problem transfer, and error pattern analysis. Advance a student to new material only when at least four of five indicators exceed threshold simultaneously — the quorum. Compare against a standard score-threshold system on retention tests at 30, 90, and 180 days post-instruction in a randomized controlled trial.",
    impact:
      "Students who advance through material without genuine understanding accumulate knowledge gaps that compound over time — a problem that disproportionately affects students in under-resourced schools where class sizes prevent teachers from providing individualized assessment. A quorum-sensing tutor would be especially valuable in these settings, providing the kind of multi-modal understanding verification that only small-group human tutoring currently achieves.",
    novelty: "High",
    difficulty: "Medium",
    timeframe: "2–3 years",
    color: "#60a5fa",
  },
  {
    id: 7,
    tag: "Robotics",
    field: "Swarm Robotics × Disaster Response",
    title: "Eusocial Robot Swarms for Post-Disaster Search and Structural Assessment",
    hook: "After a building collapses, time is the most important variable. Ants don't need a plan to search — they need a colony.",
    background:
      "Search and rescue operations after structural collapse are constrained by three factors: the danger of sending human rescuers into unstable structures, the time required to assess structural stability before entry, and the difficulty of locating survivors in three-dimensional rubble fields. Current robot-assisted search uses teleoperated robots that require one human operator per unit. Swarm robotics offers the prospect of large numbers of small, cheap, semi-autonomous robots that collectively explore a collapsed structure faster than any single unit — but current systems lack the caste differentiation needed to handle the full range of tasks simultaneously.",
    question:
      "Can a eusocial robot swarm — with distinct scout, worker, and soldier castes performing parallel search, structural assessment, and survivor support tasks — reduce time-to-locate and time-to-extract in simulated collapse scenarios compared to teleoperated single-robot systems?",
    method:
      "Design three robot castes: small fast scouts with camera and gas-sensor payloads for initial search; medium worker robots with structural sensors and soil-penetrating radar for stability mapping; larger support robots with communication relay and survivor support capabilities (water delivery, voice communication). Implement stigmergic coordination through shared radio-frequency environment markers. Run simulated collapse scenarios with human survivors (mannequins with thermal signatures) and compare performance metrics against standard teleoperated search.",
    impact:
      "The survival rate in structural collapse falls sharply after the first 24 hours. A swarm system that could complete initial search of a collapsed medium-rise building in two to four hours — compared to the 12 to 48 hours typical of current methods — would directly save lives. The low per-unit cost of swarm robots also means this capability could be available to disaster response agencies in low-income countries.",
    novelty: "Medium",
    difficulty: "High",
    timeframe: "4–7 years",
    color: "#f87171",
  },
  {
    id: 8,
    tag: "Cognitive Science",
    field: "Neuroscience × Swarm Theory",
    title: "Is the Human Brain a Stigmergic System? Testing the Pheromone-Trail Model of Neural Pathway Consolidation",
    hook: "Every time you remember something easily, you've reinforced a neural pathway. Every time you forget, the pathway has faded. This sounds exactly like a pheromone trail.",
    background:
      "Long-term potentiation — the mechanism by which repeated neural activation strengthens synaptic connections — has structural parallels to pheromone reinforcement that have been noted in the literature but never formally tested. Both involve self-amplifying feedback (activation strengthens the pathway, which makes activation more likely), both have a decay mechanism (synaptic connections weaken without use, pheromone evaporates), and both produce convergence on high-frequency pathways over time. If this parallel is structural rather than merely metaphorical, it would suggest that insights from ACO about convergence rates, premature fixation, and adaptive forgetting apply directly to learning and memory in biological neural systems.",
    question:
      "Does the mathematical model of pheromone dynamics in ACO predict the rate of synaptic potentiation and decay in hippocampal neurons better than current connectionist models, and if so, what does this imply about the optimal spacing of learning experiences for long-term retention?",
    method:
      "Extract the differential equations governing pheromone deposit and evaporation in standard ACO. Map these to synaptic weight change equations. Fit both models to existing electrophysiology data on long-term potentiation and depression in hippocampal slice preparations. Test the better-fitting model's predictions against behavioral memory data from spaced-repetition learning experiments. Derive optimal study spacing intervals from the model's convergence parameters.",
    impact:
      "If the pheromone model provides a better fit to synaptic data than existing models, it would unify computational and biological learning theory under a single mathematical framework — a significant theoretical advance. The practical implication — optimized spacing of learning experiences derived from first principles — would have immediate applications in educational technology, cognitive rehabilitation, and the design of AI training curricula.",
    novelty: "Very High",
    difficulty: "Very High",
    timeframe: "5–8 years",
    color: "#818cf8",
  },
  {
    id: 9,
    tag: "Financial Systems",
    field: "Economics × Swarm Intelligence",
    title: "Ant-Trail Detection of Systemic Risk Cascades in Financial Networks",
    hook: "When one ant finds a shortcut, the whole colony follows. When one bank finds a risky shortcut, the whole financial system can follow — with catastrophic results.",
    background:
      "The 2008 financial crisis was, in part, a cascade event: risk concentrated in mortgage-backed securities spread through the financial network because many institutions had followed the same 'trail' toward high-yield instruments, creating correlated exposure. Standard risk models treat institutions as independent, failing to capture the network-level dynamics through which stigmergic behavior — many agents independently following the same signal — concentrates systemic risk. ACO provides a formal model of exactly this dynamic: the conditions under which a positive feedback loop produces excessive convergence on a single path.",
    question:
      "Can ACO-derived metrics of pheromone concentration and trail convergence, applied to financial transaction network data, detect systemic risk buildup earlier and more accurately than current Value-at-Risk and network centrality measures?",
    method:
      "Model the interbank lending network as an ACO graph where transaction volumes correspond to pheromone levels. Compute convergence metrics — the ratio of flow on the top-k paths to total flow — at monthly intervals using historical transaction data from 2004 to 2010. Test whether increasing convergence metrics in 2006 and 2007 predict the 2008 crisis institutions earlier than contemporaneous regulatory risk indicators. Apply the model prospectively to current network data.",
    impact:
      "Earlier detection of systemic risk concentration would give regulators a longer window to intervene before a cascade becomes inevitable. The model is also interpretable — 'too many banks are following the same trail' is a more actionable finding for a regulator than a high value on an abstract network centrality measure — which matters for regulatory adoption.",
    novelty: "High",
    difficulty: "Medium–High",
    timeframe: "2–4 years",
    color: "#fbbf24",
  },
  {
    id: 10,
    tag: "Philosophy of Mind",
    field: "Philosophy × AI × Biology",
    title: "The Superorganism Test: A New Criterion for Collective Intelligence in Artificial Systems",
    hook: "We have the Turing Test to ask whether a machine thinks like a person. We have no test to ask whether a group of machines thinks like a colony.",
    background:
      "The Turing Test evaluates individual machine intelligence by comparison to individual human intelligence. As AI systems increasingly operate as collectives — multiple agents cooperating on complex tasks — this criterion becomes insufficient. A multi-agent system might pass the Turing Test at the individual agent level while failing to exhibit the emergent collective capabilities that make insect colonies remarkable: self-repair after component loss, adaptive redistribution of labor, and the production of collective solutions that no individual component could generate. No formal criterion for collective AI intelligence currently exists.",
    question:
      "Can a rigorous behavioral test for collective intelligence in artificial systems be derived from the defining properties of biological superorganisms — specifically, the ability to produce solutions that emerge from interaction rather than from the capability of any individual component — and if so, what would passing that test require?",
    method:
      "Identify the defining empirical signatures of superorganism intelligence in insect colonies: graceful degradation under component loss, dynamic labor redistribution under changing task demands, and the production of collective solutions that exceed individual component capability. Operationalize each signature as a testable behavioral criterion. Develop a standardized evaluation protocol — the Superorganism Test — and apply it to current multi-agent AI systems including ensemble models, multi-agent LLM pipelines, and swarm robot systems. Report which systems pass which criteria and discuss implications for what it would mean for an artificial system to be collectively rather than individually intelligent.",
    impact:
      "A formal criterion for collective intelligence would provide both a research benchmark and a design target for the next generation of AI systems. It would also open a philosophically important question: if a system passes the Superorganism Test but no individual component passes the Turing Test, is the system intelligent? The answer has implications for how we assign moral consideration, legal responsibility, and design oversight to AI collectives.",
    novelty: "Very High",
    difficulty: "Medium",
    timeframe: "1–3 years",
    color: "#e879f9",
  },
];

const tagColors = {
  "Algorithm Design": "#00d4aa",
  "Healthcare AI": "#ff6b9d",
  "Urban Systems": "#ffa94d",
  "AI Safety": "#a78bfa",
  "Climate Science": "#34d399",
  "Education Technology": "#60a5fa",
  "Robotics": "#f87171",
  "Cognitive Science": "#818cf8",
  "Financial Systems": "#fbbf24",
  "Philosophy of Mind": "#e879f9",
};

const difficultyDots = { "Medium": 2, "Medium–High": 3, "High": 4, "Very High": 5 };

export default function ResearchIdeas() {
  const [active, setActive] = useState(null);
  const [filter, setFilter] = useState("All");

  const categories = ["All", ...ideas.map((i) => i.tag)];
  const filtered = filter === "All" ? ideas : ideas.filter((i) => i.tag === filter);

  const selected = ideas.find((i) => i.id === active);

  return (
    <div style={{
      fontFamily: "'Inter', 'Segoe UI', sans-serif",
      background: "#080f1a",
      minHeight: "100vh",
      color: "#e2eaf5",
    }}>

      {/* ── HEADER ── */}
      <div style={{
        background: "linear-gradient(135deg, #0a1628 0%, #0d1f3c 50%, #061224 100%)",
        borderBottom: "1px solid #1a2d50",
        padding: "48px 40px 36px",
        position: "relative",
        overflow: "hidden",
      }}>
        {/* ambient glow */}
        <div style={{
          position: "absolute", top: "-60px", right: "80px",
          width: "400px", height: "400px", borderRadius: "50%",
          background: "radial-gradient(circle, rgba(0,212,170,0.07) 0%, transparent 70%)",
          pointerEvents: "none",
        }} />
        <div style={{
          position: "absolute", bottom: "-40px", left: "200px",
          width: "300px", height: "300px", borderRadius: "50%",
          background: "radial-gradient(circle, rgba(96,165,250,0.06) 0%, transparent 70%)",
          pointerEvents: "none",
        }} />

        <div style={{ maxWidth: 1100, margin: "0 auto", position: "relative" }}>
          <div style={{
            fontSize: 11, fontWeight: 700, letterSpacing: "3px",
            color: "#00d4aa", textTransform: "uppercase", marginBottom: 14,
          }}>
            Research Frontiers · Social Insects & Artificial Intelligence
          </div>
          <h1 style={{
            fontSize: "clamp(26px, 4vw, 44px)", fontWeight: 900,
            lineHeight: 1.1, color: "#ffffff", marginBottom: 12,
            letterSpacing: "-0.5px",
          }}>
            10 Innovative Research Ideas<br />
            <span style={{ color: "#00d4aa" }}>Derived from Colony Intelligence</span>
          </h1>
          <p style={{
            fontSize: 14, color: "#7a92b5", lineHeight: 1.7,
            maxWidth: 580, marginBottom: 32,
          }}>
            Each proposal draws directly from the mechanisms described in the article —
            stigmergy, quorum sensing, division of labor, emergence — and applies them
            to unsolved problems across medicine, AI safety, climate science, and more.
          </p>

          {/* stat row */}
          <div style={{ display: "flex", gap: 32, flexWrap: "wrap" }}>
            {[
              { n: "10", label: "Research Projects" },
              { n: "9", label: "Disciplines Spanned" },
              { n: "3", label: "At Very High Novelty" },
              { n: "14", label: "Verified Sources" },
            ].map((s) => (
              <div key={s.label}>
                <div style={{ fontSize: 28, fontWeight: 900, color: "#ffffff", lineHeight: 1 }}>{s.n}</div>
                <div style={{ fontSize: 11, color: "#4a6285", fontWeight: 600, marginTop: 3, letterSpacing: "0.5px" }}>{s.label}</div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div style={{ maxWidth: 1100, margin: "0 auto", padding: "36px 40px 80px" }}>

        {/* ── FILTER PILLS ── */}
        <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginBottom: 32 }}>
          {categories.map((c) => (
            <button
              key={c}
              onClick={() => { setFilter(c); setActive(null); }}
              style={{
                padding: "6px 14px", borderRadius: 999, border: "none", cursor: "pointer",
                fontSize: 11, fontWeight: 700, letterSpacing: "0.5px",
                background: filter === c ? (tagColors[c] || "#00d4aa") : "#0d1e36",
                color: filter === c ? "#080f1a" : "#4a6285",
                transition: "all 0.15s",
              }}
            >
              {c}
            </button>
          ))}
        </div>

        {/* ── GRID ── */}
        <div style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fill, minmax(300px, 1fr))",
          gap: 16,
          marginBottom: active ? 32 : 0,
        }}>
          {filtered.map((idea) => {
            const isActive = active === idea.id;
            const dots = difficultyDots[idea.difficulty] || 3;
            return (
              <div
                key={idea.id}
                onClick={() => setActive(isActive ? null : idea.id)}
                style={{
                  background: isActive ? "#0d1e36" : "#0a1628",
                  border: `1px solid ${isActive ? idea.color : "#1a2d50"}`,
                  borderRadius: 12,
                  padding: "22px 20px",
                  cursor: "pointer",
                  transition: "all 0.2s",
                  position: "relative",
                  overflow: "hidden",
                  boxShadow: isActive ? `0 0 24px ${idea.color}22` : "none",
                }}
              >
                {/* top accent line */}
                <div style={{
                  position: "absolute", top: 0, left: 0, right: 0, height: 3,
                  background: idea.color, opacity: isActive ? 1 : 0.5,
                }} />

                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 10 }}>
                  <span style={{
                    fontSize: 10, fontWeight: 700, letterSpacing: "1.5px",
                    textTransform: "uppercase",
                    color: idea.color, background: `${idea.color}18`,
                    padding: "3px 8px", borderRadius: 4,
                  }}>
                    {idea.tag}
                  </span>
                  <span style={{
                    fontSize: 22, fontWeight: 900, color: "#1a2d50", lineHeight: 1,
                  }}>
                    {String(idea.id).padStart(2, "0")}
                  </span>
                </div>

                <h3 style={{
                  fontSize: 15, fontWeight: 700, color: "#e2eaf5",
                  lineHeight: 1.35, marginBottom: 10,
                }}>
                  {idea.title}
                </h3>

                <p style={{
                  fontSize: 12, color: "#7a92b5", lineHeight: 1.6,
                  marginBottom: 14,
                  display: "-webkit-box", WebkitLineClamp: 2,
                  WebkitBoxOrient: "vertical", overflow: "hidden",
                }}>
                  {idea.hook}
                </p>

                <div style={{ display: "flex", gap: 12, alignItems: "center" }}>
                  <div>
                    <div style={{ fontSize: 9, color: "#2a4060", fontWeight: 700, letterSpacing: "0.5px", marginBottom: 3 }}>DIFFICULTY</div>
                    <div style={{ display: "flex", gap: 3 }}>
                      {[1,2,3,4,5].map((d) => (
                        <div key={d} style={{
                          width: 6, height: 6, borderRadius: "50%",
                          background: d <= dots ? idea.color : "#1a2d50",
                        }} />
                      ))}
                    </div>
                  </div>
                  <div>
                    <div style={{ fontSize: 9, color: "#2a4060", fontWeight: 700, letterSpacing: "0.5px", marginBottom: 3 }}>TIMELINE</div>
                    <div style={{ fontSize: 10, color: "#4a6285", fontWeight: 600 }}>{idea.timeframe}</div>
                  </div>
                  <div style={{ marginLeft: "auto" }}>
                    <div style={{
                      width: 24, height: 24, borderRadius: "50%",
                      border: `1.5px solid ${idea.color}`,
                      display: "flex", alignItems: "center", justifyContent: "center",
                      fontSize: 12, color: idea.color, fontWeight: 700,
                      transform: isActive ? "rotate(45deg)" : "rotate(0deg)",
                      transition: "transform 0.2s",
                    }}>+</div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* ── DETAIL PANEL ── */}
        {selected && (
          <div style={{
            background: "#0a1628",
            border: `1px solid ${selected.color}44`,
            borderRadius: 16,
            overflow: "hidden",
            boxShadow: `0 0 60px ${selected.color}11`,
          }}>
            {/* panel header */}
            <div style={{
              background: `linear-gradient(135deg, ${selected.color}18 0%, transparent 60%)`,
              borderBottom: `1px solid ${selected.color}22`,
              padding: "32px 36px",
            }}>
              <div style={{ display: "flex", gap: 12, alignItems: "center", marginBottom: 12, flexWrap: "wrap" }}>
                <span style={{
                  fontSize: 10, fontWeight: 700, letterSpacing: "1.5px",
                  textTransform: "uppercase", color: selected.color,
                  background: `${selected.color}18`, padding: "4px 10px", borderRadius: 4,
                }}>
                  {selected.tag}
                </span>
                <span style={{
                  fontSize: 10, fontWeight: 600, color: "#4a6285",
                  background: "#0d1e36", padding: "4px 10px", borderRadius: 4,
                  border: "1px solid #1a2d50",
                }}>
                  {selected.field}
                </span>
              </div>
              <h2 style={{
                fontSize: "clamp(18px, 3vw, 26px)", fontWeight: 800,
                color: "#ffffff", lineHeight: 1.25, marginBottom: 14,
              }}>
                {selected.title}
              </h2>
              <p style={{
                fontSize: 14, color: selected.color, fontStyle: "italic",
                lineHeight: 1.6, borderLeft: `3px solid ${selected.color}`,
                paddingLeft: 16,
              }}>
                {selected.hook}
              </p>
            </div>

            {/* panel body */}
            <div style={{ padding: "32px 36px", display: "grid", gridTemplateColumns: "1fr 1fr", gap: 28 }}>

              <Section color={selected.color} label="Background" icon="◎">
                {selected.background}
              </Section>

              <Section color={selected.color} label="Research Question" icon="?">
                {selected.question}
              </Section>

              <Section color={selected.color} label="Proposed Method" icon="⟳">
                {selected.method}
              </Section>

              <Section color={selected.color} label="Expected Impact" icon="↑">
                {selected.impact}
              </Section>
            </div>

            {/* meta footer */}
            <div style={{
              borderTop: `1px solid ${selected.color}22`,
              padding: "20px 36px",
              display: "flex", gap: 32, flexWrap: "wrap",
            }}>
              {[
                { label: "Novelty", value: selected.novelty },
                { label: "Difficulty", value: selected.difficulty },
                { label: "Timeframe", value: selected.timeframe },
                { label: "Category", value: selected.tag },
              ].map((m) => (
                <div key={m.label}>
                  <div style={{ fontSize: 9, color: "#2a4060", fontWeight: 700, letterSpacing: "1px", textTransform: "uppercase", marginBottom: 4 }}>{m.label}</div>
                  <div style={{ fontSize: 13, fontWeight: 700, color: selected.color }}>{m.value}</div>
                </div>
              ))}
              <button
                onClick={() => setActive(null)}
                style={{
                  marginLeft: "auto", background: "transparent",
                  border: `1px solid #1a2d50`, borderRadius: 6,
                  color: "#4a6285", fontSize: 12, fontWeight: 600,
                  padding: "6px 14px", cursor: "pointer",
                }}
              >
                Close ×
              </button>
            </div>
          </div>
        )}

        {!active && (
          <div style={{
            marginTop: 40, padding: "20px 24px",
            background: "#0a1628", border: "1px solid #1a2d50",
            borderRadius: 10, fontSize: 12, color: "#4a6285", lineHeight: 1.6,
          }}>
            <span style={{ color: "#00d4aa", fontWeight: 700 }}>How to use: </span>
            Click any card to expand the full research proposal — background, question, method, and expected impact.
            Use the filter pills above to browse by discipline.
          </div>
        )}
      </div>
    </div>
  );
}

function Section({ color, label, icon, children }) {
  return (
    <div>
      <div style={{
        display: "flex", alignItems: "center", gap: 8, marginBottom: 10,
      }}>
        <span style={{ fontSize: 14, color }}>{icon}</span>
        <span style={{
          fontSize: 10, fontWeight: 700, letterSpacing: "1.5px",
          textTransform: "uppercase", color: "#4a6285",
        }}>{label}</span>
      </div>
      <p style={{
        fontSize: 13, color: "#8aa0bf", lineHeight: 1.75,
      }}>{children}</p>
    </div>
  );
}
