from __future__ import annotations

from datetime import datetime, timedelta
import hashlib
import random
import sys
import json
from typing import Literal, Optional

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware


# region agent log
def _debug_log(message: str, data: dict, hypothesis_id: str, run_id: str = "pre-fix") -> None:
    payload = {
        "sessionId": "debug-session",
        "runId": run_id,
        "hypothesisId": hypothesis_id,
        "location": "backend/app/main.py",
        "message": message,
        "data": data,
        "timestamp": int(datetime.utcnow().timestamp() * 1000),
    }
    try:
        with open("/Users/subhasis/code-app/Fintect-pro/.cursor/debug.log", "a", encoding="utf-8") as log_file:
            log_file.write(json.dumps(payload) + "\n")
    except Exception:
        pass
# endregion agent log

_debug_log(
    "module_import",
    {"python_version": sys.version, "annotations_future": True},
    hypothesis_id="H1",
)

app = FastAPI(title="Fintect Backend", version="0.1.0")
# region agent log
_debug_log("fastapi_initialized", {"app_title": app.title, "app_version": app.version}, hypothesis_id="H2")
# endregion agent log

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/health")
def health_check() -> dict:
    return {"status": "ok"}


@app.get("/api/echo")
def echo(message: str = "hello") -> dict:
    return {"message": message}


def _stable_rng(seed_key: str) -> random.Random:
    seed = int(hashlib.sha256(seed_key.encode("utf-8")).hexdigest(), 16) % (2**32)
    return random.Random(seed)


def _generate_ma_data(current_price: float) -> list[dict]:
    data = []
    days = 60
    base_price = current_price * 0.85
    rng = _stable_rng(f"ma-{current_price}")

    for i in range(days):
        variation = (rng.random() - 0.48) * 0.02
        base_price = base_price * (1 + variation)
        date = datetime.utcnow() - timedelta(days=(days - i))

        data.append(
            {
                "date": date.strftime("%b %d"),
                "price": round(base_price, 2),
                "ma20": round(base_price * 0.98, 2),
                "ma50": round(base_price * 0.96, 2),
                "ma100": round(base_price * 0.94, 2),
                "ma200": round(base_price * 0.92, 2),
            }
        )

    return data


