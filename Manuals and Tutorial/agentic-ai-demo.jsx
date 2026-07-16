import { useState, useEffect, useRef } from "react";

const STEPS = [
  {
    id: "goal",
    label: "Step 1 — Define the Goal",
    icon: "🎯",
    description: "You give the agent a high-level task. No step-by-step instructions needed.",
    code: `// Your input to the agent
const task = "Research the top 3 EV cars in 2025 
and summarize their pros and cons.";`,
    insight: "The agent breaks this into sub-tasks automatically: search, extract, compare, summarize.",
  },
  {
    id: "tools",
    label: "Step 2 — Agent Picks Tools",
    icon: "🔧",
    description: "The agent decides which tools to call — web search, data extractor, summarizer.",
    code: `const tools = [
  {
    name: "web_search",
    description: "Search the web for current info.",
    input_schema: {
      query: { type: "string" }
    }
  },
  {
    name: "summarize",
    description: "Summarize a block of text.",
    input_schema: {
      text: { type: "string" },
      format: { type: "string" }  // "bullet" | "paragraph"
    }
  }
];`,
    insight: "Tools are just functions with clear descriptions. Claude reads the description to decide when and how to use each one.",
  },
  {
    id: "loop",
    label: "Step 3 — The Agentic Loop",
    icon: "🔄",
    description: "Claude reasons, calls a tool, gets a result, reasons again — until the task is done.",
    code: `// Simplified agentic loop
while (!taskComplete) {

  const response = await claude.messages.create({
    model: "claude-sonnet-4-20250514",
    tools: tools,
    messages: conversationHistory
  });

  if (response.stop_reason === "tool_use") {
    // Claude chose a tool — run it
    const toolResult = await runTool(response);
    conversationHistory.push(toolResult); // feed result back
  } else {
    // Claude is done — final answer
    taskComplete = true;
    finalAnswer = response.content;
  }
}`,
    insight: "Each tool result feeds back into the next reasoning step. The loop ends when Claude decides it has enough to answer.",
  },
  {
    id: "memory",
    label: "Step 4 — Manage Context",
    icon: "🧠",
    description: "Context fills up fast. Use a scratchpad or summarize earlier steps to stay efficient.",
    code: `// Pass a rolling summary instead of full history
const systemPrompt = \`
You are a research agent. 

Progress so far:
- Searched for "best EV cars 2025" ✓  
- Found 5 candidates ✓
- Extracted specs for Tesla Model 3, BMW iX, Rivian R1T ✓

Next: Summarize pros/cons for each car.
\`;`,
    insight: "Think of context like RAM. Summarize earlier steps into a scratchpad rather than keeping raw tool outputs. This keeps Claude focused.",
  },
  {
    id: "guardrails",
    label: "Step 5 — Add Guardrails",
    icon: "🛡️",
    description: "Set limits on what the agent can do autonomously. Ask for confirmation on risky steps.",
    code: `const agentConfig = {
  max_tool_calls: 10,       // stop runaway loops
  require_approval_for: [
    "send_email",           // don't send without asking
    "write_to_database",    // don't mutate data silently
    "delete_files"          // destructive = always confirm
  ],
  safe_tools: [
    "web_search",           // read-only, auto-approve
    "summarize"             // pure compute, auto-approve
  ]
};`,
    insight: "Read-only tools (search, read) can run automatically. Write/delete tools should always pause and confirm with the user.",
  },
  {
    id: "output",
    label: "Step 6 — Final Output",
    icon: "✅",
    description: "The agent returns a structured result after completing all sub-tasks.",
    code: `// Agent's final structured response
{
  "task": "Top 3 EVs in 2025",
  "results": [
    {
      "car": "Tesla Model 3",
      "pros": ["Long range", "Supercharger network", "OTA updates"],
      "cons":  ["Interior quality", "No Apple CarPlay"]
    },
    {
      "car": "BMW iX",
      "pros": ["Luxury interior", "Great ride comfort"],
      "cons":  ["Expensive", "Smaller charging network"]
    },
    {
      "car": "Rivian R1T",
      "pros": ["Off-road capable", "Unique design"],
      "cons":  ["High price", "Fewer service centers"]
    }
  ],
  "tool_calls_made": 6,
  "tokens_used": 4821
}`,
    insight: "Ask the agent to return structured JSON when you need to display or store the result. Much easier to work with than freeform text.",
  },
];

