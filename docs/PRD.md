# PRD: Consumer-Controlled Cross-AI Memory Layer (Hackathon MVP)


```mermaid

flowchart LR

    U[User]
    B[Browser]

    subgraph EXT[Chrome Extension]
        CS[Content Script]
        W[Floating Widget and Popup UI]
        T[Memory Toggle and Incognito Toggle]
        AD[Site Adapters]
        INJ[Prompt Injector]
        OBS[Response Observer]
        SW[Background Service Worker]
        LS[Local Extension Settings]
    end

    subgraph SITES[AI Chat Websites]
        CG[ChatGPT Web]
        CL[Claude Web]
        MI[Mistral Web optional]
    end

    subgraph API[Backend API on Azure Function]
        MOUNT[Get Mount Bundle]
        EXTRACT[Extract Durable Facts]
        MERGE[Merge and Dedupe]
        FILTER[Filter by Visibility and Expiry]
        FACTS[Fact Update API]
    end

    subgraph DATA[Data Layer]
        COSMOS[Cosmos DB Memory Facts]
        EVENTS[Memory Activity Feed]
    end

    subgraph LLM[Fact Extraction Model]
        AOAI[Azure OpenAI or other LLM]
    end

    U --> B
    B --> CS

    CS --> W
    W --> T
    T --> LS
    CS --> AD
    CS --> SW

    AD --> INJ
    AD --> OBS

    INJ --> MOUNT
    MOUNT --> FILTER
    FILTER --> COSMOS
    MOUNT --> CS

    T --> INJ

    INJ --> CG
    INJ --> CL
    INJ --> MI

    CG --> OBS
    CL --> OBS
    MI --> OBS

    OBS --> EXTRACT
    T --> EXTRACT

    EXTRACT --> AOAI
    AOAI --> EXTRACT

    EXTRACT --> MERGE
    MERGE --> COSMOS
    MERGE --> EVENTS
    MERGE --> CS

    W --> FACTS
    FACTS --> COSMOS

    CS --> U
```

## 1) Product Summary

### Product concept

A browser extension plus lightweight backend that gives users a portable AI memory layer they control.

The extension works on AI chat websites (initially ChatGPT and Claude, with optional Mistral), and does two things:

1. **Memory mount (read path)**
   Before the user sends a message, the extension injects a compact, relevant memory bundle into the prompt context.

2. **Memory write-back (write path)**
   After the AI responds, the extension sends recent conversation turns to a backend that extracts durable user facts and updates the shared memory store.

### What makes it novel

The novelty is not agent memory itself. The novelty is:

* Consumer-managed memory UI
* Cross-site continuity (ChatGPT to Claude)
* Memory that updates from chat naturally
* User controls for private / temporary / incognito behavior

### Demo promise

A fact learned in ChatGPT can affect Claude responses later, without manually retyping it.

---

## 2) Hackathon Context and Constraints

### Constraints

* Solo builder
* 3 hour hackathon build window
* Technical audience
* Goal is to win with a compelling live demo, not production completeness
* No MCP required
* No deep integrations required
* Real websites preferred (ChatGPT and Claude)
* Azure should be quietly used in backend, no Azure-heavy pitch

### Design principle

Optimize for the "wow moment" and reliability over architecture purity.

---

## 3) Problem Statement

AI tools are siloed. Users must repeatedly explain the same facts, preferences, constraints, and goals across different AI systems.

Current memory features are mostly:

* Vendor-scoped
* Opaque
* Hard to inspect
* Hard to control
* Not portable

Users need a way to manage what AI knows about them and carry that memory across systems.

---

## 4) Vision Statement (Hackathon Version)

Build a user-controlled continuity layer for AI conversations that:

* Works across ChatGPT and Claude via browser extension
* Learns durable facts from ongoing chats
* Lets users control what is shared and when
* Demonstrates cross-model continuity in a live demo

---

## 5) Goals and Non-Goals

