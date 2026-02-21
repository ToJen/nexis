# Nexis

Consumer-controlled AI memory layer that learns from your chats and carries preferences across ChatGPT, Claude, Gemini, and Mistral.

## Quick Start

### 1. Backend

```bash
cd backend
npm install
npm run dev:watch   # hot reload on file changes
# or: npm run dev   # single run
```

Backend runs at http://localhost:3001

**Optional:** Set `OPENAI_API_KEY` for LLM-based fact extraction. Without it, a mock extractor runs (works for demo prompts like "I am vegan", "knee injury", etc.).

### 2. Extension

```bash
cd extension
npm install
npm run build
```

Load the extension in Chrome:
1. Open `chrome://extensions`
2. Enable "Developer mode"
3. Click "Load unpacked"
4. Select the `nexis/code/extension/dist` folder

### 3. Demo Flow

1. Open [ChatGPT](https://chat.openai.com), [Claude](https://claude.ai), [Gemini](https://gemini.google.com), or [Mistral](https://chat.mistral.ai)
2. The Nexis widget appears in the bottom-right
3. Toggle **Memory ON** to inject your stored facts into prompts
4. Chat naturally (e.g., "I am vegan", "I have a knee injury")
5. Click **Sync** after the AI responds (or wait for auto-extraction) to learn facts
6. Open the other site and ask a related question—memory carries over

## API Docs

Interactive Swagger UI at **http://localhost:3001/docs** (auto-generated from route definitions).

## API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | /memory | List facts (optional: `?forMount=true&provider=chatgpt`) |
| GET | /memory/mount-bundle | Get mount-ready facts for injection |
| POST | /memory/extract | Extract facts from conversation |
| POST | /memory/merge | Merge extracted facts into store |
| PATCH | /memory/:id | Update fact (visibility, etc.) |
| DELETE | /memory/:id | Delete fact |

## Environment Variables (Backend)

Copy `backend/.env.example` to `backend/.env` and configure:

- `PORT` - Server port (default: 3001)
- `OPENAI_API_KEY` - For LLM fact extraction (optional, mock used if unset)
- `AZURE_OPENAI_ENDPOINT` - Azure OpenAI endpoint (optional)
- `AZURE_OPENAI_DEPLOYMENT` - Azure deployment name (optional)
