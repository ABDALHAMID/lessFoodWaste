"use client";

import { useState, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Send, Bot, User, Sparkles, Construction } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";

// Custom components for markdown rendering
const components = {
    table: ({ children, ...props }: any) => (
        <div className="overflow-x-auto my-2">
            <table className="min-w-full border-collapse border border-border rounded-lg" {...props}>
                {children}
            </table>
        </div>
    ),
    th: ({ children, ...props }: any) => (
        <th className="border border-border px-2 py-1 bg-muted font-semibold text-left" {...props}>
            {children}
        </th>
    ),
    td: ({ children, ...props }: any) => (
        <td className="border border-border px-2 py-1" {...props}>
            {children}
        </td>
    ),
    h1: ({ children, ...props }: any) => (
        <h1 className="text-xl font-bold mt-4 mb-2 text-foreground" {...props}>
            {children}
        </h1>
    ),
    h2: ({ children, ...props }: any) => (
        <h2 className="text-lg font-semibold mt-3 mb-2 text-foreground" {...props}>
            {children}
        </h2>
    ),
    h3: ({ children, ...props }: any) => (
        <h3 className="text-base font-semibold mt-2 mb-1 text-foreground" {...props}>
            {children}
        </h3>
    ),
    ul: ({ children, ...props }: any) => (
        <ul className="list-disc list-inside my-2 space-y-1" {...props}>
            {children}
        </ul>
    ),
    ol: ({ children, ...props }: any) => (
        <ol className="list-decimal list-inside my-2 space-y-1" {...props}>
            {children}
        </ol>
    ),
    li: ({ children, ...props }: any) => (
        <li className="text-sm leading-relaxed" {...props}>
            {children}
        </li>
    ),
    p: ({ children, ...props }: any) => (
        <p className="text-sm leading-relaxed my-1" {...props}>
            {children}
        </p>
    ),
    strong: ({ children, ...props }: any) => (
        <strong className="font-semibold text-foreground" {...props}>
            {children}
        </strong>
    ),
};

interface Message {
    id: number;
    role: "user" | "assistant" | "loading";
    content: string;
}

const FROZEN_MSG =
    "🚧 L'IA de Cuisine WasteLess est actuellement en cours d'entraînement sur de nouvelles recettes. Cette fonctionnalité sera bientôt disponible!";

const STARTER_PROMPTS = [
    "Quels plats devrions-nous réduire demain?",
    "Expliquez mes schémas de gaspillage cette semaine",
    "Prévisions pour l'événement de vendredi prochain",
    "Quels ingrédients sont en surstock?",
];

