"use client";

import React, { useState, useEffect } from "react";
import axios from "axios";
import { motion } from "framer-motion";
import {
    AreaChart,
    Area,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip as RechartsTooltip,
    Legend,
    ResponsiveContainer,
    BarChart,
    Bar,
    PieChart,
    Pie,
    Cell
} from "recharts";
import {
    Utensils,
    TrendingUp,
    Leaf,
    DollarSign,
    ArrowUpRight,
    Loader2,
    Activity, Trash2, ChefHat, Database, AlertTriangle, HeartHandshake, CloudRain, Sun, Cloud
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Slider } from "@/components/ui/slider";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { TooltipProvider, Tooltip, TooltipTrigger, TooltipContent } from "@/components/ui/tooltip";

const BASE_URL = "http://127.0.0.1:8000";

const containerVariants = { hidden: { opacity: 0 }, visible: { opacity: 1, transition: { staggerChildren: 0.1 } } };
const itemVariants = { hidden: { opacity: 0, y: 20 }, visible: { opacity: 1, y: 0, transition: { duration: 0.4 } } };
const initialChartData = [
    { date: "Feb 15", actual: 312, forecast: 305, upper: 330, lower: 280 },
    { date: "Feb 16", actual: 287, forecast: 295, upper: 315, lower: 275 },
    { date: "Feb 17", actual: 356, forecast: 340, upper: 365, lower: 315 },
    { date: "Feb 18", actual: 298, forecast: 310, upper: 335, lower: 285 },
    { date: "Feb 19", actual: 412, forecast: 395, upper: 420, lower: 370 },
    { date: "Feb 20", actual: 376, forecast: 380, upper: 405, lower: 355 },
    { date: "Feb 21", actual: 340, forecast: 345, upper: 370, lower: 320 },
    { date: "Feb 22", actual: null, forecast: 362, upper: 390, lower: 334 },
    { date: "Feb 23", actual: null, forecast: 388, upper: 415, lower: 361 },
];

const initialMetrics = [
    {
        title: "Repas Prévus Aujourd'hui",
        value: "...",
        change: "+4.2%",
        desc: "vs. dernier Samedi",
        icon: Utensils,
        gradient: "from-blue-500 to-blue-600",
        glow: "shadow-blue-500/20",
    },
    {
        title: "Coût Économisé",
        value: "...",
        change: "+18.5%",
        desc: "ce mois",
        icon: DollarSign,
        gradient: "from-emerald-500 to-emerald-600",
        glow: "shadow-emerald-500/20",
    },
    {
        title: "Réduction Gaspillage Alimentaire",
        value: "...",
        change: "+11%",
        desc: "vs. base",
        icon: Leaf,
        gradient: "from-violet-500 to-violet-600",
        glow: "shadow-violet-500/20",
    },
];


const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
        return (
            <div className="bg-card border border-border rounded-lg p-3 shadow-xl text-xs space-y-1">
                <p className="font-semibold text-foreground mb-2">{label}</p>
                {payload.map((entry: any) => (
                    <div key={entry.name} className="flex items-center gap-2">
                        <span className="w-2 h-2 rounded-full" style={{ background: entry.color }} />
                        <span className="text-muted-foreground capitalize">{entry.name}:</span>
                        <span className="font-medium text-foreground">{entry.value ?? "—"}</span>
                    </div>
                ))}
            </div>
        );
    }
    return null;
};