function CodeBlock({ code }) {
  return (
    <pre
      style={{
        background: "#0d1117",
        color: "#c9d1d9",
        borderRadius: "10px",
        padding: "18px 20px",
        fontSize: "12.5px",
        lineHeight: "1.7",
        overflowX: "auto",
        margin: 0,
        fontFamily: "'Fira Code', 'Cascadia Code', monospace",
        border: "1px solid #21262d",
      }}
    >
      <code>{code}</code>
    </pre>
  );
}

function StepCard({ step, isActive, isComplete, onClick, index }) {
  return (
    <button
      onClick={onClick}
      style={{
        display: "flex",
        alignItems: "center",
        gap: "12px",
        padding: "12px 16px",
        borderRadius: "10px",
        border: isActive
          ? "1.5px solid #7c3aed"
          : isComplete
          ? "1.5px solid #10b981"
          : "1.5px solid #e5e7eb",
        background: isActive
          ? "#f5f3ff"
          : isComplete
          ? "#f0fdf4"
          : "#fff",
        cursor: "pointer",
        textAlign: "left",
        width: "100%",
        transition: "all 0.2s",
      }}
    >
      <div
        style={{
          width: 32,
          height: 32,
          borderRadius: "50%",
          background: isActive ? "#7c3aed" : isComplete ? "#10b981" : "#f3f4f6",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          fontSize: "14px",
          flexShrink: 0,
          color: isComplete && !isActive ? "#fff" : "inherit",
          fontWeight: "bold",
        }}
      >
        {isComplete && !isActive ? "✓" : step.icon}
      </div>
      <span
        style={{
          fontSize: "13px",
          fontWeight: isActive ? 600 : 500,
          color: isActive ? "#5b21b6" : isComplete ? "#065f46" : "#374151",
        }}
      >
        {step.label}
      </span>
    </button>
  );
}