### MVP Goals (must have)

1. Inject memory into ChatGPT prompt flow
2. Inject memory into Claude prompt flow
3. Automatically extract durable facts from chat and persist them
4. Reuse memory learned on one platform in another platform
5. Basic user controls:

   * Memory ON/OFF
   * Incognito ON/OFF (no write-back)
   * Private facts excluded from sharing
6. Simple memory viewer UI (extension popup or small web panel)
7. Live demo reliability

### Nice to have (if time)

1. Per-fact visibility (ChatGPT only / Claude only / all)
2. Memory inbox for review of suggested facts
3. Sensitivity classification (low/high)
4. Temporary facts (TTL)
5. Relevance filtering by prompt intent
6. Mistral support

### Non-Goals (explicitly out of scope)

* Production-grade security or encryption claims
* Full identity and auth system
* Full conflict resolution engine
* Perfect fact extraction accuracy
* Vendor API integrations for ChatGPT / Claude website internal memory
* MCP server support
* Deep analytics
* Multi-user support

---

## 6) Target User and Persona

### Primary demo user

A consumer who uses multiple AI chat tools and wants consistent personalized help without repeating themselves.

### Demo persona (recommended)

Use yourself as the persona:

* Vegan
* Recovering from knee injury
* Prefers morning workouts
* Going out to dinner with friends Saturday night
* Wants nutrition + rehab + social flexibility guidance

This gives strong contrast between generic and personalized answers.

---

## 7) Core User Stories

### Story 1: Mount memory on ChatGPT

As a user, I want to turn memory ON while using ChatGPT so the AI can give personalized answers using my stored preferences and constraints.

### Story 2: Learn from conversation automatically

As a user, I want the system to learn durable facts from the conversation automatically so I do not need to manually enter everything in a settings UI.

### Story 3: Carry memory to Claude

As a user, I want Claude to be aware of relevant facts learned in ChatGPT so I get continuity across platforms.

### Story 4: Control sharing

As a user, I want to pause memory updates (incognito) and keep some facts private so I control what different AIs know.

---

## 8) Demo Experience (Product Flow)

## A. ChatGPT without memory

1. Open ChatGPT website
2. Extension widget visible with Memory OFF
3. Ask nutrition / rehab question
4. Response is generic and likely wrong for user constraints

## B. ChatGPT learns facts

1. Continue chatting with details:

   * vegan
   * knee rehab
   * mornings
   * dinner with friends Saturday
2. Extension captures turns
3. Backend extracts durable facts
4. Extension shows toasts or activity feed:

   * Learned: vegan diet
   * Learned: knee rehab constraint
   * Learned: prefers morning workouts
5. Memory viewer shows updated facts

## C. ChatGPT with memory mounted

1. Toggle Memory ON
2. Ask same or related question
3. Extension injects memory context
4. Response becomes personalized

## D. Claude continuity moment

1. Open Claude website
2. Ask question that depends on prior facts
3. Extension injects same memory
4. Claude answers with awareness of facts learned in ChatGPT
5. "Wow" moment achieved

## E. Permission / control moment (if time)

1. Mark a fact private or turn on Incognito
2. Show that subsequent messages do not update memory or do not share certain facts

---

## 9) Product Scope and Deliverables

### Deliverable 1: Browser extension (Chrome, Manifest V3)

Capabilities:

* Content script on ChatGPT and Claude pages
* Floating widget (small UI)
* Detect user send action
* Fetch memory from backend
* Inject memory into outgoing prompt
* Observe assistant responses
* Send recent turns to backend for extraction
* Show memory update feedback (toast / badge)
* Popup UI for toggles and memory list

### Deliverable 2: Backend API (Node or Python)

Capabilities:

* Store memory facts
* Retrieve filtered memory
* Extract facts from conversation via LLM API
* Merge / dedupe facts
* Return memory delta

### Deliverable 3: Database

