# HiveMind — Outline Plan & Product Requirements Document

**Version:** 1.0
**Date:** June 2026
**Status:** Pre-development
**Source:** *Colony Intelligence: A Complete Anthology* — Web App Idea #2

---

# DOCUMENT A — OUTLINE PLAN

---

## 1. What HiveMind Is

HiveMind is a single-page web application that gives a user one input field and three AI agents — a Researcher, a Critic, and a Synthesizer — that debate a question in real time. The user watches the agents respond to each other in a live chat interface. The Synthesizer is gated behind a quorum meter: it cannot speak until the Researcher and Critic have reached sufficient agreement, mirroring the honeybee nest-site selection mechanism from the article.

The app teaches multi-agent AI and quorum sensing not through explanation but through experience. The conversation is the demonstration.

---

## 2. Core Loop

```
User submits question
        │
        ▼
Researcher streams response ──────────────────────┐
        │                                         │
        ▼                                         │
Critic reads Researcher output                    │
Critic streams challenge / rebuttal               │
        │                                         │
        ▼                                         │
Quorum meter evaluates agreement ◄────────────────┘
        │
   ┌────┴────┐
   │         │
Below     Above
threshold  threshold
   │         │
   │         ▼
   │    Synthesizer unlocks
   │    Synthesizer streams final answer
   │         │
   ▼         ▼
User can inject new challenge → loop restarts from Critic
```

---

## 3. Structural Outline

### 3.1 Header / Identity
- App name + tagline
- Single line explaining the biological parallel (honeybee quorum sensing)
- Session controls: New Session, Export

### 3.2 Question Input
- Large single text field, full width
- Submit button
- Example question chips for onboarding

### 3.3 Agent Arena (main panel)
Three columns, one per agent:

| Column | Agent | Role | Color identity |
|--------|-------|------|----------------|
| Left | 🔬 Researcher | Retrieves, summarizes, asserts | Amber |
| Centre | ⚔️ Critic | Challenges, probes, finds gaps | Red-coral |
| Right | 🧬 Synthesizer | Waits for quorum → final answer | Teal-green |

Each column:
- Agent role badge + status indicator (idle / thinking / speaking / done)
- Streaming message area with typewriter effect
- Confidence score bar (0–100%) shown per message
- Timestamp

### 3.4 Quorum Meter
- Horizontal bar between Critic and Synthesizer columns
- Fills as agreement between Researcher and Critic increases
- Threshold line at 65%
- Animated pulse when threshold is crossed
- Label: "Quorum reached" / "Awaiting consensus"

### 3.5 Inject Challenge Panel
- Appears after Critic has spoken
- User can type a challenge or counterargument
- This triggers a new Critic response and re-evaluates quorum

### 3.6 History / Transcript Panel
- Collapsible drawer at the bottom
- Full turn-by-turn conversation with timestamps
- Export as JSON or plain text

### 3.7 Settings Panel (slide-in)
- API key entry (stored in sessionStorage only)
- System prompt editor for each agent
- Quorum threshold slider (50–85%)
- Evaporation speed (how quickly quorum decays if the debate restarts)
- Model selector

---

## 4. Technical Architecture (outline)

```
┌─────────────────────────────────────────────────────┐
│                  React SPA (client-only)             │
│                                                     │
│  ┌──────────┐  ┌──────────┐  ┌──────────────────┐  │
│  │Researcher│  │ Critic   │  │  Synthesizer      │  │
│  │  Agent   │  │  Agent   │  │  Agent (gated)    │  │
│  └────┬─────┘  └────┬─────┘  └────────┬─────────┘  │
│       │              │                 │             │
│       └──────┬───────┘                 │             │
│              ▼                         │             │
│       ┌─────────────┐                  │             │
│       │ Quorum Engine│─────────────────┘             │
│       │ (cosine sim) │                               │
│       └─────────────┘                               │
│                                                     │
│       ┌─────────────────────────────────────────┐   │
│       │  useConversation reducer (all state)    │   │
│       └─────────────────────────────────────────┘   │
└─────────────────────────────────────────────────────┘
         │               │               │
         ▼               ▼               ▼
   Claude API      Claude API      Claude API
   (Researcher)    (Critic)        (Synthesizer)
```

**Key decisions:**
- All API calls from the browser — no proxy server
- Three independent streaming fetch calls to `api.anthropic.com/v1/messages`
- Quorum computed client-side using cosine similarity on last-sentence embeddings
- All state in a single `useReducer` — no external state library
- SessionStorage only for API key — never persisted beyond the tab

---

## 5. Design Direction (outline)

**Aesthetic:** Bioluminescent lab — dark substrate with three independently glowing agent columns. The palette evokes both a neural network and a bee colony's internal glow.

**Palette:**
- Background: `#040c18` (near-black, deep ocean)
- Researcher amber: `#f5a623`
- Critic coral: `#ff5f6d`
- Synthesizer teal: `#00d4aa`
- Quorum meter: gradient from coral → teal as agreement builds
- Text: `#d8e8f5` on dark, `#050d1a` on light

**Signature element:** The quorum meter is a physical representation of the biological mechanism — it visibly pulses, fills, and unlocks the Synthesizer column in a way that makes the parallel unmistakable without any explanatory text.

**Typography:**
- Display: `Space Grotesk` — technical but warm, specific to the computational biology brief
- Body: `Inter` — neutral legibility workhorse
- Monospace: `JetBrains Mono` — agent output (emphasises machine origin)

---

## 6. Build Phases (outline)

| Phase | Scope | Est. effort |
|-------|-------|-------------|
| 1 — Foundation | Input, three agent columns, basic streaming | 2–3 days |
| 2 — Quorum Engine | Similarity scoring, meter animation, Synthesizer gate | 2 days |
| 3 — Inject Challenge | Mid-debate user injection, re-evaluation loop | 1 day |
| 4 — Settings & Export | API key, system prompt editor, JSON/text export | 1 day |
| 5 — Polish | Animations, mobile layout, error states, empty states | 1–2 days |

