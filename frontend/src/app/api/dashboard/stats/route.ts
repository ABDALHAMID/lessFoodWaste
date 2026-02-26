import { NextResponse } from 'next/server';

export async function GET() {
    const historical_chart = [];
    const today = new Date();
    // Generate 365 days of historical data backwards from yesterday
    for (let i = 365; i >= 1; i--) {
        const d = new Date(today.getTime() - i * 86400000);
        const dateStr = d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
        // Generate some realistic-looking wave data
        const baseVal = 300 + Math.sin(i / 10) * 50 + Math.cos(i / 5) * 30;
        const actual = Math.round(baseVal + (Math.random() * 40 - 20));
        const baseForecast = Math.round(baseVal);
        historical_chart.push({
            date: dateStr,
            actual,
            baseForecast,
            upper: Math.round(baseForecast * 1.08),
            lower: Math.round(baseForecast * 0.92),
            forecast: baseForecast
        });
    }

    return NextResponse.json({
        historical_chart,
        system_stats: [
            { label: "Model Accuracy", value: "94.2%", sub: "last 30 days" },
            { label: "Avg Daily Waste", value: "3.4%", sub: "below target" },
            { label: "Active Menu Items", value: "12", sub: "dishes tracked" },
            { label: "Data Points", value: "1,840", sub: "training records" },
        ]
    });
}