* Cosmos DB (or fallback local JSON / SQLite if time pressure)
* Stores facts with metadata

### Deliverable 4: Simple memory viewer

Can be:

* Extension popup only (preferred for speed)
* Minimal hosted page (optional)

---

## 10) Functional Requirements

## 10.1 Extension: Site Support

### Must support

* ChatGPT web UI
* Claude web UI

### Optional support

* Mistral web UI

### Requirement

Extension must detect current site and apply site-specific selectors / handlers.

---

## 10.2 Memory Mount (Prompt Injection)

### Behavior

When user clicks Send on supported sites and Memory is ON:

1. Read the user's raw prompt text
2. Request filtered memory bundle from backend
3. Construct augmented prompt
4. Replace outgoing prompt with augmented prompt
5. Send message normally

### Augmented prompt format (MVP)

Use a compact wrapper that is readable and reliable.

Example structure:

* Instruction that memory is user-controlled persistent profile
* Memory facts (bullet list or JSON)
* Guidance to use only when relevant
* Original user message

This should be hidden from user if possible, but okay if visible for hackathon as long as UX is smooth.

### Requirement

Injection should preserve original user intent and not significantly alter the site send behavior.

---

## 10.3 Memory Write-Back (Conversation Learning)

### Behavior

After AI response completes (or partially completes if easier):

1. Capture recent turns (minimum last user turn plus assistant turn, ideally last 2 to 4 turns)
2. Send to backend `/extract`
3. Backend returns suggested durable facts and memory delta
4. Extension updates UI badge / activity feed
5. Backend persists merged memory (or extension calls `/merge` explicitly)

### Requirement

Extraction should focus on durable user facts, not transient content.

### Examples of durable facts

* Diet preference (vegan)
* Injury status (recovering knee injury)
* Preferred workout time (morning)
* Upcoming social event constraint (dinner Saturday, temporary)
* Communication style preference (concise)

### Examples of non-durable facts (should ignore)

* One-off arithmetic
* Random trivia asked
* Assistant opinions
* Prompt phrasing artifacts

---

## 10.4 Memory Controls

### Must have controls

1. **Memory ON/OFF**

   * OFF means no memory injection
   * Write-back behavior can still occur or not, but recommended:

     * OFF stops injection only
     * Incognito handles write-back pause

2. **Incognito ON/OFF**

   * ON means do not write new facts from conversation
   * ON can still allow reading memory if Memory ON is enabled (or optionally disable both)
   * Recommended behavior for clarity:

     * Incognito ON = no write-back, no learning
     * Memory read still allowed if Memory ON is enabled

3. **Private fact**

   * Private facts are stored but excluded from sharing to external AI sites

### Nice to have controls

* Fact-specific visibility: all / chatgpt / claude / private
* Temporary fact toggle (expires automatically)

---

## 10.5 Memory Viewer UI

### Must have fields shown per fact

* Fact text
* Type/category
* Source (user_entered or chat-derived)
* Visibility (all/private or allowlist)
* Timestamp (relative is fine)
* Confidence (optional visual chip)

### Actions (minimum)

* Delete fact
* Toggle private/public (if time)

### Optional

* Edit fact text
* Mark temporary
* Pin / lock fact

---

## 10.6 Permissions and Filtering (MVP)

### Filtering rules (MVP)

When mounting memory into a specific site:

* Include facts with visibility = `all`
* Include facts with visibility = `allowlist` and current site/provider allowed
* Exclude facts with visibility = `private`
* Exclude expired facts
* Exclude low confidence facts below threshold (optional if easy)

### Sensitivity

Optional in MVP. If included:

* Auto-extracted facts default to `private` when sensitivity = high
* Otherwise default to `all`

If no sensitivity classifier is built, use simpler rule:

* All chat-derived facts default to `all`
* Provide quick manual private toggle in UI

---

## 10.7 Temporary / Time-aware Memory (Nice to Have)

