#!/usr/bin/env python3
import sys
sys.path.append('c:\\Users\\Gametech\\Documents\\GitHub\\lessFoodWaste\\backend')

import chatbot

def test_chatbot():
    """Test the chatbot with direct API"""
    print("Testing chatbot initialization...")
    chatbot.init_chatbot()
    
    print("\nTesting direct API call...")
    response = chatbot.ask_bot_direct("What ingredients do I have that are expiring soon?")
    print(f"Response: {response}")
    
    print("\nTesting main ask_bot function...")
    response2 = chatbot.ask_bot("How can I reduce food waste?")
    print(f"Response: {response2}")

if __name__ == "__main__":
    test_chatbot()
