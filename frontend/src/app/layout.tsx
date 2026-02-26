import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { ThemeProvider } from "@/components/theme-provider";
import { AppShell } from "@/components/app-shell";
import { ClientInteractiveBackground } from "@/components/ClientInteractiveBackground";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
    title: "WasteLess — Plateforme IA Anti-Gaspillage",
    description:
        "Prévision intelligente de la demande en cuisine et réduction du gaspillage alimentaire alimentée par l'IA.",
};

export default function RootLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    return (
        <html lang="fr" suppressHydrationWarning>
            <body className={inter.className}>
                <ThemeProvider
                    attribute="class"
                    defaultTheme="dark"
                    enableSystem
                    disableTransitionOnChange
                >
                    <ClientInteractiveBackground />
                    <AppShell>{children}</AppShell>
                </ThemeProvider>
            </body>
        </html>
    );
}
