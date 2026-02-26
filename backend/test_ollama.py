#!/usr/bin/env python3
import requests
import json

def test_ollama():
    """Test if Ollama is responding"""
    try:
        response = requests.post('http://localhost:11434/api/generate', 
                              json={
                                  "model": "qwen3-vl:4b",
                                  "prompt": "Hello, can you respond quickly?",
                                  "stream": False,
                                  "options": {
                                      "temperature": 0.1,
                                      "num_ctx": 2048
                                  }
                              })
        
        if response.status_code == 200:
            result = response.json()
            print("✅ Ollama is working!")
            print(f"Response: {result.get('response', 'No response')}")
            return True
        else:
            print(f"❌ Ollama error: {response.status_code}")
            print(f"Response: {response.text}")
            return False
            
    except Exception as e:
        print(f"❌ Connection error: {e}")
        return False

if __name__ == "__main__":
    test_ollama()
