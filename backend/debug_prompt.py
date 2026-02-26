#!/usr/bin/env python3
import sys
sys.path.append('c:\\Users\\Gametech\\Documents\\GitHub\\lessFoodWaste\\backend')

import chatbot

def debug_prompt():
    """Debug the prompt construction"""
    print("Getting inventory...")
    inventory = chatbot.get_current_inventory()
    print(f"Inventory: {repr(inventory)}")
    
    print("\nBuilding prompt...")
    prompt = chatbot._build_prompt(inventory, "What ingredients are expiring soon?")
    print(f"Prompt: {repr(prompt)}")
    
    print("\nTesting direct API call...")
    response = chatbot.ask_bot_direct("What ingredients are expiring soon?")
    print(f"Response: {repr(response)}")

if __name__ == "__main__":
    debug_prompt()
