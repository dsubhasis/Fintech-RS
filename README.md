# Fintect Project

This repo contains:
- `frontend/`: Financial dashboard UI (Vite + React)
- `backend/`: Python REST API (FastAPI)

## Frontend

```bash
cd frontend
npm i
npm run dev
```

Optional: set `VITE_API_BASE_URL` if your backend runs elsewhere.

## Backend

```bash
cd backend
python -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
uvicorn app.main:app --reload --port 8000
```

### Endpoints

- `GET /health`
- `GET /api/echo?message=hello`
- `GET /api/stocks`
- `GET /api/stock-advice?symbols=AAPL,MSFT`
- `GET /api/analysis/news`
- `GET /api/analysis/order-book`
- `GET /api/analysis/orders`
- `GET /api/analysis/promoter-holdings`
- `GET /api/analysis/institutional-holdings`
- `GET /api/accounts`
- `GET /api/candlesticks?symbol=AAPL&granularity=1M`
- `POST /api/ai-chat`