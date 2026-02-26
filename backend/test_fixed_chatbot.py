#!/usr/bin/env python3
import sys
sys.path.append('c:\\Users\\Gametech\\Documents\\GitHub\\lessFoodWaste\\backend')

import chatbot

def test_fixed_chatbot():
    """Test the fixed chatbot"""
    print("Testing fixed chatbot initialization...")
    chatbot.init_chatbot()
    
    print("\nTesting chatbot query...")
    response = chatbot.ask_bot("What ingredients do I have that are expiring soon?")
    print(f"Response: {response}")

if __name__ == "__main__":
    test_fixed_chatbot()
