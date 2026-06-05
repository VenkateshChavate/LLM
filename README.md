# PerplexityClone — AI-Powered Research Assistant

A **full-stack, enterprise-grade** AI conversational search engine combining the best of Perplexity AI + ChatGPT. Built with Next.js 15, FastAPI, MongoDB Atlas, Groq LLMs, and SearXNG.

---

## ✨ Features

| Feature | Details |
|---|---|
| 🔍 **Real-Time Web Search** | SearXNG queries Google, Bing, DuckDuckGo |
| 🤖 **Streaming AI Responses** | Token-by-token SSE streaming via Groq |
| 📚 **RAG Architecture** | Scrapes top sources, injects into context |
| 💬 **Full Chat History** | Persistent conversations in MongoDB Atlas |
| 🔐 **JWT Auth** | Register, login, refresh tokens |
| 📎 **Citations** | Perplexity-style inline [1][2][3] source cards |
| 📤 **Export Chats** | Download as JSON, Markdown, or TXT |
| 🔗 **Share Chats** | Public shareable links |
| 🎨 **Premium Dark UI** | Glassmorphism, smooth animations, mobile-responsive |
| ⚙️ **Settings & Profile** | AI model selector, memory toggle |
| 🛡️ **Admin Dashboard** | User management, usage stats |
| 🐳 **Docker + NGINX** | Production deployment ready |

---

## 🏗️ Architecture

```
Browser (Next.js 15 + React 19)
        ↓ HTTPS / SSE
NGINX Reverse Proxy
        ↓
FastAPI Backend (Python 3.11)
        ↓                    ↓                   ↓
MongoDB Atlas          Groq LLM API         SearXNG Engine
(Users, Chats)    (LLaMA 3.3 70B)     (Google/Bing/DDG)
                                              ↓
                                    Async Web Scraper
                                    (BeautifulSoup4)
```

---

## 📁 Project Structure

```
perplexity-clone/
├── backend/                  # FastAPI Python backend
│   ├── api/                  # Route handlers
│   │   ├── auth.py           # Register, login, refresh
│   │   ├── chat.py           # Chat + SSE streaming
│   │   ├── user.py           # Profile management
│   │   ├── search.py         # Search endpoint
│   │   ├── export.py         # Export JSON/MD/TXT
│   │   ├── shared.py         # Public shared chats
│   │   ├── upload.py         # File uploads
│   │   └── admin.py          # Admin dashboard
│   ├── auth/
│   │   ├── auth_service.py   # JWT, bcrypt, sessions
│   │   └── dependencies.py   # FastAPI auth deps
│   ├── core/
│   │   ├── config.py         # Pydantic settings
│   │   └── logging.py        # Logging setup
│   ├── db/
│   │   └── database.py       # MongoDB Atlas (Motor)
│   ├── llm/
│   │   └── groq_service.py   # Groq streaming service
│   ├── models/
│   │   └── schemas.py        # Pydantic models
│   ├── scrapers/
│   │   └── web_scraper.py    # Async web scraping
│   ├── search/
│   │   └── searxng_service.py # SearXNG integration
│   ├── tests/
│   │   └── test_auth.py      # API tests
│   ├── main.py               # FastAPI app entry
│   ├── requirements.txt
│   ├── Dockerfile
│   └── .env.example
│
├── frontend/                 # Next.js 15 frontend
│   ├── app/
│   │   ├── page.tsx          # Landing page
│   │   ├── layout.tsx        # Root layout
│   │   ├── providers.tsx     # QueryClient provider
│   │   ├── auth/
│   │   │   ├── login/page.tsx
│   │   │   └── register/page.tsx
│   │   ├── chat/
│   │   │   ├── page.tsx      # New chat
│   │   │   ├── layout.tsx    # Sidebar layout
│   │   │   └── [id]/page.tsx # Conversation detail
│   │   ├── shared/
│   │   │   └── [share_id]/page.tsx # Public chat
│   │   ├── profile/page.tsx
│   │   ├── settings/page.tsx
│   │   └── admin/page.tsx
│   ├── components/
│   │   └── chat/
│   │       ├── ChatSidebar.tsx
│   │       ├── ChatInput.tsx
│   │       ├── MessageBubble.tsx
│   │       ├── SourceCards.tsx
│   │       ├── StatusIndicator.tsx
│   │       └── WelcomeScreen.tsx
│   ├── hooks/
│   │   └── useChat.ts        # Streaming chat hook
│   ├── services/
│   │   └── api.ts            # Axios instance
│   ├── store/
│   │   ├── authStore.ts      # Zustand auth
│   │   └── chatStore.ts      # Zustand chat
│   ├── styles/
│   │   └── globals.css       # Global CSS + theme
│   ├── types/index.ts
│   ├── lib/utils.ts
│   ├── package.json
│   ├── tsconfig.json
│   ├── tailwind.config.js
│   ├── next.config.js
│   └── Dockerfile
│
├── deployment/
│   ├── docker-compose.yml    # Full stack compose
│   ├── nginx/nginx.conf      # NGINX reverse proxy
│   └── searxng/settings.yml  # SearXNG config
│
├── .github/workflows/ci.yml  # GitHub Actions CI/CD
└── README.md
```

---

## 🚀 Quick Start (Local Development)

### Prerequisites
- Node.js 20+
- Python 3.11+
- Docker & Docker Compose (for SearXNG)
- MongoDB Atlas account (free tier works)
- Groq API key (free at console.groq.com)

---

### Step 1 — Clone / Extract