def _stocks_seed_data() -> list[dict]:
    stocks = [
        {
            "symbol": "AAPL",
            "name": "Apple Inc.",
            "price": 178.45,
            "change": 2.34,
            "changePercent": 1.33,
            "volume": 58430000,
            "marketCap": 2780000000000,
            "pe": 29.85,
            "avgVolume20d": 55200000,
            "avgVolume3d": 52100000,
            "high52w": 199.62,
            "low52w": 164.08,
            "rs": 78,
            "ard": 2.4,
            "trendIntensity": 72,
        },
        {
            "symbol": "MSFT",
            "name": "Microsoft Corporation",
            "price": 415.89,
            "change": -3.21,
            "changePercent": -0.77,
            "volume": 24560000,
            "marketCap": 3090000000000,
            "pe": 35.42,
            "avgVolume20d": 26800000,
            "avgVolume3d": 22300000,
            "high52w": 468.35,
            "low52w": 362.90,
            "rs": 65,
            "ard": -1.2,
            "trendIntensity": 58,
        },
        {
            "symbol": "GOOGL",
            "name": "Alphabet Inc.",
            "price": 142.78,
            "change": 1.89,
            "changePercent": 1.34,
            "volume": 31240000,
            "marketCap": 1790000000000,
            "pe": 26.15,
            "avgVolume20d": 29500000,
            "avgVolume3d": 28900000,
            "high52w": 153.78,
            "low52w": 121.46,
            "rs": 71,
            "ard": 3.1,
            "trendIntensity": 68,
        },
        {
            "symbol": "AMZN",
            "name": "Amazon.com Inc.",
            "price": 178.92,
            "change": 4.56,
            "changePercent": 2.62,
            "volume": 48750000,
            "marketCap": 1850000000000,
            "pe": 68.75,
            "avgVolume20d": 52300000,
            "avgVolume3d": 46200000,
            "high52w": 201.20,
            "low52w": 139.52,
            "rs": 82,
            "ard": 4.7,
            "trendIntensity": 85,
        },
        {
            "symbol": "NVDA",
            "name": "NVIDIA Corporation",
            "price": 875.28,
            "change": 18.43,
            "changePercent": 2.15,
            "volume": 42180000,
            "marketCap": 2160000000000,
            "pe": 72.34,
            "avgVolume20d": 48900000,
            "avgVolume3d": 40100000,
            "high52w": 974.00,
            "low52w": 512.28,
            "rs": 89,
            "ard": 5.8,
            "trendIntensity": 92,
        },
        {
            "symbol": "TSLA",
            "name": "Tesla Inc.",
            "price": 242.84,
            "change": -5.67,
            "changePercent": -2.28,
            "volume": 125640000,
            "marketCap": 772000000000,
            "pe": 58.42,
            "avgVolume20d": 132400000,
            "avgVolume3d": 118900000,
            "high52w": 299.29,
            "low52w": 138.80,
            "rs": 42,
            "ard": -3.5,
            "trendIntensity": 35,
        },
        {
            "symbol": "META",
            "name": "Meta Platforms Inc.",
            "price": 512.45,
            "change": 8.92,
            "changePercent": 1.77,
            "volume": 18920000,
            "marketCap": 1310000000000,
            "pe": 28.67,
            "avgVolume20d": 21100000,
            "avgVolume3d": 17800000,
            "high52w": 602.95,
            "low52w": 352.68,
            "rs": 76,
            "ard": 3.9,
            "trendIntensity": 74,
        },
        {
            "symbol": "BRK.B",
            "name": "Berkshire Hathaway Inc.",
            "price": 456.78,
            "change": 2.14,
            "changePercent": 0.47,
            "volume": 3240000,
            "marketCap": 982000000000,
            "pe": 22.45,
            "avgVolume20d": 3580000,
            "avgVolume3d": 3120000,
            "high52w": 503.99,
            "low52w": 398.52,
            "rs": 68,
            "ard": 1.8,
            "trendIntensity": 62,
        },
        {
            "symbol": "JPM",
            "name": "JPMorgan Chase & Co.",
            "price": 198.34,
            "change": -1.23,
            "changePercent": -0.62,
            "volume": 9870000,
            "marketCap": 574000000000,
            "pe": 11.89,
            "avgVolume20d": 11200000,
            "avgVolume3d": 9450000,
            "high52w": 243.77,
            "low52w": 167.52,
            "rs": 54,
            "ard": -0.8,
            "trendIntensity": 48,
        },
        {
            "symbol": "V",
            "name": "Visa Inc.",
            "price": 289.45,
            "change": 3.78,
            "changePercent": 1.32,
            "volume": 6420000,
            "marketCap": 578000000000,
            "pe": 32.15,
            "avgVolume20d": 7100000,
            "avgVolume3d": 6280000,
            "high52w": 312.44,
            "low52w": 244.11,
            "rs": 73,
            "ard": 2.9,
            "trendIntensity": 69,
        },
        {
            "symbol": "WMT",
            "name": "Walmart Inc.",
            "price": 72.89,
            "change": 0.45,
            "changePercent": 0.62,
            "volume": 8540000,
            "marketCap": 591000000000,
            "pe": 35.67,
            "avgVolume20d": 8920000,
            "avgVolume3d": 8110000,
            "high52w": 85.54,
            "low52w": 59.13,
            "rs": 61,
            "ard": 1.2,
            "trendIntensity": 55,
        },
        {
            "symbol": "JNJ",
            "name": "Johnson & Johnson",
            "price": 159.23,
            "change": -0.89,
            "changePercent": -0.56,
            "volume": 6780000,
            "marketCap": 385000000000,
            "pe": 24.78,
            "avgVolume20d": 7450000,
            "avgVolume3d": 6520000,
            "high52w": 177.05,
            "low52w": 143.13,
            "rs": 52,
            "ard": -0.5,
            "trendIntensity": 45,
        },
        {
            "symbol": "PG",
            "name": "Procter & Gamble Co.",
            "price": 168.92,
            "change": 1.56,
            "changePercent": 0.93,
            "volume": 5120000,
            "marketCap": 401000000000,
            "pe": 26.34,
            "avgVolume20d": 5680000,
            "avgVolume3d": 4980000,
            "high52w": 178.96,
            "low52w": 146.91,
            "rs": 64,
            "ard": 1.6,
            "trendIntensity": 57,
        },
        {
            "symbol": "MA",
            "name": "Mastercard Inc.",
            "price": 478.56,
            "change": 5.23,
            "changePercent": 1.10,
            "volume": 2890000,
            "marketCap": 450000000000,
            "pe": 38.92,
            "avgVolume20d": 3120000,
            "avgVolume3d": 2750000,
            "high52w": 512.88,
            "low52w": 398.42,
            "rs": 75,
            "ard": 3.2,
            "trendIntensity": 71,
        },
        {
            "symbol": "HD",
            "name": "The Home Depot Inc.",
            "price": 387.45,
            "change": -2.34,
            "changePercent": -0.60,
            "volume": 3450000,
            "marketCap": 389000000000,
            "pe": 27.56,
            "avgVolume20d": 3780000,
            "avgVolume3d": 3290000,
            "high52w": 420.45,
            "low52w": 312.68,
            "rs": 56,
            "ard": -1.1,
            "trendIntensity": 49,
        },
        {
            "symbol": "DIS",
            "name": "The Walt Disney Company",
            "price": 112.34,
            "change": 2.87,
            "changePercent": 2.62,
            "volume": 11230000,
            "marketCap": 205000000000,
            "pe": -1,
            "avgVolume20d": 12100000,
            "avgVolume3d": 10890000,
            "high52w": 124.35,
            "low52w": 83.91,
            "rs": 58,
            "ard": 2.1,
            "trendIntensity": 52,
        },
        {
            "symbol": "NFLX",
            "name": "Netflix Inc.",
            "price": 682.45,
            "change": 12.89,
            "changePercent": 1.93,
            "volume": 4560000,
            "marketCap": 294000000000,
            "pe": 48.67,
            "avgVolume20d": 5020000,
            "avgVolume3d": 4380000,
            "high52w": 725.43,
            "low52w": 445.73,
            "rs": 81,
            "ard": 4.5,
            "trendIntensity": 79,
        },
        {
            "symbol": "INTC",
            "name": "Intel Corporation",
            "price": 48.92,
            "change": -1.12,
            "changePercent": -2.24,
            "volume": 45670000,
            "marketCap": 203000000000,
            "pe": 15.23,
            "avgVolume20d": 49800000,
            "avgVolume3d": 43900000,
            "high52w": 68.49,
            "low52w": 42.36,
            "rs": 28,
            "ard": -4.2,
            "trendIntensity": 22,
        },
        {
            "symbol": "CSCO",
            "name": "Cisco Systems Inc.",
            "price": 56.78,
            "change": 0.67,
            "changePercent": 1.19,
            "volume": 18920000,
            "marketCap": 232000000000,
            "pe": 19.45,
            "avgVolume20d": 20500000,
            "avgVolume3d": 18200000,
            "high52w": 61.23,
            "low52w": 48.07,
            "rs": 62,
            "ard": 1.4,
            "trendIntensity": 56,
        },
        {
            "symbol": "ADBE",
            "name": "Adobe Inc.",
            "price": 578.23,
            "change": 7.45,
            "changePercent": 1.31,
            "volume": 2340000,
            "marketCap": 265000000000,
            "pe": 52.34,
            "avgVolume20d": 2680000,
            "avgVolume3d": 2280000,
            "high52w": 638.25,
            "low52w": 506.09,
            "rs": 77,
            "ard": 3.6,
            "trendIntensity": 73,
        },
    ]

    for stock in stocks:
        stock["maData"] = _generate_ma_data(stock["price"])

    return stocks


