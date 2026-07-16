import { useState, useRef, useEffect } from "react";

const DEFAULT_CONFIG = {
  agentName: "Research Agent",
  agentDomain: "web research and summarization",
  agentGoal: "find, compare, and summarize information",
  tools: "web_search(query)  →  search the web for current information\nsummarize(text, format)  →  condense text into bullets or paragraph",
  maxToolCalls: "10",
  userTask: "What are the top 3 EV cars in 2025? Summarize pros and cons.",
};

function buildPrompt(cfg) {
  return `You are an autonomous AI agent. Your job is to complete the user's goal by reasoning step-by-step, using tools when needed, and returning a structured result when done.

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
IDENTITY
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
Name:    ${cfg.agentName}
Domain:  ${cfg.agentDomain}
Goal:    ${cfg.agentGoal}

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
TOOLS AVAILABLE
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
${cfg.tools}

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
HOW TO BEHAVE
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
1. THINK before acting — break the task into clear sub-steps.
2. USE tools one at a time. Wait for the result before the next call.
3. TRACK progress — after each tool call, note what you learned.
4. STOP and ask the user ONLY if the task is truly ambiguous.
5. RESPOND with a clean, structured answer when the task is complete.

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
OUTPUT FORMAT
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
Return your final answer as JSON:

{
  "status": "complete",
  "result": { ... },
  "steps_taken": [ "step 1 description", "step 2 description" ],
  "tool_calls_made": <number>
}

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
LIMITS
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
- Max tool calls per task: ${cfg.maxToolCalls}
- If you hit the limit, return the best answer you have so far.
- Never guess — if uncertain, use a tool to verify.`;
}

function Label({ children }) {
  return (
    <label style={{ fontSize: 11, fontWeight: 700, color: "#6d28d9", textTransform: "uppercase", letterSpacing: "0.6px", display: "block", marginBottom: 5 }}>
      {children}
    </label>
  );
}

function Input({ value, onChange, placeholder, multiline, rows = 3 }) {
  const base = {
    width: "100%", boxSizing: "border-box", padding: "9px 12px",
    borderRadius: 8, border: "1.5px solid #e5e7eb", fontSize: 13,
    fontFamily: "inherit", color: "#1e1b4b", background: "#fafafa",
    outline: "none", resize: multiline ? "vertical" : "none",
    transition: "border-color 0.15s",
  };
  return multiline
    ? <textarea value={value} onChange={e => onChange(e.target.value)} placeholder={placeholder} rows={rows} style={base} />
    : <input value={value} onChange={e => onChange(e.target.value)} placeholder={placeholder} style={{ ...base, height: 36 }} />;
}

function Tag({ color, bg, children }) {
  return (
    <span style={{ background: bg, color, borderRadius: 6, padding: "2px 8px", fontSize: 11, fontWeight: 700 }}>
      {children}
    </span>
  );
}

function ThinkingDots() {
  const [dots, setDots] = useState(0);
  useEffect(() => {
    const id = setInterval(() => setDots(d => (d + 1) % 4), 400);
    return () => clearInterval(id);
  }, []);
  return <span style={{ color: "#6d28d9", fontWeight: 700, fontSize: 18 }}>{"●".repeat(dots)}{"○".repeat(3 - dots)}</span>;
}

