# Debrief AI qualitative research synthesis Platform Backend

Debrief is an AI-powered qualitative research synthesis platform that automatically processes customer interview transcripts to:
- Extract core discussion points
- Identify critical user pain points
- Capture verbatim supporting quotes
- Generate 384-dimensional semantic embeddings
- Group similar findings under unified concept nodes using cosine similarity
- Link recurring concepts to build an interactive customer intelligence knowledge graph

This repository contains the **production-ready backend codebase** for Debrief built with Python, FastAPI, SQLAlchemy 2.x, Alembic, PostgreSQL with pgvector, Groq (Llama-3.3-70b), Sentence-Transformers, and LangGraph.

---

## 🏗️ Architecture & Technologies

- **FastAPI**: Modern, high-performance, asynchronous web framework for building APIs.
- **PostgreSQL + pgvector**: Relational database storage combined with native high-dimensional vector search to measure Euclidean/Cosine similarity between insights.
- **SQLAlchemy 2.0**: Type-safe Python SQL toolkit and Object Relational Mapper (ORM).
- **Alembic**: Lightweight database migration tool for SQLAlchemy.
- **LangGraph**: State machine orchestrator to model multi-stage AI reasoning loops (Extract -> Embed -> Similarity Match -> Merge/Create Concepts).
- **Groq SDK (Llama 3.3 70B)**: Ultra-fast LLM invocation for structural text analysis and concept summaries.
- **Sentence-Transformers (all-MiniLM-L6-v2)**: Generates lightweight 384-dimensional text embeddings locally for instant semantic calculations.
- **Stripe**: Multi-tier subscription billing integration (Free vs. Synthesizer Pro) featuring full checkout sessions, plan cancellations, and secure webhook lifecycle processing.

---

## 📂 Project Layout

```text
backend/
├── app/
│   ├── main.py                    # FastAPI entry point, Exception Handlers & CORS
│   ├── config.py                  # Pydantic BaseSettings & .env configurations
│   │
│   ├── db/
│   │   ├── session.py             # Database engine setup and session generator
│   │   └── models/                # SQLAlchemy database schema models
│   │       ├── user.py            # User authentication, plan & Stripe fields
│   │       ├── interview.py       # Customer transcripts and status
│   │       ├── concept.py         # Concept nodes, markdown, type, vectors
│   │       ├── concept_link.py    # Bridge between Concepts and Interviews
│   │       └── usage_log.py       # Daily upload quota tracking
│   │
│   ├── schemas/                   # Pydantic data validation schemas
│   │   ├── auth.py
│   │   ├── interview.py
│   │   └── concept.py
│   │
│   ├── api/                       # Modular REST API endpoints/routers
│   │   ├── auth.py                # Cookie-based signup/login/logout
│   │   ├── interviews.py          # Transcripts processing portal
│   │   ├── concepts.py            # Synthesis views
│   │   └── billing.py             # Checkout links and Webhook handlers
│   │
│   ├── pipeline/                  # LangGraph multi-stage AI pipeline
│   │   ├── graph.py               # Workflow orchestrator
│   │   ├── prompts.py             # Isolated prompt templates
│   │   └── nodes/
│   │       ├── extract.py         # LLM JSON insight extractor
│   │       ├── embed.py           # Local text embedding generation
│   │       ├── similarity_route.py# Vector similarity checking
│   │       └── write_concept.py   # Concept writing & link connections
│   │
│   ├── services/                  # Lazy-loaded infrastructure clients
│   │   ├── auth.py                # JWT and password hashing
│   │   ├── embedding.py           # Sentence-transformers client wrapper
│   │   └── groq.py                # Groq API client with JSON parsing
│   │
│   └── billing/
│       └── stripe_client.py       # Subscription checkout and cancellations
│
├── alembic/                       # Schema migration scripts
├── tests/                         # Pytest unit & integration tests
├── requirements.txt               # Main python packages lock file
├── cli.py                         # CLI tool to test pipeline locally
└── README.md                      # Setup & Deployment Guide
```

---

## ⚙️ Environment Variables Config (`.env`)

Create a `.env` file in the root of the `/backend` folder with these definitions:

