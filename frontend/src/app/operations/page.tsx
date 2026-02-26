"use client";

import { useState, useEffect } from "react";
import axios from "axios";
import { motion, AnimatePresence } from "framer-motion";
import { Printer, CheckCircle2, ChefHat, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";

type Category = "Marocain" | "Français" | "International";

interface Dish {
    id: number;
    name: string;
    category: Category;
    portions: number;
    ingredients: { item: string; qty: string }[];
}

const categoryColors: Record<Category, "default" | "success" | "warning"> = {
    Marocain: "default",
    Français: "warning",
    International: "success",
};

// Map backend global ingredients into the per-dish UI view
const DISH_INGREDIENT_MAP: Record<string, string[]> = {
    "Tajine Poulet Citron": ["Poulet", "Citron confit", "Oignons"],
    "Couscous Royal": ["Semoule", "Viande hachée", "Pois chiches", "Légumes"],
    "Harira": ["Tomates", "Pois chiches", "Oignons"],
    "Bœuf Bourguignon": ["Bœuf", "Pommes de terre", "Oignons"],
    "Ratatouille": ["Légumes", "Tomates", "Oignons"],
    "Quiche Lorraine": ["Œufs", "Farine"]
};

export default function OperationsPage() {
    const [kitchenData, setKitchenData] = useState<Dish[]>([]);
    const [totalPortions, setTotalPortions] = useState(0);
    const [isLoading, setIsLoading] = useState(true);
    const [printed, setPrinted] = useState(false);
    const [dateString, setDateString] = useState("");

    useEffect(() => {
        const fetchOperations = async () => {
            setIsLoading(true);
            try {
                const now = new Date();
                const tomorrow = new Date(now.getTime() + 86400000);
                const tomorrowDate = tomorrow.toISOString().split('T')[0];

                const options: Intl.DateTimeFormatOptions = { weekday: 'long', month: 'short', day: 'numeric' };
                setDateString(tomorrow.toLocaleDateString('fr-FR', options));

                const response = await axios.get(`http://127.0.0.1:8000/forecast/${tomorrowDate}`);
                const data = response.data;

                const dishes = data.dish_recommendations || {};
                const globalIngredients = data.ingredient_requirements || {};

                let total = 0;
                let idCounter = 1;

                const mappedData: Dish[] = [];

                for (const [dishName, portions] of Object.entries<number>(dishes)) {
                    if (portions <= 0) continue;

                    total += portions;

                    let category: Category = "French";
                    if (dishName.includes("Tajine") || dishName.includes("Couscous") || dishName.includes("Harira")) {
                        category = "Moroccan";
                    }

                    const dishIngList = DISH_INGREDIENT_MAP[dishName] || [];
                    const ingredientsForDish = dishIngList.map(ing => {
                        const isUnits = ing === "Œufs";
                        const qtyVal = globalIngredients[ing];
                        return {
                            item: ing,
                            qty: qtyVal ? `${qtyVal} ${isUnits ? "units" : "kg"}` : "---"
                        };
                    });

                    mappedData.push({
                        id: idCounter++,
                        name: dishName,
                        category,
                        portions,
                        ingredients: ingredientsForDish.length > 0
                            ? ingredientsForDish
                            : [{ item: "Voir stock global", qty: "---" }]
                    });
                }

                // Sort by portions descending for visual hierarchy
                setKitchenData(mappedData.sort((a, b) => b.portions - a.portions));
                setTotalPortions(total);

            } catch (error) {
                console.error("Échec de la récupération des données de cuisine", error);
            } finally {
                setIsLoading(false);
            }
        };

        fetchOperations();
    }, []);

    const handlePrint = () => {
        setPrinted(true);
        setTimeout(() => setPrinted(false), 3000);
    };

    if (isLoading) {
        return (
            <div className="flex h-[80vh] items-center justify-center flex-col gap-4">
                <Loader2 className="w-10 h-10 animate-spin text-primary" />
                <p className="text-muted-foreground animate-pulse">Exécution des prévisions IA de cuisine...</p>
            </div>
        );
    }

    // Derived states
    const distinctCategories = new Set(kitchenData.map(d => d.category)).size;
    const allIng = new Set();
    kitchenData.forEach(d => d.ingredients.forEach(i => { if (i.qty !== "---") allIng.add(i.item); }));
    const distinctIngredients = allIng.size;

    return (
        <div className="p-6 max-w-7xl mx-auto space-y-6">
            {/* Header */}
            <motion.div
                initial={{ opacity: 0, y: -12 }}
                animate={{ opacity: 1, y: 0 }}
                className="flex items-center justify-between flex-wrap gap-4"
            >
                <div>
                    <h2 className="text-2xl font-bold tracking-tight">Plan de Cuisine d'Aujourd'hui</h2>
                    <p className="text-muted-foreground text-sm mt-1">
                        {dateString} · {totalPortions} portions totales · Basé sur les prévisions IA
                    </p>
                </div>

                <motion.div whileTap={{ scale: 0.95 }}>
                    <Button
                        onClick={handlePrint}
                        className="gap-2 relative overflow-hidden"
                        variant={printed ? "secondary" : "default"}
                    >
                        <AnimatePresence mode="wait">
                            {printed ? (
                                <motion.span
                                    key="done"
                                    className="flex items-center gap-2"
                                    initial={{ opacity: 0, y: 8 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    exit={{ opacity: 0, y: -8 }}
                                >
                                    <CheckCircle2 className="w-4 h-4 text-emerald-500" />
                                    Envoyé à la Cuisine!
                                </motion.span>
                            ) : (
                                <motion.span
                                    key="print"
                                    className="flex items-center gap-2"
                                    initial={{ opacity: 0, y: 8 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    exit={{ opacity: 0, y: -8 }}
                                >
                                    <Printer className="w-4 h-4" />
                                    Imprimer pour la Cuisine
                                </motion.span>
                            )}
                        </AnimatePresence>
                    </Button>
                </motion.div>
            </motion.div>

            {/* Table Card */}
            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1 }}
            >
                <Card className="border-0 shadow-lg overflow-hidden">
                    <CardHeader className="pb-0">
                        <CardTitle className="flex items-center gap-2 text-base">
                            <ChefHat className="w-4 h-4 text-primary" />
                            Répartition des Plats
                        </CardTitle>
                        <CardDescription>Quantités requises par plat pour le service de demain</CardDescription>
                    </CardHeader>
                    <CardContent className="p-0 mt-4">
                        <div className="overflow-x-auto">
                            <table className="w-full text-sm">
                                <thead>
                                    <tr className="border-b border-border bg-muted/40">
                                        <th className="text-left font-semibold text-muted-foreground px-6 py-3">
                                            Nom du Plat
                                        </th>
                                        <th className="text-left font-semibold text-muted-foreground px-4 py-3">
                                            Catégorie
                                        </th>
                                        <th className="text-right font-semibold text-muted-foreground px-4 py-3">
                                            Portions
                                        </th>
                                        <th className="text-left font-semibold text-muted-foreground px-4 py-3">
                                            Ingrédients Requis
                                        </th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {kitchenData.map((dish, i) => (
                                        <motion.tr
                                            key={dish.id}
                                            initial={{ opacity: 0, x: -8 }}
                                            animate={{ opacity: 1, x: 0 }}
                                            transition={{ delay: 0.05 * i + 0.2 }}
                                            className="border-b border-border last:border-0 hover:bg-muted/30 transition-colors"
                                        >
                                            <td className="px-6 py-4 font-medium text-foreground">
                                                {dish.name}
                                            </td>
                                            <td className="px-4 py-4">
                                                <Badge variant={categoryColors[dish.category]}>
                                                    {dish.category}
                                                </Badge>
                                            </td>
                                            <td className="px-4 py-4 text-right font-semibold tabular-nums">
                                                {dish.portions}
                                            </td>
                                            <td className="px-4 py-4">
                                                <div className="flex flex-wrap gap-1.5">
                                                    {dish.ingredients.map((ing) => (
                                                        <span
                                                            key={ing.item}
                                                            className="text-xs bg-muted px-2 py-0.5 rounded-md text-muted-foreground"
                                                        >
                                                            {ing.item}:{" "}
                                                            <span className="font-medium text-foreground">
                                                                {ing.qty}
                                                            </span>
                                                        </span>
                                                    ))}
                                                </div>
                                            </td>
                                        </motion.tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </CardContent>
                </Card>
            </motion.div>

            {/* Summary row */}
            <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.3 }}
                className="grid grid-cols-3 gap-4"
            >
                {[
                    { label: "Total Portions", value: totalPortions },
                    { label: "Catégories de Plats", value: distinctCategories },
                    { label: "Ingrédients Distincts", value: distinctIngredients },
                ].map((s) => (
                    <Card key={s.label} className="border-0 shadow-sm">
                        <CardContent className="p-4 text-center">
                            <p className="text-2xl font-bold">{s.value}</p>
                            <p className="text-xs text-muted-foreground mt-0.5">{s.label}</p>
                        </CardContent>
                    </Card>
                ))}
            </motion.div>
        </div>
    );
}