def _calculate_advice(stock: dict) -> Literal["buy", "sell", "hold"]:
    if stock["changePercent"] > 2 and stock["rs"] > 60 and stock["ard"] > 0:
        return "buy"
    if stock["changePercent"] < -2 and stock["rs"] < 40 and stock["ard"] < 0:
        return "sell"
    return "hold"


@app.get("/api/stocks")
def get_stocks() -> list[dict]:
    return _stocks_seed_data()


@app.get("/api/stock-advice")
def get_stock_advice(symbols: Optional[str] = None) -> dict:
    # region agent log
    _debug_log("get_stock_advice_entry", {"symbols": symbols}, hypothesis_id="H3")
    # endregion agent log
    stocks = _stocks_seed_data()
    symbol_filter = {s.strip() for s in symbols.split(",")} if symbols else None
    advice = {}
    for stock in stocks:
        if symbol_filter and stock["symbol"] not in symbol_filter:
            continue
        advice[stock["symbol"]] = _calculate_advice(stock)
    # region agent log
    _debug_log("get_stock_advice_exit", {"count": len(advice)}, hypothesis_id="H3")
    # endregion agent log
    return {"advice": advice}


@app.get("/api/analysis/news")
def get_market_news() -> list[dict]:
    return [
        {
            "id": 1,
            "title": "Federal Reserve Signals Potential Rate Cut in Q2",
            "source": "Bloomberg",
            "time": "2 hours ago",
            "sentiment": "positive",
        },
        {
            "id": 2,
            "title": "Tech Stocks Rally on Strong Earnings Reports",
            "source": "CNBC",
            "time": "4 hours ago",
            "sentiment": "positive",
        },
        {
            "id": 3,
            "title": "Oil Prices Decline Amid Supply Concerns",
            "source": "Reuters",
            "time": "5 hours ago",
            "sentiment": "negative",
        },
        {
            "id": 4,
            "title": "Banking Sector Shows Resilience in Q4",
            "source": "Financial Times",
            "time": "6 hours ago",
            "sentiment": "positive",
        },
    ]