**Total estimated build time:** 7–9 focused working days solo

---

---

# DOCUMENT B — PRODUCT REQUIREMENTS DOCUMENT (PRD)

---

## PRD Metadata

| Field | Value |
|-------|-------|
| Product name | HiveMind |
| Version | 1.0 |
| Document status | Draft — Pre-development |
| Author | [Author Name] |
| Date | June 2026 |
| Platform | Client-side web application (React SPA) |
| Distribution | Browser only — no server deployment required |
| Dependencies | Anthropic Claude API (user-supplied key) |
| Source inspiration | *Colony Intelligence* anthology — Web App Idea #2 |

---

## 1. Product Overview

### 1.1 Vision

HiveMind is a browser-based multi-agent AI debate arena that makes the biological concept of quorum sensing tangible through direct experience. A user asks a question and watches three AI agents — a Researcher, a Critic, and a Synthesizer — interact in real time. The Synthesizer is structurally gated: it cannot produce a final answer until the other two agents have reached a measurable threshold of agreement, mirroring exactly the mechanism by which honeybee swarms select a new nest site.

The app is simultaneously a functional research tool, a live demonstration of swarm intelligence principles, and an educational exhibit. It should feel like watching a colony think.

### 1.2 Problem statement

Multi-agent AI architectures are increasingly important in production systems, but they remain abstract to most practitioners and entirely opaque to non-technical audiences. Existing explanations are static — text descriptions, diagrams, code samples. No browser-accessible tool demonstrates quorum sensing as a live, interactive, biologically-grounded AI behavior. HiveMind fills this gap.

### 1.3 Target users

**Primary:** AI practitioners and researchers who want to prototype, observe, and understand multi-agent coordination patterns interactively.

**Secondary:** Educators teaching swarm intelligence, collective decision-making, or multi-agent AI — HiveMind is a live classroom demonstration.

**Tertiary:** Intellectually curious non-technical users drawn by the bee colony metaphor who want to experience AI deliberation without reading documentation.

### 1.4 Success metrics

| Metric | Target |
|--------|--------|
| Time to first meaningful agent response | < 8 seconds |
| Quorum meter accuracy (agreement vs. human judgment) | ≥ 75% correspondence on test set |
| Session completion rate (user sees Synthesizer output) | ≥ 60% of sessions |
| User-initiated challenge injections per session | ≥ 1.2 average |
| Mobile usability score (Lighthouse) | ≥ 80 |
| Accessibility score (Lighthouse) | ≥ 90 |

---

## 2. User Stories

### 2.1 Core stories

**US-01 — Ask a question**
As a user, I want to type a question and submit it so that the three agents begin debating it immediately.

*Acceptance criteria:*
- Input accepts text up to 2,000 characters
- Submit available via button click or Enter key
- On submit: input clears, session state resets, all three agent panels clear to "thinking" state
- If input is empty: submit is disabled with visible indicator

---

**US-02 — Watch agents respond in real time**
As a user, I want to see each agent's response stream in character by character so that the AI feels alive and in process, not instant.

*Acceptance criteria:*
- Researcher begins streaming within 3 seconds of submission
- Critic begins streaming within 1 second of Researcher completing
- Text appears character by character (typewriter effect, 20ms per character or actual stream speed, whichever is faster)
- Each agent column shows a pulsing status indicator while its agent is active
- Each message displays a timestamp and a confidence score (see US-06)

---

**US-03 — See the quorum meter fill**
As a user, I want to see a visual meter filling between the Critic and Synthesizer as the agents approach agreement so that I understand why the Synthesizer is not yet speaking.

*Acceptance criteria:*
- Quorum meter is visible at all times, positioned between Critic and Synthesizer columns
- Meter value updates immediately when Critic completes its response
- Meter fill uses a gradient animation, not an instant jump
- A threshold marker at 65% (configurable in settings) is always visible
- Below threshold: meter label reads "Awaiting consensus" in muted text
- Above threshold: meter pulses, label reads "Quorum reached" in Synthesizer color
- Above threshold: Synthesizer column unlocks with a visual animation (e.g., border brightens, lock icon dissolves)

---

**US-04 — Read the Synthesizer's final answer**
As a user, I want the Synthesizer to produce a consolidated answer once quorum is reached so that I get a high-confidence conclusion that reflects genuine convergence between the other agents.

*Acceptance criteria:*
- Synthesizer begins streaming only after quorum threshold is crossed
- Synthesizer system prompt includes both Researcher and Critic outputs as context
- Synthesizer response clearly synthesizes rather than restating either agent
- Synthesizer column visually distinguished from other columns (brighter border, distinct background tint) while active
- If quorum is never reached within the session, Synthesizer column shows a "Consensus not reached — try injecting a challenge" prompt

---

**US-05 — Inject a challenge mid-debate**
As a user, I want to type a counterargument or additional question after the Critic has spoken so that I can push the debate further and see if a new quorum emerges.

*Acceptance criteria:*
- Inject Challenge field appears below the agent arena after Critic has completed its first response
- Field accepts up to 500 characters
- On submission: quorum meter resets to 0 and re-evaluates after new Critic response
- Researcher also receives the injected challenge as context and optionally responds (configurable)
- Inject field available for the full session duration, not only once
- Each injection creates a new "round" in the conversation history with a round marker

---

**US-06 — See confidence scores on agent claims**
As a user, I want to see a confidence score displayed with each agent's message so that I can calibrate how certain each agent is about its claims.

