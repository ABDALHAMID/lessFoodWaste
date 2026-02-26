"use client";

import { Menu, Sun, Moon, Bell } from "lucide-react";
import { useTheme } from "next-themes";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";

interface TopbarProps {
    onMenuClick: () => void;
    title: string;
}

export function Topbar({ onMenuClick, title }: TopbarProps) {
    const { theme, setTheme } = useTheme();

    return (
        <header className="h-16 border-b border-border bg-background/80 backdrop-blur-sm sticky top-0 z-30 flex items-center px-4 gap-4">
            <Button
                variant="ghost"
                size="icon"
                className="lg:hidden"
                onClick={onMenuClick}
            >
                <Menu className="w-5 h-5" />
            </Button>

            <div className="flex-1">
                <h1 className="text-base font-semibold text-foreground">{title}</h1>
            </div>

            <div className="flex items-center gap-2">
                {/* Notification bell */}
                <Button variant="ghost" size="icon" className="relative">
                    <Bell className="w-4 h-4" />
                    <span className="absolute top-2 right-2 w-1.5 h-1.5 rounded-full bg-primary" />
                </Button>

                {/* Theme toggle */}
                <motion.div whileTap={{ rotate: 20 }}>
                    <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
                    >
                        <Sun className="w-4 h-4 rotate-0 scale-100 transition-all dark:-rotate-90 dark:scale-0" />
                        <Moon className="absolute w-4 h-4 rotate-90 scale-0 transition-all dark:rotate-0 dark:scale-100" />
                        <span className="sr-only">Toggle theme</span>
                    </Button>
                </motion.div>

                {/* Avatar */}
                <div className="w-8 h-8 rounded-full bg-gradient-to-br from-primary to-chart-4 flex items-center justify-center text-xs font-bold text-white cursor-pointer hover:opacity-80 transition-opacity">
                    HC
                </div>
            </div>
        </header>
    );
}
