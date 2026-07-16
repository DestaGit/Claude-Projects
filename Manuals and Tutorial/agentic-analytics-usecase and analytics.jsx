import { useState } from "react";

const sections = [
  { id: "usecases", label: "Use Cases" },
  { id: "methods", label: "Methods & Techniques" },
  { id: "flows", label: "Flows & Patterns" },
  { id: "bestpractices", label: "Best Practices" },
  { id: "challenges", label: "Challenges" },
  { id: "opportunities", label: "Opportunities" },
  { id: "tools", label: "Tools & Stack" },
  { id: "status", label: "Current Status" },
  { id: "governance", label: "Governance" },
];

const data = {
  usecases: {
    title: "Use Cases & Examples",
    icon: "◈",
    color: "#00e5ff",
    items: [
      {
        category: "Finance & Revenue",
        entries: [
          { title: "Variance Investigation", desc: "Agent detects a 12% MoM revenue drop, autonomously drills into product lines, regions, and customer cohorts to isolate root cause, then drafts an executive summary." },
          { title: "Fraud Detection Narration", desc: "Agent monitors transaction anomalies in real time, correlates patterns across accounts, and generates risk narratives with supporting evidence chains." },
          { title: "Forecast Reconciliation", desc: "Compares actuals vs. forecast daily, identifies outlier drivers, and pushes updated projections to the FP&A team with annotations." },
        ]
      },
      {
        category: "E-Commerce & Marketing",
        entries: [
          { title: "Funnel Forensics", desc: "Conversion drops from 4.2% to 2.8%? The agent investigates by device type, traffic source, geography, and A/B variant — surfacing the culprit without human intervention." },
          { title: "Campaign ROI Agent", desc: "Monitors spend and performance across paid channels hourly, reallocates budget recommendations, and flags underperformers before the day ends." },
          { title: "Churn Prediction Narrative", desc: "Combines behavioral signals, support tickets, and NPS data to generate customer-level churn risk explanations ready for CS teams to act on." },
        ]
      },
      {
        category: "Operations & Supply Chain",
        entries: [
          { title: "Supply Disruption Monitor", desc: "Agent watches inventory levels, lead times, and supplier signals, models downstream impact of disruptions, and generates mitigation recommendations." },
          { title: "Demand Signal Intelligence", desc: "Synthesizes POS data, weather, events, and social signals into forward-looking demand narratives updated continuously." },
          { title: "SLA Breach Prevention", desc: "Proactively identifies at-risk orders before they breach SLA, quantifies cost exposure, and recommends remediation." },
        ]
      },
      {
        category: "Healthcare & Life Sciences",
        entries: [
          { title: "Outcome Monitoring", desc: "Agent tracks patient cohort metrics, surfaces statistically significant outcome deviations, and drafts clinical performance reports for physician review." },
          { title: "Trial Anomaly Detection", desc: "Monitors clinical trial data streams for protocol deviations, adverse event clusters, and enrollment irregularities." },
        ]
      },
      {
        category: "Product & Engineering",
        entries: [
          { title: "Feature Impact Analysis", desc: "After a release, agent measures impact on retention, engagement, and error rates across user segments without manual instrumentation." },
          { title: "Incident Root Cause", desc: "When a p0 alert fires, agent correlates logs, metrics, and deployment history to produce a probable cause report in minutes." },
        ]
      },
    ]
  },

  methods: {
    title: "Methods & Techniques",
    icon: "⬡",
    color: "#b388ff",
    items: [
      {
        category: "Reasoning Techniques",
        entries: [
          { title: "ReAct (Reason + Act)", desc: "Agent interleaves reasoning steps with tool calls in a loop — think, act, observe, repeat. Keeps the analytical chain explicit and auditable." },
          { title: "Chain-of-Thought (CoT)", desc: "Prompting the agent to reason step-by-step before executing queries. Dramatically reduces nonsensical SQL and logic errors." },
          { title: "Tree of Thoughts", desc: "Agent explores multiple analytical hypotheses in parallel, evaluates each path, and converges on the most evidence-supported conclusion." },
          { title: "Self-Reflection / Critic Loop", desc: "After generating a finding, the agent critiques its own output — checking for statistical validity, missing segments, or logical gaps — before surfacing results." },
        ]
      },
      {
        category: "Data Access Techniques",
        entries: [
          { title: "Text-to-SQL Generation", desc: "LLM translates natural language questions into SQL queries. Enhanced with schema injection, few-shot examples, and semantic layer grounding." },
          { title: "RAG over Metrics", desc: "Retrieval-Augmented Generation over a knowledge base of metric definitions, past analyses, and business context. Keeps agents grounded in organizational semantics." },
          { title: "Code Interpreter", desc: "Agent writes and executes Python/R for statistical modeling, ML inference, and custom visualizations beyond what SQL can express." },
          { title: "API Composition", desc: "Agent dynamically orchestrates calls to multiple internal and external APIs to assemble multi-source datasets on the fly." },
        ]
      },
      {
        category: "Statistical & Analytical Methods",
        entries: [
          { title: "Hypothesis Testing", desc: "Agents can formulate and test statistical hypotheses (t-tests, chi-squared, ANOVA) autonomously and interpret significance in business terms." },
          { title: "Anomaly Detection", desc: "Combines time-series decomposition, z-score analysis, and isolation forests. Agent then explains anomalies in narrative form." },
          { title: "Causal Inference", desc: "Differencing, DiD, and synthetic control methods applied autonomously when the agent needs to distinguish correlation from causation." },
          { title: "Cohort & Segment Analysis", desc: "Systematic decomposition of metrics by user segment, time cohort, and behavioral cluster to isolate drivers." },
        ]
      },
    ]
  },

  flows: {
    title: "Flows & Architecture Patterns",
    icon: "⟡",
    color: "#69ff47",
    items: [
      {
        category: "Core Agent Loop",
        entries: [
          { title: "1. Goal Intake", desc: "Receive question, anomaly trigger, or scheduled task. Parse intent, identify relevant data domains, clarify ambiguity if needed." },
          { title: "2. Planning", desc: "Decompose the goal into a DAG of sub-tasks. Estimate complexity. Select tools. Define success criteria for each step." },
          { title: "3. Execution", desc: "Execute sub-tasks sequentially or in parallel. Each tool call returns an observation that updates the agent's working memory." },
          { title: "4. Reflection", desc: "After each step, evaluate: Is the result plausible? Does it answer the sub-goal? Do I need to revise the plan?" },
          { title: "5. Synthesis", desc: "Combine findings into a coherent narrative. Quantify confidence. Flag uncertainties. Format for the target audience." },
          { title: "6. Output & Action", desc: "Deliver insight, update dashboards, trigger downstream workflows, or escalate to humans if confidence is insufficient." },
        ]
      },
      {
        category: "Multi-Agent Patterns",
        entries: [
          { title: "Planner → Executor", desc: "A high-level Planner agent decomposes goals; specialized Executor agents (SQL, Python, API) carry out atomic tasks. Clean separation of reasoning and execution." },
          { title: "Orchestrator + Subagents", desc: "A central orchestrator manages task routing, state, and quality control. Subagents are domain experts (Finance Agent, Marketing Agent, etc.)." },
          { title: "Debate / Red Team", desc: "Two agents analyze the same data independently; a Judge agent resolves disagreements. High-integrity pattern for consequential decisions." },
          { title: "Supervisor + Workers", desc: "Supervisor assigns tasks to a pool of worker agents, monitors progress, handles failures, and assembles the final output." },
        ]
      },
      {
        category: "Human-in-the-Loop Flows",
        entries: [
          { title: "Checkpoint Gates", desc: "Agent pauses at predefined decision points — before running expensive queries, accessing sensitive data, or triggering external actions — awaiting human confirmation." },
          { title: "Escalation Routing", desc: "When confidence score drops below threshold, agent packages its partial analysis and routes to a human analyst with a clear handoff summary." },
          { title: "Approval Workflows", desc: "Agent-generated recommendations (e.g., budget reallocation) enter a structured approval queue before taking effect." },
        ]
      },
    ]
  },

  bestpractices: {
    title: "Best Practices",
    icon: "◎",
    color: "#ffd740",
    items: [
      {
        category: "Prompting & Grounding",
        entries: [
          { title: "Inject Schema Context", desc: "Always provide the agent with table schemas, column definitions, and metric semantics. Reduces hallucinated SQL by 60–80% in practice." },
          { title: "Use a Semantic Layer", desc: "Connect agents to a trusted semantic layer (dbt, Cube) rather than raw tables. Enforces business logic, filters, and access controls consistently." },
          { title: "Few-Shot SQL Examples", desc: "Include 3–5 examples of correct queries in the prompt. Dramatically improves generation quality, especially for complex joins." },
          { title: "Explicit Reasoning Instructions", desc: "Instruct agents to think before querying, state their hypothesis, and explain results. Don't let them skip straight to execution." },
        ]
      },
      {
        category: "Reliability & Quality",
        entries: [
          { title: "Output Validation", desc: "Run generated SQL through a syntax validator and row-count sanity check before accepting results. Reject implausible outputs and retry." },
          { title: "Confidence Scoring", desc: "Have agents assess and report their confidence. Route low-confidence outputs to human review rather than surfacing them directly." },
          { title: "Reproducibility Logging", desc: "Log every query, tool call, and intermediate result. This enables audit, debugging, and re-runs with identical conditions." },
          { title: "Idempotent Tool Design", desc: "Write agent tools to be safe to retry. Avoid side effects in read paths. Separate read agents from write/action agents with explicit gates." },
        ]
      },
      {
        category: "User Experience",
        entries: [
          { title: "Show Your Work", desc: "Surface the reasoning chain and data sources alongside findings. Users trust and adopt agentic systems far more when the analysis is transparent." },
          { title: "Calibrate Output Format to Audience", desc: "Executives want 3-sentence narratives. Analysts want the query and full data. Engineers want structured JSON. Route accordingly." },
          { title: "Progressive Disclosure", desc: "Lead with the headline finding. Let users drill into methodology, raw data, and assumptions on demand." },
        ]
      },
    ]
  },

  challenges: {
    title: "Challenges",
    icon: "△",
    color: "#ff6b6b",
    items: [
      {
        category: "Technical Challenges",
        entries: [
          { title: "Hallucination & Fabrication", desc: "Agents can generate plausible-looking but incorrect SQL, invent metrics that don't exist, or misattribute causation. Grounding, validation, and critic loops are essential mitigations." },
          { title: "Long-Horizon Coherence", desc: "Across dozens of steps, agents lose track of original goals, repeat work, or contradict earlier findings. Requires structured state management and periodic goal re-anchoring." },
          { title: "Non-Determinism", desc: "Same question, different run, different answer. Problematic for regulated industries and audit requirements. Mitigation: temperature=0, deterministic tool pipelines, and version-locked prompts." },
          { title: "Context Window Limits", desc: "Complex analyses generate more intermediate data than fits in a single context window. Requires selective summarization, vector memory, and chunked processing." },
          { title: "Tool Reliability", desc: "Agent performance degrades sharply when tools return errors, empty results, or ambiguous data. Agents need robust error handling and retry logic at the tool level." },
        ]
      },
      {
        category: "Organizational Challenges",
        entries: [
          { title: "Trust & Adoption", desc: "Business users are skeptical of AI-generated analysis. Requires demonstrable accuracy, explainability, and gradual trust-building through low-stakes use cases first." },
          { title: "Data Quality Dependency", desc: "Agents amplify data quality problems. A poorly modeled metric or inconsistent schema produces confident-sounding wrong answers at scale." },
          { title: "Analyst Role Ambiguity", desc: "Organizations struggle to define what analysts do when agents handle investigative work. Cultural and role redefinition is as hard as the technical problem." },
          { title: "Cost Management", desc: "Autonomous agents can generate massive numbers of LLM calls and database queries. Without query budgets and cost governors, bills escalate quickly." },
        ]
      },
      {
        category: "Governance & Risk",
        entries: [
          { title: "Unintended Data Access", desc: "Agents may access data they're technically permitted to query but shouldn't in context — e.g., pulling individual-level PII when an aggregate is sufficient." },
          { title: "Cascading Errors", desc: "In automated pipelines, an early analytical error propagates into decisions and actions before humans can intervene. Checkpoints and circuit breakers are essential." },
          { title: "Auditability", desc: "Regulators and internal audit teams need complete provenance trails. Many current frameworks lack mature audit log infrastructure." },
        ]
      },
    ]
  },

  opportunities: {
    title: "Opportunities",
    icon: "✦",
    color: "#00e5ff",
    items: [
      {
        category: "Business Value",
        entries: [
          { title: "10x Analyst Leverage", desc: "A single analyst with agentic tooling can handle the investigative workload of a team, focusing human judgment on strategy and interpretation rather than data wrangling." },
          { title: "Always-On Monitoring", desc: "Agents don't sleep. Continuous monitoring of KPIs at sub-hour granularity was cost-prohibitive before; now it's table stakes for competitive intelligence." },
          { title: "Democratized Analysis", desc: "Non-technical users — product managers, operations leads, marketers — can get deep analytical answers without writing a single query or waiting for a data team." },
          { title: "Faster Decision Velocity", desc: "Compressing a 3-day manual analysis to 20 minutes changes how organizations respond to market signals, competitive moves, and operational anomalies." },
        ]
      },
      {
        category: "Frontier Opportunities",
        entries: [
          { title: "Proactive Intelligence", desc: "Shift from reactive reporting to agents that proactively surface risks and opportunities before humans notice them. The next wave of competitive advantage." },
          { title: "Decision Automation", desc: "Beyond insight generation, agents that autonomously take actions — adjusting pricing, reallocating inventory, triggering campaigns — based on analytical conclusions." },
          { title: "Cross-Enterprise Agents", desc: "Agents that synthesize data across organizational boundaries — suppliers, partners, market data — to provide ecosystem-level intelligence." },
          { title: "Personalized Analytics", desc: "Each stakeholder gets a dedicated analytical agent tuned to their domain vocabulary, risk tolerance, and decision-making style." },
          { title: "Simulation & Scenario Planning", desc: "Agents that don't just analyze the past but run forward-looking simulations — modeling the impact of strategic choices before they're made." },
        ]
      },
    ]
  },

  tools: {
    title: "Tools & Stack",
    icon: "⬢",
    color: "#b388ff",
    items: [
      {
        category: "Orchestration Frameworks",
        entries: [
          { title: "LangGraph", desc: "Graph-based agent workflows with explicit state management. Best for complex, branching analytical pipelines where control flow matters." },
          { title: "CrewAI", desc: "Multi-agent framework with role-based specialization. Great for building analyst teams of agents with defined responsibilities." },
          { title: "AutoGen (Microsoft)", desc: "Conversational multi-agent system. Strong for iterative, dialogue-driven analysis between human and multiple AI agents." },
          { title: "Haystack", desc: "Strong for RAG-heavy pipelines. Excellent when agents need to retrieve and reason over large corpora of documents alongside structured data." },
        ]
      },
      {
        category: "Data Access Layer",
        entries: [
          { title: "Vanna.ai", desc: "Purpose-built Text-to-SQL framework with RAG. Self-improving — learns from query corrections over time." },
          { title: "dbt + Semantic Layer", desc: "Defines business metrics as code. Gives agents a governed, versioned view of data with built-in business logic." },
          { title: "Cube.dev", desc: "Headless BI semantic layer with an API agents can query in natural language. Strong access control model." },
          { title: "E2B / Code Interpreter API", desc: "Sandboxed Python execution environments for agents. Safe, scalable runtime for statistical analysis and visualization generation." },
        ]
      },
      {
        category: "Memory & Retrieval",
        entries: [
          { title: "pgvector / Weaviate / Pinecone", desc: "Vector databases for semantic retrieval of past analyses, metric definitions, and business context documents." },
          { title: "Mem0", desc: "Agent memory layer that manages what to remember, forget, and retrieve across analytical sessions." },
          { title: "Neo4j", desc: "Graph database for data lineage, metric dependency tracking, and relationship-aware context retrieval." },
        ]
      },
      {
        category: "LLM Backbone",
        entries: [
          { title: "Claude 3.5/3.7 Sonnet", desc: "Strong reasoning, large context window (200K), excellent at following complex analytical instructions and generating clean SQL." },
          { title: "GPT-4o", desc: "Fast, capable, strong tool-calling. Well-supported across most orchestration frameworks." },
          { title: "Gemini 1.5/2.0 Pro", desc: "Extremely large context window (1M+). Useful for analyses requiring full dataset ingestion or lengthy document corpora." },
          { title: "Open Source (Llama 3, Mistral, DeepSeek)", desc: "For on-premise deployments with data residency requirements. Quality gap closing rapidly." },
        ]
      },
      {
        category: "Observability & Ops",
        entries: [
          { title: "LangSmith", desc: "Tracing, evaluation, and debugging for LangChain/LangGraph agents. Essential for production monitoring." },
          { title: "Helicone / Braintrust", desc: "LLM observability platforms with cost tracking, latency monitoring, and prompt version management." },
          { title: "Weights & Biases (Weave)", desc: "Experiment tracking extended to agent runs. Useful for evaluating agent quality across versions." },
        ]
      },
    ]
  },

  status: {
    title: "Current Status (2025–2026)",
    icon: "◉",
    color: "#69ff47",
    items: [
      {
        category: "Market Maturity",
        entries: [
          { title: "Early Production Stage", desc: "Agentic analytics has moved from prototype to early production. Leading enterprises run agents in production for specific, well-scoped use cases like anomaly reporting and variance analysis." },
          { title: "Tooling Consolidation", desc: "The framework landscape is consolidating around LangGraph and CrewAI. Semantic layer tools (dbt, Cube) are becoming the de facto grounding layer for agents." },
          { title: "Vendor Emergence", desc: "Dedicated agentic analytics startups (e.g., Dot, Rephrase.ai, Hyperquery) are gaining traction alongside offerings from Databricks, Snowflake, and Palantir." },
          { title: "Enterprise Pilots Expanding", desc: "Fortune 500 companies are running 3–10 concurrent agentic analytics pilots in 2025–2026, with production deployments concentrated in finance, retail, and healthcare." },
        ]
      },
      {
        category: "Technical Progress",
        entries: [
          { title: "Model Quality Leap", desc: "Claude 3.7 and GPT-4o represent a step-change in tool-calling reliability and multi-step reasoning. Failure rates in production pipelines have dropped 3–5x versus 2023 models." },
          { title: "Context Windows Expanding", desc: "1M+ token windows are changing architecture — some use cases that required complex retrieval pipelines can now be handled with full data injection." },
          { title: "MCP Standardization", desc: "Anthropic's Model Context Protocol is gaining adoption as a standard interface between agents and data sources, reducing integration friction significantly." },
          { title: "Agentic Benchmarks Emerging", desc: "New benchmarks (BIRD-SQL, Spider 2.0, AnalyticsBench) are enabling more rigorous evaluation and comparison of agentic analytics systems." },
        ]
      },
    ]
  },

  governance: {
    title: "Governance",
    icon: "⬟",
    color: "#ffd740",
    items: [
      {
        category: "Data Access Controls",
        entries: [
          { title: "Role-Based Access (RBAC)", desc: "Agents inherit the data permissions of the requesting user, not blanket service account access. Enforced at the semantic layer, not just the agent prompt." },
          { title: "Row-Level Security", desc: "Agents must respect row-level security policies in the data warehouse. Critical for multi-tenant environments and regulated data." },
          { title: "PII Redaction", desc: "Automatic detection and masking of PII fields before data is passed into LLM context. Prevents inadvertent model training on sensitive data." },
          { title: "Query Cost Governors", desc: "Agents operate within defined query budgets (time, cost, rows scanned) to prevent runaway queries degrading production databases." },
        ]
      },
      {
        category: "Audit & Compliance",
        entries: [
          { title: "Full Provenance Logging", desc: "Every agent run logs: who asked, what question, which tools were called, which queries were executed, which data was accessed, and what conclusions were drawn." },
          { title: "Immutable Audit Trails", desc: "Logs stored in append-only, tamper-evident storage. Critical for SOX, GDPR, HIPAA compliance contexts." },
          { title: "Version Control for Agents", desc: "Agent prompts, tool definitions, and model versions treated as code — versioned, reviewed, and deployed through CI/CD pipelines." },
          { title: "Right to Explanation", desc: "GDPR and emerging AI regulations require that automated decisions be explainable. Agentic systems must surface their reasoning chain on demand." },
        ]
      },
      {
        category: "Quality & Risk Controls",
        entries: [
          { title: "Human Review Thresholds", desc: "Define confidence thresholds below which findings route to human review rather than automated distribution. Calibrate thresholds by use case risk level." },
          { title: "Freshness Controls", desc: "Agents must verify data freshness before drawing conclusions. Stale data with high confidence is more dangerous than acknowledged uncertainty." },
          { title: "Model Change Management", desc: "LLM provider updates can silently change agent behavior. Regression testing suites run against benchmark queries before any model upgrade goes to production." },
          { title: "Bias Monitoring", desc: "Monitor for systematic biases in agent outputs — segments consistently under- or over-analyzed, metrics consistently misinterpreted — and feed findings back to prompt refinement." },
        ]
      },
      {
        category: "Ethical Considerations",
        entries: [
          { title: "Consequential Decision Guardrails", desc: "Agents that inform HR, credit, or clinical decisions require additional human oversight layers and bias assessments before any automation." },
          { title: "Transparency with Stakeholders", desc: "Users interacting with agentic outputs should know they're AI-generated, with clear indicators of confidence and limitations." },
          { title: "Feedback Loops", desc: "Build mechanisms for analysts and business users to flag incorrect or misleading agent outputs. Treat these as high-priority issues, not edge cases." },
        ]
      },
    ]
  },
};