### Use case

"Dinner with friends Saturday night" should influence near-term advice but not persist forever.

### MVP implementation

Facts can have optional `expiresAt`. Expired facts are not mounted.

### If no TTL support

Mark such facts as type `temporary` and keep them visible but lower priority.

---

## 10.8 Error Handling

### Must handle gracefully

* Backend unavailable
* LLM extraction fails
* Cosmos unavailable
* Site selectors break
* Prompt injection fails

### User behavior on failure

* Chat should still send normally
* Show small error status in widget
* Do not block conversation

---

## 11) Non-Functional Requirements (Hackathon Level)

### Performance

* Injection latency target: under 500ms added before send (best effort)
* Extraction latency can be async after response, target under 3s for visible update

### Reliability

* Core demo path should work on one browser profile and stable page load
* If site DOM changes mid-demo, extension should fail open (chat still works)

### Security / Privacy (truthful only)

Allowed claims:

* User-controlled sharing
* Explicit private facts
* Incognito mode pauses learning
* Memory stored on your backend (Azure + Cosmos)

Do not claim:

* End-to-end encryption
* Zero knowledge
* Formal compliance

---

## 12) UX Requirements

## 12.1 Floating Widget (Content Script Overlay)

Small overlay in bottom-right (or top-right) with:

* Product name + status dot
* Memory ON/OFF toggle
* Incognito ON/OFF toggle
* Learned count badge
* View Memory button

### Visual states

* Memory ON: green or highlighted
* Incognito ON: muted or purple chip
* Backend error: warning icon
* Learning in progress: spinner

### UX rule

Overlay must not obstruct site send button or chat input.

---

## 12.2 Popup UI (Extension Popup)

Sections:

1. Current site and status
2. Toggles (Memory, Incognito)
3. Memory activity feed (last few learned facts)
4. Memory facts list (top 10)
5. Quick actions:

   * delete
   * private/public toggle

Optional:

* Add fact manually (simple input field)

---

## 12.3 Memory Activity Feed (High Value)

Show toasts or feed items like:

* Learned: Vegan diet
* Learned: Recovering from knee injury
* Updated: Dinner plan is temporary

This makes the memory feel alive.

---

## 13) Technical Architecture

## 13.1 High-Level Architecture

### Frontend layer

Chrome extension (Manifest V3)

* Content scripts on chat sites
* Service worker background script
* Popup UI
* Storage for settings and session status

### Backend layer

API server (Azure Function preferred)
Endpoints for:

* get memory
* extract facts
* merge facts
* list/update/delete facts

### Data layer

Cosmos DB

* Single collection for memory facts (per demo user)
* Optional collection for memory events

### LLM extraction layer

Any available LLM API (Azure OpenAI preferred quietly)

* Used only for fact extraction
* Structured JSON output required

---

## 13.2 Extension Responsibilities

### Content script

* Detect supported page
* Attach widget overlay
* Read prompt input text
* Intercept send action
* Replace input with injected prompt
* Observe conversation DOM for assistant response completion
* Send conversation snippets to backend

### Background/service worker

* Manage backend API calls if preferred
* Persist extension settings
* Route messages between popup and content scripts

### Popup

* Display current toggles and memory
* Trigger refresh
* Fact actions

---

## 13.3 Provider / Site Adapters (Important for speed)

Use a simple adapter pattern with per-site config:

Each adapter defines:

* `providerId` (`chatgpt`, `claude`, optional `mistral`)
* input selector(s)
* send button selector(s)
* message container selectors
* assistant message selectors
* user message selectors
* response completion heuristic

This keeps site-specific DOM hacks isolated.

---

## 14) Data Model (MVP)

## 14.1 MemoryFact object