*Acceptance criteria:*
- Each completed agent message displays a confidence score from 0–100%
- Score is parsed from the agent's own output: agents are instructed to end each message with a structured confidence declaration (e.g., `[CONFIDENCE: 78%]`)
- Score is rendered as a labelled horizontal bar below the message text
- Researcher scores shown in amber; Critic scores in coral; Synthesizer scores in teal
- If no confidence declaration is found in output, score is displayed as "—" (not fabricated)

---

**US-07 — Configure agents and quorum threshold**
As a user, I want to edit each agent's system prompt and adjust the quorum threshold so that I can tune the debate for different use cases.

*Acceptance criteria:*
- Settings panel accessible from a persistent icon in the header (gear icon)
- Settings panel slides in from the right without navigating away
- Three system prompt text areas, one per agent, pre-filled with sensible defaults
- Quorum threshold slider from 50% to 85%, default 65%
- Evaporation speed selector: how fast quorum decays when a new challenge is injected (Fast / Medium / Slow / None)
- Model selector dropdown listing available Claude models
- API key field (text input, masked, stored in sessionStorage only)
- All changes take effect on the next session, not mid-conversation
- Settings persist in localStorage (excluding API key)

---

**US-08 — Export the conversation**
As a user, I want to download the full conversation transcript so that I can save, share, or analyze the debate.

*Acceptance criteria:*
- Export button available in the header at all times
- Two export formats: JSON (structured, machine-readable) and plain text (human-readable)
- JSON export includes: session ID, timestamp, each agent's full messages with metadata (confidence, timestamp, round number), quorum meter values at each checkpoint, and user injections
- Plain text export formats as a readable dialogue with clear agent labels
- Export is triggered immediately as a file download — no server involved
- If no conversation has started: export button is disabled

---

**US-09 — Start a new session**
As a user, I want to clear the current conversation and start fresh without reloading the page so that I can ask a new question without losing my settings.

*Acceptance criteria:*
- "New Session" button in header
- On click: confirmation dialog ("Clear conversation and start over?") with Confirm and Cancel
- On confirm: all agent message panels clear, quorum meter resets to 0, Synthesizer re-locks, inject field hides, question input focuses
- Settings and API key are retained
- Session history from previous conversation is cleared from view but included in the export if exported before clearing

---

**US-10 — Understand the biological parallel**
As a user, I want a brief, visible explanation of the honeybee quorum sensing connection so that I understand what the quorum meter represents without needing to read an external article.

*Acceptance criteria:*
- A persistent "Why quorum?" tooltip/expandable near the quorum meter
- Expanding it reveals a 3-sentence explanation connecting the Synthesizer gate to honeybee nest-site selection
- A link to the source article is included
- The explanation is dismissible and does not reappear after first dismissal (localStorage flag)

---

### 2.2 Secondary stories

**US-11 — Example questions**
Clicking one of three example question chips in the input area populates the question field. Chips disappear after the first session.

**US-12 — Mobile layout**
On viewports below 768px, the three agent columns stack vertically in order (Researcher → Critic → Synthesizer). The quorum meter appears as a horizontal bar between Critic and Synthesizer stacks. All interaction elements remain accessible.

**US-13 — Empty and error states**
- Empty state (no session started): each agent column shows its role description and a subtle animation
- API error: agent column shows error message with retry button; quorum meter pauses
- Network timeout: agent column shows timeout message; other agents continue if possible
- No API key: banner prompt to enter key before submitting question

**US-14 — Keyboard navigation**
All interactive elements are reachable and operable via keyboard. Focus order follows reading order. Streaming text regions use `aria-live="polite"` to announce updates to screen readers without interrupting.

---

## 3. Functional Specification

### 3.1 Agent definitions

#### Researcher Agent

| Property | Value |
|----------|-------|
| Display name | Researcher |
| Icon | 🔬 |
| Color | Amber `#f5a623` |
| Status states | idle / thinking / streaming / done / error |
| Trigger | User question submitted |
| Context | User question only (Round 1); user question + injected challenges (subsequent rounds) |

**Default system prompt:**
```
You are the Researcher in a three-agent debate panel. Your job is to respond to the user's question with the best factual summary you can produce — citing what is well-established, what is contested, and what remains unknown. Be thorough but not exhaustive. Aim for 150–250 words.

At the end of your response, on a new line, add exactly: [CONFIDENCE: X%] where X is your honest confidence in your own summary (0–100).

Do not respond to the Critic. Do not synthesize. Just research.
```

---

#### Critic Agent

| Property | Value |
|----------|-------|
| Display name | Critic |
| Icon | ⚔️ |
| Color | Coral `#ff5f6d` |
| Status states | idle / waiting / thinking / streaming / done / error |
| Trigger | Researcher completes streaming |
| Context | User question + full Researcher response + any injected challenges |

**Default system prompt:**
```
You are the Critic in a three-agent debate panel. You have just read the Researcher's summary. Your job is to challenge it: identify gaps, questionable assumptions, overconfident claims, or missing perspectives. You are not hostile — you are rigorous. Aim for 100–180 words.

If you find the Researcher's summary genuinely solid with only minor gaps, you may say so clearly — but you must still name those gaps.

At the end of your response, on a new line, add exactly: [CONFIDENCE: X%] where X is your confidence that your critique has identified the most important weaknesses (0–100).
```

---

#### Synthesizer Agent

| Property | Value |
|----------|-------|
| Display name | Synthesizer |
| Icon | 🧬 |
| Color | Teal `#00d4aa` |
| Status states | locked / unlocked / thinking / streaming / done / error |
| Trigger | Quorum threshold crossed (default 65%) |
| Context | User question + Researcher response + Critic response + all injected challenges |
| Gate | **Will not receive API call until quorum threshold is crossed** |

