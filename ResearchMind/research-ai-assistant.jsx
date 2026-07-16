import { useState } from "react";

const sections = [
  { id: "overview", label: "System Overview", icon: "⬡" },
  { id: "prompt", label: "Prompt Strategy", icon: "✦" },
  { id: "retrieval", label: "Retrieval Sources", icon: "◈" },
  { id: "agents", label: "Agent Roles", icon: "⬟" },
  { id: "validation", label: "Validation Steps", icon: "◉" },
  { id: "responsible", label: "Responsible AI", icon: "⬠" },
];

const data = {
  overview: {
    title: "Research Summarization AI System",
    subtitle: "A multi-agent architecture for trustworthy, citation-grounded research intelligence",
    description:
      "This system transforms raw academic and technical literature into structured, validated summaries. It orchestrates specialized agents across retrieval, reasoning, critique, and compliance layers — producing outputs that are accurate, attributed, and bias-aware.",
    pipeline: [
      { step: "01", label: "Query Intake", desc: "User submits research question or topic" },
      { step: "02", label: "Retrieval", desc: "Multi-source document fetching & indexing" },
      { step: "03", label: "Extraction", desc: "Key claim and evidence identification" },
      { step: "04", label: "Synthesis", desc: "Cross-source reasoning & summarization" },
      { step: "05", label: "Critique", desc: "Bias detection & gap analysis" },
      { step: "06", label: "Validation", desc: "Fact-check & citation verification" },
      { step: "07", label: "Output", desc: "Structured, attributed summary delivered" },
    ],
  },
  prompt: {
    title: "Prompt Strategy",
    subtitle: "Layered prompting for precision, depth, and verifiability",
    strategies: [
      {
        name: "System Prompt Foundation",
        tag: "CORE",
        color: "#f5a623",
        content: "You are a rigorous research assistant. Your task is to summarize scientific literature accurately and objectively. Always attribute claims to specific sources. If evidence is insufficient or conflicting, state this explicitly. Do not infer beyond what the text supports.",
        rationale: "Sets the epistemic baseline — enforcing attribution and intellectual humility before any user input arrives.",
      },
      {
        name: "Chain-of-Thought Decomposition",
        tag: "REASONING",
        color: "#4fc3f7",
        content: "Step 1: Identify the central research question. Step 2: List the major claims made. Step 3: Note the evidence type (RCT, meta-analysis, observational, etc.). Step 4: Identify consensus vs. disputed areas. Step 5: Synthesize a summary.",
        rationale: "Forces structured reasoning before conclusion-writing, reducing hallucination and premature synthesis.",
      },
      {
        name: "Few-Shot Exemplars",
        tag: "EXAMPLES",
        color: "#81c784",
        content: "Provide 2–3 gold-standard summaries as in-context examples: one for a single-paper summary, one for a multi-paper synthesis, and one for a disputed/inconclusive finding. Each exemplar demonstrates citation format and hedging language.",
        rationale: "Anchors output format and epistemic tone to vetted human-written examples, reducing style drift.",
      },
      {
        name: "Constraint Injection",
        tag: "GUARDRAILS",
        color: "#ce93d8",
        content: "Hard constraints injected per query: max summary length, required citation format (APA/Vancouver), confidence-level tagging (HIGH / MODERATE / LOW), and a mandatory 'Limitations' section if source quality is mixed.",
        rationale: "Prevents overconfident or unconstrained outputs — especially critical in medical or policy-relevant domains.",
      },
      {
        name: "Meta-Prompt Reflection",
        tag: "SELF-CHECK",
        color: "#ef9a9a",
        content: "After generating a draft summary, the model is re-prompted: 'Review your summary. Did you make any claims not supported by the retrieved sources? Are there important counterarguments you omitted? Revise if necessary.'",
        rationale: "A lightweight self-critique loop that catches overreach without requiring a full second agent pass.",
      },
    ],
  },
  retrieval: {
    title: "Retrieval Sources",
    subtitle: "Stratified, trustworthy document sources with quality scoring",
    tiers: [
      {
        tier: "Tier 1",
        label: "Primary Scientific Literature",
        color: "#f5a623",
        sources: [
          { name: "PubMed / MEDLINE", type: "Biomedical", coverage: "36M+ citations" },
          { name: "arXiv", type: "STEM Preprints", coverage: "2.3M+ papers" },
          { name: "Semantic Scholar", type: "Multi-domain", coverage: "220M+ papers" },
          { name: "IEEE Xplore", type: "Engineering / CS", coverage: "5.5M+ docs" },
        ],
        strategy: "Full-text retrieval via API or embedding search. Prioritized by citation count, recency, and peer-review status.",
      },
      {
        tier: "Tier 2",
        label: "Institutional & Grey Literature",
        color: "#4fc3f7",
        sources: [
          { name: "WHO / CDC Reports", type: "Global Health", coverage: "Curated" },
          { name: "NBER Working Papers", type: "Economics", coverage: "35K+ papers" },
          { name: "Government Data Portals", type: "Policy & Statistics", coverage: "Variable" },
          { name: "Clinical Trial Registries", type: "ClinicalTrials.gov", coverage: "500K+ trials" },
        ],
        strategy: "Structured document parsing. Used for policy context and unpublished or in-progress research.",
      },
      {
        tier: "Tier 3",
        label: "Verified Web & Knowledge Bases",
        color: "#81c784",
        sources: [
          { name: "Wikipedia (Curated)", type: "Background Context", coverage: "Filtered" },
          { name: "Wikidata", type: "Structured Facts", coverage: "100M+ entities" },
          { name: "Cochrane Library", type: "Systematic Reviews", coverage: "High-quality" },
          { name: "Institutional Repositories", type: "Open Access", coverage: "Domain-specific" },
        ],
        strategy: "Used for background framing and cross-referencing only. Never the sole source for primary claims.",
      },
    ],
    retrievalMethods: [
      { method: "Dense Retrieval (RAG)", detail: "Embedding-based semantic search via FAISS / Pinecone" },
      { method: "Sparse Retrieval (BM25)", detail: "Keyword-based for exact term matching and acronyms" },
      { method: "Hybrid Reranking", detail: "Cross-encoder reranker merges dense + sparse results" },
      { method: "Citation Graph Expansion", detail: "Fetches cited-by and references of top-k results" },
    ],
  },
  agents: {
    title: "Agent Roles",
    subtitle: "Specialized agents in a coordinated multi-agent pipeline",
    agents: [
      {
        role: "Orchestrator Agent",
        symbol: "⬡",
        color: "#f5a623",
        responsibility: "Receives user query, decomposes it into sub-tasks, routes to specialist agents, and assembles the final output.",
        inputs: ["User query", "Session context", "Domain hint"],
        outputs: ["Task graph", "Routing decisions", "Final assembled summary"],
        model: "Claude Opus (high reasoning)",
        tools: ["Task planner", "Agent router", "Output assembler"],
      },
      {
        role: "Retrieval Agent",
        symbol: "◈",
        color: "#4fc3f7",
        responsibility: "Executes multi-source document retrieval, filters by relevance and quality, and returns a ranked corpus to the synthesis agent.",
        inputs: ["Decomposed query terms", "Domain filters", "Recency window"],
        outputs: ["Ranked document set", "Source metadata", "Quality scores"],
        model: "Embedding model + Reranker",
        tools: ["PubMed API", "Semantic Scholar API", "Hybrid retriever", "Citation graph"],
      },
      {
        role: "Extraction Agent",
        symbol: "◧",
        color: "#81c784",
        responsibility: "Reads retrieved documents and extracts structured claims: hypotheses, methods, findings, limitations, and confidence levels.",
        inputs: ["Full-text documents", "Extraction schema"],
        outputs: ["Claim triples (Claim → Evidence → Source)", "Study type tags", "Quality flags"],
        model: "Claude Sonnet (structured output)",
        tools: ["PDF parser", "Section classifier", "Evidence tagger"],
      },
      {
        role: "Synthesis Agent",
        symbol: "✦",
        color: "#ce93d8",
        responsibility: "Reasons across the extracted claim set to build a coherent, cross-source narrative summary. Identifies consensus, contradiction, and knowledge gaps.",
        inputs: ["Claim triples", "Source rankings", "Synthesis prompt"],
        outputs: ["Draft summary", "Consensus/dispute map", "Gap identification"],
        model: "Claude Opus (long-context reasoning)",
        tools: ["Chain-of-thought prompting", "Conflict detector", "Summary writer"],
      },
      {
        role: "Critic Agent",
        symbol: "◉",
        color: "#ef9a9a",
        responsibility: "Independently reviews the draft summary for overreach, missing counterarguments, logical inconsistencies, and potential biases.",
        inputs: ["Draft summary", "Source corpus", "Bias checklist"],
        outputs: ["Critique report", "Flagged statements", "Revision suggestions"],
        model: "Claude Sonnet (adversarial prompt)",
        tools: ["Bias detector", "Claim verifier", "Contradiction checker"],
      },
      {
        role: "Compliance Agent",
        symbol: "⬠",
        color: "#80cbc4",
        responsibility: "Enforces responsible AI policies: checks for PII exposure, politically sensitive framing, misinformation risk, and citation format compliance.",
        inputs: ["Final summary draft", "Policy ruleset"],
        outputs: ["Compliance report", "Redaction flags", "Approval / block signal"],
        model: "Rule-based + Claude Haiku",
        tools: ["PII scanner", "Policy filter", "Citation formatter"],
      },
    ],
  },
  validation: {
    title: "Validation Steps",
    subtitle: "A multi-layer verification protocol before any output is delivered",
    layers: [
      {
        layer: "L1",
        name: "Source Grounding Check",
        color: "#f5a623",
        description: "Every factual claim in the summary is traced back to at least one retrieved source. Unattributed claims are either removed or flagged with [UNVERIFIED].",
        checks: ["Claim ↔ Citation mapping", "Source URL / DOI validation", "Paraphrase vs. direct quote detection"],
        failAction: "Claim is removed or marked UNVERIFIED. Summary is regenerated if > 10% of claims fail.",
      },
      {
        layer: "L2",
        name: "Confidence Calibration",
        color: "#4fc3f7",
        description: "Each major finding is tagged with a confidence level based on evidence type: systematic reviews rate HIGH, single observational studies rate LOW.",
        checks: ["Study design classification", "Sample size threshold check", "Replication status lookup"],
        failAction: "Confidence label is downgraded. User receives explicit caveat in output.",
      },
      {
        layer: "L3",
        name: "Contradiction Detection",
        color: "#81c784",
        description: "Cross-source claims are compared for logical contradictions. When found, both positions are presented with their evidence bases rather than arbitrarily resolved.",
        checks: ["Semantic conflict scoring", "Temporal ordering (newer studies weight higher)", "Author affiliation bias flag"],
        failAction: "Contradictions are surfaced to the user as 'Areas of Active Debate'.",
      },
      {
        layer: "L4",
        name: "Hallucination Screening",
        color: "#ce93d8",
        description: "A dedicated critic pass re-reads the summary and checks each sentence against the source corpus using embedding similarity. Low-similarity statements are flagged.",
        checks: ["Sentence-level source alignment score", "Entity consistency check", "Numeric fact verification"],
        failAction: "Flagged sentences are re-written with explicit hedging or removed.",
      },
      {
        layer: "L5",
        name: "Human-in-the-Loop Gate",
        color: "#ef9a9a",
        description: "For high-stakes domains (medical, legal, policy), a human reviewer is notified before delivery. The system provides a confidence dashboard and all flagged issues for efficient review.",
        checks: ["Domain sensitivity classifier", "Risk-level scoring", "Reviewer assignment"],
        failAction: "Output is held in 'Pending Review' state until human approves or requests revision.",
      },
    ],
  },
  responsible: {
    title: "Responsible AI Safeguards",
    subtitle: "Ethics, safety, and fairness built into every layer of the system",
    pillars: [
      {
        pillar: "Transparency",
        icon: "◈",
        color: "#f5a623",
        measures: [
          { measure: "Full Citation Disclosure", detail: "Every summary includes a structured reference list with DOIs and access dates." },
          { measure: "Confidence Labeling", detail: "Evidence strength is explicitly communicated — not hidden behind confident prose." },
          { measure: "Limitation Disclosure", detail: "Mandatory 'Limitations of This Summary' section in all outputs." },
          { measure: "System Card", detail: "Public-facing documentation of model capabilities, training data, and known failure modes." },
        ],
      },
      {
        pillar: "Bias Mitigation",
        icon: "⬟",
        color: "#4fc3f7",
        measures: [
          { measure: "Publication Bias Detection", detail: "System flags when retrieved literature skews toward positive findings (file-drawer problem)." },
          { measure: "Geographic Diversity Check", detail: "Alerts users when research corpus lacks Global South or non-English sources." },
          { measure: "Funding Source Transparency", detail: "Industry-funded studies are flagged and weighted appropriately." },
          { measure: "Demographic Coverage Audit", detail: "Biomedical summaries flag underrepresentation of age, sex, or ethnicity in studies." },
        ],
      },
      {
        pillar: "Privacy & Data Governance",
        icon: "⬠",
        color: "#81c784",
        measures: [
          { measure: "No PII Retention", detail: "User queries are not stored beyond session. No personalization without explicit consent." },
          { measure: "Data Minimization", detail: "Only document metadata required for attribution is retained." },
          { measure: "GDPR / HIPAA Compliance", detail: "For health contexts, data handling follows HIPAA Safe Harbor and GDPR Art. 9 standards." },
          { measure: "Audit Log", detail: "All system actions are logged for accountability without exposing user content." },
        ],
      },
      {
        pillar: "Harm Prevention",
        icon: "◉",
        color: "#ce93d8",
        measures: [
          { measure: "Dual-Use Screening", detail: "Queries involving biosecurity, weapons, or sensitive dual-use research are flagged and reviewed." },
          { measure: "Misinformation Block", detail: "Known misinformation sources are excluded from the retrieval corpus." },
          { measure: "Emotional Safety", detail: "Summaries on mental health, self-harm, or crisis topics include signposting to professional resources." },
          { measure: "Human Override", detail: "Any user can escalate to human review at any time. System never presents itself as infallible." },
        ],
      },
      {
        pillar: "Accountability",
        icon: "✦",
        color: "#ef9a9a",
        measures: [
          { measure: "Model Versioning", detail: "Every output is tagged with the model version, retrieval timestamp, and prompt version used." },
          { measure: "Feedback Loop", detail: "Users can flag incorrect summaries; these are routed to evaluation teams." },
          { measure: "Red Team Testing", detail: "Adversarial testing quarterly for hallucination, bias amplification, and prompt injection." },
          { measure: "Third-Party Audit", detail: "Annual external audit of system outputs against a curated benchmark of expert-written summaries." },
        ],
      },
    ],
  },
};

