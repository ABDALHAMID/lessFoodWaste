"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { motion } from "framer-motion";
import { Save, Plus, MapPin, CloudSun, CheckCircle2, Loader2 } from "lucide-react";
import axios from "axios";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import dynamic from "next/dynamic";

// SSR Disabled explicitly for Leaflet Maps
const MapComponent = dynamic(() => import("@/components/map/LocationPickerMap"), {
    ssr: false,
    loading: () => <div className="h-[300px] w-full bg-muted/20 animate-pulse rounded-lg flex items-center justify-center text-sm text-muted-foreground">Chargement de la carte...</div>
});

const BASE_URL = "http://127.0.0.1:8000";

// ── Form 1: Ventes Manuelles ──────────────────────────────────────────────
const salesSchema = z.object({
    date: z.string().min(1, "La date est requise"),
    total_meals: z.coerce.number().int().min(1, "Doit être au moins 1"),
    weather: z.string().optional(),
    temperature: z.coerce.number().optional(),
});
type SalesFormData = z.infer<typeof salesSchema>;

// ── Form 2: Gestion Menu ───────────────────────────────────────────────────
const menuSchema = z.object({
    dish_name: z.string().min(2, "Le nom doit contenir au moins 2 caractères"),
    category: z.string().min(1, "La catégorie est requise"),
    share_pct: z.coerce
        .number()
        .min(0.1, "Minimum 0.1%")
        .max(100, "Maximum 100%"),
});
type MenuFormData = z.infer<typeof menuSchema>;

// ── Form 3: Paramètres de Localisation ─────────────────────────────────────────
const locationSchema = z.object({
    latitude: z.coerce
        .number()
        .min(-90)
        .max(90, "Doit être entre -90 et 90"),
    longitude: z.coerce
        .number()
        .min(-180)
        .max(180, "Doit être entre -180 et 180"),
});
type LocationFormData = z.infer<typeof locationSchema>;

// ── Champ réutilisable ─────────────────────────────────────────────────────────────
function Field({
    label,
    error,
    children,
}: {
    label: string;
    error?: string;
    children: React.ReactNode;
}) {
    return (
        <div className="space-y-1.5">
            <Label>{label}</Label>
            {children}
            {error && <p className="text-xs text-destructive">{error}</p>}
        </div>
    );
}

// ── Status badge ──────────────────────────────────────────────────────────────
function StatusMsg({ type, msg }: { type: "success" | "error"; msg: string }) {
    return (
        <motion.div
            initial={{ opacity: 0, y: -6 }}
            animate={{ opacity: 1, y: 0 }}
            className={`text-xs px-3 py-2 rounded-md flex items-center gap-2 ${type === "success"
                ? "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400"
                : "bg-destructive/10 text-destructive"
                }`}
        >
            {type === "success" && <CheckCircle2 className="w-3.5 h-3.5" />}
            {msg}
        </motion.div>
    );
}

