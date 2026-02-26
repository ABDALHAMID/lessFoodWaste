#!/usr/bin/env python3
import sys
sys.path.append('c:\\Users\\Gametech\\Documents\\GitHub\\lessFoodWaste\\backend')

import chatbot

def test_french_chatbot():
    """Test chatbot with French responses"""
    print("Testing French chatbot...")
    chatbot.init_chatbot()
    
    print("\nTesting French response...")
    response = chatbot.ask_bot("Quels ingrédients vont expirer bientôt?")
    print(f"Réponse française: {response}")

if __name__ == "__main__":
    test_french_chatbot()