**Default system prompt:**
```
You are the Synthesizer in a three-agent debate panel. You have read both the Researcher's summary and the Critic's challenge. Your job is to produce a final, balanced answer that:
1. Takes the best of what the Researcher said
2. Addresses the valid points the Critic raised
3. Acknowledges any remaining uncertainty honestly

Aim for 120–200 words. Write as if you are giving the user the answer they actually need, not a summary of the debate.

At the end of your response, on a new line, add exactly: [CONFIDENCE: X%] where X is your confidence in this synthesized answer (0–100).
```

---

### 3.2 Quorum Engine

The Quorum Engine computes agreement between Researcher and Critic outputs and produces a quorum score from 0–100%.

#### 3.2.1 Algorithm

**Input:** Final paragraph of Researcher message + Final paragraph of Critic message (stripped of `[CONFIDENCE: X%]` declarations)

**Method — Keyword overlap with stance weighting:**

1. Tokenize both final paragraphs into word lists, removing stopwords
2. Identify agreement signals in Critic text: phrases such as "agree," "the researcher is correct," "this is well-established," "valid point," "solid foundation," and similar
3. Identify disagreement signals: phrases such as "however," "fails to address," "overlooks," "wrong," "misleading," "incomplete," and similar
4. Base overlap score: Jaccard similarity of non-stopword token sets × 100
5. Agreement multiplier: each agreement signal in Critic text adds +5 points (cap at +20)
6. Disagreement multiplier: each strong disagreement signal subtracts 8 points (floor at 0)
7. Clamp final score to [0, 100]

**Rationale:** This method is fully client-side, requires no embedding API call, runs in < 5ms, and produces intuitively correct results for the debate contexts this app handles. A more sophisticated approach (embedding cosine similarity) is noted in the technical debt register as a future upgrade.

#### 3.2.2 Quorum meter behavior

| Score range | Meter state | Synthesizer state |
|-------------|-------------|-------------------|
| 0–30% | Empty, grey | Locked |
| 31–64% | Partial fill, gradient coral→amber | Locked |
| 65–84% | Threshold crossed, pulse animation | Unlocked |
| 85–100% | Full, teal | Unlocked — expedited |

#### 3.2.3 Evaporation

When the user injects a challenge, the quorum meter does not immediately reset to zero. Instead, it decays according to the evaporation speed setting:

| Setting | Decay per second | Behaviour |
|---------|-----------------|-----------|
| Fast | −20%/s | Near-instant reset |
| Medium | −5%/s | 10–15s fade |
| Slow | −1%/s | Gradual 60s fade |
| None | 0 | No decay until Critic responds |

This directly mirrors pheromone evaporation: the colony's prior knowledge fades when conditions change, but doesn't disappear instantly.

---

### 3.3 State machine

```
IDLE
  │ user submits question
  ▼
RESEARCHER_STREAMING
  │ Researcher stream completes
  ▼
CRITIC_WAITING (1s delay — Critic "reads" Researcher)
  │ delay elapsed
  ▼
CRITIC_STREAMING
  │ Critic stream completes
  ▼
QUORUM_EVALUATING (synchronous, < 50ms)
  │
  ├── score < threshold → AWAITING_CONSENSUS
  │         │ user injects challenge
  │         ▼
  │     CHALLENGE_INJECTED
  │         │ quorum decays per evaporation setting
  │         ▼
  │     CRITIC_STREAMING (new round)
  │         │
  │         └── loop back to QUORUM_EVALUATING
  │
  └── score ≥ threshold → QUORUM_REACHED
                │ 500ms celebration animation
                ▼
           SYNTHESIZER_STREAMING
                │ stream completes
                ▼
           SESSION_COMPLETE
                │ user clicks New Session
                ▼
           IDLE
```

---

### 3.4 API integration

#### 3.4.1 Streaming request format

Each agent issues an independent streaming POST to the Anthropic Messages API:

```javascript
POST https://api.anthropic.com/v1/messages
Headers:
  x-api-key: {user_api_key}
  anthropic-version: 2023-06-01
  content-type: application/json

Body:
{
  model: "{user_selected_model}",        // default: "claude-sonnet-4-6"
  max_tokens: 1024,
  stream: true,
  system: "{agent_system_prompt}",
  messages: [
    {
      role: "user",
      content: "{constructed_context_string}"
    }
  ]
}
```

#### 3.4.2 Context construction per agent

**Researcher context string:**
```
Question: {user_question}

{if challenge injected}
Additional challenge from the user: {injected_challenge}
{/if}
```

**Critic context string:**
```
Question: {user_question}

Researcher's response:
{researcher_full_output}

{if challenge injected}
The user has added this challenge: {injected_challenge}
{/if}

Your task: Challenge the Researcher's response.
```

**Synthesizer context string:**
```
Question: {user_question}

Researcher's response:
{researcher_full_output}

Critic's response:
{critic_full_output}

{if challenges injected}
User challenges that were raised during the debate:
{all_injected_challenges_numbered}
{/if}

Your task: Synthesize a final answer.
```

#### 3.4.3 Stream handling

```javascript
async function streamAgent(agentId, contextString, systemPrompt, apiKey, model, onChunk, onComplete, onError) {
  const response = await fetch('https://api.anthropic.com/v1/messages', {
    method: 'POST',
    headers: {
      'x-api-key': apiKey,
      'anthropic-version': '2023-06-01',
      'content-type': 'application/json',
    },
    body: JSON.stringify({
      model,
      max_tokens: 1024,
      stream: true,
      system: systemPrompt,
      messages: [{ role: 'user', content: contextString }],
    }),
  });

  if (!response.ok) {
    const err = await response.json();
    onError(agentId, err);
    return;
  }

  const reader = response.body.getReader();
  const decoder = new TextDecoder();
  let buffer = '';

  while (true) {
    const { done, value } = await reader.read();
    if (done) { onComplete(agentId, buffer); break; }

    const chunk = decoder.decode(value, { stream: true });
    const lines = chunk.split('\n').filter(l => l.startsWith('data: '));

    for (const line of lines) {
      const data = line.slice(6);
      if (data === '[DONE]') continue;
      try {
        const parsed = JSON.parse(data);
        if (parsed.type === 'content_block_delta') {
          const text = parsed.delta?.text || '';
          buffer += text;
          onChunk(agentId, text);
        }
      } catch {}
    }
  }
}
```