```env
# App Configurations
FRONTEND_URL=http://localhost:3000
DATABASE_URL=postgresql://postgres:postgres@localhost:5432/debrief

# Cryptography / Token Settings
JWT_SECRET=generate_a_long_random_jwt_secret_key_string

# Groq LLM API Key
GROQ_API_KEY=gsk_your_groq_api_key_here

# Stripe Configurations
STRIPE_SECRET_KEY=sk_test_your_stripe_secret_key_here
STRIPE_WEBHOOK_SECRET=whsec_your_webhook_signing_secret_here
STRIPE_PRICE_ID_PRO=price_your_subscription_price_id_here
```

---

## 🚀 Local Development Instructions

### Prerequisite

- **Python 3.10+** (Python 3.12 recommended)
- **PostgreSQL** running locally with the **pgvector** extension installed.

### Step 1: Install Dependencies

Set up a virtual environment and install the required dependencies:

```bash
# Create Virtual Environment
python3 -m venv venv
source venv/bin/activate

# Install Dependencies
pip install -r requirements.txt
```

### Step 2: Run Database Migrations

Apply Alembic database migrations to create the required tables and load the `pgvector` extension:

```bash
# Run migrations
alembic upgrade head
```

### Step 3: Run the Development Server

Launch the FastAPI application locally:

```bash
uvicorn app.main:app --reload --port 8000
```

The Interactive API documentation will now be available at:
- **Swagger UI Docs**: [http://localhost:8000/docs](http://localhost:8000/docs)
- **ReDoc alternative**: [http://localhost:8000/redoc](http://localhost:8000/redoc)

---

## 🔍 Running the AI Pipeline CLI Tool

We have provided a custom CLI tool in `/backend/cli.py` to test the entire LangGraph AI pipeline end-to-end on any sample transcript:

```bash
# Run CLI with default transcript
python cli.py

# Run CLI with custom text transcript
python cli.py --transcript "Alex: We are losing hours sorting spreadsheet rows..." --email test-run@debrief.ai
```

The CLI will output the:
1. Extracted raw pain points & verbatim quotes.
2. High-dimensional vector cosine similarity scores against existing insights.
3. Newly synthesized concept nodes created in the database.

---

## 🧪 Testing with Pytest

Run the comprehensive unit test suite inside your virtual environment. The test suite is pre-configured to run instantly with a **transient, in-memory SQLite database** (mocking out vector calculations and Groq API calls so they are fast, independent of external states, and require no API keys):

```bash
# Run all tests
pytest -v
```

---

## 💳 Stripe Billing Setup

1. **Create Products**: Go to your [Stripe Dashboard](https://dashboard.stripe.com/test/products) (in Test Mode) and create a product named "Synthesizer Pro" configured as a **recurring monthly subscription**.
2. **Retrieve Price ID**: Copy the price ID (e.g. `price_1P...`) and assign it to `STRIPE_PRICE_ID_PRO` in your `.env`.
3. **Webhook Setup**: Use Stripe CLI to forward events locally:
   ```bash
   stripe listen --forward-to localhost:8000/api/billing/webhook
   ```
4. Copy the printed webhook signing secret `whsec_...` into your `STRIPE_WEBHOOK_SECRET` environment variable.

---

## ☁️ Railway Deployment Guide

Deployment of this backend to Railway can be completed in minutes:

1. **Connect Database**: Add a **PostgreSQL** service to your Railway project. Railway automatically provisions PostgreSQL.
2. **Enable Vector Extension**: Ensure the first migration (`0001_initial.py`) executes. Alembic will automatically trigger `CREATE EXTENSION IF NOT EXISTS vector;` during database online startup.
3. **Configure Environment Variables**: Add all parameters listed in the `.env` section to your Railway service's "Variables" tab. Make sure to map `DATABASE_URL` to the connection string of your PostgreSQL instance in Railway (usually available as `${{DATABASE_URL}}`).
4. **Deploy Application**: Connect your GitHub repository to Railway and select the `/backend` directory. Use the following start command:
   ```text
   uvicorn app.main:app --host 0.0.0.0 --port $PORT
   ```
5. **Database Initialization Command**: You can run Alembic migrations in Railway's pre-deployment build step or manually using:
   ```bash
   alembic upgrade head
   ```