export default function AssistantPage() {
    const [messages, setMessages] = useState<Message[]>([
        {
            id: 0,
            role: "assistant",
            content:
                "Bonjour! Je suis l'IA de Cuisine WasteLess. Demandez-moi tout ce qui concerne les schémas de gaspillage de votre restaurant, les prévisions de demande ou les quantités d'ingrédients.",
        },
    ]);
    const [input, setInput] = useState("");
    const bottomRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        bottomRef.current?.scrollIntoView({ behavior: "smooth" });
    }, [messages]);

    const sendMessage = async (text?: string) => {
        const content = (text ?? input).trim();
        if (!content) return;

        const userMsg: Message = { id: Date.now(), role: "user", content };
        const loadingMsg: Message = {
            id: Date.now() + 1,
            role: "loading",
            content: "Réflexion...",
        };

        setMessages((prev) => [...prev, userMsg, loadingMsg]);
        setInput("");

        try {
            const response = await fetch("http://localhost:8000/chat", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify({ query: content }),
            });

            if (!response.ok) {
                throw new Error("Failed to get response");
            }

            const data = await response.json();
            const assistantMsg: Message = {
                id: Date.now() + 2,
                role: "assistant",
                content: data.response,
            };

            setMessages((prev) => [...prev.slice(0, -1), assistantMsg]);
        } catch (error) {
            const errorMsg: Message = {
                id: Date.now() + 2,
                role: "assistant",
                content: "Désolé, j'ai des difficultés de connexion. Veuillez vous assurer que le serveur backend est en cours d'exécution.",
            };
            setMessages((prev) => [...prev.slice(0, -1), errorMsg]);
        }
    };

    const handleKeyDown = (e: React.KeyboardEvent) => {
        if (e.key === "Enter" && !e.shiftKey) {
            e.preventDefault();
            sendMessage();
        }
    };

    return (
        <div className="flex flex-col h-[calc(100vh-4rem)]">
            {/* Header */}
            <div className="px-6 py-4 border-b border-border bg-background/60 backdrop-blur-sm shrink-0">
                <div className="max-w-3xl mx-auto flex items-center gap-3">
                    <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-primary to-chart-4 flex items-center justify-center shadow-lg shadow-primary/30">
                        <Bot className="w-4 h-4 text-white" />
                    </div>
                    <div>
                        <h2 className="font-semibold text-sm">IA de Cuisine WasteLess</h2>
                        <p className="text-xs text-muted-foreground flex items-center gap-1">
                            <Sparkles className="w-3 h-3 text-green-500" />
                            En ligne — Prêt à aider
                        </p>
                    </div>
                </div>
            </div>

            {/* Messages */}
            <div className="flex-1 overflow-y-auto px-4 py-6">
                <div className="max-w-3xl mx-auto space-y-4">
                    <AnimatePresence initial={false}>
                        {messages.map((msg) => (
                            <motion.div
                                key={msg.id}
                                initial={{ opacity: 0, y: 12 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ duration: 0.25 }}
                                className={`flex gap-3 ${msg.role === "user" ? "flex-row-reverse" : "flex-row"
                                    }`}
                            >
                                {/* Avatar */}
                                <div
                                    className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 ${msg.role === "user"
                                            ? "bg-primary text-primary-foreground"
                                            : msg.role === "loading"
                                                ? "bg-muted text-muted-foreground"
                                                : "bg-gradient-to-br from-primary to-chart-4 text-white"
                                        }`}
                                >
                                    {msg.role === "user" ? (
                                        <User className="w-4 h-4" />
                                    ) : (
                                        <Bot className="w-4 h-4" />
                                    )}
                                </div>

                                {/* Bubble */}
                                <div
                                    className={`max-w-[75%] rounded-2xl px-4 py-3 text-sm leading-relaxed ${msg.role === "user"
                                            ? "bg-primary text-primary-foreground rounded-tr-sm"
                                            : msg.role === "loading"
                                                ? "bg-muted text-muted-foreground rounded-tl-sm animate-pulse"
                                                : "bg-muted text-foreground rounded-tl-sm"
                                        }`}
                                >
                                    {msg.role === "loading" && (
                                        <span className="flex items-center gap-1.5 font-semibold mb-1 text-xs uppercase tracking-wide opacity-70">
                                            <Sparkles className="w-3 h-3" />
                                            Réflexion...
                                        </span>
                                    )}
                                    {msg.role === "assistant" ? (
                                        <ReactMarkdown 
                                            remarkPlugins={[remarkGfm]}
                                            components={components}
                                        >
                                            {msg.content}
                                        </ReactMarkdown>
                                    ) : (
                                        <span>{msg.content}</span>
                                    )}
                                </div>
                            </motion.div>
                        ))}
                    </AnimatePresence>
                    <div ref={bottomRef} />
                </div>
            </div>

            {/* Starter prompts (shown only when no user messages yet) */}
            {messages.length === 1 && (
                <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="px-4 pb-2 shrink-0"
                >
                    <div className="max-w-3xl mx-auto grid grid-cols-2 gap-2">
                        {STARTER_PROMPTS.map((p) => (
                            <button
                                key={p}
                                onClick={() => sendMessage(p)}
                                className="text-left text-xs px-3 py-2.5 rounded-xl border border-border bg-muted/40 hover:bg-muted text-muted-foreground hover:text-foreground transition-colors"
                            >
                                <Sparkles className="w-3 h-3 inline mr-1.5 text-primary" />
                                {p}
                            </button>
                        ))}
                    </div>
                </motion.div>
            )}

            {/* Input */}
            <div className="px-4 pb-4 pt-2 border-t border-border bg-background/60 backdrop-blur-sm shrink-0">
                <div className="max-w-3xl mx-auto flex gap-2 items-end">
                    <Textarea
                        value={input}
                        onChange={(e) => setInput(e.target.value)}
                        onKeyDown={handleKeyDown}
                        placeholder="Posez des questions sur la demande, le gaspillage ou les ingrédients…"
                        className="resize-none min-h-[44px] max-h-[120px]"
                        rows={1}
                    />
                    <motion.div whileTap={{ scale: 0.92 }}>
                        <Button
                            onClick={() => sendMessage()}
                            size="icon"
                            disabled={!input.trim()}
                            className="h-11 w-11 shrink-0"
                        >
                            <Send className="w-4 h-4" />
                        </Button>
                    </motion.div>
                </div>
                <p className="text-center text-xs text-muted-foreground mt-2">
                    Appuyez sur <kbd className="px-1 py-0.5 rounded bg-muted text-xs font-mono">Entrée</kbd> pour envoyer ·{" "}
                    <kbd className="px-1 py-0.5 rounded bg-muted text-xs font-mono">Maj+Entrée</kbd> pour une nouvelle ligne
                </p>
            </div>
        </div>
    );
}