export default function DataEntryPage() {
    // ── Sales form ──────────────────────────────────────────────────────────────
    const [salesStatus, setSalesStatus] = useState<{
        type: "success" | "error";
        msg: string;
    } | null>(null);
    const {
        register: regSales,
        handleSubmit: handleSales,
        reset: resetSales,
        formState: { errors: salesErr, isSubmitting: salesLoading },
    } = useForm<SalesFormData>({ resolver: zodResolver(salesSchema) });

    const onSalesSubmit = async (data: SalesFormData) => {
        try {
            await axios.post(`${BASE_URL}/data/sales`, data);
            setSalesStatus({ type: "success", msg: "Entrée de ventes sauvegardée avec succès." });
            resetSales();
        } catch {
            setSalesStatus({ type: "error", msg: "Backend inaccessible. Vérifiez que FastAPI est en cours d'exécution." });
        }
        setTimeout(() => setSalesStatus(null), 4000);
    };

    // ── Menu form ──────────────────────────────────────────────────────────────
    const [menuStatus, setMenuStatus] = useState<{
        type: "success" | "error";
        msg: string;
    } | null>(null);
    const {
        register: regMenu,
        handleSubmit: handleMenu,
        reset: resetMenu,
        formState: { errors: menuErr, isSubmitting: menuLoading },
    } = useForm<MenuFormData>({ resolver: zodResolver(menuSchema) });

    const onMenuSubmit = async (data: MenuFormData) => {
        try {
            await axios.post(`${BASE_URL}/menu/items`, data);
            setMenuStatus({ type: "success", msg: "Plat ajouté au menu avec succès." });
            resetMenu();
        } catch {
            setMenuStatus({ type: "error", msg: "Backend inaccessible. Vérifiez que FastAPI est en cours d'exécution." });
        }
        setTimeout(() => setMenuStatus(null), 4000);
    };

    // ── Location form ──────────────────────────────────────────────────────────
    const [locStatus, setLocStatus] = useState<{
        type: "success" | "error";
        msg: string;
    } | null>(null);
    const {
        register: regLoc,
        handleSubmit: handleLoc,
        setValue: setLocValue,
        watch: watchLoc,
        formState: { errors: locErr, isSubmitting: locLoading },
    } = useForm<LocationFormData>({
        resolver: zodResolver(locationSchema),
        defaultValues: { latitude: 30.4278, longitude: -9.5981 },
    });

    const currentLat = watchLoc("latitude");
    const currentLng = watchLoc("longitude");

    const onLocSubmit = async (data: LocationFormData) => {
        try {
            await axios.post(`${BASE_URL}/config/location`, data);
            setLocStatus({ type: "success", msg: "Paramètres de localisation mis à jour." });
        } catch {
            setLocStatus({ type: "error", msg: "Backend inaccessible. Vérifiez que FastAPI est en cours d'exécution." });
        }
        setTimeout(() => setLocStatus(null), 4000);
    };

    return (
        <div className="p-6 max-w-5xl mx-auto space-y-6">
            <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}>
                <h2 className="text-2xl font-bold tracking-tight">Gestion des Données</h2>
                <p className="text-muted-foreground text-sm mt-1">
                    Contrôlez manuellement les entrées de données et la configuration du système
                </p>
            </motion.div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* ── Form 1: Manual Sales ─────────────────────────────────────────── */}
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.1 }}
                >
                    <Card className="border-0 shadow-lg h-full">
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2 text-base">
                                <CloudSun className="w-4 h-4 text-primary" />
                                Entrée de Ventes Manuelles
                            </CardTitle>
                            <CardDescription>Enregistrez les repas quotidiens et le contexte météorologique</CardDescription>
                        </CardHeader>
                        <CardContent>
                            <form onSubmit={handleSales(onSalesSubmit)} className="space-y-4">
                                <Field label="Date" error={salesErr.date?.message}>
                                    <Input type="date" {...regSales("date")} />
                                </Field>
                                <Field label="Total Repas Servis" error={salesErr.total_meals?.message}>
                                    <Input
                                        type="number"
                                        placeholder="ex: 340"
                                        {...regSales("total_meals")}
                                    />
                                </Field>
                                <div className="grid grid-cols-2 gap-3">
                                    <Field label="Météo" error={salesErr.weather?.message}>
                                        <Input placeholder="Ensoleillé / Pluvieux…" {...regSales("weather")} />
                                    </Field>
                                    <Field label="Temp (°C)" error={salesErr.temperature?.message}>
                                        <Input type="number" placeholder="24" {...regSales("temperature")} />
                                    </Field>
                                </div>
                                {salesStatus && <StatusMsg {...salesStatus} />}
                                <Button type="submit" className="w-full gap-2" disabled={salesLoading}>
                                    {salesLoading ? (
                                        <Loader2 className="w-4 h-4 animate-spin" />
                                    ) : (
                                        <Save className="w-4 h-4" />
                                    )}
                                    Sauvegarder l'Entrée
                                </Button>
                            </form>
                        </CardContent>
                    </Card>
                </motion.div>

                {/* ── Form 2: Menu Management ──────────────────────────────────────── */}
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.2 }}
                >
                    <Card className="border-0 shadow-lg h-full">
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2 text-base">
                                <Plus className="w-4 h-4 text-primary" />
                                Gestion du Menu
                            </CardTitle>
                            <CardDescription>Ajoutez un nouveau plat et sa part de demande</CardDescription>
                        </CardHeader>
                        <CardContent>
                            <form onSubmit={handleMenu(onMenuSubmit)} className="space-y-4">
                                <Field label="Nom du Plat" error={menuErr.dish_name?.message}>
                                    <Input placeholder="ex: Tajine de Poulet" {...regMenu("dish_name")} />
                                </Field>
                                <Field label="Catégorie" error={menuErr.category?.message}>
                                    <Input placeholder="Marocain / Français / International" {...regMenu("category")} />
                                </Field>
                                <Field label="Part Active (%)" error={menuErr.share_pct?.message}>
                                    <Input
                                        type="number"
                                        step="0.1"
                                        placeholder="ex: 23.5"
                                        {...regMenu("share_pct")}
                                    />
                                </Field>
                                <p className="text-xs text-muted-foreground">
                                    La part représente la portion de ce plat par rapport à la demande quotidienne totale.
                                </p>
                                {menuStatus && <StatusMsg {...menuStatus} />}
                                <Button type="submit" className="w-full gap-2" disabled={menuLoading}>
                                    {menuLoading ? (
                                        <Loader2 className="w-4 h-4 animate-spin" />
                                    ) : (
                                        <Plus className="w-4 h-4" />
                                    )}
                                    Ajouter le Plat
                                </Button>
                            </form>
                        </CardContent>
                    </Card>
                </motion.div>

                {/* ── Form 3: Location Settings ────────────────────────────────────── */}
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.3 }}
                    className="lg:col-span-2"
                >
                    <Card className="border-0 shadow-lg">
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2 text-base">
                                <MapPin className="w-4 h-4 text-primary" />
                                Paramètres de Localisation
                            </CardTitle>
                            <CardDescription>
                                Coordonnées GPS utilisées pour récupérer les données météorologiques locales pour les prédictions IA
                            </CardDescription>
                        </CardHeader>
                        <CardContent>
                            <form onSubmit={handleLoc(onLocSubmit)} className="space-y-6">
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                                    {/* Left Side: Map Map */}
                                    <div className="w-full relative z-0">
                                        <p className="text-sm font-medium mb-2 flex items-center gap-1.5"><MapPin className="w-4 h-4" /> Choisissez une Localisation sur la Carte</p>
                                        <MapComponent
                                            initialLat={Number(currentLat) || 30.4278}
                                            initialLng={Number(currentLng) || -9.5981}
                                            onLocationSelect={(lat, lng) => {
                                                // Sync map click directly into React Hook Form
                                                setLocValue("latitude", parseFloat(lat.toFixed(5)), { shouldValidate: true, shouldDirty: true });
                                                setLocValue("longitude", parseFloat(lng.toFixed(5)), { shouldValidate: true, shouldDirty: true });
                                            }}
                                        />
                                    </div>

                                    {/* Right Side: Coordinates & Saving */}
                                    <div className="space-y-4 flex flex-col justify-center">
                                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                            <Field label="Latitude" error={locErr.latitude?.message}>
                                                <Input
                                                    type="number"
                                                    step="any"
                                                    placeholder="30.4278"
                                                    {...regLoc("latitude")}
                                                />
                                            </Field>
                                            <Field label="Longitude" error={locErr.longitude?.message}>
                                                <Input
                                                    type="number"
                                                    step="any"
                                                    placeholder="-9.5981"
                                                    {...regLoc("longitude")}
                                                />
                                            </Field>
                                        </div>
                                        <p className="text-xs text-muted-foreground">
                                            Valeurs par défaut pour{" "}
                                            <span className="font-medium text-foreground">
                                                Agadir, Maroc (30.4278°N, 9.5981°O)
                                            </span>
                                        </p>
                                        {locStatus && <StatusMsg {...locStatus} />}
                                    </div>
                                </div>
                                <Button type="submit" className="gap-2 w-full md:w-auto" disabled={locLoading}>
                                    {locLoading ? (
                                        <Loader2 className="w-4 h-4 animate-spin" />
                                    ) : (
                                        <Save className="w-4 h-4" />
                                    )}
                                    Mettre à Jour la Localisation
                                </Button>
                            </form>
                        </CardContent>
                    </Card>
                </motion.div>
            </div>
        </div>
    );
}