function StepBadge({ index }) {
  const colors = ["#7c3aed", "#2563eb", "#0891b2", "#059669", "#d97706", "#dc2626"];
  const c = colors[index % colors.length];
  return (
    <span style={{ width: 22, height: 22, borderRadius: "50%", background: c, color: "#fff", fontSize: 11, fontWeight: 800, display: "inline-flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
      {index + 1}
    </span>
  );
}

function ResultPanel({ raw }) {
  let parsed = null;
  let parseError = false;
  try {
    const clean = raw.replace(/```json|```/g, "").trim();
    parsed = JSON.parse(clean);
  } catch {
    parseError = true;
  }

  if (parseError || !parsed) {
    return (
      <div style={{ background: "#0d1117", borderRadius: 10, padding: "16px 18px", fontSize: 12.5, color: "#c9d1d9", fontFamily: "monospace", whiteSpace: "pre-wrap", lineHeight: 1.7, maxHeight: 420, overflowY: "auto" }}>
        {raw}
      </div>
    );
  }

  const statusColor = parsed.status === "complete" ? "#059669" : parsed.status === "partial" ? "#d97706" : "#dc2626";
  const statusBg = parsed.status === "complete" ? "#d1fae5" : parsed.status === "partial" ? "#fef3c7" : "#fee2e2";

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
      {/* Status */}
      <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
        <Tag color={statusColor} bg={statusBg}>● {(parsed.status || "unknown").toUpperCase()}</Tag>
        {parsed.tool_calls_made !== undefined && (
          <Tag color="#4338ca" bg="#ede9fe">🔧 {parsed.tool_calls_made} tool calls</Tag>
        )}
      </div>

      {/* Result */}
      {parsed.result && (
        <div>
          <Label>Result</Label>
          <div style={{ background: "#0d1117", borderRadius: 10, padding: "14px 16px", fontSize: 12, color: "#c9d1d9", fontFamily: "monospace", whiteSpace: "pre-wrap", lineHeight: 1.7, maxHeight: 300, overflowY: "auto" }}>
            {JSON.stringify(parsed.result, null, 2)}
          </div>
        </div>
      )}

      {/* Steps */}
      {parsed.steps_taken?.length > 0 && (
        <div>
          <Label>Steps Taken</Label>
          <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
            {parsed.steps_taken.map((s, i) => (
              <div key={i} style={{ display: "flex", alignItems: "flex-start", gap: 8, background: "#f5f3ff", borderRadius: 8, padding: "8px 12px" }}>
                <StepBadge index={i} />
                <span style={{ fontSize: 13, color: "#374151", lineHeight: 1.5 }}>{s}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Warnings */}
      {parsed.warnings?.length > 0 && (
        <div style={{ background: "#fef3c7", border: "1px solid #fde68a", borderRadius: 8, padding: "10px 14px" }}>
          <span style={{ fontSize: 12, fontWeight: 700, color: "#92400e" }}>⚠️ Warnings</span>
          {parsed.warnings.map((w, i) => <div key={i} style={{ fontSize: 12, color: "#713f12", marginTop: 4 }}>• {w}</div>)}
        </div>
      )}
    </div>
  );
}

export default function AgentTester() {
  const [cfg, setCfg] = useState(DEFAULT_CONFIG);
  const [activeTab, setActiveTab] = useState("config"); // config | prompt | result
  const [status, setStatus] = useState("idle"); // idle | running | done | error
  const [log, setLog] = useState([]);
  const [rawResult, setRawResult] = useState("");
  const logRef = useRef(null);

  const set = (key) => (val) => setCfg(c => ({ ...c, [key]: val }));

  const builtPrompt = buildPrompt(cfg);

  const addLog = (type, msg) => setLog(l => [...l, { type, msg, time: new Date().toLocaleTimeString() }]);

  const run = async () => {
    if (!cfg.userTask.trim()) return;
    setStatus("running");
    setLog([]);
    setRawResult("");
    setActiveTab("result");

    addLog("info", `Agent "${cfg.agentName}" starting…`);
    addLog("task", `Task: ${cfg.userTask}`);

    try {
      addLog("tool", "Calling Claude API…");

      const res = await fetch("https://api.anthropic.com/v1/messages", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          model: "claude-sonnet-4-20250514",
          max_tokens: 1000,
          system: builtPrompt,
          messages: [{ role: "user", content: cfg.userTask }],
        }),
      });

      const data = await res.json();

      if (data.error) throw new Error(data.error.message);

      const text = data.content?.filter(b => b.type === "text").map(b => b.text).join("\n") || "";

      addLog("success", "Response received from Claude.");
      addLog("info", `Stop reason: ${data.stop_reason} · Input tokens: ${data.usage?.input_tokens} · Output tokens: ${data.usage?.output_tokens}`);

      setRawResult(text);
      setStatus("done");
    } catch (err) {
      addLog("error", `Error: ${err.message}`);
      setStatus("error");
    }
  };

  useEffect(() => {
    if (logRef.current) logRef.current.scrollTop = logRef.current.scrollHeight;
  }, [log]);

  const tabs = [
    { id: "config", label: "⚙️ Configure" },
    { id: "prompt", label: "📋 Preview Prompt" },
    { id: "result", label: "🤖 Run & Results" },
  ];

  return (
    <div style={{ minHeight: "100vh", background: "linear-gradient(135deg, #f8f6ff 0%, #eff6ff 100%)", fontFamily: "'Inter', system-ui, sans-serif", padding: "20px 16px", boxSizing: "border-box" }}>
      {/* Header */}
      <div style={{ maxWidth: 860, margin: "0 auto 20px" }}>
        <div style={{ background: "linear-gradient(135deg, #6d28d9, #4338ca)", borderRadius: 16, padding: "20px 28px", color: "#fff", position: "relative", overflow: "hidden" }}>
          <div style={{ position: "absolute", right: -20, top: -20, width: 100, height: 100, borderRadius: "50%", background: "white", opacity: 0.05 }} />
          <div style={{ position: "absolute", right: 40, bottom: -30, width: 120, height: 120, borderRadius: "50%", background: "white", opacity: 0.04 }} />
          <div style={{ fontSize: 11, fontWeight: 700, color: "#c4b5fd", letterSpacing: "2px", textTransform: "uppercase", marginBottom: 6 }}>Live Agent Tester</div>
          <div style={{ fontSize: 22, fontWeight: 800, marginBottom: 6, letterSpacing: "-0.3px" }}>Simple Prompt — Interactive Test</div>
          <div style={{ fontSize: 13, color: "#ddd6fe" }}>Fill in the placeholders, preview the prompt, then run it live against Claude.</div>
        </div>
      </div>

      <div style={{ maxWidth: 860, margin: "0 auto" }}>
        {/* Tabs */}
        <div style={{ display: "flex", gap: 4, background: "#ede9fe", borderRadius: 12, padding: 4, marginBottom: 20 }}>
          {tabs.map(t => (
            <button key={t.id} onClick={() => setActiveTab(t.id)}
              style={{ flex: 1, padding: "9px 4px", borderRadius: 9, border: "none", cursor: "pointer", fontSize: 13, fontWeight: 600, transition: "all 0.15s",
                background: activeTab === t.id ? "#fff" : "transparent",
                color: activeTab === t.id ? "#6d28d9" : "#7c3aed",
                boxShadow: activeTab === t.id ? "0 1px 4px rgba(109,40,217,0.15)" : "none",
              }}>
              {t.label}
            </button>
          ))}
        </div>

        {/* ── TAB: CONFIG ── */}
        {activeTab === "config" && (
          <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
            <div style={{ background: "#fff", borderRadius: 14, padding: "20px 24px", border: "1px solid #e5e7eb", boxShadow: "0 1px 4px rgba(0,0,0,0.05)" }}>
              <div style={{ fontSize: 13, fontWeight: 700, color: "#1e1b4b", marginBottom: 16, paddingBottom: 10, borderBottom: "1px solid #f3f4f6" }}>🎯 Agent Identity</div>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14 }}>
                <div>
                  <Label>Agent Name</Label>
                  <Input value={cfg.agentName} onChange={set("agentName")} placeholder="e.g. Research Agent" />
                </div>
                <div>
                  <Label>Max Tool Calls</Label>
                  <Input value={cfg.maxToolCalls} onChange={set("maxToolCalls")} placeholder="e.g. 10" />
                </div>
              </div>
              <div style={{ marginTop: 14 }}>
                <Label>Domain</Label>
                <Input value={cfg.agentDomain} onChange={set("agentDomain")} placeholder="e.g. web research and summarization" />
              </div>
              <div style={{ marginTop: 14 }}>
                <Label>Goal</Label>
                <Input value={cfg.agentGoal} onChange={set("agentGoal")} placeholder="e.g. find, compare, and summarize information" />
              </div>
            </div>

            <div style={{ background: "#fff", borderRadius: 14, padding: "20px 24px", border: "1px solid #e5e7eb", boxShadow: "0 1px 4px rgba(0,0,0,0.05)" }}>
              <div style={{ fontSize: 13, fontWeight: 700, color: "#1e1b4b", marginBottom: 16, paddingBottom: 10, borderBottom: "1px solid #f3f4f6" }}>🔧 Tools Available</div>
              <Label>One tool per line: name(params) → description</Label>
              <Input value={cfg.tools} onChange={set("tools")} multiline rows={4}
                placeholder={"web_search(query)  →  search the web\nsummarize(text, format)  →  condense text"} />
            </div>

            <div style={{ background: "#fff", borderRadius: 14, padding: "20px 24px", border: "1px solid #e5e7eb", boxShadow: "0 1px 4px rgba(0,0,0,0.05)" }}>
              <div style={{ fontSize: 13, fontWeight: 700, color: "#1e1b4b", marginBottom: 16, paddingBottom: 10, borderBottom: "1px solid #f3f4f6" }}>💬 User Task</div>
              <Label>What task will you send to the agent?</Label>
              <Input value={cfg.userTask} onChange={set("userTask")} multiline rows={3}
                placeholder="e.g. Research the top 3 EV cars in 2025 and summarize their pros and cons." />
            </div>

            <button onClick={() => setActiveTab("prompt")}
              style={{ padding: "12px 0", borderRadius: 10, border: "none", background: "linear-gradient(135deg, #7c3aed, #4338ca)", color: "#fff", fontSize: 14, fontWeight: 700, cursor: "pointer", boxShadow: "0 3px 10px rgba(124,58,237,0.3)" }}>
              Preview Prompt →
            </button>
          </div>
        )}

        {/* ── TAB: PROMPT PREVIEW ── */}
        {activeTab === "prompt" && (
          <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
            <div style={{ background: "#fff", borderRadius: 14, padding: "20px 24px", border: "1px solid #e5e7eb", boxShadow: "0 1px 4px rgba(0,0,0,0.05)" }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 14 }}>
                <div style={{ fontSize: 13, fontWeight: 700, color: "#1e1b4b" }}>📋 System Prompt (built from your config)</div>
                <Tag color="#059669" bg="#d1fae5">✓ Ready</Tag>
              </div>
              <pre style={{ background: "#0d1117", color: "#c9d1d9", borderRadius: 10, padding: "16px 18px", fontSize: 11.5, lineHeight: 1.75, overflowX: "auto", overflowY: "auto", maxHeight: 460, margin: 0, fontFamily: "monospace", whiteSpace: "pre-wrap", border: "1px solid #21262d" }}>
                {builtPrompt}
              </pre>
            </div>
            <div style={{ background: "#f5f3ff", borderRadius: 14, padding: "16px 20px", border: "1px solid #ddd6fe" }}>
              <div style={{ fontSize: 12, fontWeight: 700, color: "#6d28d9", marginBottom: 6 }}>💬 User Message that will be sent:</div>
              <div style={{ fontSize: 13, color: "#374151", fontStyle: "italic" }}>"{cfg.userTask || "(empty — go back and fill in a task)"}"</div>
            </div>
            <button onClick={run}
              style={{ padding: "13px 0", borderRadius: 10, border: "none", background: status === "running" ? "#a78bfa" : "linear-gradient(135deg, #7c3aed, #4338ca)", color: "#fff", fontSize: 14, fontWeight: 700, cursor: status === "running" ? "not-allowed" : "pointer", boxShadow: "0 3px 10px rgba(124,58,237,0.3)", transition: "all 0.2s" }}
              disabled={status === "running"}>
              {status === "running" ? "⏳ Running agent…" : "▶ Run Agent Now"}
            </button>
          </div>
        )}

        {/* ── TAB: RUN & RESULTS ── */}
        {activeTab === "result" && (
          <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
            {/* Log */}
            <div style={{ background: "#0d1117", borderRadius: 14, border: "1px solid #21262d", overflow: "hidden" }}>
              <div style={{ padding: "10px 16px", borderBottom: "1px solid #21262d", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <span style={{ fontSize: 12, fontWeight: 700, color: "#c9d1d9", fontFamily: "monospace" }}>● Agent Log</span>
                {status === "running" && <ThinkingDots />}
                {status === "done" && <Tag color="#059669" bg="#052e16">● COMPLETE</Tag>}
                {status === "error" && <Tag color="#dc2626" bg="#450a0a">● ERROR</Tag>}
              </div>
              <div ref={logRef} style={{ padding: "12px 16px", minHeight: 100, maxHeight: 200, overflowY: "auto", fontFamily: "monospace", fontSize: 12, lineHeight: 1.7 }}>
                {log.length === 0 && (
                  <div style={{ color: "#4b5563", fontStyle: "italic" }}>Run the agent to see logs here…</div>
                )}
                {log.map((l, i) => {
                  const colors = { info: "#94a3b8", task: "#a78bfa", tool: "#67e8f9", success: "#6ee7b7", error: "#fca5a5" };
                  return (
                    <div key={i} style={{ color: colors[l.type] || "#c9d1d9" }}>
                      <span style={{ opacity: 0.5 }}>[{l.time}]</span> {l.msg}
                    </div>
                  );
                })}
                {status === "running" && (
                  <div style={{ color: "#a78bfa", marginTop: 4 }}>Waiting for Claude…</div>
                )}
              </div>
            </div>

            {/* Result */}
            {rawResult && (
              <div style={{ background: "#fff", borderRadius: 14, padding: "20px 24px", border: "1px solid #e5e7eb", boxShadow: "0 1px 4px rgba(0,0,0,0.05)" }}>
                <div style={{ fontSize: 13, fontWeight: 700, color: "#1e1b4b", marginBottom: 16, paddingBottom: 10, borderBottom: "1px solid #f3f4f6" }}>
                  🤖 Agent Output
                </div>
                <ResultPanel raw={rawResult} />
              </div>
            )}

            {status === "idle" && (
              <div style={{ background: "#f5f3ff", borderRadius: 14, padding: "28px 20px", textAlign: "center", border: "1.5px dashed #c4b5fd" }}>
                <div style={{ fontSize: 32, marginBottom: 10 }}>🤖</div>
                <div style={{ fontSize: 14, fontWeight: 700, color: "#6d28d9", marginBottom: 6 }}>Agent not yet run</div>
                <div style={{ fontSize: 13, color: "#7c3aed" }}>Configure your agent, then click "Run Agent Now"</div>
              </div>
            )}

            <div style={{ display: "flex", gap: 10 }}>
              <button onClick={() => setActiveTab("config")}
                style={{ flex: 1, padding: "11px 0", borderRadius: 10, border: "1.5px solid #ddd6fe", background: "#fff", color: "#6d28d9", fontSize: 13, fontWeight: 600, cursor: "pointer" }}>
                ← Edit Config
              </button>
              <button onClick={run} disabled={status === "running"}
                style={{ flex: 2, padding: "11px 0", borderRadius: 10, border: "none", background: status === "running" ? "#a78bfa" : "linear-gradient(135deg, #7c3aed, #4338ca)", color: "#fff", fontSize: 13, fontWeight: 700, cursor: status === "running" ? "not-allowed" : "pointer" }}>
                {status === "running" ? "⏳ Running…" : "▶ Run Again"}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