@app.get("/api/analysis/order-book")
def get_order_book() -> list[dict]:
    return [
        {"price": 178.50, "buyQty": 12500, "sellQty": 0, "type": "buy"},
        {"price": 178.48, "buyQty": 8900, "sellQty": 0, "type": "buy"},
        {"price": 178.45, "buyQty": 15600, "sellQty": 0, "type": "buy"},
        {"price": 178.52, "buyQty": 0, "sellQty": 9800, "type": "sell"},
        {"price": 178.55, "buyQty": 0, "sellQty": 11200, "type": "sell"},
        {"price": 178.58, "buyQty": 0, "sellQty": 7500, "type": "sell"},
    ]


@app.get("/api/analysis/orders")
def get_orders() -> list[dict]:
    return [
        {
            "id": "ORD001",
            "symbol": "AAPL",
            "type": "BUY",
            "qty": 100,
            "price": 178.45,
            "status": "Executed",
            "time": "09:45 AM",
        },
        {
            "id": "ORD002",
            "symbol": "MSFT",
            "type": "SELL",
            "qty": 50,
            "price": 415.89,
            "status": "Pending",
            "time": "10:12 AM",
        },
        {
            "id": "ORD003",
            "symbol": "GOOGL",
            "type": "BUY",
            "qty": 75,
            "price": 142.78,
            "status": "Executed",
            "time": "11:30 AM",
        },
    ]


@app.get("/api/analysis/promoter-holdings")
def get_promoter_holdings() -> list[dict]:
    return [
        {"company": "AAPL", "quarter": "Q4 2025", "current": 58.2, "previous": 58.5, "change": -0.3},
        {"company": "MSFT", "quarter": "Q4 2025", "current": 62.1, "previous": 61.8, "change": 0.3},
        {"company": "GOOGL", "quarter": "Q4 2025", "current": 55.7, "previous": 56.2, "change": -0.5},
    ]


@app.get("/api/analysis/institutional-holdings")
def get_institutional_holdings() -> list[dict]:
    return [
        {"company": "NVDA", "institution": "Vanguard", "current": 8.5, "previous": 8.2, "change": 0.3},
        {"company": "TSLA", "institution": "BlackRock", "current": 6.2, "previous": 6.8, "change": -0.6},
        {"company": "META", "institution": "Fidelity", "current": 5.9, "previous": 5.5, "change": 0.4},
    ]


@app.get("/api/accounts")
def get_accounts() -> list[dict]:
    return [
        {
            "id": "robinhood",
            "name": "Robinhood",
            "logo": "🎯",
            "balance": 45234.56,
            "dayChange": 1234.45,
            "dayChangePercent": 2.8,
            "status": "active",
            "lastSync": "2 min ago",
        },
        {
            "id": "fidelity",
            "name": "Fidelity",
            "logo": "💼",
            "balance": 123456.78,
            "dayChange": -543.21,
            "dayChangePercent": -0.44,
            "status": "active",
            "lastSync": "5 min ago",
        },
        {
            "id": "jpmorgan",
            "name": "JP Morgan",
            "logo": "🏦",
            "balance": 87650.00,
            "dayChange": 2100.50,
            "dayChangePercent": 2.45,
            "status": "syncing",
            "lastSync": "Syncing...",
        },
    ]


