# Ollama Setup Guide

## 1. Install Ollama
Download and install Ollama from https://ollama.ai/

## 2. Start Ollama Service
After installation, start Ollama:
```bash
# On Windows, Ollama should start automatically
# If not, run:
ollama serve
```

## 3. Pull Required Models
```bash
# Pull the chat model
ollama pull qwen3-vl:4b

# Pull the embedding model (for vector search)
ollama pull nomic-embed-text
```

## 4. Verify Installation
```bash
ollama list
```

## 5. Test the Models
```bash
# Test chat model
ollama run qwen3-vl:4b "Hello, how are you?"

# Test embedding model
ollama run nomic-embed-text "test"
```

## 6. Start the Backend Server
```bash
cd backend
python main.py
```

## 7. Test the Chatbot
Send a POST request to http://localhost:8000/chat with:
```json
{
    "query": "What is HOSMONY?"
}
```

## Troubleshooting
- If you get "model not found" error, make sure you pulled the llama3 model
- If you get connection errors, ensure Ollama is running (check system tray or run `ollama serve`)
- The chatbot is configured to work with local Ollama on http://localhost:11434