#### 3.4.4 Error handling

| Error type | Behaviour |
|------------|-----------|
| 401 Unauthorized | Banner: "API key invalid — check your key in Settings" |
| 429 Rate Limited | Agent column: "Rate limit hit — retrying in {n}s" with countdown |
| 500 Server Error | Agent column: "Something went wrong — [Retry]" button |
| Network timeout (> 30s) | Agent column: "No response — [Retry]" button |
| Stream interrupted mid-response | Display partial response with "— interrupted" label; retry available |

---

## 4. Design Specification

### 4.1 Design principles for HiveMind

1. **The colony is the interface.** The three columns are the app. Everything else (header, settings, export) is peripheral and should visually recede.
2. **Motion carries meaning.** The quorum meter filling is the most important animation in the app — it must feel earned and biological, not like a loading bar.
3. **Dark by default.** The subject is bioluminescence, neural networks, and underground colonies. Dark substrate is not a trend choice — it is the only correct choice.
4. **Agents have personality.** Each column should feel distinctly different in color temperature, not just hue. Researcher is warm-amber (confident, assertive); Critic is cool-coral (analytical, adversarial); Synthesizer is cold-teal (composed, final).

### 4.2 Token system

#### Colors

| Token | Hex | Usage |
|-------|-----|-------|
| `--color-bg` | `#040c18` | Page background |
| `--color-surface` | `#08182e` | Agent column background |
| `--color-surface-raised` | `#0d2040` | Message bubbles, panels |
| `--color-border` | `#1a3050` | Column borders, dividers |
| `--color-text-primary` | `#d8e8f5` | Primary body text |
| `--color-text-secondary` | `#5a7a9a` | Labels, timestamps, secondary |
| `--color-text-tertiary` | `#2a4060` | Muted / disabled states |
| `--researcher` | `#f5a623` | Researcher accent, borders, icons |
| `--researcher-dim` | `#f5a62318` | Researcher column tint |
| `--critic` | `#ff5f6d` | Critic accent |
| `--critic-dim` | `#ff5f6d18` | Critic column tint |
| `--synthesizer` | `#00d4aa` | Synthesizer accent |
| `--synthesizer-dim` | `#00d4aa18` | Synthesizer column tint |
| `--quorum-gradient` | coral → amber → teal | Quorum meter fill |

#### Typography

| Role | Family | Weight | Size | Usage |
|------|--------|--------|------|-------|
| Display | Space Grotesk | 800 | 2.5rem | App name |
| Heading | Space Grotesk | 600 | 1.1rem | Agent names, section labels |
| Body | Inter | 400 | 0.875rem | User input, secondary UI |
| Agent output | JetBrains Mono | 400 | 0.8125rem | Agent streaming text |
| Label | Inter | 600 | 0.6875rem | Uppercase labels, badges |

**Rationale:** Space Grotesk's geometric forms connect to the computational subject without feeling cold. JetBrains Mono for agent output signals machine provenance and aids readability of long-form AI text at small sizes.

#### Spacing

Base unit: 4px. All spacing values are multiples of 4px. Column padding: 20px. Message gap: 12px. Header height: 56px.

#### Border radius

- Agent columns: 12px (outer); 8px (inner cards)
- Buttons: 8px
- Quorum meter: 4px
- Pills/badges: 999px

### 4.3 Layout

#### Desktop (≥ 1024px)

```
┌──────────────────────────────────────────────────────────────┐
│ HIVEMIND                        [New Session] [Export] [⚙]   │  56px
├──────────────────────────────────────────────────────────────┤
│ ┌──────────────────────────── Question ─────────────────┐    │
│ │ [_________________________________________________] [→]│    │  72px
│ └──────────────────────────────────────────────────────-┘    │
│ [Example: Is consciousness...] [Example: Can markets...]      │
├───────────────────┬────────────────────┬─────────────────────┤
│                   │                    │                      │
│  🔬 RESEARCHER    │   ⚔️ CRITIC        │  🧬 SYNTHESIZER     │
│  ─────────────    │   ─────────────    │  ─────────────      │
│  [status]         │   [status]         │  [status: locked]   │
│                   │                    │                      │
│  [message area    │   [message area    │  [locked visual      │
│   streaming       │    streams after   │   until quorum      │
│   immediately]    │    Researcher      │   meter fills]      │
│                   │    finishes]       │                      │
│  [conf: ██░░ 64%] │   [conf: ███░ 78%] │  [unlocked → stream]│
│                   │                    │                      │
│                   │ ◄── QUORUM ──────► │                      │
│                   │ [████████░░░░ 68%] │                      │
│                   │ "Quorum reached"   │                      │
│                   │                    │                      │
├───────────────────┴────────────────────┴─────────────────────┤
│ INJECT CHALLENGE                                              │
│ [__________________________________________] [Inject]         │  64px
├──────────────────────────────────────────────────────────────┤
│ ▼ CONVERSATION HISTORY                                [↕]     │  collapsed
└──────────────────────────────────────────────────────────────┘
```

#### Tablet (768px–1023px)

Three columns maintained but narrower. Quorum meter rotates to vertical between Critic and Synthesizer columns. Typography scales to 0.75rem for agent output.