```json
{
  "id": "fact_uuid",
  "userId": "demo_user",
  "text": "User is vegan.",
  "type": "preference",
  "category": "nutrition",
  "source": "chatgpt_chat_001",
  "sourceType": "chat_derived",
  "providerLearnedFrom": "chatgpt",
  "visibility": "all",
  "allowedProviders": [],
  "sensitivity": "low",
  "confidence": 0.88,
  "isTemporary": false,
  "expiresAt": null,
  "status": "active",
  "version": 1,
  "createdAt": "ISO_TIMESTAMP",
  "updatedAt": "ISO_TIMESTAMP"
}
```

### Required fields for MVP

* `id`
* `text`
* `type` or `category`
* `sourceType`
* `providerLearnedFrom`
* `visibility`
* `confidence`
* `createdAt`
* `updatedAt`

### Simplifications allowed

* Hardcode `userId = demo_user`
* Skip `allowedProviders` until permissions per-provider are implemented
* Skip `version` if time is tight

---

## 14.2 MemorySettings object (extension + backend)

```json
{
  "userId": "demo_user",
  "memoryEnabled": true,
  "incognitoMode": false,
  "defaultVisibilityForChatDerived": "all",
  "privateByDefault": false,
  "updatedAt": "ISO_TIMESTAMP"
}
```

Store locally in extension and optionally mirror in backend.

---

## 14.3 MemoryEvent object (optional but great for demo)

Used for activity feed.

```json
{
  "id": "event_uuid",
  "userId": "demo_user",
  "type": "fact_added",
  "factId": "fact_uuid",
  "message": "Learned: User is vegan.",
  "provider": "chatgpt",
  "createdAt": "ISO_TIMESTAMP"
}
```

If time is short, generate feed in frontend from extract response without persistent events.

---

## 15) API Specification (MVP)

Base URL: your backend (Azure Function)

## 15.1 GET /memory

Returns all active memory facts for display.

### Query params (optional)

* `provider=chatgpt|claude`
* `forMount=true|false`
* `q=...` (optional later)

### Behavior

If `forMount=true`, apply filtering rules and return mount-ready subset.

### Response

```json
{
  "facts": [...],
  "summary": {
    "count": 8,
    "provider": "chatgpt"
  }
}
```

---

## 15.2 POST /memory/extract

Extract durable facts from recent conversation.

### Request

```json
{
  "userId": "demo_user",
  "provider": "chatgpt",
  "conversation": [
    {"role": "user", "text": "I injured my knee last year and I'm vegan."},
    {"role": "assistant", "text": "Thanks, I can adjust your plan..."}
  ],
  "settings": {
    "incognitoMode": false
  }
}
```

### Behavior

* If incognitoMode = true, return no changes
* Call extraction LLM
* Return structured fact candidates (not necessarily persisted yet if using separate merge)

### Response

```json
{
  "candidates": [
    {
      "text": "User is vegan.",
      "type": "preference",
      "category": "nutrition",
      "confidence": 0.95,
      "sensitivity": "low",
      "isTemporary": false
    },
    {
      "text": "User is recovering from a knee injury.",
      "type": "constraint",
      "category": "fitness_rehab",
      "confidence": 0.92,
      "sensitivity": "low",
      "isTemporary": false
    }
  ]
}
```

---

## 15.3 POST /memory/merge

Merge extracted facts into store and return delta.

### Request

```json
{
  "userId": "demo_user",
  "provider": "chatgpt",
  "candidates": [...],
  "defaultVisibility": "all"
}
```

### Behavior

* Deduplicate similar facts
* Update confidence / timestamps
* Create new facts if needed
* Return added/updated facts for UI feedback

### Response

```json
{
  "added": [...],
  "updated": [...],
  "ignored": [...],
  "memoryCount": 10
}
```

---

## 15.4 PATCH /memory/:id

Update fact visibility or text (optional but very useful).

### Supported fields

* `visibility`
* `text`
* `isTemporary`
* `expiresAt`
* `status` (soft delete)

### Response

Updated fact.

---

## 15.5 DELETE /memory/:id

