#!/usr/bin/env python3
import sys
sys.path.append('c:\\Users\\Gametech\\Documents\\GitHub\\lessFoodWaste\\backend')

import chatbot

def test_enhanced_chatbot():
    """Test the enhanced chatbot with database integration"""
    print("Testing enhanced chatbot with qwen2.5:1.5b model...")
    chatbot.init_chatbot()
    
    print("\nTesting chatbot with database context...")
    response = chatbot.ask_bot("What's our sales trend and what should I cook with the current inventory?")
    print(f"Response: {response}")

if __name__ == "__main__":
    test_enhanced_chatbot()