export default function AgenticDemo() {
  const [activeStep, setActiveStep] = useState(0);
  const [completedSteps, setCompletedSteps] = useState(new Set());
  const [animating, setAnimating] = useState(false);
  const step = STEPS[activeStep];

  const goToStep = (index) => {
    if (index === activeStep) return;
    setAnimating(true);
    setTimeout(() => {
      setActiveStep(index);
      setCompletedSteps((prev) => {
        const next = new Set(prev);
        for (let i = 0; i < index; i++) next.add(i);
        return next;
      });
      setAnimating(false);
    }, 150);
  };

  const next = () => {
    if (activeStep < STEPS.length - 1) {
      setCompletedSteps((prev) => new Set([...prev, activeStep]));
      goToStep(activeStep + 1);
    }
  };

  const prev = () => {
    if (activeStep > 0) goToStep(activeStep - 1);
  };

  return (
    <div
      style={{
        minHeight: "100vh",
        background: "linear-gradient(135deg, #f8f6ff 0%, #eff6ff 100%)",
        fontFamily: "'Inter', system-ui, sans-serif",
        padding: "24px 16px",
        boxSizing: "border-box",
      }}
    >
      {/* Header */}
      <div style={{ maxWidth: 860, margin: "0 auto 28px" }}>
        <div style={{ display: "flex", alignItems: "center", gap: "10px", marginBottom: "6px" }}>
          <span style={{ fontSize: "28px" }}>🤖</span>
          <h1
            style={{
              margin: 0,
              fontSize: "22px",
              fontWeight: 700,
              color: "#1e1b4b",
              letterSpacing: "-0.3px",
            }}
          >
            Building an Agentic AI with Claude
          </h1>
        </div>
        <p style={{ margin: 0, color: "#6b7280", fontSize: "14px" }}>
          Example: A <strong>Research Agent</strong> that searches the web, extracts info, and summarizes EV car comparisons.
        </p>
      </div>

      <div
        style={{
          maxWidth: 860,
          margin: "0 auto",
          display: "grid",
          gridTemplateColumns: "220px 1fr",
          gap: "20px",
          alignItems: "start",
        }}
      >
        {/* Sidebar */}
        <div
          style={{
            background: "#fff",
            borderRadius: "14px",
            padding: "14px",
            border: "1px solid #e5e7eb",
            display: "flex",
            flexDirection: "column",
            gap: "8px",
            boxShadow: "0 1px 4px rgba(0,0,0,0.05)",
          }}
        >
          <p style={{ margin: "0 0 6px 4px", fontSize: "11px", fontWeight: 600, color: "#9ca3af", textTransform: "uppercase", letterSpacing: "0.5px" }}>Steps</p>
          {STEPS.map((s, i) => (
            <StepCard
              key={s.id}
              step={s}
              index={i}
              isActive={i === activeStep}
              isComplete={completedSteps.has(i)}
              onClick={() => goToStep(i)}
            />
          ))}
        </div>

        {/* Main Panel */}
        <div
          style={{
            opacity: animating ? 0 : 1,
            transform: animating ? "translateY(8px)" : "translateY(0)",
            transition: "opacity 0.15s, transform 0.15s",
          }}
        >
          {/* Step Header */}
          <div
            style={{
              background: "linear-gradient(135deg, #7c3aed, #4f46e5)",
              borderRadius: "14px 14px 0 0",
              padding: "20px 24px",
              color: "#fff",
            }}
          >
            <div style={{ fontSize: "28px", marginBottom: "6px" }}>{step.icon}</div>
            <h2 style={{ margin: "0 0 6px", fontSize: "17px", fontWeight: 700 }}>{step.label}</h2>
            <p style={{ margin: 0, fontSize: "13.5px", opacity: 0.88 }}>{step.description}</p>
          </div>

          {/* Code */}
          <div
            style={{
              background: "#fff",
              border: "1px solid #e5e7eb",
              borderTop: "none",
              padding: "20px 24px",
            }}
          >
            <p style={{ margin: "0 0 10px", fontSize: "11px", fontWeight: 600, color: "#9ca3af", textTransform: "uppercase", letterSpacing: "0.5px" }}>Code</p>
            <CodeBlock code={step.code} />
          </div>

          {/* Insight */}
          <div
            style={{
              background: "#fefce8",
              border: "1px solid #fde68a",
              borderTop: "none",
              borderRadius: "0 0 14px 14px",
              padding: "16px 24px",
              display: "flex",
              gap: "10px",
              alignItems: "flex-start",
            }}
          >
            <span style={{ fontSize: "18px", flexShrink: 0 }}>💡</span>
            <p style={{ margin: 0, fontSize: "13.5px", color: "#713f12", lineHeight: 1.55 }}>
              <strong>Key insight:</strong> {step.insight}
            </p>
          </div>

          {/* Progress + Navigation */}
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              marginTop: "16px",
              padding: "0 2px",
            }}
          >
            <button
              onClick={prev}
              disabled={activeStep === 0}
              style={{
                padding: "9px 20px",
                borderRadius: "8px",
                border: "1.5px solid #d1d5db",
                background: "#fff",
                color: "#374151",
                fontSize: "13px",
                fontWeight: 600,
                cursor: activeStep === 0 ? "not-allowed" : "pointer",
                opacity: activeStep === 0 ? 0.4 : 1,
              }}
            >
              ← Prev
            </button>

            {/* Dots */}
            <div style={{ display: "flex", gap: "6px" }}>
              {STEPS.map((_, i) => (
                <div
                  key={i}
                  onClick={() => goToStep(i)}
                  style={{
                    width: i === activeStep ? 20 : 8,
                    height: 8,
                    borderRadius: "4px",
                    background:
                      i === activeStep
                        ? "#7c3aed"
                        : completedSteps.has(i)
                        ? "#10b981"
                        : "#d1d5db",
                    cursor: "pointer",
                    transition: "all 0.2s",
                  }}
                />
              ))}
            </div>

            {activeStep < STEPS.length - 1 ? (
              <button
                onClick={next}
                style={{
                  padding: "9px 20px",
                  borderRadius: "8px",
                  border: "none",
                  background: "linear-gradient(135deg, #7c3aed, #4f46e5)",
                  color: "#fff",
                  fontSize: "13px",
                  fontWeight: 600,
                  cursor: "pointer",
                  boxShadow: "0 2px 6px rgba(124,58,237,0.35)",
                }}
              >
                Next →
              </button>
            ) : (
              <button
                onClick={() => { setActiveStep(0); setCompletedSteps(new Set()); }}
                style={{
                  padding: "9px 20px",
                  borderRadius: "8px",
                  border: "none",
                  background: "#10b981",
                  color: "#fff",
                  fontSize: "13px",
                  fontWeight: 600,
                  cursor: "pointer",
                }}
              >
                ↩ Restart
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