export default function ResearchAIAssistant() {
  const [activeSection, setActiveSection] = useState("overview");
  const [activeAgent, setActiveAgent] = useState(0);
  const [activePillar, setActivePillar] = useState(0);

  const sec = data[activeSection];

  return (
    <div style={{
      fontFamily: "'Georgia', 'Times New Roman', serif",
      background: "#0a0c12",
      color: "#e8e0d0",
      minHeight: "100vh",
      padding: "0",
      overflowX: "hidden",
    }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Cormorant+Garamond:wght@300;400;600;700&family=JetBrains+Mono:wght@300;400&display=swap');
        * { box-sizing: border-box; margin: 0; padding: 0; }
        .nav-btn { background: none; border: none; cursor: pointer; transition: all 0.25s; }
        .nav-btn:hover { opacity: 1 !important; }
        .agent-card { transition: all 0.2s; cursor: pointer; }
        .agent-card:hover { transform: translateY(-2px); }
        .pillar-tab { transition: all 0.2s; cursor: pointer; }
        .pillar-tab:hover { opacity: 1 !important; }
        .pipeline-step { animation: fadeSlide 0.4s ease forwards; }
        @keyframes fadeSlide { from { opacity: 0; transform: translateY(8px); } to { opacity: 1; transform: translateY(0); } }
        ::-webkit-scrollbar { width: 6px; } ::-webkit-scrollbar-track { background: #111318; } ::-webkit-scrollbar-thumb { background: #333; border-radius: 3px; }
        .tag { font-family: 'JetBrains Mono', monospace; font-size: 10px; padding: 2px 8px; border-radius: 2px; letter-spacing: 0.1em; font-weight: 400; }
        .check-item { border-left: 2px solid; padding-left: 12px; margin-bottom: 8px; }
      `}</style>

      {/* Header */}
      <div style={{ background: "#0d0f16", borderBottom: "1px solid #1e2130", padding: "28px 40px 20px" }}>
        <div style={{ display: "flex", alignItems: "flex-end", gap: "16px", marginBottom: "6px" }}>
          <div style={{ fontFamily: "'Cormorant Garamond', serif", fontSize: "28px", fontWeight: 700, color: "#f5a623", letterSpacing: "0.02em" }}>
            ResearchMind
          </div>
          <div style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: "11px", color: "#555", letterSpacing: "0.15em", paddingBottom: "5px" }}>
            AI RESEARCH SUMMARIZATION SYSTEM — DESIGN SPECIFICATION v1.0
          </div>
        </div>
        <div style={{ fontFamily: "'Cormorant Garamond', serif", fontSize: "15px", color: "#7a7060", fontStyle: "italic" }}>
          Multi-agent · Citation-grounded · Responsible by design
        </div>
      </div>

      <div style={{ display: "flex", minHeight: "calc(100vh - 89px)" }}>
        {/* Sidebar Nav */}
        <div style={{ width: "200px", flexShrink: 0, background: "#0d0f16", borderRight: "1px solid #1a1d28", padding: "24px 0" }}>
          {sections.map((s) => (
            <button
              key={s.id}
              className="nav-btn"
              onClick={() => setActiveSection(s.id)}
              style={{
                display: "flex", alignItems: "center", gap: "10px", width: "100%",
                padding: "12px 20px", textAlign: "left",
                opacity: activeSection === s.id ? 1 : 0.45,
                borderLeft: activeSection === s.id ? "2px solid #f5a623" : "2px solid transparent",
                background: activeSection === s.id ? "rgba(245,166,35,0.06)" : "none",
              }}
            >
              <span style={{ fontSize: "14px", color: "#f5a623" }}>{s.icon}</span>
              <span style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: "11px", color: "#e8e0d0", letterSpacing: "0.05em" }}>
                {s.label}
              </span>
            </button>
          ))}
        </div>

        {/* Main Content */}
        <div style={{ flex: 1, padding: "40px 48px", overflowY: "auto" }}>

          {/* ── OVERVIEW ── */}
          {activeSection === "overview" && (
            <div>
              <SectionHeader title={sec.title} subtitle={sec.subtitle} />
              <p style={{ color: "#a09880", fontSize: "15px", lineHeight: "1.8", maxWidth: "720px", marginBottom: "48px", fontFamily: "'Cormorant Garamond', serif", fontWeight: 400 }}>
                {sec.description}
              </p>
              <div style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: "11px", color: "#f5a623", letterSpacing: "0.15em", marginBottom: "20px" }}>
                END-TO-END PIPELINE
              </div>
              <div style={{ display: "flex", flexDirection: "column", gap: "0" }}>
                {sec.pipeline.map((p, i) => (
                  <div key={i} className="pipeline-step" style={{ animationDelay: `${i * 60}ms`, display: "flex", alignItems: "stretch", gap: "0" }}>
                    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", width: "40px" }}>
                      <div style={{ width: "28px", height: "28px", borderRadius: "50%", background: "#f5a623", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
                        <span style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: "9px", color: "#0a0c12", fontWeight: 700 }}>{p.step}</span>
                      </div>
                      {i < sec.pipeline.length - 1 && <div style={{ width: "1px", flex: 1, background: "#1e2130", marginTop: "4px", marginBottom: "4px" }} />}
                    </div>
                    <div style={{ paddingLeft: "20px", paddingBottom: i < sec.pipeline.length - 1 ? "20px" : "0", paddingTop: "4px" }}>
                      <div style={{ fontSize: "15px", fontWeight: 600, color: "#e8e0d0", marginBottom: "4px" }}>{p.label}</div>
                      <div style={{ fontSize: "13px", color: "#6a6050", fontFamily: "'JetBrains Mono', monospace" }}>{p.desc}</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* ── PROMPT STRATEGY ── */}
          {activeSection === "prompt" && (
            <div>
              <SectionHeader title={sec.title} subtitle={sec.subtitle} />
              <div style={{ display: "flex", flexDirection: "column", gap: "24px" }}>
                {sec.strategies.map((s, i) => (
                  <div key={i} style={{ background: "#0d0f16", border: `1px solid ${s.color}22`, borderRadius: "4px", overflow: "hidden" }}>
                    <div style={{ padding: "16px 20px 12px", borderBottom: `1px solid ${s.color}22`, display: "flex", alignItems: "center", gap: "12px" }}>
                      <span className="tag" style={{ background: `${s.color}22`, color: s.color }}>{s.tag}</span>
                      <span style={{ fontFamily: "'Cormorant Garamond', serif", fontSize: "17px", fontWeight: 600, color: "#e8e0d0" }}>{s.name}</span>
                    </div>
                    <div style={{ padding: "16px 20px", borderBottom: `1px solid #1a1d28` }}>
                      <div style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: "11px", color: "#4a4535", letterSpacing: "0.1em", marginBottom: "10px" }}>PROMPT CONTENT</div>
                      <div style={{ background: "#070810", borderRadius: "3px", padding: "14px 16px", fontFamily: "'JetBrains Mono', monospace", fontSize: "12px", color: s.color, lineHeight: "1.7", borderLeft: `3px solid ${s.color}` }}>
                        {s.content}
                      </div>
                    </div>
                    <div style={{ padding: "14px 20px" }}>
                      <div style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: "11px", color: "#4a4535", letterSpacing: "0.1em", marginBottom: "8px" }}>RATIONALE</div>
                      <div style={{ fontSize: "14px", color: "#8a8070", lineHeight: "1.6", fontFamily: "'Cormorant Garamond', serif" }}>{s.rationale}</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* ── RETRIEVAL SOURCES ── */}
          {activeSection === "retrieval" && (
            <div>
              <SectionHeader title={sec.title} subtitle={sec.subtitle} />
              {sec.tiers.map((t, i) => (
                <div key={i} style={{ marginBottom: "32px" }}>
                  <div style={{ display: "flex", alignItems: "center", gap: "12px", marginBottom: "14px" }}>
                    <span style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: "11px", color: t.color, letterSpacing: "0.12em" }}>{t.tier}</span>
                    <div style={{ height: "1px", flex: 1, background: `${t.color}33` }} />
                    <span style={{ fontFamily: "'Cormorant Garamond', serif", fontSize: "16px", color: "#e8e0d0" }}>{t.label}</span>
                  </div>
                  <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(200px, 1fr))", gap: "10px", marginBottom: "12px" }}>
                    {t.sources.map((src, j) => (
                      <div key={j} style={{ background: "#0d0f16", border: `1px solid ${t.color}22`, borderRadius: "4px", padding: "12px 14px" }}>
                        <div style={{ fontSize: "14px", fontWeight: 600, color: "#e8e0d0", marginBottom: "4px" }}>{src.name}</div>
                        <div style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: "10px", color: t.color, marginBottom: "4px" }}>{src.type}</div>
                        <div style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: "10px", color: "#444" }}>{src.coverage}</div>
                      </div>
                    ))}
                  </div>
                  <div style={{ fontSize: "13px", color: "#6a6050", fontFamily: "'Cormorant Garamond', serif", fontStyle: "italic", paddingLeft: "4px" }}>
                    ↳ {t.strategy}
                  </div>
                </div>
              ))}
              <div style={{ background: "#0d0f16", border: "1px solid #1e2130", borderRadius: "4px", padding: "20px 24px", marginTop: "8px" }}>
                <div style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: "11px", color: "#f5a623", letterSpacing: "0.12em", marginBottom: "16px" }}>RETRIEVAL METHODS</div>
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "12px" }}>
                  {sec.retrievalMethods.map((m, i) => (
                    <div key={i} style={{ display: "flex", gap: "12px", alignItems: "flex-start" }}>
                      <span style={{ color: "#f5a623", marginTop: "2px" }}>◈</span>
                      <div>
                        <div style={{ fontSize: "14px", color: "#e8e0d0", marginBottom: "3px", fontWeight: 600 }}>{m.method}</div>
                        <div style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: "11px", color: "#555" }}>{m.detail}</div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* ── AGENT ROLES ── */}
          {activeSection === "agents" && (
            <div>
              <SectionHeader title={sec.title} subtitle={sec.subtitle} />
              <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: "10px", marginBottom: "28px" }}>
                {sec.agents.map((a, i) => (
                  <div key={i} className="agent-card" onClick={() => setActiveAgent(i)}
                    style={{ background: activeAgent === i ? `${a.color}12` : "#0d0f16", border: `1px solid ${activeAgent === i ? a.color : "#1a1d28"}`, borderRadius: "4px", padding: "14px 16px" }}>
                    <div style={{ display: "flex", gap: "10px", alignItems: "center" }}>
                      <span style={{ fontSize: "18px", color: a.color }}>{a.symbol}</span>
                      <div>
                        <div style={{ fontSize: "13px", fontWeight: 600, color: "#e8e0d0" }}>{a.role}</div>
                        <div style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: "10px", color: "#444", marginTop: "2px" }}>{a.model}</div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
              {(() => {
                const a = sec.agents[activeAgent];
                return (
                  <div style={{ background: "#0d0f16", border: `1px solid ${a.color}33`, borderRadius: "4px", overflow: "hidden" }}>
                    <div style={{ padding: "20px 24px", borderBottom: `1px solid ${a.color}22`, display: "flex", alignItems: "center", gap: "14px" }}>
                      <span style={{ fontSize: "24px", color: a.color }}>{a.symbol}</span>
                      <div>
                        <div style={{ fontFamily: "'Cormorant Garamond', serif", fontSize: "20px", fontWeight: 700, color: "#e8e0d0" }}>{a.role}</div>
                        <div style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: "11px", color: a.color }}>{a.model}</div>
                      </div>
                    </div>
                    <div style={{ padding: "20px 24px" }}>
                      <p style={{ fontSize: "15px", color: "#9a9080", lineHeight: "1.7", fontFamily: "'Cormorant Garamond', serif", marginBottom: "24px" }}>{a.responsibility}</p>
                      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: "16px" }}>
                        <InfoBlock label="INPUTS" items={a.inputs} color={a.color} />
                        <InfoBlock label="OUTPUTS" items={a.outputs} color={a.color} />
                        <InfoBlock label="TOOLS" items={a.tools} color={a.color} />
                      </div>
                    </div>
                  </div>
                );
              })()}
            </div>
          )}

          {/* ── VALIDATION ── */}
          {activeSection === "validation" && (
            <div>
              <SectionHeader title={sec.title} subtitle={sec.subtitle} />
              <div style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
                {sec.layers.map((l, i) => (
                  <div key={i} style={{ background: "#0d0f16", border: `1px solid ${l.color}22`, borderRadius: "4px", overflow: "hidden" }}>
                    <div style={{ padding: "16px 20px", borderBottom: `1px solid ${l.color}22`, display: "flex", alignItems: "center", gap: "14px" }}>
                      <span style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: "11px", background: `${l.color}22`, color: l.color, padding: "3px 10px", borderRadius: "2px" }}>{l.layer}</span>
                      <span style={{ fontFamily: "'Cormorant Garamond', serif", fontSize: "17px", fontWeight: 600, color: "#e8e0d0" }}>{l.name}</span>
                    </div>
                    <div style={{ padding: "16px 20px", display: "grid", gridTemplateColumns: "2fr 1fr 1fr", gap: "20px" }}>
                      <div>
                        <div style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: "10px", color: "#444", letterSpacing: "0.1em", marginBottom: "8px" }}>DESCRIPTION</div>
                        <p style={{ fontSize: "14px", color: "#8a8070", lineHeight: "1.6", fontFamily: "'Cormorant Garamond', serif" }}>{l.description}</p>
                      </div>
                      <div>
                        <div style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: "10px", color: "#444", letterSpacing: "0.1em", marginBottom: "8px" }}>CHECKS</div>
                        {l.checks.map((c, j) => (
                          <div key={j} className="check-item" style={{ borderColor: l.color, marginBottom: "8px" }}>
                            <div style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: "11px", color: "#7a7060" }}>{c}</div>
                          </div>
                        ))}
                      </div>
                      <div>
                        <div style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: "10px", color: "#444", letterSpacing: "0.1em", marginBottom: "8px" }}>ON FAILURE</div>
                        <div style={{ fontSize: "13px", color: "#ef9a9a", lineHeight: "1.6", fontFamily: "'Cormorant Garamond', serif" }}>{l.failAction}</div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* ── RESPONSIBLE AI ── */}
          {activeSection === "responsible" && (
            <div>
              <SectionHeader title={sec.title} subtitle={sec.subtitle} />
              <div style={{ display: "flex", gap: "10px", marginBottom: "28px", flexWrap: "wrap" }}>
                {sec.pillars.map((p, i) => (
                  <button key={i} className="pillar-tab nav-btn"
                    onClick={() => setActivePillar(i)}
                    style={{ padding: "8px 18px", background: activePillar === i ? `${p.color}18` : "#0d0f16", border: `1px solid ${activePillar === i ? p.color : "#1e2130"}`, borderRadius: "3px", color: activePillar === i ? p.color : "#5a5040", fontFamily: "'JetBrains Mono', monospace", fontSize: "11px", letterSpacing: "0.08em", display: "flex", alignItems: "center", gap: "8px" }}>
                    <span>{p.icon}</span>{p.pillar}
                  </button>
                ))}
              </div>
              {(() => {
                const p = sec.pillars[activePillar];
                return (
                  <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "14px" }}>
                    {p.measures.map((m, i) => (
                      <div key={i} style={{ background: "#0d0f16", border: `1px solid ${p.color}22`, borderRadius: "4px", padding: "18px 20px" }}>
                        <div style={{ display: "flex", alignItems: "flex-start", gap: "10px" }}>
                          <span style={{ color: p.color, marginTop: "2px", fontSize: "14px" }}>◈</span>
                          <div>
                            <div style={{ fontSize: "15px", fontWeight: 600, color: "#e8e0d0", marginBottom: "6px", fontFamily: "'Cormorant Garamond', serif" }}>{m.measure}</div>
                            <div style={{ fontSize: "13px", color: "#7a7060", lineHeight: "1.6", fontFamily: "'Cormorant Garamond', serif" }}>{m.detail}</div>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                );
              })()}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function SectionHeader({ title, subtitle }) {
  return (
    <div style={{ marginBottom: "36px" }}>
      <h1 style={{ fontFamily: "'Cormorant Garamond', serif", fontSize: "32px", fontWeight: 700, color: "#e8e0d0", marginBottom: "8px", letterSpacing: "0.01em" }}>
        {title}
      </h1>
      <div style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: "12px", color: "#5a5040", letterSpacing: "0.05em" }}>{subtitle}</div>
      <div style={{ width: "48px", height: "2px", background: "#f5a623", marginTop: "14px" }} />
    </div>
  );
}

function InfoBlock({ label, items, color }) {
  return (
    <div>
      <div style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: "10px", color: "#444", letterSpacing: "0.1em", marginBottom: "10px" }}>{label}</div>
      {items.map((item, i) => (
        <div key={i} style={{ display: "flex", gap: "8px", alignItems: "flex-start", marginBottom: "8px" }}>
          <span style={{ color, fontSize: "10px", marginTop: "3px", flexShrink: 0 }}>▸</span>
          <span style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: "11px", color: "#7a7060", lineHeight: "1.5" }}>{item}</span>
        </div>
      ))}
    </div>
  );
}