Delete fact (optional, can be PATCH status deleted instead).

---

## 15.6 GET /memory/mount-bundle

Optional convenience endpoint that returns compact mount-ready prompt payload.

### Query params

* `provider`
* `userMessage` (optional for relevance filtering)

### Response

```json
{
  "bundle": {
    "facts": [
      "User is vegan.",
      "User is recovering from a knee injury.",
      "User prefers morning workouts."
    ],
    "metadata": {
      "count": 3,
      "provider": "claude"
    }
  }
}
```

If time is short, use `GET /memory?forMount=true` and format in extension.

---

## 16) Prompt Design

## 16.1 Prompt Injection Template (Mount)

The extension uses this template when Memory ON is enabled.

### Requirements

* Short
* Clear
* Provider-neutral
* Instructs relevance
* Avoids over-constraining model

### Template (MVP)

* Introduce memory as user-controlled profile
* Tell assistant to use only when relevant
* Tell assistant to prefer recent explicit user request over memory if conflicts
* Include bullet facts
* Append original user message

This can be implemented as plain text. JSON can work too, but bullets are often more robust for website chat UIs.

### Conflict rule (important)

If current message conflicts with memory, current message wins for this response. Optional write-back can later update memory.

---

## 16.2 Fact Extraction Prompt (Write-Back)

Backend LLM prompt should:

* Extract only durable user facts
* Ignore assistant content unless it restates user facts
* Ignore transient requests
* Assign category, confidence, temporary flag
* Output strict JSON

### Extraction heuristics

Prefer facts about:

* preferences
* constraints
* long-term goals
* recurring routines
* diet
* injury / rehab
* timing preferences
* upcoming events that affect planning (temporary)

Ignore facts about:

* random questions
* one-time calculations
* generic opinions
* assistant suggestions not accepted by user

### Sensitivity heuristic (optional)

* Employment details, personal identifiers, medical details can be `high`
* Diet and workout preferences usually `low`

If sensitivity classification adds risk, skip it and default to low.

---

## 17) Merge and Dedup Logic (MVP)

## 17.1 Dedup strategy (simple)

Normalize text and compare by:

* category + semantic similarity (optional)
* or category + keyword overlap (fast)
* or exact text match after normalization

### Recommended quick approach

Use LLM-assisted extraction to output canonical phrasing, then do:

* lowercased exact match on canonical `text`
* plus category match

This is enough for a hackathon.

## 17.2 Update strategy

If duplicate found:

* increase confidence slightly (cap at 0.99)
* update `updatedAt`
* update `providerLearnedFrom` or append source info (optional)

If conflict detected (same category but contradictory):

* create new fact and mark old as `superseded` (optional)
* or keep latest only (simplest)

### Hackathon simplification

Keep latest and overwrite if obvious contradiction is detected by keyword pair:

* "vegan" vs "not vegan"
* "injury recovered" vs "injured"
  If not obvious, just store both and let demo avoid contradiction cases.

---

## 18) Provider / Site Integration Details (Browser DOM Level)

## 18.1 Integration model

This is not a native ChatGPT or Claude integration.
It is a user-side browser augmentation.

### Content script capabilities

* Read chat input text
* Write chat input text
* Trigger send click
* Read visible conversation messages

### Interception strategy (MVP)

Do not try to intercept network traffic.
Do not patch internal JS runtime.
Just use DOM-level input manipulation and event simulation.

### Send flow

1. User clicks send (or presses Enter)
2. Extension intercepts before send if possible, or wraps by replacing input text on submit
3. Injects memory text
4. Lets site send proceed

If intercepting Enter is messy, support send-button click first and mention keyboard support as best effort.

---

## 18.2 Response capture heuristic

Response completion is site-specific and can be messy.

### MVP acceptable behavior

Trigger write-back when:

* A new assistant message node appears, then
* no DOM changes in assistant area for X ms (example 1200 to 2000ms)

### Fallback

