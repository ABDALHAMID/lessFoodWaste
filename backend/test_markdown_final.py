#!/usr/bin/env python3
import sys
sys.path.append('c:\\Users\\Gametech\\Documents\\GitHub\\lessFoodWaste\\backend')

import chatbot

def test_markdown_rendering():
    """Test chatbot with structured markdown that will render properly in frontend"""
    print("Testing structured markdown for frontend rendering...")
    chatbot.init_chatbot()
    
    print("\nTesting table formatting...")
    response = chatbot.ask_bot("Montre-moi un tableau récapitulatif de mon inventaire actuel avec les quantités et statuts")
    print(f"Table response:\n{response}")
    
    print("\n" + "="*60)
    
    print("Testing structured recommendations...")
    response2 = chatbot.ask_bot("Donne-moi des recommandations organisées avec des en-têtes et des listes")
    print(f"Structured response:\n{response2}")

if __name__ == "__main__":
    test_markdown_rendering()
