#!/usr/bin/env python3
import requests

def test_ollama_direct():
    """Test Ollama directly with a simple prompt"""
    payload = {
        "model": "qwen3-vl:4b",
        "prompt": "Hello, respond with just 'Working!'",
        "stream": False,
        "options": {
            "temperature": 0.1,
            "num_ctx": 512,
            "num_predict": 50,
        },
    }
    
    try:
        resp = requests.post("http://localhost:11434/api/generate", json=payload, timeout=20)
        if resp.status_code == 200:
            data = resp.json()
            print(f"Response: {data.get('response', 'No response field')}")
        else:
            print(f"Error: {resp.status_code} - {resp.text}")
    except Exception as e:
        print(f"Exception: {e}")

if __name__ == "__main__":
    test_ollama_direct()