export default function AgenticAnalytics() {
  const [active, setActive] = useState("usecases");
  const section = data[active];

  return (
    <div style={{
      minHeight: "100vh",
      background: "#070b12",
      fontFamily: "'DM Mono', 'Fira Code', 'Courier New', monospace",
      color: "#c8d8e8",
      display: "flex",
      flexDirection: "column",
    }}>
      {/* Header */}
      <div style={{
        borderBottom: "1px solid #1a2535",
        padding: "28px 32px 20px",
        background: "linear-gradient(180deg, #0d1520 0%, #070b12 100%)",
      }}>
        <div style={{ display: "flex", alignItems: "baseline", gap: 14 }}>
          <span style={{ fontSize: 11, color: "#3a5070", letterSpacing: 4, textTransform: "uppercase" }}>
            Intelligence Systems
          </span>
          <span style={{ color: "#1a2535" }}>—</span>
          <span style={{ fontSize: 11, color: "#3a5070", letterSpacing: 4, textTransform: "uppercase" }}>
            Reference Guide
          </span>
        </div>
        <h1 style={{
          margin: "6px 0 4px",
          fontSize: 28,
          fontWeight: 700,
          letterSpacing: -1,
          color: "#e8f4ff",
          fontFamily: "'DM Mono', monospace",
        }}>
          Agentic Analytics
        </h1>
        <p style={{ margin: 0, fontSize: 12, color: "#4a6a8a", letterSpacing: 1 }}>
          Comprehensive reference · 2025–2026
        </p>
      </div>

      <div style={{ display: "flex", flex: 1, overflow: "hidden" }}>
        {/* Sidebar */}
        <div style={{
          width: 200,
          borderRight: "1px solid #1a2535",
          padding: "16px 0",
          flexShrink: 0,
          background: "#08101a",
        }}>
          {sections.map(s => {
            const sec = data[s.id];
            const isActive = active === s.id;
            return (
              <button
                key={s.id}
                onClick={() => setActive(s.id)}
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 10,
                  width: "100%",
                  padding: "9px 18px",
                  background: isActive ? "#0d1a28" : "transparent",
                  border: "none",
                  borderLeft: isActive ? `2px solid ${sec.color}` : "2px solid transparent",
                  color: isActive ? sec.color : "#4a6a8a",
                  cursor: "pointer",
                  textAlign: "left",
                  fontSize: 11,
                  fontFamily: "inherit",
                  letterSpacing: 0.5,
                  transition: "all 0.15s",
                }}
              >
                <span style={{ fontSize: 12, opacity: 0.8 }}>{sec.icon}</span>
                {s.label}
              </button>
            );
          })}
        </div>

        {/* Main Content */}
        <div style={{ flex: 1, overflowY: "auto", padding: "28px 32px" }}>
          {/* Section Header */}
          <div style={{ marginBottom: 28, display: "flex", alignItems: "center", gap: 12 }}>
            <span style={{ fontSize: 22, color: section.color }}>{section.icon}</span>
            <h2 style={{
              margin: 0,
              fontSize: 18,
              fontWeight: 600,
              color: "#e8f4ff",
              letterSpacing: -0.5,
            }}>{section.title}</h2>
          </div>

          {/* Categories */}
          {section.items.map((cat, ci) => (
            <div key={ci} style={{ marginBottom: 32 }}>
              <div style={{
                fontSize: 10,
                letterSpacing: 3,
                textTransform: "uppercase",
                color: section.color,
                opacity: 0.6,
                marginBottom: 12,
                paddingBottom: 6,
                borderBottom: `1px solid ${section.color}22`,
              }}>
                {cat.category}
              </div>
              <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(280px, 1fr))", gap: 12 }}>
                {cat.entries.map((entry, ei) => (
                  <div key={ei} style={{
                    background: "#0d1520",
                    border: "1px solid #1a2535",
                    borderRadius: 6,
                    padding: "14px 16px",
                    transition: "border-color 0.2s",
                  }}
                    onMouseEnter={e => e.currentTarget.style.borderColor = section.color + "55"}
                    onMouseLeave={e => e.currentTarget.style.borderColor = "#1a2535"}
                  >
                    <div style={{
                      fontSize: 12,
                      fontWeight: 600,
                      color: "#c8d8e8",
                      marginBottom: 7,
                      display: "flex",
                      alignItems: "center",
                      gap: 7,
                    }}>
                      <span style={{
                        width: 5,
                        height: 5,
                        borderRadius: "50%",
                        background: section.color,
                        flexShrink: 0,
                        opacity: 0.7,
                      }} />
                      {entry.title}
                    </div>
                    <div style={{
                      fontSize: 11,
                      color: "#4a6a8a",
                      lineHeight: 1.7,
                    }}>
                      {entry.desc}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Footer */}
      <div style={{
        borderTop: "1px solid #1a2535",
        padding: "10px 32px",
        display: "flex",
        justifyContent: "space-between",
        fontSize: 10,
        color: "#243040",
        letterSpacing: 1,
      }}>
        <span>AGENTIC ANALYTICS · REFERENCE v1.0</span>
        <span>{sections.length} SECTIONS · {Object.values(data).reduce((a, s) => a + s.items.reduce((b, c) => b + c.entries.length, 0), 0)} ENTRIES</span>
      </div>
    </div>
  );
}