export default function DashboardPage() {
    const [isLoading, setIsLoading] = useState(true);

    // Core Data States
    const [baseChartData, setBaseChartData] = useState<any[]>([]);
    const [timeframe, setTimeframe] = useState("7d");
    const [timeOffset, setTimeOffset] = useState(0); // 0 = present, negative goes back in time
    const [topMetrics, setTopMetrics] = useState<any[]>([]);
    const [systemStats, setSystemStats] = useState<any[]>([]);

    // New Feature States
    const [alerts, setAlerts] = useState<any[]>([]);
    const [donations, setDonations] = useState<any[]>([]);
    const [safetyMargin, setSafetyMargin] = useState(0);

    const iconMap: Record<string, any> = {
        "Activity": Activity, "Trash2": Trash2, "ChefHat": ChefHat, "Database": Database
    };

    useEffect(() => {
        const fetchDashboardData = async () => {
            try {
                setIsLoading(true);
                const futureDates = Array.from({ length: 7 }, (_, i) => new Date(Date.now() + (i + 1) * 86400000).toISOString().split('T')[0]);

                const [statsRes, menuRes, alertsRes, donationsRes, ...forecastsRes] = await Promise.all([
                    axios.get(`${BASE_URL}/api/dashboard/stats`),
                    axios.get(`${BASE_URL}/api/public/daily-menu`),
                    axios.get(`${BASE_URL}/api/inventory/alerts`),
                    axios.get(`${BASE_URL}/api/donations/recommendations`),
                    ...futureDates.map(d => axios.get(`${BASE_URL}/forecast/${d}`))
                ]);

                // 1. Chart Data
                const history = statsRes.data.historical_chart;
                console.log("📊 API History Data:", history);
                
                const futurePoints = forecastsRes.map((res, index) => {
                    const prediction = res.data;
                    const d = new Date(futureDates[index]);
                    const isTomorrow = index === 0;
                    const point = {
                        date: isTomorrow ? "Demain" : d.toLocaleDateString('fr-FR', { month: 'short', day: 'numeric' }),
                        actual: null,
                        baseForecast: Math.round(prediction.predicted_meals), // Store base without margin
                        lower: Math.round(prediction.confidence_interval[0]),
                        upper: Math.round(prediction.confidence_interval[1]),
                        isFuture: true
                    };
                    console.log(`  - Future point ${index}:`, point);
                    return point;
                });
                
                const combinedData = [...history, ...futurePoints];
                console.log("📈 Combined Data Length:", combinedData.length);
                setBaseChartData(combinedData);

                // 2. Top Metrics
                const ecoImpact = menuRes.data.eco_impact;
                const tomorrowPrediction = forecastsRes[0].data;
                setTopMetrics([
                    { title: "Repas Prévus Aujourd'hui", value: Math.round(tomorrowPrediction.predicted_meals).toString(), change: "+4.2%", desc: "vs. dernier Dimanche", icon: Utensils, gradient: "from-blue-500 to-blue-600", glow: "shadow-blue-500/20" },
                    { title: "Coût Économisé", value: `${(ecoImpact.food_saved_kg_month * 50).toLocaleString()} MAD`, change: "+18.5%", desc: "ce mois", icon: DollarSign, gradient: "from-emerald-500 to-emerald-600", glow: "shadow-emerald-500/20" },
                    { title: "Réduction Gaspillage Alimentaire", value: `${ecoImpact.food_saved_kg_month} kg`, change: "+11%", desc: "vs. base", icon: Leaf, gradient: "from-violet-500 to-violet-600", glow: "shadow-violet-500/20" }
                ]);

                // 3. System Stats
                const statsWithIcons = statsRes.data.system_stats.map((stat: any, index: number) => {
                    const icons = ["Activity", "Trash2", "ChefHat", "Database"];
                    const colors = ["text-blue-500", "text-emerald-500", "text-orange-500", "text-violet-500"];
                    const bgs = ["bg-blue-500/10", "bg-emerald-500/10", "bg-orange-500/10", "bg-violet-500/10"];
                    const borders = ["border-blue-500/20", "border-emerald-500/20", "border-orange-500/20", "border-violet-500/20"];
                    return { ...stat, icon: iconMap[icons[index]], color: colors[index], bg: bgs[index], border: borders[index] };
                });
                setSystemStats(statsWithIcons);

                // 4. Alerts & Donations
                setAlerts(alertsRes.data.alerts.slice(0, 3)); // Keep top 3 for UI limits
                setDonations(donationsRes.data.recommendations.slice(0, 2));

            } catch (error) {
                console.error("Dashboard Sync Failed:", error);
            } finally {
                setIsLoading(false);
            }
        };

        fetchDashboardData();
    }, [timeframe]); // Add timeframe as dependency to refetch when timeframe changes

    const filteredChartData = React.useMemo(() => {
        console.log("🔍 Chart Data Debug:");
        console.log("  - baseChartData length:", baseChartData.length);
        console.log("  - timeframe:", timeframe);
        console.log("  - timeOffset:", timeOffset);
        
        if (!baseChartData.length) return [];

        let daysToKeep = 7;
        if (timeframe === "14d") daysToKeep = 14;
        if (timeframe === "1m") daysToKeep = 30;
        if (timeframe === "1y") daysToKeep = 365;

        console.log("  - daysToKeep:", daysToKeep);

        // Split data into historical vs future
        const historicalData = baseChartData.filter(d => !d.isFuture);
        const futureData = baseChartData.filter(d => d.isFuture);
        
        console.log("  - historicalData length:", historicalData.length);
        console.log("  - futureData length:", futureData.length);

        // Offset logic: timeOffset is 0 to -365. We take Math.abs to go backwards.
        const maxOffset = Math.max(0, historicalData.length - daysToKeep);
        const safeOffset = Math.min(Math.abs(timeOffset), maxOffset);
        
        console.log("  - maxOffset:", maxOffset);
        console.log("  - safeOffset:", safeOffset);

        const endIndex = historicalData.length - safeOffset;
        const startIndex = Math.max(0, endIndex - daysToKeep);
        
        console.log("  - startIndex:", startIndex);
        console.log("  - endIndex:", endIndex);

        const historicalSlice = historicalData.slice(startIndex, endIndex);
        
        console.log("  - historicalSlice length:", historicalSlice.length);

        // Append future predictions ONLY if we are looking at present day (offset 0)
        const result = safeOffset === 0 ? [...historicalSlice, ...futureData] : historicalSlice;
        
        console.log("  - final result length:", result.length);
        console.log("  - showing future data:", safeOffset === 0);
        
        return result;
    }, [baseChartData, timeframe, timeOffset]);

    // Dynamically apply safety margin to chart data
    const chartDataWithMargin = filteredChartData.map(point => {
        if (point.isFuture) {
            const adjustedForecast = Math.round(point.baseForecast * (1 + (safetyMargin / 100)));
            return {
                ...point,
                forecast: adjustedForecast,
                // Adjust confidence bands slightly based on new forecast center
                upper: Math.round(adjustedForecast * 1.08),
                lower: Math.round(adjustedForecast * 0.92)
            };
        }
        return point;
    });

    if (isLoading) {
        return (
            <div className="flex h-[80vh] items-center justify-center flex-col gap-4">
                <Loader2 className="w-10 h-10 animate-spin text-primary" />
                <p className="text-muted-foreground animate-pulse font-medium">Synchronisation avec WasteLess IA...</p>
            </div>
        );
    }

    return (
        <div className="p-6 space-y-6 max-w-7xl mx-auto">

            {/* Top Metric Cards */}
            <motion.div variants={containerVariants} initial="hidden" animate="visible" className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {topMetrics.map((metric) => {
                    const Icon = metric.icon;
                    return (
                        <motion.div key={metric.title} variants={itemVariants}>
                            <motion.div
                                whileHover={{ scale: 1.025, y: -2 }}
                                transition={{ type: "spring", stiffness: 300, damping: 20 }}
                            >
                                <Card className={`relative overflow-hidden border-0 shadow-lg ${metric.glow}`}>
                                    {/* Gradient accent bar */}
                                    <div className={`absolute top-0 left-0 right-0 h-0.5 bg-gradient-to-r ${metric.gradient}`} />
                                    <CardContent className="p-6">
                                        <div className="flex items-start justify-between">
                                            <div>
                                                <p className="text-sm text-muted-foreground font-medium">{metric.title}</p>
                                                <p className="text-3xl font-bold text-foreground mt-1 tracking-tight">{metric.value}</p>
                                                <div className="flex items-center gap-1.5 mt-2">
                                                    <span className="flex items-center gap-0.5 text-xs font-semibold text-emerald-500"><ArrowUpRight className="w-3 h-3" />{metric.change}</span>
                                                    <span className="text-xs text-muted-foreground">{metric.desc}</span>
                                                </div>
                                            </div>
                                            <div className={`w-11 h-11 rounded-xl bg-gradient-to-br ${metric.gradient} flex items-center justify-center shadow-lg`}><Icon className="w-5 h-5 text-white" /></div>
                                        </div>
                                    </CardContent>
                                </Card>
                            </motion.div>
                        </motion.div>
                    );
                })}
            </motion.div>

            {/* 🌡️ Context Widget (Weather) & 🛠️ Safety Margin */}
            <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }} className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {/* Weather Context */}
                <Card className="col-span-1 md:col-span-2 border-0 shadow-md bg-muted/20">
                    <CardContent className="p-4 flex items-center gap-6">
                        <div className="flex-shrink-0 border-r border-border pr-6">
                            <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-1">API Météo Agadir</p>
                            <p className="text-sm">Facteur d'ajustement IA actif</p>
                        </div>
                        <div className="flex items-center gap-8 overflow-x-auto">
                            <div className="flex items-center gap-2">
                                <Sun className="w-5 h-5 text-yellow-500" />
                                <div><p className="text-sm font-semibold">Aujourd'hui</p><p className="text-xs text-muted-foreground">24°C</p></div>
                            </div>
                            <TooltipProvider delayDuration={100}>
                                <Tooltip>
                                    <TooltipTrigger asChild>
                                        <div className="flex items-center gap-2 bg-blue-500/10 p-2 rounded-lg border border-blue-500/20 cursor-help">
                                            <CloudRain className="w-5 h-5 text-blue-500" />
                                            <div><p className="text-sm font-semibold text-blue-600 dark:text-blue-400">Demain</p><p className="text-xs text-blue-600/80 dark:text-blue-400/80">18°C (Risque de Pluie)</p></div>
                                        </div>
                                    </TooltipTrigger>
                                    <TooltipContent side="top">
                                        <p className="max-w-[200px] text-xs">Il pleuvra demain à Agadir. L'IA a automatiquement réduit la demande Harira de 15%.</p>
                                    </TooltipContent>
                                </Tooltip>
                            </TooltipProvider>
                            <div className="flex items-center gap-2">
                                <Cloud className="w-5 h-5 text-gray-400" />
                                <div><p className="text-sm font-semibold">Jour 3</p><p className="text-xs text-muted-foreground">22°C</p></div>
                            </div>
                        </div>
                    </CardContent>
                </Card>

                {/* Safety Margin Slider */}
                <Card className="col-span-1 border-0 shadow-md">
                    <CardContent className="p-4 flex flex-col justify-center h-full space-y-3">
                        <div className="flex justify-between items-center">
                            <p className="text-sm font-semibold">Prudence Margin</p>
                            <Badge variant={safetyMargin > 0 ? "default" : "outline"} className="bg-primary/10 text-primary hover:bg-primary/20">+{safetyMargin}%</Badge>
                        </div>
                        <Slider
                            defaultValue={[0]} max={15} step={1}
                            value={[safetyMargin]}
                            onValueChange={(val) => setSafetyMargin(val[0])}
                        />
                        <p className="text-xs text-muted-foreground leading-tight">Ajuster le tampon de sécurité de production pour J+1</p>
                    </CardContent>
                </Card>
            </motion.div>

            {/* Main Forecast Chart */}
            <motion.div initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}>
                <Card className="border-0 shadow-lg">
                    <CardHeader className="pb-2">
                        <div className="flex items-center justify-between flex-wrap gap-2">
                            <div>
                                <CardTitle className="text-lg flex items-center gap-2">
                                    Prévision Demande
                                    {safetyMargin > 0 && <span className="text-xs font-normal bg-orange-500/10 text-orange-500 px-2 py-0.5 rounded-full border border-orange-500/20">Marge Appliquée</span>}
                                </CardTitle>
                                <CardDescription>Ventes historiques vs. Prédiction IA J+1</CardDescription>
                            </div>
                            <div className="flex items-center gap-3">
                                <Select value={timeframe} onValueChange={(v) => { 
    console.log("🔄 Timeframe changed from", timeframe, "to", v);
    setTimeframe(v); 
    setTimeOffset(0); 
}}>
                                    <SelectTrigger className="w-[120px] h-8 text-xs bg-muted/20 border-border">
                                        <SelectValue placeholder="Timeframe" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="7d">Derniers 7 Jours</SelectItem>
                                        <SelectItem value="14d">Derniers 14 Jours</SelectItem>
                                        <SelectItem value="1m">Dernier 1 Mois</SelectItem>
                                        <SelectItem value="1y">Dernière 1 Année</SelectItem>
                                    </SelectContent>
                                </Select>
                                {timeOffset === 0 ? (
                                    <span className="flex items-center gap-1.5 text-xs font-semibold text-emerald-500 bg-emerald-500/10 px-2.5 py-1 rounded-full"><TrendingUp className="w-3 h-3" /> Modèle Direct</span>
                                ) : (
                                    <span className="flex items-center gap-1.5 text-xs font-semibold text-muted-foreground bg-muted/20 px-2.5 py-1 rounded-full">Vision Historique</span>
                                )}
                            </div>
                        </div>
                    </CardHeader>
                    <CardContent>
                        <ResponsiveContainer width="100%" height={280}>
                            <AreaChart data={chartDataWithMargin} margin={{ top: 10, right: 10, left: -10, bottom: 0 }}>
                                <defs>
                                    <linearGradient id="colorActual" x1="0" y1="0" x2="0" y2="1"><stop offset="5%" stopColor="#3b82f6" stopOpacity={0.3} /><stop offset="95%" stopColor="#3b82f6" stopOpacity={0} /></linearGradient>
                                    <linearGradient id="colorForecast" x1="0" y1="0" x2="0" y2="1"><stop offset="5%" stopColor="#8b5cf6" stopOpacity={0.3} /><stop offset="95%" stopColor="#8b5cf6" stopOpacity={0} /></linearGradient>
                                    <linearGradient id="colorUpper" x1="0" y1="0" x2="0" y2="1"><stop offset="5%" stopColor="#10b981" stopOpacity={0.08} /><stop offset="95%" stopColor="#10b981" stopOpacity={0} /></linearGradient>
                                </defs>
                                <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" vertical={false} />
                                <XAxis dataKey="date" tick={{ fontSize: 11, fill: "hsl(var(--muted-foreground))" }} axisLine={false} tickLine={false} />
                                <YAxis tick={{ fontSize: 11, fill: "hsl(var(--muted-foreground))" }} axisLine={false} tickLine={false} />
                                <RechartsTooltip content={<CustomTooltip />} />
                                <Legend
                                    wrapperStyle={{ fontSize: 12, paddingTop: 16 }}
                                    iconType="circle"
                                    iconSize={8}
                                />
                                {/* Confidence interval shaded band */}
                                <Area type="monotone" dataKey="upper" name="CI Upper" stroke="transparent" fill="url(#colorUpper)" fillOpacity={1} legendType="none" />
                                <Area type="monotone" dataKey="lower" name="CI Lower" stroke="transparent" fill="hsl(var(--background))" fillOpacity={1} legendType="none" />
                                <Area type="monotone" dataKey="actual" name="actual" stroke="#3b82f6" strokeWidth={2.5} fill="url(#colorActual)" dot={false} activeDot={{ r: 5 }} />
                                <Area type="monotone" dataKey="forecast" name="forecast" stroke="#8b5cf6" strokeWidth={2.5} strokeDasharray="6 3" fill="url(#colorForecast)" dot={false} activeDot={{ r: 5 }} />
                            </AreaChart>
                        </ResponsiveContainer>

                        {/* Timeline Slider */}
                        <div className="mt-6 pt-4 border-t flex flex-col gap-2">
                            <div className="flex justify-between items-center text-xs text-muted-foreground font-medium w-full">
                                <span>Plus Ancien</span>
                                <span className={timeOffset === 0 ? "text-primary" : ""}>{timeOffset === 0 ? "Jour Présent" : `Il y a ${Math.abs(timeOffset)} jours`}</span>
                                <span>Aujourd'hui</span>
                            </div>
                            <Slider
                                defaultValue={[0]}
                                min={-365}
                                max={0}
                                step={1}
                                value={[timeOffset]}
                                onValueChange={(val) => {
                                    console.log("📊 TimeOffset changed from", timeOffset, "to", val[0]);
                                    setTimeOffset(val[0]);
                                }}
                                className="my-2"
                            />
                        </div>
                    </CardContent>
                </Card>
            </motion.div>

            {/* 📊 Analyses Comparatives (Graphiques d'Impact) */}
            <motion.div initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.35 }} className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                {/* Stock vs Besoins Bar Chart */}
                <Card className="border-0 shadow-sm">
                    <CardHeader className="pb-2">
                        <CardTitle className="text-base">Stock vs. Besoins Prévus (J+1)</CardTitle>
                        <CardDescription>Visualisation des pénuries et surplus basés sur les prévisions IA</CardDescription>
                    </CardHeader>
                    <CardContent>
                        <div className="h-64 mt-4 w-full">
                            <ResponsiveContainer width="100%" height="100%">
                                <BarChart
                                    data={[
                                        { ingredient: "Poulet", "Stock Actuel": 12.5, "Besoins Prévus": 21.0 },
                                        { ingredient: "Tomates", "Stock Actuel": 6.0, "Besoins Prévus": 5.5 },
                                        { ingredient: "Bœuf", "Stock Actuel": 1.5, "Besoins Prévus": 4.0 },
                                        { ingredient: "Semoule", "Stock Actuel": 18.0, "Besoins Prévus": 15.0 },
                                    ]}
                                    margin={{ top: 10, right: 10, left: -20, bottom: 0 }}
                                >
                                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="hsl(var(--border))" />
                                    <XAxis dataKey="ingredient" tick={{ fontSize: 11, fill: "hsl(var(--muted-foreground))" }} axisLine={false} tickLine={false} />
                                    <YAxis tick={{ fontSize: 11, fill: "hsl(var(--muted-foreground))" }} axisLine={false} tickLine={false} />
                                    <RechartsTooltip
                                        cursor={{ fill: 'hsl(var(--muted))', opacity: 0.4 }}
                                        contentStyle={{ borderRadius: '8px', border: '1px solid hsl(var(--border))', backgroundColor: 'hsl(var(--card))', fontSize: '12px' }}
                                    />
                                    <Legend wrapperStyle={{ fontSize: 12, paddingTop: 10 }} iconType="circle" iconSize={8} />
                                    <Bar dataKey="Stock Actuel" fill="#3b82f6" radius={[4, 4, 0, 0]} />
                                    <Bar dataKey="Besoins Prévus" fill="#8b5cf6" radius={[4, 4, 0, 0]} />
                                </BarChart>
                            </ResponsiveContainer>
                        </div>
                    </CardContent>
                </Card>

                {/* Répartition des Déchets Donut */}
                <Card className="border-0 shadow-sm">
                    <CardHeader className="pb-2">
                        <CardTitle className="text-base">Déchets Historiques par Catégorie</CardTitle>
                        <CardDescription>Identification des types de cuisine générant le plus de surplus</CardDescription>
                    </CardHeader>
                    <CardContent className="flex items-center justify-center p-6">
                        <div className="flex items-center justify-center gap-8 w-full">
                            <div className="w-40 h-40">
                                <ResponsiveContainer width="100%" height="100%">
                                    <PieChart>
                                        <Pie
                                            data={[
                                                { name: "Marocain (Tajine/Couscous)", value: 65, color: "#f97316" },
                                                { name: "Français (Viandes/Sauces)", value: 20, color: "#3b82f6" },
                                                { name: "International (Salades)", value: 15, color: "#78716c" },
                                            ]}
                                            cx="50%"
                                            cy="50%"
                                            innerRadius={55}
                                            outerRadius={80}
                                            paddingAngle={2}
                                            dataKey="value"
                                            stroke="none"
                                        >
                                            {[
                                                { color: "#f97316" }, // orange-500
                                                { color: "#3b82f6" }, // blue-500
                                                { color: "#78716c" }, // stone-500
                                            ].map((entry, index) => (
                                                <Cell key={`cell-${index}`} fill={entry.color} />
                                            ))}
                                        </Pie>
                                        <RechartsTooltip
                                            contentStyle={{ borderRadius: '8px', border: '1px solid hsl(var(--border))', backgroundColor: 'hsl(var(--card))', fontSize: '12px' }}
                                            itemStyle={{ color: 'hsl(var(--foreground))' }}
                                        />
                                    </PieChart>
                                </ResponsiveContainer>
                            </div>
                            <div className="space-y-3">
                                <div className="flex items-center gap-2"><div className="w-3 h-3 rounded-full bg-orange-500" /><span className="text-sm">Marocain (65%)</span></div>
                                <div className="flex items-center gap-2"><div className="w-3 h-3 rounded-full bg-blue-500" /><span className="text-sm">Français (20%)</span></div>
                                <div className="flex items-center gap-2"><div className="w-3 h-3 rounded-full bg-stone-500" /><span className="text-sm">International (15%)</span></div>
                            </div>
                        </div>
                    </CardContent>
                </Card>
            </motion.div>

            {/* 🚀 Centre d'Actions (Listes Urgentes) */}
            <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }} className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* Alertes d'Expiration */}
                <Card className="border-red-500/20 shadow-sm overflow-hidden flex flex-col mt-4">
                    <CardHeader className="bg-red-500/5 pb-4 border-b border-red-500/10">
                        <CardTitle className="text-base flex items-center gap-2 text-red-600 dark:text-red-400">
                            <AlertTriangle className="w-4 h-4" /> Action Requise: Expiration & Stock
                        </CardTitle>
                    </CardHeader>
                    <CardContent className="p-0 flex-1">
                        <div className="divide-y divide-border/50">
                            {alerts.length > 0 ? alerts.map((alert, i) => (
                                <div key={i} className="flex items-center justify-between p-4 hover:bg-muted/30 transition-colors">
                                    <div>
                                        <p className="font-semibold text-sm">{alert.ingredient_name}</p>
                                        <p className="text-xs text-muted-foreground">{alert.message}</p>
                                    </div>
                                    <Badge variant={alert.alert_type === "EXPIRING_SOON" ? "destructive" : "outline"} className="capitalize">
                                        {alert.current_qty} {alert.unit} restant
                                    </Badge>
                                </div>
                            )) : (
                                <div className="p-8 text-center text-sm text-muted-foreground">Tout le stock est en bon état.</div>
                            )}
                        </div>
                    </CardContent>
                </Card>

                {/* Dons */}
                <Card className="border-emerald-500/20 shadow-sm overflow-hidden flex flex-col mt-4">
                    <CardHeader className="bg-emerald-500/5 pb-4 border-b border-emerald-500/10">
                        <CardTitle className="text-base flex items-center gap-2 text-emerald-600 dark:text-emerald-400">
                            <HeartHandshake className="w-4 h-4" /> Dons en Attente
                        </CardTitle>
                    </CardHeader>
                    <CardContent className="p-0 flex-1">
                        <div className="divide-y divide-border/50">
                            {donations.length > 0 ? donations.map((donation, i) => (
                                <div key={i} className="p-4 hover:bg-muted/30 transition-colors space-y-3">
                                    <div className="flex items-start justify-between">
                                        <div>
                                            <p className="font-semibold text-sm">{donation.recommended_charity.name}</p>
                                            <p className="text-xs text-muted-foreground">Surplus {donation.ingredient_name}</p>
                                        </div>
                                        <Badge variant="outline" className="bg-emerald-500/10 text-emerald-600 border-emerald-500/20">
                                            {donation.surplus_qty} {donation.unit}
                                        </Badge>
                                    </div>
                                    <Button size="sm" className="w-full bg-emerald-600 hover:bg-emerald-700 text-white">
                                        Confirmer la Collecte
                                    </Button>
                                </div>
                            )) : (
                                <div className="p-8 text-center text-sm text-muted-foreground">Aucun surplus alimentaire détecté pour le don.</div>
                            )}
                        </div>
                    </CardContent>
                </Card>
            </motion.div>

            {/* Ligne Inférieure: Statistiques Système Dynamiques */}
            <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.45 }} className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-8">
                {systemStats.map((stat: any) => {
                    const StatIcon = stat.icon;
                    return (
                        <motion.div key={stat.label} whileHover={{ y: -4, scale: 1.02 }} transition={{ type: "spring", stiffness: 300, damping: 20 }}>
                            <Card className={`border shadow-sm overflow-hidden group transition-all duration-300 ${stat.border} hover:shadow-md bg-background/50 backdrop-blur-sm h-full`}>
                                <CardContent className="p-5 flex flex-col h-full relative">
                                    <div className="flex items-center justify-between mb-3">
                                        <p className="text-sm font-medium text-muted-foreground group-hover:text-foreground transition-colors">{stat.label}</p>
                                        <div className={`p-2 rounded-lg ${stat.bg} ${stat.color} transition-transform duration-300 group-hover:scale-110`}>
                                            <StatIcon className="w-4 h-4" />
                                        </div>
                                    </div>
                                    <p className="text-2xl font-bold tracking-tight mb-1">{stat.value}</p>
                                    <p className="text-xs text-muted-foreground mt-auto">{stat.sub}</p>
                                </CardContent>
                            </Card>
                        </motion.div>
                    );
                })}
            </motion.div>
        </div>
    );
}
