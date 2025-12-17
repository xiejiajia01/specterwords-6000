"use client";

import { useState, useEffect } from "react";

export function useProgress(total: number) {
    const [pageIndex, setPageIndex] = useState(0);
    const [isLoaded, setIsLoaded] = useState(false);

    useEffect(() => {
        const stored = localStorage.getItem("moyu-page-index");
        if (stored) {
            const parsed = parseInt(stored);
            if (!isNaN(parsed) && parsed >= 0) {
                setPageIndex(parsed);
            }
        }
        setIsLoaded(true);
    }, []);

    const setPage = (index: number) => {
        setPageIndex(index);
        localStorage.setItem("moyu-page-index", index.toString());
    };

    return { pageIndex, setPage, isLoaded };
}
