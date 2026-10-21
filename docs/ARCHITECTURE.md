# Architecture

MeetingMind is a two-tier application: a FastAPI backend owns data, integrations, and AI calls; a React frontend provides the interface. The backend is the only component that talks to external providers, so API keys never reach the browser.

## Project layout

```text
MeetingMind/
├── backend/
│   ├── app/
│   │   ├── main.py                  FastAPI entry point, middleware, routers
│   │   ├── database.py              SQLAlchemy models and async session
│   │   ├── api/
│   │   │   ├── transcription.py     Session lifecycle and WebSocket streaming
│   │   │   ├── ai_processing.py     MOM, FAQs, follow-ups, risk detection
│   │   │   ├── ai_enhanced.py       Enhanced AI endpoints
│   │   │   ├── email.py             Outlook inbox and email actions
│   │   │   ├── teams.py             Teams chats and channels
│   │   │   ├── todos.py             Todo CRUD and ordering
│   │   │   ├── search.py            Global search
│   │   │   ├── export.py            PDF, DOCX, TXT, JSON export
│   │   │   └── auth.py              Microsoft OAuth and token storage
│   │   ├── services/
│   │   │   ├── transcription_service.py  Audio capture and provider routing
│   │   │   ├── assemblyai_service.py     AssemblyAI streaming client
│   │   │   ├── ai_service.py             Prompting and response parsing
│   │   │   ├── ai_provider_manager.py    OpenAI/Bedrock selection and ensemble
│   │   │   ├── openai_service.py         OpenAI client
│   │   │   └── bedrock_service.py        Bedrock client
│   │   ├── integrations/
│   │   │   ├── email_integration.py      Microsoft Graph mail client
│   │   │   ├── teams_integration.py      Microsoft Graph Teams client
│   │   │   ├── jira_integration.py       Jira issue creation and queries
│   │   │   └── dummy_data.py             Offline demo data
│   │   ├── models/schemas.py             Pydantic request/response models
│   │   └── utils/
│   │       ├── logger.py                 Structured logging
│   │       └── user_identity.py          Mention detection for the current user
│   ├── requirements.txt
│   ├── Dockerfile
│   └── .env.example
├── frontend/
│   ├── src/
│   │   ├── App.jsx                  Layout, navigation, auth state
│   │   ├── components/              Views and feature widgets
│   │   ├── services/api.js          Axios client grouped by domain
│   │   ├── theme.js                 Material UI theme
│   │   └── ThemeContext.jsx         Light/dark mode provider
│   ├── vite.config.js
│   ├── Dockerfile
│   └── package.json
├── docs/
├── docker-compose.yml
└── README.md
```

## Request flow

```text
Browser
  │  HTTP / WebSocket
  ▼
FastAPI routers
  │
  ├── AI services ──────► OpenAI / AWS Bedrock
  ├── Transcription ────► AssemblyAI / Deepgram / local Whisper
  ├── Graph clients ────► Microsoft Graph (Outlook, Teams)
  ├── Jira client ──────► Jira Cloud
  └── SQLAlchemy ───────► SQLite or PostgreSQL
```

API keys remain on the backend. The frontend calls only MeetingMind endpoints.

## Transcription flow

1. The frontend creates a session with `POST /api/transcribe/start`.
2. The backend opens a WebSocket to the browser.
3. Audio is captured from a device or uploaded by the browser.
4. `transcription_service` transcribes audio with local faster-whisper.
   AssemblyAI and Deepgram client modules are included but are not yet wired
   into this WebSocket flow.
5. Final transcript segments are persisted and pushed to the browser.
6. The user requests minutes, FAQs, or a follow-up draft through `/api/ai`.

## AI provider abstraction

`ai_provider_manager.py` selects one or both providers:

- `USE_BEDROCK=false` uses OpenAI.
- `USE_BEDROCK=true` uses Bedrock.
- `USE_ENSEMBLE_MODE=true` queries both and merges the results.
- `ENABLE_OPENAI` and `ENABLE_BEDROCK` can disable either provider.

`ai_service.py` builds prompts and parses structured JSON responses. Provider-specific credentials and model IDs live in environment variables.

## Microsoft Graph integration

`auth.py` stores Microsoft tokens in the database and refreshes them when possible. `email_integration.py` and `teams_integration.py` call Microsoft Graph with a bearer token. If no token is available or Graph returns an error, the integration can fall back to `dummy_data.py` so the UI remains explorable offline.

Mention detection is deliberately generic:

- The signed-in Microsoft profile supplies the user name and email where available.
- Otherwise `USER_NAME` and `USER_EMAIL` from `backend/.env` are used.
- `app/utils/user_identity.py` generates name and email variants and matches whole words to avoid false positives.

## Database schema

| Table | Purpose |
| --- | --- |
| `meeting_sessions` | Transcripts, minutes, decisions, action items, FAQs |
| `todo_items` | Tasks, priorities, ordering, and source references |
| `email_cache` | Cached inbox data |
| `teams_message_cache` | Cached Teams messages |
| `microsoft_auth` | Microsoft access and refresh tokens |

SQLite is the default for local use. Set `DATABASE_URL` to a PostgreSQL URL for production. The schema is created automatically on startup.

## Frontend structure

- **App.jsx** owns navigation, theme mode, authentication state, and global search.
- **components/** holds page-level views (`Home`, `TranscriptionView`, `EmailView`, `TeamsView`, `TodoView`, and others) plus reusable widgets (`DailyDigest`, `MeetingInsights`, `SearchBar`, and so on).
- **services/api.js** centralises HTTP calls and request de-duplication.
- **theme.js** defines the teal light/dark palette used across the app.

## Design principles

1. **Local-first by default.** SQLite, local Whisper, and browser-side audio capture work without a cloud account.
2. **Bring your own keys.** No shared provider account or hosted proxy.
3. **Graceful degradation.** Missing integrations fall back to demo data instead of breaking the UI.
4. **No hardcoded identities.** User-specific behaviour comes from the signed-in profile or environment variables.
5. **Single backend boundary.** Secrets and third-party calls stay server-side.