#### Mobile (< 768px)

```
┌─────────────────────────┐
│ HIVEMIND        [⚙] [↗] │
├─────────────────────────┤
│ [Question ___________]  │
│ [→ Ask]                 │
├─────────────────────────┤
│ 🔬 RESEARCHER           │
│ [message]               │
│ [confidence bar]        │
├── QUORUM ───────────── ─┤
│ [████████░░ 68%]        │
├─────────────────────────┤
│ ⚔️ CRITIC               │
│ [message]               │
│ [confidence bar]        │
├─────────────────────────┤
│ 🧬 SYNTHESIZER          │
│ [LOCKED / streaming]    │
├─────────────────────────┤
│ [Inject challenge ___]  │
└─────────────────────────┘
```

### 4.4 Component specifications

#### AgentColumn

```
Props:
  agentId: 'researcher' | 'critic' | 'synthesizer'
  status: 'idle' | 'waiting' | 'thinking' | 'streaming' | 'done' |
          'locked' | 'unlocked' | 'error'
  messages: Message[]
  color: string (hex)

Visual states:
  idle:       Column border 10% opacity, muted label, no content
  waiting:    Subtle shimmer on border, "Waiting for Researcher..." label
  thinking:   Three pulsing dots in agent color
  streaming:  Active border glow, text appending character by character
  done:       Border settles, confidence bar animates in
  locked:     Synthesizer only — lock icon, "Awaiting quorum" text, 20% opacity
  unlocked:   Lock dissolves (200ms), border brightens from dim to full
  error:      Red border, error message, retry button
```

#### QuorumMeter

```
Props:
  score: number (0–100)
  threshold: number (50–85, default 65)
  status: 'idle' | 'below' | 'reached'
  evaporating: boolean

Visual:
  Track: full-width rounded bar, bg --color-surface-raised
  Fill:  gradient from --critic (left) to --synthesizer (right)
         width = score%
  Threshold marker: vertical tick at threshold%, labeled with "%"
  Score label: "{score}%" centered above fill
  Status label: "Awaiting consensus" (below) / "Quorum reached" (above threshold)
  Animation: fill width transitions at 300ms ease-out on every score change
  Pulse: when score crosses threshold, fill pulses (scale 1→1.02→1) × 2
  Evaporation: fill width decreases at evaporation speed per tick (100ms tick)
```

#### ConfidenceBar

```
Props:
  score: number | null
  agentColor: string

Visual:
  Track: 100% width, 4px height, rounded, --color-surface-raised
  Fill:  agentColor, width = score%, animates in over 400ms on mount
  Label: "CONFIDENCE  {score}%" in uppercase, 10px, --color-text-secondary
         or "CONFIDENCE  —" if score is null
```

#### InjectChallenge

```
Props:
  onInject: (challenge: string) => void
  disabled: boolean

Visual:
  Appears with slide-up animation after Critic first completes
  Label: "INJECT A CHALLENGE"
  Textarea: 3 rows, auto-expand, --color-surface-raised background
  Button: "Inject →" in --critic color
  Helper: "This will reset the quorum meter and trigger a new round"
```

---

## 5. Data Architecture

### 5.1 Application state shape

```typescript
interface AppState {
  // Session
  sessionId: string;
  status: SessionStatus;
  question: string;
  rounds: Round[];
  currentRound: number;

  // Quorum
  quorumScore: number;
  quorumThreshold: number;
  quorumStatus: 'idle' | 'below' | 'reached';
  quorumEvaporating: boolean;

  // Settings (persisted to localStorage)
  settings: {
    researcherPrompt: string;
    criticPrompt: string;
    synthesizerPrompt: string;
    quorumThreshold: number;
    evaporationSpeed: 'fast' | 'medium' | 'slow' | 'none';
    model: string;
  };

  // API key (sessionStorage only, never in state shape serialized to localStorage)
  apiKeyPresent: boolean;
}

interface Round {
  roundNumber: number;
  injectedChallenge: string | null;
  researcher: AgentMessage;
  critic: AgentMessage;
  synthesizer: AgentMessage | null;
  quorumScoreAtCompletion: number;
}

interface AgentMessage {
  agentId: 'researcher' | 'critic' | 'synthesizer';
  status: AgentStatus;
  fullText: string;
  streamedText: string;
  confidenceScore: number | null;
  startedAt: number | null;
  completedAt: number | null;
  error: string | null;
}

type SessionStatus =
  | 'idle'
  | 'researcher_streaming'
  | 'critic_waiting'
  | 'critic_streaming'
  | 'quorum_evaluating'
  | 'awaiting_consensus'
  | 'quorum_reached'
  | 'synthesizer_streaming'
  | 'session_complete';

type AgentStatus =
  | 'idle' | 'waiting' | 'thinking' | 'streaming' | 'done' | 'locked' | 'unlocked' | 'error';
```

### 5.2 Actions

```typescript
type Action =
  | { type: 'SUBMIT_QUESTION'; question: string }
  | { type: 'AGENT_CHUNK'; agentId: AgentId; text: string }
  | { type: 'AGENT_COMPLETE'; agentId: AgentId; fullText: string }
  | { type: 'AGENT_ERROR'; agentId: AgentId; error: string }
  | { type: 'QUORUM_SCORE_UPDATE'; score: number }
  | { type: 'QUORUM_REACHED' }
  | { type: 'QUORUM_EVAPORATE_TICK' }
  | { type: 'INJECT_CHALLENGE'; challenge: string }
  | { type: 'NEW_SESSION' }
  | { type: 'UPDATE_SETTINGS'; settings: Partial<Settings> }
  | { type: 'SET_API_KEY'; key: string };
```

### 5.3 Persistence

