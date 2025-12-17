"use client";

import { useState, useEffect } from "react";

export function useFavorites() {
    const [favorites, setFavorites] = useState<number[]>([]);

    useEffect(() => {
        const stored = localStorage.getItem("moyu-favorites");
        if (stored) {
            try {
                setFavorites(JSON.parse(stored));
            } catch (e) {
                console.error("Failed to parse favorites", e);
            }
        }
    }, []);

    const toggleFavorite = (id: number) => {
        setFavorites((prev) => {
            const next = prev.includes(id)
                ? prev.filter((fav) => fav !== id)
                : [...prev, id];
            localStorage.setItem("moyu-favorites", JSON.stringify(next));
            return next;
        });
    };

    const isFavorite = (id: number) => favorites.includes(id);

    return { favorites, toggleFavorite, isFavorite };
}
