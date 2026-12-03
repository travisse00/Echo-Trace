# EchoTrace Client

React + Vite frontend for EchoTrace. It uploads an audio file and polls the API until the transcript is ready.

## Run

```bash
cp .env.example .env
npm install
npm run dev
```

Set `VITE_BACKEND_URL` in `.env` to the API base URL, including `/api` (for example `http://localhost:5001/api`).

See the repository root [README](../README.md) for full setup, API, and environment details.

## Scripts

```bash
npm run dev      # Start Vite
npm run build    # Production build
npm run lint     # ESLint
npm run preview  # Preview the production build
```