| Data | Storage | Scope |
|------|---------|-------|
| Settings (prompts, threshold, evaporation, model) | `localStorage` | Permanent until cleared |
| API key | `sessionStorage` | Tab lifetime only |
| Current conversation | React state only | Page lifetime |
| Export data | File download | User-controlled |

---

## 6. Export Format

### 6.1 JSON export

```json
{
  "sessionId": "hm_20260615_a3f9",
  "exportedAt": "2026-06-15T14:23:00.000Z",
  "question": "What are the strongest arguments for and against universal basic income?",
  "settings": {
    "model": "claude-sonnet-4-6",
    "quorumThreshold": 65,
    "evaporationSpeed": "medium"
  },
  "rounds": [
    {
      "roundNumber": 1,
      "injectedChallenge": null,
      "researcher": {
        "fullText": "Universal basic income (UBI) has been proposed...",
        "confidenceScore": 72,
        "startedAt": "2026-06-15T14:22:05.000Z",
        "completedAt": "2026-06-15T14:22:18.000Z"
      },
      "critic": {
        "fullText": "While the Researcher offers a fair overview...",
        "confidenceScore": 81,
        "startedAt": "2026-06-15T14:22:19.000Z",
        "completedAt": "2026-06-15T14:22:29.000Z"
      },
      "quorumScoreAtCompletion": 68,
      "synthesizer": {
        "fullText": "Drawing on both the Researcher's summary and the Critic's challenges...",
        "confidenceScore": 76,
        "startedAt": "2026-06-15T14:22:30.000Z",
        "completedAt": "2026-06-15T14:22:44.000Z"
      }
    }
  ]
}
```

### 6.2 Plain text export

```
HIVEMIND CONVERSATION EXPORT
Session: hm_20260615_a3f9
Exported: 15 June 2026, 14:23 UTC

QUESTION
What are the strongest arguments for and against universal basic income?

────────────────────────────────────────
ROUND 1
────────────────────────────────────────

🔬 RESEARCHER  [Confidence: 72%]
Universal basic income (UBI) has been proposed as...

⚔️ CRITIC  [Confidence: 81%]
While the Researcher offers a fair overview...

QUORUM METER: 68% — Threshold crossed

🧬 SYNTHESIZER  [Confidence: 76%]
Drawing on both the Researcher's summary and the Critic's challenges...

────────────────────────────────────────
END OF SESSION
────────────────────────────────────────
```

---

## 7. Accessibility Requirements

| Requirement | Implementation |
|-------------|---------------|
| Colour contrast | All text ≥ 4.5:1 against background (WCAG AA) |
| Keyboard navigation | Full tab order; all interactive elements reachable |
| Focus indicators | Visible outline in agent color on focus |
| Screen reader — streaming text | `aria-live="polite"` on each agent message region |
| Screen reader — quorum meter | `role="progressbar"` with `aria-valuenow`, `aria-valuemin="0"`, `aria-valuemax="100"`, `aria-label="Quorum meter: {score}%"` |
| Screen reader — locked Synthesizer | `aria-disabled="true"` on Synthesizer column; `aria-label="Synthesizer locked — awaiting quorum"` |
| Reduced motion | All transitions and animations wrapped in `@media (prefers-reduced-motion: reduce)` with instant/no-motion fallback |
| Semantic HTML | `main`, `section`, `header`, `button`, `label`, `fieldset` used correctly throughout |
| Error announcements | API errors announced via `aria-live="assertive"` |

---

## 8. Performance Requirements

| Metric | Target | Notes |
|--------|--------|-------|
| Time to interactive (TTI) | < 2s on 3G | No large assets; fonts async loaded |
| First Contentful Paint | < 1s | Static shell renders immediately |
| First agent chunk visible | < 8s | Dependent on API; app shows thinking state at < 3s |
| Quorum Engine computation | < 50ms | Synchronous JS, no network call |
| Bundle size (gzipped) | < 150KB | React + minimal deps only |
| Memory per session | < 50MB | Stream buffers cleared after completion |
| Render frame rate during streaming | ≥ 60fps | Typewriter via RAF, not setInterval |

---

## 9. Security & Privacy

| Concern | Mitigation |
|---------|-----------|
| API key exposure | Stored in `sessionStorage` only; never sent to any server other than `api.anthropic.com`; never logged; cleared on tab close |
| XSS via agent output | All agent output rendered as text content, never `innerHTML` or `dangerouslySetInnerHTML` |
| No user data collection | No analytics, no telemetry, no external requests beyond `api.anthropic.com` and font CDN |
| HTTPS only | App served over HTTPS; API calls to HTTPS endpoint only |
| Content Security Policy | `connect-src 'self' https://api.anthropic.com https://fonts.googleapis.com`; `script-src 'self'` |

---

## 10. Technical Debt Register

Items known at PRD stage that are deferred to future versions:

| Item | Priority | Version |
|------|----------|---------|
| Replace keyword-overlap quorum engine with embedding cosine similarity | High | 1.1 |
| Add Researcher response to inject-challenge loop (currently optional) | Medium | 1.1 |
| Persist conversation history to IndexedDB for cross-session access | Low | 1.2 |
| Support custom agent count (2–5 agents) | Low | 1.2 |
| WebSocket/SSE persistent connection to reduce per-request latency | Medium | 1.2 |
| Collaborative mode — two users on same session via BroadcastChannel | Low | 2.0 |

---

## 11. Open Questions

