#!/usr/bin/env python3
import requests

def test_with_different_params():
    """Test with minimal parameters"""
    payloads = [
        {
            "model": "qwen3:4b",
            "prompt": "Say hello",
            "stream": False
        },
        {
            "model": "qwen3-vl:4b", 
            "prompt": "Say hello",
            "stream": False
        },
        {
            "model": "qwen3:4b",
            "prompt": "Say hello",
            "stream": False,
            "options": {
                "temperature": 0.7,
                "top_p": 0.9
            }
        }
    ]
    
    for i, payload in enumerate(payloads):
        print(f"\n--- Test {i+1} with {payload['model']} ---")
        try:
            resp = requests.post("http://localhost:11434/api/generate", json=payload, timeout=10)
            if resp.status_code == 200:
                data = resp.json()
                response = data.get('response', 'No response field')
                print(f"Response: '{response}'")
                print(f"Full data keys: {list(data.keys()) if isinstance(data, dict) else 'Not a dict'}")
            else:
                print(f"Error: {resp.status_code} - {resp.text}")
        except Exception as e:
            print(f"Exception: {e}")

if __name__ == "__main__":
    test_with_different_params()