@app.get("/api/candlesticks")
def get_candlesticks(symbol: str, granularity: str = "1M") -> list[dict]:
    # region agent log
    _debug_log("get_candlesticks_entry", {"symbol": symbol, "granularity": granularity}, hypothesis_id="H4")
    # endregion agent log
    data_points_map = {
        "1D": 78,
        "5D": 5,
        "1W": 35,
        "1M": 30,
        "3M": 60,
        "6M": 120,
        "1Y": 252,
        "ALL": 365,
    }
    points = data_points_map.get(granularity, 30)
    rng = _stable_rng(f"{symbol}-{granularity}")
    base_price = 1500 + rng.random() * 500
    data = []

    for i in range(points - 1, -1, -1):
        date = datetime.utcnow()
        if granularity == "1D":
            date -= timedelta(minutes=i * 5)
            date_str = date.strftime("%I:%M %p")
        elif granularity == "1W":
            date -= timedelta(hours=i * 4)
            date_str = date.strftime("%b %d")
        else:
            date -= timedelta(days=i)
            date_str = date.strftime("%b %d")

        open_price = base_price + (rng.random() - 0.5) * 20
        close_price = open_price + (rng.random() - 0.5) * 40
        high = max(open_price, close_price) + rng.random() * 15
        low = min(open_price, close_price) - rng.random() * 15
        volume = int(rng.random() * 5000000) + 1000000

        data.append(
            {
                "date": date_str,
                "open": round(open_price, 2),
                "high": round(high, 2),
                "low": round(low, 2),
                "close": round(close_price, 2),
                "volume": volume,
            }
        )

        base_price = close_price

    # region agent log
    _debug_log("get_candlesticks_exit", {"count": len(data)}, hypothesis_id="H4")
    # endregion agent log
    return data


@app.post("/api/ai-chat")
def ai_chat(payload: dict) -> dict:
    message = str(payload.get("message", "")).strip()
    lower_message = message.lower()

    if not message:
        return {"response": "Please enter a question so I can help."}
    if "market" in lower_message or "analysis" in lower_message:
        response = (
            "Based on current market conditions, the indices are showing positive momentum. Tech stocks "
            "are leading with a 2.3% gain, while financials are up 1.8%. The overall market sentiment is "
            "bullish with strong volume support. Key levels to watch: S&P 500 at 4,850 (resistance) and 4,780 (support)."
        )
    elif "gainers" in lower_message or "top" in lower_message:
        response = (
            "Here are today's top gainers:\n\n1. NVDA - +5.8% at $875.40\n2. TSLA - +4.2% at $248.90\n3. AAPL - +3.5% at $178.45\n\n"
            "All three are showing strong volume and technical breakouts. NVDA is particularly strong due to AI chip demand."
        )
    elif "portfolio" in lower_message or "performance" in lower_message:
        response = (
            "Your portfolio is performing well with a +8.5% return this quarter. Your tech holdings (65% allocation) "
            "are driving gains. Consider rebalancing if tech exceeds 70%. Your risk metrics look healthy with a Sharpe ratio of 1.8."
        )
    elif "aapl" in lower_message or "apple" in lower_message:
        response = (
            "AAPL is currently trading at $178.45, up 3.5% today. Technical indicators show:\n"
            "• RSI: 68 (approaching overbought)\n"
            "• Moving Averages: Above 20, 50, and 200 MA\n"
            "• Volume: 15% above average\n"
            "• Next resistance: $182.50\n"
            "• Support: $175.00\n\n"
            "Overall outlook: Bullish short-term."
        )
    elif "risk" in lower_message or "volatility" in lower_message:
        response = (
            "Current market volatility (VIX) is at 14.2, indicating low fear levels. Your portfolio beta is 1.15, "
            "meaning slightly more volatile than the market. Consider hedging if VIX rises above 20. Diversification score: 7.8/10."
        )
    elif "buy" in lower_message or "sell" in lower_message or "recommend" in lower_message:
        response = (
            "I can provide analysis but cannot give direct buy/sell recommendations. However, I notice strong technical "
            "setups in MSFT and GOOGL. Both are above key moving averages with positive momentum. Review your risk tolerance "
            "and investment goals before making decisions."
        )
    elif "hello" in lower_message or "hi" in lower_message or "hey" in lower_message:
        response = "Hello! How can I help you with your trading and investment decisions today?"
    else:
        response = (
            f"I understand you're asking about {message}. I can help you analyze stocks, market trends, portfolio performance, "
            "and provide technical insights. Could you be more specific about what you'd like to know?"
        )

    return {"response": response}
