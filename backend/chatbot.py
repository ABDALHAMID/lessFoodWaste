# chatbot.py — optimized for latency
import os
import requests
import json
from datetime import datetime, timedelta
from typing import Optional

import database
import models

# --- Configuration (override with environment variables) ---
OLLAMA_URL = os.getenv("OLLAMA_URL", "http://localhost:11434")
MODEL = os.getenv("OLLAMA_MODEL", "qwen2.5:1.5b")  # use qwen2.5:1.5b model
NUM_CTX = int(os.getenv("OLLAMA_NUM_CTX", "512"))
NUM_PREDICT = int(os.getenv("OLLAMA_NUM_PREDICT", "150"))
TEMPERATURE = float(os.getenv("OLLAMA_TEMPERATURE", "0.1"))
REQUEST_TIMEOUT = int(os.getenv("OLLAMA_TIMEOUT", "120"))  # seconds
INVENTORY_TTL_SECONDS = int(os.getenv("INVENTORY_TTL_SECONDS", "15"))  # cache fresh inventory for n seconds

# --- Short system info (compact, token-efficient) ---
APP_INFO_SHORT = (
    "HOSMONY: predicts meals & reduces food waste. "
    "Uses XGBoost + local weather. Rain -> fewer customers. "
    "Expiring stock -> recommend donation."
)

# --- Simple inventory cache with TTL (avoid repeated DB hits + prompt bloat) ---
_inventory_cache: Optional[str] = None
_inventory_cache_updated_at: Optional[datetime] = None


def _fetch_inventory_from_db() -> str:
    """Read DB and return a simple inventory string."""
    try:
        db = next(database.get_db())
        items = db.query(models.Inventory).all()
        if not items:
            return "no inventory"
        
        # Simple format: "Poulet: 12.5kg, Tomates: 6kg, Bœuf: 1.5kg"
        parts = []
        for it in items:
            qty = f"{int(it.current_qty)}" if float(it.current_qty).is_integer() else f"{it.current_qty}"
            unit = (it.unit or "").strip()
            parts.append(f"{it.ingredient_name}: {qty}{unit}")
        
        db.close()
        return ", ".join(parts)
    except Exception as e:
        return f"inventory error: {str(e)}"


def get_current_inventory(force_refresh: bool = False) -> str:
    """Return a cached (TTL) compact inventory string."""
    global _inventory_cache, _inventory_cache_updated_at
    now = datetime.now()
    if (
        not force_refresh
        and _inventory_cache is not None
        and _inventory_cache_updated_at is not None
        and (now - _inventory_cache_updated_at).total_seconds() < INVENTORY_TTL_SECONDS
    ):
        return _inventory_cache

    _inventory_cache = _fetch_inventory_from_db()
    _inventory_cache_updated_at = now
    return _inventory_cache


def init_chatbot():
    """Lightweight init: verify Ollama reachable and model available (non-blocking)."""
    try:
        # Use /api/tags endpoint to check if Ollama is running
        health_url = f"{OLLAMA_URL}/api/tags"
        resp = requests.get(health_url, timeout=REQUEST_TIMEOUT)
        if resp.status_code == 200:
            models = resp.json().get("models", [])
            model_names = [m.get("name", "") for m in models]
            if MODEL in model_names:
                print(f"✅ Ollama reachable at {OLLAMA_URL}; using model={MODEL}")
            else:
                print(f"⚠️ Model {MODEL} not found. Available models: {model_names}")
        else:
            print(f"⚠️ Ollama ping returned {resp.status_code} (OK if starting up).")
    except Exception as e:
        print(f"⚠️ Ollama ping failed: {e} (make sure Ollama is running).")


def _fetch_sales_history() -> str:
    """Fetch recent sales history for chatbot context."""
    try:
        db = next(database.get_db())
        # Get last 30 days of sales data
        from datetime import datetime, timedelta
        thirty_days_ago = datetime.now() - timedelta(days=30)
        
        sales = db.query(models.SalesHistory).filter(
            models.SalesHistory.date >= thirty_days_ago
        ).order_by(models.SalesHistory.date.desc()).limit(10).all()
        
        if not sales:
            return "No recent sales data available."
        
        sales_info = []
        for sale in sales:
            sales_info.append(f"{sale.date.strftime('%Y-%m-%d')}: {sale.total_meals} meals")
        
        db.close()
        return "Recent sales: " + ", ".join(sales_info)
    except Exception as e:
        return f"Sales data error: {str(e)}"


def _fetch_menu_info() -> str:
    """Fetch menu information for chatbot context."""
    try:
        db = next(database.get_db())
        menu_items = db.query(models.Menu).all()
        
        if not menu_items:
            return "No menu data available."
        
        menu_info = []
        for item in menu_items:
            menu_info.append(f"{item.dish_name} ({item.category})")
        
        db.close()
        return "Menu items: " + ", ".join(menu_info)
    except Exception as e:
        return f"Menu data error: {str(e)}"


def _build_prompt(inventory_block: str, question: str) -> str:
    """Enhanced prompt with database context in French and markdown support."""
    sales_history = _fetch_sales_history()
    menu_info = _fetch_menu_info()
    
    prompt = f"""Vous êtes un assistant de cuisine pour le restaurant WasteLess. 
Inventaire actuel: {inventory_block}
{sales_history}
{menu_info}

Instructions:
- Répondez UNIQUEMENT en français
- Utilisez le format Markdown pour structurer vos réponses
- Utilisez des tableaux pour les listes d'ingrédients ou les données numériques
- Utilisez des en-têtes (##, ###) pour organiser l'information
- Mettez en gras les éléments importants avec **texte**
- Utilisez des listes à puces pour les recommandations

Question: {question}

Répondez en français avec un formatage Markdown approprié:"""
    return prompt


def ask_bot_direct(query: str, force_inventory_refresh: bool = False) -> str:
    """
    Call Ollama directly with a small prompt and optimized options.
    Returns a short string answer or an explanatory error message.
    """
    try:
        current_inventory = get_current_inventory(force_refresh=force_inventory_refresh)

        prompt = _build_prompt(current_inventory, query)

        payload = {
            "model": MODEL,
            "prompt": prompt,
            "stream": False
        }

        url = f"{OLLAMA_URL}/api/generate"
        resp = requests.post(url, json=payload, timeout=REQUEST_TIMEOUT)

        if resp.status_code != 200:
            # capture Ollama error body if possible
            try:
                body = resp.json()
            except Exception:
                body = resp.text
            return f"Ollama API error {resp.status_code}: {body}"

        # Ollama's local API returns JSON — try to fetch the response text reliably
        data = resp.json()
        # common fields vary by version; try a few keys safely
        for key in ("response", "text", "result", "output"):
            if isinstance(data, dict) and key in data:
                answer = data.get(key)
                if isinstance(answer, str):
                    return answer.strip()
                # if it's nested structure, attempt to extract a string
                if isinstance(answer, dict) and "content" in answer:
                    return str(answer["content"]).strip()

        # fallback: pretty-print whole JSON in brief
        return json.dumps(data)[:1000]

    except requests.exceptions.Timeout:
        return "Chatbot timeout - please try again"
    except Exception as e:
        return f"Chatbot direct error: {str(e)}"


def ask_bot(query: str) -> str:
    """Primary entry used by your FastAPI endpoint."""
    return ask_bot_direct(query)