```bash
unzip perplexity-clone.zip
cd perplexity-clone
```

---

### Step 2 — Start SearXNG (Web Search Engine)

```bash
docker run -d \
  --name searxng \
  -p 8080:8080 \
  -v $(pwd)/deployment/searxng:/etc/searxng \
  searxng/searxng:latest
```

Verify: open http://localhost:8080 — you should see the SearXNG UI.

---

### Step 3 — Backend Setup

```bash
cd backend

# Copy env file
cp .env.example .env

# Edit .env — fill in your keys:
#   GROQ_API_KEY=your_key_here   ← REQUIRED
#   MONGODB_URI=...              ← already pre-filled
#   JWT_SECRET_KEY=change_this

# Create virtual environment
python -m venv venv
source venv/bin/activate        # Windows: venv\Scripts\activate

# Install dependencies
pip install -r requirements.txt

# Start the backend
uvicorn main:app --reload --host 0.0.0.0 --port 8000
```

Backend runs at: http://localhost:8000
API docs at: http://localhost:8000/api/docs

---

### Step 4 — Frontend Setup

```bash
cd frontend

# Copy env file
cp .env.example .env.local
# Edit if your backend is not on localhost:8000:
# NEXT_PUBLIC_API_URL=http://localhost:8000

# Install dependencies
npm install

# Start the frontend
npm run dev
```

Frontend runs at: http://localhost:3000

---

## 🐳 Full Docker Deployment

```bash
# From project root
cd deployment

# Start everything (Backend + Frontend + SearXNG + NGINX)
docker compose up -d --build

# View logs
docker compose logs -f

# Stop
docker compose down
```

**URLs:**
- App: http://localhost (via NGINX)
- Frontend direct: http://localhost:3000
- Backend API: http://localhost:8000/api/docs
- SearXNG: http://localhost:8080

---

## 🔑 Environment Variables

### Backend `.env`

| Variable | Required | Description |
|---|---|---|
| `GROQ_API_KEY` | ✅ YES | Get free at https://console.groq.com |
| `MONGODB_URI` | ✅ YES | Pre-filled with demo Atlas cluster |
| `JWT_SECRET_KEY` | ✅ YES | Random string, keep secret |
| `SECRET_KEY` | ✅ YES | App secret key |
| `SEARXNG_URL` | ✅ YES | Default: http://localhost:8080 |
| `GROQ_MODEL` | Optional | Default: llama-3.3-70b-versatile |
| `GOOGLE_CLIENT_ID` | Optional | For Google OAuth |
| `GITHUB_CLIENT_ID` | Optional | For GitHub OAuth |

### Frontend `.env.local`

| Variable | Description |
|---|---|
| `NEXT_PUBLIC_API_URL` | Backend URL. Default: http://localhost:8000 |

---

## 🧪 Testing

```bash
# Backend tests
cd backend
pip install pytest pytest-asyncio httpx
pytest tests/ -v

# Frontend lint
cd frontend
npm run lint
```

---

## 🎯 Usage Guide

### 1. Register & Login
Go to http://localhost:3000 → "Get started" → create an account.

### 2. Chat Modes
In the chat input, select a mode:
- **Search** — Searches web, scrapes sources, generates cited answer
- **Research** — Deep mode: reads 4+ sources for comprehensive analysis  
- **Chat** — Pure AI with no web search

### 3. Citations
The AI response includes inline `[1][2][3]` citations that link to the sources used.

### 4. Share a Chat
Open a conversation → click **Share** → a public link is copied to clipboard.

### 5. Export Chat
Open a conversation → click **Export** → choose `.md`, `.json`, or `.txt`.

### 6. Admin Dashboard
Create a user with `role: "admin"` in MongoDB Atlas, then visit `/admin`.

---

## 🔧 Tech Stack

| Layer | Technology |
|---|---|
| **Frontend** | Next.js 15, React 19, TypeScript, Tailwind CSS |
| **State** | Zustand, TanStack Query |
| **Animations** | Framer Motion |
| **Backend** | FastAPI, Python 3.11, AsyncIO |
| **Database** | MongoDB Atlas (Motor async driver) |
| **AI** | Groq API (LLaMA 3.3 70B) |
| **Search** | SearXNG (self-hosted meta-search) |
| **Scraping** | aiohttp + BeautifulSoup4 |
| **Auth** | JWT + bcrypt |
| **Infra** | Docker, NGINX, GitHub Actions |

---

## 💡 Getting a Groq API Key

1. Go to https://console.groq.com
2. Sign up (free)
3. Go to API Keys → Create Key
4. Copy to `backend/.env` as `GROQ_API_KEY=...`

Groq is **free** and blazing fast (hundreds of tokens/second).

---

## 🔒 Security Notes

- Change `JWT_SECRET_KEY` and `SECRET_KEY` to random 64-char strings in production
- The demo MongoDB URI uses a shared demo cluster — use your own Atlas cluster for production
- SearXNG should not be exposed publicly without rate limiting
- Set `DEBUG=false` in production

---

## 📦 Production Checklist

- [ ] Change all secret keys in `.env`
- [ ] Point `MONGODB_URI` to your own Atlas cluster
- [ ] Add `GROQ_API_KEY`
- [ ] Set `NEXT_PUBLIC_API_URL` to your domain
- [ ] Add SSL certificate to NGINX (Let's Encrypt)
- [ ] Set `DEBUG=false`
- [ ] Configure proper CORS origins

---

## 📄 License

MIT License — free to use and modify.
#   P r o a p p  
 