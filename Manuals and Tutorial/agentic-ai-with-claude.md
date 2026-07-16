# Building Agentic AI with Claude

> **Example used throughout:** A **Research Agent** that searches the web, extracts information, and summarizes EV car comparisons.

---

## Overview

An agentic AI system is one where Claude reasons, takes actions (via tools), observes results, and loops — until a goal is complete. You give it a high-level task; it figures out the steps.

| Step | What Happens |
|------|--------------|
| 🎯 Define the Goal | Give a high-level task, not step-by-step instructions |
| 🔧 Pick Tools | Write tool definitions Claude can read and decide to use |
| 🔄 Agentic Loop | Reason → call tool → feed result back → repeat |
| 🧠 Manage Context | Use a scratchpad to avoid filling Claude's context window |
| 🛡️ Add Guardrails | Auto-approve safe tools, confirm before risky ones |
| ✅ Final Output | Request structured JSON so results are easy to use |

---

## Step 1 — Define the Goal 🎯

You give the agent a high-level task. No step-by-step instructions needed.

```js
// Your input to the agent
const task = "Research the top 3 EV cars in 2025 
and summarize their pros and cons.";
```

> **Key insight:** The agent breaks this into sub-tasks automatically — search, extract, compare, summarize.

---

## Step 2 — Agent Picks Tools 🔧

The agent decides which tools to call — web search, data extractor, summarizer.

```js
const tools = [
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
];
```

> **Key insight:** Tools are just functions with clear descriptions. Claude reads the description to decide when and how to use each one.

---

## Step 3 — The Agentic Loop 🔄

Claude reasons, calls a tool, gets a result, reasons again — until the task is done.

```js
// Simplified agentic loop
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
}
```

> **Key insight:** Each tool result feeds back into the next reasoning step. The loop ends when Claude decides it has enough to answer.

---

## Step 4 — Manage Context 🧠

Context fills up fast. Use a scratchpad or summarize earlier steps to stay efficient.

```js
// Pass a rolling summary instead of full history
const systemPrompt = `
You are a research agent. 

Progress so far:
- Searched for "best EV cars 2025" ✓  
- Found 5 candidates ✓
- Extracted specs for Tesla Model 3, BMW iX, Rivian R1T ✓

Next: Summarize pros/cons for each car.
`;
```

> **Key insight:** Think of context like RAM. Summarize earlier steps into a scratchpad rather than keeping raw tool outputs. This keeps Claude focused.

---

## Step 5 — Add Guardrails 🛡️

Set limits on what the agent can do autonomously. Ask for confirmation on risky steps.

```js
const agentConfig = {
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
};
```

> **Key insight:** Read-only tools (search, read) can run automatically. Write/delete tools should always pause and confirm with the user.

---

## Step 6 — Final Output ✅

The agent returns a structured result after completing all sub-tasks.

```json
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
}
```

> **Key insight:** Ask the agent to return structured JSON when you need to display or store the result. Much easier to work with than freeform text.

---

## The Big Picture

```
User Goal
    │
    ▼
┌─────────────────────────────────┐
│          Agentic Loop           │
│                                 │
│  Reason ──► Call Tool           │
│    ▲              │             │
│    └── Feed Result◄─┘           │
└─────────────────────────────────┘
    │
    ▼
Structured Output
```

**The single biggest takeaway:** The **loop + tools** are the whole mechanism. Everything else — context management, guardrails, output format — is just making that loop reliable.

---

## Further Reading

- [Building Effective Agents](https://www.anthropic.com/research/building-effective-agents) — Anthropic
- [Writing Effective Tools for Agents](https://www.anthropic.com/engineering/writing-tools-for-agents) — Anthropic Engineering
- [Effective Harnesses for Long-Running Agents](https://www.anthropic.com/engineering/effective-harnesses-for-long-running-agents) — Anthropic Engineering
- [Claude API Docs](https://docs.anthropic.com) — Full API reference
