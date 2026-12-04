# EchoTrace

EchoTrace turns an audio recording into text. The React client uploads an audio file to an Express server, the server sends it to AssemblyAI, and the client polls until the transcript is ready.

## Stack

- **Client:** React 19, Vite 8, Tailwind CSS v4
- **Server:** Express 5, Multer, AssemblyAI REST API, Node.js 20+

## Project layout

```text
Echo-Trace/
├─ Client/   React app (Vite + Tailwind)
└─ Server/   Express transcription API
```

## Setup

### 1. Server

```bash
cd Server
cp .env.example .env
# Open .env and add your AssemblyAI key.
npm install
npm run dev
```

The API runs at `http://localhost:5001` by default.

### 2. Client

```bash
cd Client
cp .env.example .env
npm install
npm run dev
```

The client runs at `http://localhost:5173` by default.

## Environment variables

### Client (`Client/.env`)

| Variable | Purpose |
| --- | --- |
| `VITE_BACKEND_URL` | Base URL of the API, including the `/api` suffix. Example: `http://localhost:5001/api` |

### Server (`Server/.env`)

| Variable | Purpose |
| --- | --- |
| `PORT` | API port. Defaults to `5001`. |
| `ASSEMBLY_API_KEY` | AssemblyAI API key. Required. |
| `ASSEMBLYAI_URL` | Upload endpoint. Defaults to `https://api.assemblyai.com/v2/upload`. |
| `ASSEMBLYAI_TRANSCRIPT_URL` | Transcript endpoint. Defaults to `https://api.assemblyai.com/v2/transcript`. |
| `ASSEMBLYAI_TIMEOUT_MS` | Timeout for transcript creation and status requests in milliseconds. Defaults to `30000`. |
| `ASSEMBLYAI_UPLOAD_TIMEOUT_MS` | Timeout for sending the audio file to AssemblyAI in milliseconds. Defaults to `300000` (5 minutes) because large uploads take longer than status checks. |
| `CLIENT_ORIGIN` | Comma-separated browser origins allowed by CORS. Defaults to the local Vite dev/preview URLs. |

`.env` files are ignored by Git. Use the committed `.env.example` files as templates. The client `.env` file was previously tracked and has been untracked because environment URLs are deployment-specific.

## API

| Method | Route | Description |
| --- | --- | --- |
| `GET` | `/` | Basic health text |
| `GET` | `/api/health` | JSON health check |
| `POST` | `/api/upload/uploadAudio` | Multipart upload. Field name: `Audio`. Returns `{ id, status, transcriptionResult }`. |
| `GET` | `/api/upload/transcriptionStatus/:id` | Returns `{ status, transcriptionResult, text }` for queued, processing, and completed jobs. Error responses include an `error` field. |

The API applies a 25 MB upload limit, an audio-type allowlist, WAV/MP3 content signature checks, request timeouts, CORS allowlisting, and rate limiting. Raw `.pcm` files cannot be signature-checked because the format has no header.

## Scripts

### Client

```bash
npm run dev      # Start Vite
npm run build    # Production build
npm run lint     # ESLint
npm run preview  # Preview the production build
```

### Server

```bash
npm run dev      # Start with nodemon
npm start        # Start without nodemon
npm run check    # Syntax-check server files
npm test         # Run the API contract tests
```

## Fixes applied

Source changes are marked with `FIX:` comments directly below the changed code. Configuration/manifest changes that cannot contain comments are documented here:

- Added `express-rate-limit` for API rate limiting.
- Added `nodemon` as a local dev dependency and removed the unused `assemblyai` SDK.
- Corrected the server entry point to `server.js` and replaced the nodemon-based `start`/`build` scripts.
- Untracked `Client/.env`, added `.env.example` files, and added `.env` to the client ignore list.
- Updated dependency versions to clear `npm audit` findings.
- Replaced the old UTF-16 README with this UTF-8 version.
- Added server contract tests (`Server/tests/contract.test.js`) and a `npm run check` syntax script.
- Removed the unused `Client/src/App.css`, `Client/src/assets/*`, `Client/public/favicon.svg`, and `Client/public/icons.svg` files.
- Aligned the client and server audio allowlists to the same MP3/MPEG/WAV/BWF/PCM MIME types and extensions.
- Normalized CORS origins (trailing slashes removed) and enabled `trust proxy` so Render's forwarded headers work.
- Changed the server `build` script to a syntax check so Render never starts a long-running server during the build step.
- Fixed mobile overflow in the upload form and made long error/transcript text wrap.

Authentication is intentionally not implemented in this demo. If you deploy it publicly, put it behind your own authentication/session layer and restrict `CLIENT_ORIGIN` to the real frontend origin.