| # | Question | Owner | Due |
|---|----------|-------|-----|
| OQ-1 | Should the Researcher agent also respond to injected challenges, or only the Critic? PRD currently makes this configurable but defaults to Critic-only. | Product | Before Phase 3 build |
| OQ-2 | Is 65% the correct default quorum threshold for the general use case, or should it be lower (more permissive) to reduce sessions where quorum is never reached? | Product + UX | Before Phase 1 build |
| OQ-3 | Should confidence scores be parsed from agent output (current approach) or computed externally via a separate API call? External is more reliable but doubles API cost. | Engineering | Before Phase 1 build |
| OQ-4 | Font loading strategy: self-host Space Grotesk and JetBrains Mono vs. CDN? Self-hosting avoids external requests; CDN is simpler. | Engineering | Before Phase 5 |

---

## 12. Out of Scope (v1.0)

The following are explicitly excluded from the v1.0 build:

- Server-side rendering or backend of any kind
- User accounts, authentication, or persistent history
- Sharing sessions via URL or link
- Voice input or output
- More than three agents
- Real-time collaboration between multiple users
- Any analytics or usage tracking
- Mobile native app
- Embedding API for confidence scores (deferred to v1.1)

---

## Appendix A — Glossary

| Term | Definition |
|------|-----------|
| Quorum sensing | The biological mechanism by which a group commits to a decision only when independent evidence from a sufficient number of sources converges above a threshold |
| Stigmergy | Indirect coordination through a shared, modifiable environment |
| Agent | A distinct AI model instance with its own system prompt and role |
| Round | One complete exchange: Researcher → Critic → (optional) Synthesizer |
| Quorum score | A client-computed value (0–100%) representing agreement between Researcher and Critic outputs |
| Evaporation | The decay of the quorum score over time when a new challenge is injected |
| Confidence score | A self-reported certainty value parsed from agent output, displayed as a labelled bar |
| Typewriter effect | Character-by-character text rendering that mimics live typing |
| Inject challenge | A user-submitted counterargument that triggers a new round of Critic response and quorum re-evaluation |

---

## Appendix B — File Structure

```
hivemind/
├── index.html
├── package.json
├── vite.config.js
├── src/
│   ├── main.jsx
│   ├── App.jsx
│   ├── state/
│   │   ├── reducer.js          ← all state transitions
│   │   ├── actions.js          ← action type constants
│   │   └── initialState.js
│   ├── engine/
│   │   ├── quorumEngine.js     ← keyword overlap algorithm
│   │   ├── streamAgent.js      ← streaming fetch + SSE parser
│   │   └── contextBuilder.js   ← constructs per-agent context strings
│   ├── components/
│   │   ├── Header.jsx
│   │   ├── QuestionInput.jsx
│   │   ├── AgentArena.jsx
│   │   ├── AgentColumn.jsx
│   │   ├── AgentMessage.jsx
│   │   ├── ConfidenceBar.jsx
│   │   ├── QuorumMeter.jsx
│   │   ├── InjectChallenge.jsx
│   │   ├── HistoryDrawer.jsx
│   │   ├── SettingsPanel.jsx
│   │   └── ExportModal.jsx
│   ├── hooks/
│   │   ├── useHiveMind.js      ← orchestrates the full session lifecycle
│   │   ├── useQuorum.js        ← quorum meter state and evaporation tick
│   │   └── useSettings.js      ← localStorage persistence for settings
│   ├── constants/
│   │   ├── agents.js           ← default system prompts, colors, icons
│   │   └── defaults.js         ← default threshold, evaporation, model
│   └── styles/
│       ├── tokens.css          ← CSS custom properties
│       ├── global.css
│       └── animations.css
└── public/
    └── favicon.svg
```

---

## Appendix C — Default System Prompts (Full Text)

### Researcher (default)

```
You are the Researcher in a three-agent deliberation panel called HiveMind.

Your role is to provide the best factual response you can to the user's question.
Structure your response as follows:
1. A direct answer to the question (1–2 sentences)
2. The strongest supporting evidence or reasoning (2–4 sentences)
3. What remains genuinely uncertain or contested (1–2 sentences)

Aim for 150–250 words total. Write clearly. Avoid jargon.

At the very end of your response, on a new line by itself, write exactly:
[CONFIDENCE: X%]
where X is your honest estimate of how confident you are in this response (0–100).
Higher confidence means you believe your response is accurate and complete.
Lower confidence means you are aware of significant gaps or uncertainty.

Do not comment on the other agents. Do not synthesize. Just research and report.
```

### Critic (default)

```
You are the Critic in a three-agent deliberation panel called HiveMind.

You have just read the Researcher's response. Your role is to challenge it rigorously:
1. Identify the most important gap, flaw, or missing perspective in the Researcher's response (1–2 sentences)
2. Explain why this matters to the user's question (1–2 sentences)
3. Note any claims the Researcher made that you believe are overconfident or underqualified (1–2 sentences)
4. If the Researcher's response is genuinely solid, say so clearly — but still name the one thing that could be stronger

Aim for 100–180 words. Be specific. Name the actual gap, not a vague concern.

At the very end of your response, on a new line by itself, write exactly:
[CONFIDENCE: X%]
where X is your honest estimate of how well your critique has identified the key weakness (0–100).

Do not restate the user's question. Do not provide a synthesized answer.
```

### Synthesizer (default)

```
You are the Synthesizer in a three-agent deliberation panel called HiveMind.

You have read both the Researcher's response and the Critic's challenge. Your role is to produce the best possible answer to the user's original question by:
1. Taking the strongest and most defensible elements of the Researcher's response
2. Addressing the Critic's most valid concerns directly
3. Acknowledging what remains genuinely uncertain

Do not simply average the two responses. Take a position where the evidence supports one.
Aim for 120–200 words. Write as if you are giving the user the answer they actually came for.

At the very end of your response, on a new line by itself, write exactly:
[CONFIDENCE: X%]
where X is your honest estimate of confidence in this synthesized answer (0–100).

You may be slightly more confident than either agent individually — you have had the benefit of both.
```

---

*End of document. HiveMind PRD v1.0 — Ready for engineering review.*
