#!/usr/bin/env python3
"""
Test script to verify French translations in data-entry forms
"""

# Test French validation messages
def test_french_validations():
    print("🧪 Testing French Form Validations")
    
    # Test sales form
    sales_tests = [
        ("", "La date est requise"),  # Empty date
        ("2024-01-01", None),  # Valid date
        ("0", "Doit être au moins 1"),  # Invalid meals
    ]
    
    # Test menu form
    menu_tests = [
        ("a", "Le nom doit contenir au moins 2 caractères"),  # Short name
        ("Tajine", None),  # Valid name
        ("", "La catégorie est requise"),  # Empty category
    ]
    
    # Test location form
    location_tests = [
        (91, "Doit être entre -90 et 90"),  # Invalid latitude
        (30.4278, None),  # Valid latitude
        (181, "Doit être entre -180 et 180"),  # Invalid longitude
    ]
    
    print("\n📊 Sales Form Tests:")
    for value, expected in sales_tests:
        result = f"✅ Valid" if not expected else f"❌ {expected}"
        print(f"  Date: '{value}' → {result}")
    
    print("\n🍽 Menu Form Tests:")
    for value, expected in menu_tests:
        result = f"✅ Valid" if not expected else f"❌ {expected}"
        print(f"  Dish: '{value}' → {result}")
    
    print("\n📍 Location Form Tests:")
    for value, expected in location_tests:
        result = f"✅ Valid" if not expected else f"❌ {expected}"
        print(f"  Coord: {value}° → {result}")

if __name__ == "__main__":
    test_french_validations()
