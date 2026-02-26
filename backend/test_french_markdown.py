#!/usr/bin/env python3
import sys
sys.path.append('c:\\Users\\Gametech\\Documents\\GitHub\\lessFoodWaste\\backend')

import chatbot

def test_french_markdown_chatbot():
    """Test chatbot with French responses and markdown formatting"""
    print("Testing French chatbot with markdown support...")
    chatbot.init_chatbot()
    
    print("\nTesting French response with markdown...")
    response = chatbot.ask_bot("Quels ingrédients vont expirer bientôt? Donne-moi un tableau avec les quantités.")
    print(f"Réponse française avec markdown:\n{response}")
    
    print("\n" + "="*50)
    
    print("\nTesting another query for markdown formatting...")
    response2 = chatbot.ask_bot("Analyse mes tendances de ventes cette semaine")
    print(f"Réponse française avec markdown:\n{response2}")

if __name__ == "__main__":
    test_french_markdown_chatbot()
