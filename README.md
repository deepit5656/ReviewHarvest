# ReviewHarvest v2.0 🚀

> **Intelligent Product Review Collection & Dataset Management Platform**

ReviewHarvest is a production-ready, enterprise-grade full-stack application designed for data engineers, product analysts, and researchers to collect, clean, validate, and manage product reviews from major e-commerce platforms.

This project transcends standard scraping by providing a **Data Quality Engine**, a **Scalable Job Queue**, **Dataset Versioning**, and native integration with the **ReviewGuard AI** ecosystem.

## 🌟 Enterprise Features

### 1. Data Quality Engine
Automatically evaluates scraped datasets and generates a **Dataset Health Score** (0-100%). It validates missing fields, invalid ratings, and calculates exact/near-duplicate review percentages, ensuring your models train on pristine data.

### 2. Dataset Versioning & Comparison
Scraping the same product URL automatically creates a child version of the dataset. This allows users to track review growth, rating trend differences, and keyword sentiment changes over time.

### 3. Scalable Scraping Job Queue
Scraping tasks are routed to a background Job Queue Service. It tracks execution status (`Pending`, `Running`, `Completed`, `Failed`) and stores scraping duration metrics. The `ScraperFactory` dynamically detects domain targets (Amazon, Flipkart, BestBuy, etc.).

### 4. Advanced Data Cleaning Pipeline
- Removes raw HTML, normalizes unicode/whitespace.
- Strips unnecessary emojis.
- Converts dates to a standardized ISO format.
- Uses `langdetect` to classify review languages.

### 5. ReviewGuard AI Native Integration
This platform serves as the extraction engine for **ReviewGuard AI**. With one click, massive datasets are forwarded directly to ReviewGuard's webhook for LLM-based sentiment and compliance analysis.

---

## 🏗 Architecture & Stack

### Backend (FastAPI + MongoDB)
- **Framework**: FastAPI (Python 3.9+) with Pydantic typing.
- **Database**: MongoDB via Motor (async PyMongo).
- **Security**: JWT Authentication and Bcrypt password hashing.
- **Testing**: Fully tested with `pytest`.

### Frontend (React + Vite)
- **Framework**: React 18 + TypeScript.
- **Styling**: Tailwind CSS, Glassmorphism, Dark Mode.
- **State Management**: React Query, Axios.
- **Visualizations**: Recharts for interactive timeline/distribution charts, Framer Motion for buttery smooth page transitions.

### DevOps (Docker + CI/CD)
- **Containerization**: Multi-stage `Dockerfile`s for Frontend and Backend. Orchestrated via `docker-compose.yml`.
- **CI/CD**: GitHub Actions pipeline for automated linting and unit testing.

---

## 📂 Project Structure

```
.
├── backend/
│   ├── api/            # FastAPI Routers (Auth, Scrape, Analytics, Export)
│   ├── auth/           # JWT Security
│   ├── database/       # MongoDB Client
│   ├── models/         # Pydantic Schemas (Dataset Versioning, Quality Metrics)
│   ├── scraper/        # ScraperFactory & Engine Integrations
│   ├── services/       # Data Quality Engine & Job Queue Service
│   ├── tests/          # Pytest Suite
│   └── main.py         # Entry point
├── frontend/
│   ├── src/
│   │   ├── components/ # Reusable UI (DataQualityCard, ReviewTable)
│   │   ├── pages/      # Views (Dashboard, ScraperPage, LandingPage)
│   │   ├── App.tsx     # React Router
│   │   └── main.tsx    # React Query Provider
│   └── package.json
├── docker-compose.yml  # Orchestrates MongoDB, Backend, and Nginx Frontend
└── .github/workflows/  # CI/CD Pipeline
```

## 🛠 Local Setup & Installation

### Option 1: Docker (Recommended)
You can spin up the entire application ecosystem, including the database, with a single command:
```bash
docker-compose up --build
```
- Frontend available at `http://localhost:80`
- Backend API available at `http://localhost:8000`

### Option 2: Manual Setup

**Backend**:
```bash
cd backend
pip install -r requirements.txt
uvicorn backend.main:app --reload --port 8000
```
*(Requires a local MongoDB instance running on port 27017)*

**Frontend**:
```bash
cd frontend
npm install
npm run dev
```

---
*Built as a flagship portfolio project demonstrating Full Stack Engineering, Data Engineering, and CI/CD best practices.*
