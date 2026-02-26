#!/usr/bin/env python3
"""
Debug guide for dashboard chart interactivity
"""

def debug_dashboard_chart():
    print("🔍 Dashboard Chart Debug Guide")
    print("=" * 50)
    
    print("\n📋 Console Logs to Check:")
    print("1. 🔄 Timeframe changed logs:")
    print("   🔄 Timeframe changed from 7d to 14d")
    print("   📊 API History Data: [array of historical data]")
    print("   📈 Combined Data Length: [total data points]")
    
    print("\n2. 📊 Chart Data Debug logs:")
    print("   🔍 Chart Data Debug:")
    print("     - baseChartData length: [number]")
    print("     - timeframe: [7d/14d/1m/1y]")
    print("     - timeOffset: [0 to -365]")
    print("     - daysToKeep: [7/14/30/365]")
    print("     - historicalData length: [number]")
    print("     - futureData length: [number]")
    print("     - maxOffset: [calculated value]")
    print("     - safeOffset: [calculated value]")
    print("     - startIndex: [calculated value]")
    print("     - endIndex: [calculated value]")
    print("     - historicalSlice length: [number]")
    print("     - final result length: [number]")
    print("     - showing future data: [true/false]")
    
    print("\n3. 📊 TimeOffset Slider logs:")
    print("   📊 TimeOffset changed from 0 to -7")
    
    print("\n🎯 Expected Behavior:")
    print("✅ When timeframe changes:")
    print("  - Console shows '🔄 Timeframe changed from X to Y'")
    print("  - New API data is fetched")
    print("  - Chart updates with new data")
    
    print("\n✅ When timeOffset changes:")
    print("  - Console shows '📊 TimeOffset changed from X to Y'")
    print("  - Chart data is recalculated")
    print("  - Historical window shifts")
    print("  - Future data shows/hides based on offset")
    
    print("\n🐛 Common Issues to Check:")
    print("❌ No console logs when changing timeframe")
    print("❌ baseChartData.length is 0")
    print("❌ historicalData.length is less than expected")
    print("❌ timeOffset changes don't trigger recalculation")
    print("❌ Chart shows same data regardless of controls")
    
    print("\n🔧 Browser Console Steps:")
    print("1. Open browser dev tools (F12)")
    print("2. Go to Console tab")
    print("3. Change timeframe dropdown")
    print("4. Move timeline slider")
    print("5. Check for debug logs above")
    print("6. Verify chart updates visually")
    
    print("\n📊 Data Flow Expected:")
    print("API → history + future → baseChartData")
    print("baseChartData → filteredChartData (based on timeframe/offset)")
    print("filteredChartData → chartDataWithMargin (with safety margin)")
    print("chartDataWithMargin → Chart display")
    
    print("\n✅ Debug mode activated!")

if __name__ == "__main__":
    debug_dashboard_chart()
