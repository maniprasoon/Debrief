# Debrief — Zero-Tag Research Synthesis for Solo PMs and Founders

Debrief is built for the 90% of customer interviews that never get synthesized because there is no taxonomy, no tagging team, and no research ops budget.

## One-liner

Every meeting-notes tool tells you what was said. Debrief tells you what you are hearing again.

## Why Debrief exists

- Target user: a solo PM / designer / founder running 5–10 user interviews.
- Problem: existing tools assume a research team, a tagging taxonomy, and manual coding.
- Debrief's wedge: zero manual tagging — the system uses embeddings to decide whether a new transcript reveals a new pain point or an existing one.
- This is not a general knowledge-base product. It is a synthesis tool for the interviews that would otherwise stay in Notion or the founder's head.

## Core feature

1. Paste or upload a transcript.
2. The backend runs a 4-node LangGraph pipeline:
   - **Extract** pain points, quotes, and discussion highlights.
   - **Embed** candidate pain points with local sentence-transformers.
   - **Similarity route** uses cosine similarity against the user's existing concepts.
   - **Write** either links to an existing concept or creates a new one.
3. Concepts are persisted as structured knowledge and linked back to interviews and quotes.
4. The dashboard ranks themes by interview mention count and allows drill-down into linked interviews.

## What makes Debrief different

| | Dovetail / Condens / Notably | Debrief |
|---|---|---|
| Setup | Tagging taxonomy, coding scheme | None — no manual tags or taxonomy |
| Buyer | Research teams, funded groups | Solo PM / founder with no research budget |
| Pricing | Per-seat | Flat free/pro, single user |
| Core mechanic | Human assisted tags | AI similarity matching |
| Setup time | Days–weeks | Minutes |

## Architecture

- **Frontend:** React + Vite + Tailwind CSS
- **API Server:** FastAPI
- **Local Dev Proxy:** Express/Vite server in `server.ts`
- **Database:** `db.json` for local demo; production backend is designed for Postgres with `pgvector`
- **LLM / Pipeline:** LangGraph extract/embed/route/write graph
- **Embeddings:** `sentence-transformers/all-MiniLM-L6-v2`
- **Auth:** JWT + httpOnly cookie
- **Payments:** Stripe test-mode checkout with webhook support

## Run locally

### Prerequisites
- Node.js v18+ (for the frontend/proxy)
- Python 3.12+ (for the FastAPI backend)
- Optional: Postgres + pgvector if you want the full production pipeline support

### 1. Install dependencies

In the repo root:
```bash
npm install
```

Then install backend Python requirements:
```bash
cd backend
python -m venv .venv
.\.venv\Scripts\activate
pip install -r requirements.txt
```

### 2. Start the backend API

From `backend/`:
```bash
uvicorn app.main:app --reload --port 8000
```

### 3. Start the frontend and proxy server

From the repo root:
```bash
npm run dev
```

### 4. Open the app

Go to `http://localhost:3000`

### Notes

- `server.ts` runs the React/Vite app and proxies API requests to `http://127.0.0.1:8000` by default.
- The local demo persists state in `db.json` under the repo root.
- If you need a custom backend URL, set `FASTAPI_URL` before running `npm run dev`.

## Tech stack

- Frontend: React 19 + Vite + Tailwind CSS
- Backend: FastAPI + SQLAlchemy
- Pipeline & AI: LangGraph + Groq + sentence-transformers
- Database: Postgres / pgvector for production, local `db.json` for demo
- Auth: JWT + httpOnly cookie
- Payments: Stripe test mode

## Project structure

```text
debrief/
├── backend/
│   ├── app/
│   │   ├── main.py
│   │   ├── config.py
│   │   ├── api/
│   │   │   ├── auth.py
│   │   │   ├── interviews.py
│   │   │   ├── concepts.py
│   │   │   └── billing.py
│   │   ├── db/
│   │   │   ├── session.py
│   │   │   └── models/
│   │   │       ├── user.py
│   │   │       ├── interview.py
│   │   │       ├── concept.py
│   │   │       └── concept_link.py
│   │   ├── pipeline/
│   │   └── billing/
│   └── requirements.txt
├── src/
│   ├── App.tsx
│   ├── main.tsx
│   ├── components/
│   └── context/
├── server.ts
├── package.json
└── db.json
```

## Environment variables

Create a root `.env` file for the frontend proxy and backend API settings.

Recommended variables:
```text
FASTAPI_URL=http://127.0.0.1:8000
APP_URL=http://localhost:3000
DATABASE_URL=postgresql://user:password@localhost:5432/debrief
JWT_SECRET=replace-with-a-secret
GROQ_API_KEY=replace-with-key
STRIPE_SECRET_KEY=replace-with-key
STRIPE_WEBHOOK_SECRET=replace-with-key
STRIPE_PRICE_ID_PRO=replace-with-price-id
```

## Local MVP focus

- Paste transcripts or upload text
- Extract pain points and quotes
- Match new transcript concepts to existing concepts using embeddings
- Save linked interviews and concept relationships
- Show ranked concepts by mention count
- Keep the experience simple for a solo operator, not a research team

## Run commands

- `npm run dev` — start the frontend + proxy
- `npm run build` — build the frontend and bundle `server.ts`
- `npm run start` — run the production server bundle
- `npm run lint` — TypeScript compile check
```