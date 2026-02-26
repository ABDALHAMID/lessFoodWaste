"use client";

import React, { useEffect, useRef } from 'react';

// Configuration
const INGREDIENTS = ['🍅', '🥕', '🍗', '🥬', '🍋', '🧅', '🥦', '🌶️'];
const NUM_PARTICLES = 65;
const NUM_INGREDIENTS = 15;
const CONNECTION_DISTANCE = 160;
const MOUSE_REPEL_RADIUS = 120;

interface Particle {
    x: number;
    y: number;
    vx: number;
    vy: number;
    size: number;
    type: 'dot' | 'ingredient';
    emoji?: string;
}

export default function InteractiveBackground() {
    const canvasRef = useRef<HTMLCanvasElement>(null);

    useEffect(() => {
        const canvas = canvasRef.current;
        if (!canvas) return;
        const ctx = canvas.getContext('2d');
        if (!ctx) return;

        let animationFrameId: number;
        let width = window.innerWidth;
        let height = window.innerHeight;

        const setCanvasSize = () => {
            width = window.innerWidth;
            height = window.innerHeight;
            canvas.width = width;
            canvas.height = height;
        };
        setCanvasSize();
        window.addEventListener('resize', setCanvasSize);

        const particles: Particle[] = [];

        // Init dots
        for (let i = 0; i < NUM_PARTICLES; i++) {
            particles.push({
                x: Math.random() * width,
                y: Math.random() * height,
                vx: (Math.random() - 0.5) * 0.8,
                vy: (Math.random() - 0.5) * 0.8,
                size: Math.random() * 2 + 1,
                type: 'dot',
            });
        }

        // Init ingredients
        for (let i = 0; i < NUM_INGREDIENTS; i++) {
            particles.push({
                x: Math.random() * width,
                y: Math.random() * height,
                vx: (Math.random() - 0.5) * 0.5,
                vy: (Math.random() - 0.5) * 0.5,
                size: Math.random() * 12 + 16,
                type: 'ingredient',
                emoji: INGREDIENTS[Math.floor(Math.random() * INGREDIENTS.length)],
            });
        }

        let mouseX = -1000;
        let mouseY = -1000;

        const handleMouseMove = (e: MouseEvent) => {
            mouseX = e.clientX;
            mouseY = e.clientY;
        };

        const handleMouseLeave = () => {
            mouseX = -1000;
            mouseY = -1000;
        };

        window.addEventListener('mousemove', handleMouseMove);
        window.addEventListener('mouseleave', handleMouseLeave);

        const render = () => {
            ctx.clearRect(0, 0, width, height);

            // Fetch current theme dynamically using class on document body
            const isDark = document.documentElement.classList.contains('dark');
            const dotColor = isDark ? 'rgba(255, 255, 255, 0.2)' : 'rgba(0, 0, 0, 0.15)';
            const lineColor = isDark ? 'rgba(255, 255, 255, ' : 'rgba(0, 0, 0, ';

            // Update and draw
            for (let i = 0; i < particles.length; i++) {
                const p = particles[i];

                // Mouse repel (collision)
                const dx = p.x - mouseX;
                const dy = p.y - mouseY;
                const dist = Math.sqrt(dx * dx + dy * dy);

                if (dist < MOUSE_REPEL_RADIUS) {
                    const force = (MOUSE_REPEL_RADIUS - dist) / MOUSE_REPEL_RADIUS;
                    const angle = Math.atan2(dy, dx);
                    // Push particles away from cursor
                    p.x += Math.cos(angle) * force * 5;
                    p.y += Math.sin(angle) * force * 5;
                }

                // Move
                p.x += p.vx;
                p.y += p.vy;

                // Bounce
                if (p.x < 0 || p.x > width) p.vx *= -1;
                if (p.y < 0 || p.y > height) p.vy *= -1;

                p.x = Math.max(0, Math.min(p.x, width));
                p.y = Math.max(0, Math.min(p.y, height));

                if (p.type === 'dot') {
                    ctx.beginPath();
                    ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
                    ctx.fillStyle = dotColor;
                    ctx.fill();

                    // Connect dots
                    for (let j = i + 1; j < particles.length; j++) {
                        const p2 = particles[j];
                        if (p2.type === 'dot') {
                            const dx2 = p.x - p2.x;
                            const dy2 = p.y - p2.y;
                            const dist2 = Math.sqrt(dx2 * dx2 + dy2 * dy2);

                            if (dist2 < CONNECTION_DISTANCE) {
                                ctx.beginPath();
                                ctx.moveTo(p.x, p.y);
                                ctx.lineTo(p2.x, p2.y);
                                const opacity = 1 - (dist2 / CONNECTION_DISTANCE);
                                ctx.strokeStyle = `${lineColor}${opacity * 0.25})`;
                                ctx.lineWidth = 1;
                                ctx.stroke();
                            }
                        }
                    }
                } else if (p.type === 'ingredient' && p.emoji) {
                    ctx.font = `${p.size}px Arial`;
                    ctx.textAlign = 'center';
                    ctx.textBaseline = 'middle';
                    // Subtle transparency for emojis so they don't distract too much
                    ctx.globalAlpha = 0.45;
                    ctx.fillText(p.emoji, p.x, p.y);
                    ctx.globalAlpha = 1.0;
                }
            }

            animationFrameId = requestAnimationFrame(render);
        };

        render();

        return () => {
            window.removeEventListener('resize', setCanvasSize);
            window.removeEventListener('mousemove', handleMouseMove);
            window.removeEventListener('mouseleave', handleMouseLeave);
            cancelAnimationFrame(animationFrameId);
        };
    }, []);

    return (
        <canvas
            ref={canvasRef}
            className="fixed inset-0 pointer-events-none"
            style={{ width: '100vw', height: '100vh', zIndex: -10 }}
        />
    );
}