Allow manual "Sync Memory" button in widget. This can save demo if auto detection is flaky.

This is a very smart fallback and should be included if possible.

---

## 19) Permissions and Privacy Model (MVP and Stretch)

## 19.1 MVP permissions

Per-fact `visibility`:

* `all`
* `private`

Filtering:

* `all` is shared to mounted providers
* `private` stays in store only, never injected

This is enough to tell the permissions story.

## 19.2 Stretch permissions

Per-fact allowlist:

* `allowlist` + `allowedProviders: ["chatgpt"]`

This enables the strong demo:
"Claude does not know this because I restricted it."

Implement only if time remains after core continuity works.

## 19.3 Incognito mode

When ON:

* Do not call `/memory/extract` and `/memory/merge`
* Existing memory can still be mounted (or not, depending UX choice)

Recommended behavior:

* Incognito pauses learning only
* Memory mount remains controllable via Memory ON/OFF

This gives the user two independent controls.

---

## 20) Success Metrics for Hackathon

### Demo success criteria (primary)

1. ChatGPT gives generic response without memory
2. ChatGPT conversation leads to at least 3 learned facts
3. Memory viewer shows learned facts
4. ChatGPT response improves with memory ON
5. Claude uses facts learned from ChatGPT
6. Incognito or private toggle visibly changes behavior (if implemented)

### Technical success criteria (secondary)

* Extension works on live sites in a clean browser profile
* Backend responds under reasonable latency
* No crashes during demo path

---

## 21) Risks and Mitigations

## Risk 1: DOM selectors break / site UI changes

### Mitigation

* Build for current UI only
* Use robust selector fallbacks
* Add manual "Mount Memory" and "Sync Memory" buttons as fallback
* Demo in pre-tested browser session

## Risk 2: Auto response completion detection is flaky

### Mitigation

* Use debounced DOM mutation observer
* Add manual sync button
* Capture last visible user + assistant turns only

## Risk 3: Prompt injection becomes too long / degrades responses

### Mitigation

* Cap mounted facts (top 5 to 10)
* Prefer short canonical facts
* Keep template compact

## Risk 4: Extraction stores junk

### Mitigation

* Aggressive extraction prompt
* Restrict categories
* Confidence threshold (ignore below 0.65)
* Manual delete in memory UI

## Risk 5: Backend or LLM latency slows demo

### Mitigation

* Async write-back after response
* Show "Learning..." spinner
* Demo core continuity with pre-seeded memory if needed as backup

## Risk 6: Claude / ChatGPT terms or login flow friction

### Mitigation

* Log in before demo
* Keep tabs open and ready
* Disable unnecessary extensions
* Use one browser profile dedicated to demo

---

## 22) Implementation Notes for Cursor (Important)

This section is written so Cursor can help scaffold quickly.

## 22.1 Recommended Stack (fast path)

### Extension

* Plain TypeScript or JavaScript
* Manifest V3
* Content scripts + popup
* Minimal CSS

### Backend

Pick one:

* Node + Express (fast local)
* Node + Azure Functions (if comfortable)
* Python + FastAPI (also fine)

### DB

* Cosmos DB if you can wire quickly
* Fallback local JSON file / SQLite for demo reliability (quietly mention Cosmos planned or partially used)
* If Cosmos is used, keep one container, simple partition key

### LLM extraction

* Azure OpenAI if already available
* Any LLM API you can call reliably

Important: The winning moment is continuity, not Azure purity.

---

## 22.2 Suggested Repo Structure

### Extension repo

* `manifest.json`
* `src/content/`

  * `siteAdapters/`

    * `chatgpt.ts`
    * `claude.ts`
    * `index.ts`
  * `injector.ts`
  * `observer.ts`
  * `widget.ts`
  * `apiClient.ts`
  * `content.ts`
* `src/popup/`

  * `popup.html`
  * `popup.ts`
  * `popup.css`
* `src/background/`

  * `background.ts`
