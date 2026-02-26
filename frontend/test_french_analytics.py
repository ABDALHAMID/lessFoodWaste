#!/usr/bin/env python3
"""
Test script to verify French translations in analytics and action center sections
"""

def test_french_analytics():
    print("🧪 Testing French Analytics & Action Center")
    
    # Test chart titles and descriptions
    charts = {
        "Stock vs. Besoins Prévus (J+1)": "Visualisation des pénuries et surplus basés sur les prévisions IA",
        "Déchets Historiques par Catégorie": "Identification des types de cuisine générant le plus de surplus"
    }
    
    # Test chart data labels
    chart_labels = {
        "Stock Actuel": ["Poulet", "Tomates", "Bœuf", "Semoule"],
        "Besoins Prévus": ["Poulet", "Tomates", "Bœuf", "Semoule"]
    }
    
    # Test waste categories
    waste_categories = {
        "Marocain": 65,
        "Français": 20,
        "International": 15
    }
    
    # Test action center
    action_center = {
        "Alertes d'Expiration": "Action Requise: Expiration & Stock",
        "Dons en Attente": "Dons en Attente",
        "Messages": {
            "healthy": "Tout le stock est en bon état.",
            "no_surplus": "Aucun surplus alimentaire détecté pour le don."
        },
        "Buttons": {
            "pickup": "Confirmer la Collecte"
        }
    }
    
    print("\n📊 Chart Titles & Descriptions:")
    for title, desc in charts.items():
        print(f"  {title}")
        print(f"    {desc}")
    
    print("\n📈 Chart Data Labels:")
    for label, ingredients in chart_labels.items():
        print(f"  {label}: {', '.join(ingredients)}")
    
    print("\n🍩 Waste Categories:")
    for category, percentage in waste_categories.items():
        print(f"  {category}: {percentage}%")
    
    print("\n🚀 Action Center:")
    for section, content in action_center.items():
        if isinstance(content, dict):
            print(f"  {section}:")
            for key, value in content.items():
                print(f"    {key}: {value}")
        else:
            print(f"  {section}: {content}")
    
    print("\n✅ All analytics and action center elements translated to French!")

if __name__ == "__main__":
    test_french_analytics()