* `src/shared/`

  * `types.ts`
  * `constants.ts`

### Backend repo

* `src/server.ts` or `main.py`
* `src/routes/`

  * `memory.ts`
* `src/services/`

  * `extractor.ts`
  * `memoryStore.ts`
  * `merge.ts`
* `src/types.ts`
* `src/prompts.ts`

---

## 22.3 Suggested Build Order (for Cursor execution)

This is not the final timeline plan, but it helps Cursor prioritize.

1. Backend with in-memory store and endpoints working
2. Extension popup with toggles and memory list (mocked)
3. ChatGPT content script:

   * detect input
   * inject prompt
   * manual sync button
4. Write-back extraction hook (manual trigger okay)
5. Auto DOM observer for assistant response
6. Claude adapter
7. Private toggle
8. Incognito mode
9. Polish widget/toasts

If Cosmos slows you down, finish with in-memory store first, then switch backend storage later.

---

## 23) QA / Test Plan (Hackathon Practical)

### Pre-demo test checklist

* ChatGPT injection works with Memory ON
* Memory OFF sends raw prompt
* Extraction returns facts after a conversation turn
* Memory viewer updates
* Claude injection works
* Cross-site continuity verified
* Incognito stops write-back
* Private fact excluded from mount
* Backend error does not break chat sending

### Test prompts

Use consistent prompts to ensure contrast.

#### Generic failure prompt

"Help me create a 4-week nutrition and rehab-friendly workout plan."

#### Fact-learning prompts

* "I am vegan."
* "I am recovering from a knee injury."
* "I prefer morning workouts."
* "I have dinner with friends Saturday night."

#### Cross-site continuity prompt (Claude)

"What is my biggest constraint for this plan and how should dinner fit in?"

---

## 24) Demo Readiness Requirements

### Must prep before stage

* Logged into ChatGPT and Claude
* Extension installed and pinned
* Backend running and tested
* Browser tabs pre-opened
* Memory store clear at start (or intentionally pre-seeded backup profile)
* Backup plan:

  * Manual sync button
  * Pre-seeded facts if auto extraction fails live

### Backup demo strategy (if write-back breaks live)

Still win by showing:

* Manual "Save to Memory" from extracted suggestions
* Cross-site continuity works
* Incognito / private controls work

---

## 25) Naming (Temporary)

Use a short, memorable name in UI. Recommended for this demo:

### Preferred

**Nexis**

Why:

* Feels like connection / continuity
* Short and technical
* Consumer friendly enough
* Not tied to a specific vendor

### Alternatives

* Memora
* Syntra
* Axium

Do not spend more than 5 minutes on naming during build.

---

## 26) Acceptance Criteria (Final MVP)

The project is "done enough" when all of the following are true:

1. A Chrome extension runs on ChatGPT and Claude.
2. User can toggle Memory ON/OFF.
3. Extension injects memory context into outgoing prompts when Memory ON.
4. Extension can capture conversation turns and send them to backend.
5. Backend extracts at least 3 durable facts from a natural chat.
6. Memory store persists facts across sites in same demo session.
7. Claude can answer using facts learned from ChatGPT.
8. User can toggle Incognito to stop memory updates.
9. User can mark at least one fact private (or private is supported in data + hidden from mount).
10. Demo can be executed end-to-end reliably in under 4 minutes.

---

## 27) Future Vision (Mention only if asked)

Not required for MVP, but safe to mention:

* Per-provider permissions
* Fact versioning / temporal memory ("injury recovered")
* Memory timelines
* User approval inbox for sensitive facts
* Mobile extension or desktop companion
* First-party APIs where available

Keep future talk short. Lead with the working continuity demo.

---

## 28) One-Sentence Pitch (for PRD header / README)

"Nexis is a consumer-controlled AI memory layer that learns from your chats and carries your preferences and constraints across ChatGPT and Claude using a browser extension."

---
