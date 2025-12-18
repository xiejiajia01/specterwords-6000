"use client";

import * as React from "react";
import { useEffect } from "react";
import { useTheme } from "next-themes";
import { WordData } from "@/lib/parser";
import {
    ArrowLeft,
    ArrowRight,
    Settings2,
    Moon,
    Sun,
    Monitor,
    Type,
    Star,
    Bookmark,
    Search,
    Volume2,
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { cn } from "@/lib/utils";
import { useFavorites } from "@/lib/hooks";
import { useProgress } from "@/lib/progress";
import { StealthView } from "./stealth-view";

interface WordDisplayProps {
    words: WordData[];
}

const ITEMS_PER_PAGE = 40; // Changed from 36 to 40

export function WordDisplay({ words }: WordDisplayProps) {
    const { pageIndex: savedPage, setPage, isLoaded } = useProgress(words.length);
    const { favorites, toggleFavorite, isFavorite } = useFavorites();
    const { theme, setTheme } = useTheme();

    // State
    const [searchQuery, setSearchQuery] = React.useState("");
    const [zoomLevel, setZoomLevel] = React.useState(1); // 1 = 100%
    const [showMeaning, setShowMeaning] = React.useState(true);
    const [expandedWordId, setExpandedWordId] = React.useState<number | null>(null);
    const [isMenuOpen, setIsMenuOpen] = React.useState(false);
    const [showFavoritesOnly, setShowFavoritesOnly] = React.useState(false);
    const [currentPage, setCurrentPage] = React.useState(0);
    const [playingWordId, setPlayingWordId] = React.useState<number | null>(null);
    const [selectedVoice, setSelectedVoice] = React.useState<'male' | 'female'>('female'); // Voice preference

    // Filter logic
    const filteredWords = React.useMemo(() => {
        let result = words;
        if (showFavoritesOnly) {
            result = result.filter(w => favorites.includes(w.id));
        }
        if (searchQuery.trim()) {
            const q = searchQuery.toLowerCase();
            result = result.filter(w =>
                w.word.toLowerCase().includes(q) ||
                w.meaning.includes(q) ||
                w.id.toString() === q
            );
        }
        return result;
    }, [words, showFavoritesOnly, favorites, searchQuery]);

    const totalPages = Math.ceil(filteredWords.length / ITEMS_PER_PAGE) || 1;
    const currentWords = filteredWords.slice(
        currentPage * ITEMS_PER_PAGE,
        (currentPage + 1) * ITEMS_PER_PAGE
    );

    // Sync / Auto-jump logic
    useEffect(() => {
        if (isLoaded && !showFavoritesOnly && !searchQuery) {
            setCurrentPage(savedPage);
        } else if (showFavoritesOnly || searchQuery) {
            setCurrentPage(0); // Reset page on filter
        }
    }, [isLoaded, savedPage, showFavoritesOnly, searchQuery]);

    const handlePageChange = (newPage: number) => {
        setCurrentPage(newPage);
        if (!showFavoritesOnly && !searchQuery) {
            setPage(newPage);
        }
    };

    // Audio playback function
    const playAudio = async (word: string, id: number) => {
        try {
            setPlayingWordId(id);

            // Use local API route to bypass CORS
            const apiUrl = `/api/tts?text=${encodeURIComponent(word)}&voice=${selectedVoice}`;
            const audio = new Audio(apiUrl);

            audio.onended = () => {
                setPlayingWordId(null);
            };
            audio.onerror = (e) => {
                console.error('Failed to play audio for:', word, e);
                setPlayingWordId(null);
            };

            await audio.play();
        } catch (error) {
            console.error('Error playing audio:', error);
            setPlayingWordId(null);
        }
    };

    // Keyboard
    React.useEffect(() => {
        const handleKeyDown = (e: KeyboardEvent) => {
            // If typing in an input (search), ignore arrow keys for nav
            if ((e.target as HTMLElement).tagName.toLowerCase() === 'input') return;

            if (e.key === "ArrowRight") {
                if (currentPage < totalPages - 1) handlePageChange(currentPage + 1);
            } else if (e.key === "ArrowLeft") {
                if (currentPage > 0) handlePageChange(currentPage - 1);
            }
        };

        window.addEventListener("keydown", handleKeyDown);
        return () => window.removeEventListener("keydown", handleKeyDown);
    }, [currentPage, totalPages, searchQuery, showFavoritesOnly]);

    if (!isLoaded) return <div className="min-h-screen"></div>;

    // --- STEALTH MODE RENDERER ---
    // Using fixed inset-0 to cover any parent padding from page.tsx
    if (theme === 'stealth') {
        return (
            <StealthView
                words={currentWords}
                currentPage={currentPage}
                totalPages={totalPages}
                onPageChange={handlePageChange}
                onExit={() => setTheme('light')}
                searchQuery={searchQuery}
                setSearchQuery={setSearchQuery}
                toggleFavorite={toggleFavorite}
                isFavorite={isFavorite}
                showFavoritesOnly={showFavoritesOnly}
                setShowFavoritesOnly={setShowFavoritesOnly}
                playAudio={playAudio}
                playingWordId={playingWordId}
            />
        );
    }

    // --- NORMAL MODE RENDERER ---
    return (
        <div className="min-h-screen w-full transition-colors duration-300 p-6 pb-24">

            {/* Header Info (Top Left) */}
            <div className="fixed top-6 left-6 opacity-30 hover:opacity-100 transition-opacity z-10 text-xs font-mono flex gap-4 pointer-events-none">
                <span>{showFavoritesOnly ? "⭐ Favorites Mode" : "📚 All Words"}</span>
                <span>Page {currentPage + 1} / {totalPages}</span>
                <span>Total {filteredWords.length} / {words.length}</span>
            </div>

            {/* Main Grid Layout - Scalable */}
            <div className="max-w-[1920px] mx-auto pt-4" style={{ zoom: zoomLevel }}>
                <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6 2xl:grid-cols-8 gap-4">
                    {!currentWords.length && (
                        <div className="col-span-full text-center py-20 text-muted-foreground">
                            {searchQuery ? "No matches found." : (showFavoritesOnly ? "Favorites is empty." : "No words.")}
                        </div>
                    )}

                    {currentWords.map((word) => (
                        <motion.div
                            layoutId={`word-${word.id}`}
                            key={word.id}
                            onClick={() => setExpandedWordId(expandedWordId === word.id ? null : word.id)}
                            className="group relative p-4 rounded-xl cursor-pointer transition-all duration-200 bg-card hover:shadow-md border hover:border-primary/20 hover:-translate-y-1"
                        >
                            {/* Favorite Button */}
                            <button
                                onClick={(e) => { e.stopPropagation(); toggleFavorite(word.id); }}
                                className={cn(
                                    "absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity p-1 hover:scale-110",
                                    isFavorite(word.id) && "opacity-100 text-yellow-500"
                                )}
                            >
                                <Star className={cn("w-3 h-3", isFavorite(word.id) && "fill-current")} />
                            </button>

                            {/* Word Header */}
                            <div className="flex flex-col items-center text-center">
                                {/* Word ID */}
                                <span className="absolute top-2 left-2 text-[10px] font-mono opacity-30 select-none">
                                    {word.id}
                                </span>

                                <div className="flex items-center gap-2 mt-2 mb-1">
                                    <span className="font-bold text-xl">
                                        {word.word}
                                    </span>
                                    <button
                                        onClick={(e) => { e.stopPropagation(); playAudio(word.word, word.id); }}
                                        className={cn(
                                            "p-1 hover:scale-110 transition-transform",
                                            playingWordId === word.id && "text-blue-500 animate-pulse"
                                        )}
                                        title="Play pronunciation"
                                    >
                                        <Volume2 className="w-4 h-4" />
                                    </button>
                                </div>

                                {word.phonetic && (
                                    <span className="text-xs text-muted-foreground font-mono opacity-50 mb-1">
                                        [{word.phonetic}]
                                    </span>
                                )}

                                <div className={cn(
                                    "transition-all duration-300",
                                    "mt-1",
                                    !showMeaning && expandedWordId !== word.id ? "opacity-0 blur-[4px] select-none" : "opacity-100"
                                )}>
                                    <span className="text-xs text-muted-foreground italic mr-1">{word.pos}</span>
                                    <span className="font-medium text-sm text-center">
                                        {word.meaning}
                                    </span>
                                </div>
                            </div>

                            {expandedWordId === word.id && (
                                <motion.div
                                    initial={{ opacity: 0, height: 0 }}
                                    animate={{ opacity: 1, height: 'auto' }}
                                    className="mt-4 pt-4 border-t text-left text-xs text-muted-foreground space-y-2"
                                >
                                    {word.notes.map((n, i) => <div key={i} className="bg-muted p-1 rounded">💡 {n}</div>)}
                                    {word.examples.map((ex, i) => <div key={i} className="italic border-l-2 pl-2 border-primary/20">{ex}</div>)}
                                </motion.div>
                            )}
                        </motion.div>
                    ))}
                </div>
            </div>

            {/* Draggable Search Bar (Top Right) */}
            <motion.div
                drag
                dragMomentum={false}
                className="fixed top-24 right-8 z-50 cursor-move"
            >
                <div className="bg-card/90 backdrop-blur border shadow-lg rounded-full px-4 py-2 flex items-center gap-2 transition-all focus-within:ring-2 ring-primary/20 w-48 focus-within:w-64">
                    <Search className="w-4 h-4 text-muted-foreground" />
                    <input
                        type="text"
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        placeholder="Search..."
                        className="bg-transparent border-0 outline-none text-sm w-full"
                        onPointerDown={(e) => e.stopPropagation()} // Prevent drag when clicking input
                    />
                    {searchQuery && (
                        <button onClick={() => setSearchQuery("")} className="text-muted-foreground hover:text-foreground">✕</button>
                    )}
                </div>
            </motion.div>

            {/* Floating Control Bar (Bottom Right - Settings Only) */}
            <div className="fixed bottom-8 right-8 flex flex-col items-end gap-3 z-50">

                <AnimatePresence>
                    {isMenuOpen && (
                        <motion.div
                            initial={{ opacity: 0, y: 10, scale: 0.9 }}
                            animate={{ opacity: 1, y: 0, scale: 1 }}
                            exit={{ opacity: 0, y: 10, scale: 0.9 }}
                            className="bg-card/90 backdrop-blur border shadow-xl rounded-2xl p-4 flex flex-col gap-4 mb-2 min-w-[200px]"
                        >
                            {/* Zoom Slider */}
                            <div className="space-y-1">
                                <div className="flex justify-between text-xs text-muted-foreground">
                                    <span>Zoom</span>
                                    <span>{Math.round(zoomLevel * 100)}%</span>
                                </div>
                                <input
                                    type="range"
                                    min="0.5"
                                    max="1.5"
                                    step="0.1"
                                    value={zoomLevel}
                                    onChange={(e) => setZoomLevel(parseFloat(e.target.value))}
                                    className="w-full h-1 bg-secondary rounded-lg appearance-none cursor-pointer"
                                />
                            </div>

                            <div className="h-[1px] bg-border w-full" />

                            <button
                                onClick={() => setShowFavoritesOnly(!showFavoritesOnly)}
                                className={cn("flex items-center gap-3 px-3 py-2 rounded-lg hover:bg-accent text-sm w-full transition-colors", showFavoritesOnly && "bg-yellow-100 dark:bg-yellow-900/30 text-yellow-800 dark:text-yellow-200")}
                            >
                                <Bookmark className={cn("w-4 h-4", showFavoritesOnly && "fill-current")} />
                                <span>{showFavoritesOnly ? "Show All" : "Favorites"}</span>
                            </button>

                            <button
                                onClick={() => setShowMeaning(!showMeaning)}
                                className={cn("flex items-center gap-3 px-3 py-2 rounded-lg hover:bg-accent text-sm w-full transition-colors", !showMeaning && "text-muted-foreground")}
                            >
                                <Type className="w-4 h-4" />
                                <span>{showMeaning ? "Hide Meaning" : "Show Meaning"}</span>
                            </button>

                            <div className="h-[1px] bg-border w-full" />

                            <div className="grid grid-cols-3 gap-1">
                                <button onClick={() => setTheme('light')} className={cn("p-2 rounded-md hover:bg-accent flex justify-center", theme === 'light' && "bg-accent shadow-sm")} title="Light"><Sun className="w-4 h-4" /></button>
                                <button onClick={() => setTheme('dark')} className={cn("p-2 rounded-md hover:bg-accent flex justify-center", theme === 'dark' && "bg-accent shadow-sm")} title="Dark"><Moon className="w-4 h-4" /></button>
                                <button onClick={() => setTheme('stealth')} className={cn("p-2 rounded-md hover:bg-accent flex justify-center", theme === 'stealth' && "bg-accent shadow-sm")} title="Stealth"><Monitor className="w-4 h-4" /></button>
                            </div>

                            <div className="text-xs text-muted-foreground my-2 border-t pt-2">Voice</div>
                            <div className="grid grid-cols-2 gap-1">
                                <button onClick={() => setSelectedVoice('female')} className={cn("p-2 rounded-md hover:bg-accent text-xs flex items-center justify-center gap-1", selectedVoice === 'female' && "bg-accent shadow-sm font-bold")} title="Female Voice">
                                    <span>♀</span><span>Female</span>
                                </button>
                                <button onClick={() => setSelectedVoice('male')} className={cn("p-2 rounded-md hover:bg-accent text-xs flex items-center justify-center gap-1", selectedVoice === 'male' && "bg-accent shadow-sm font-bold")} title="Male Voice">
                                    <span>♂</span><span>Male</span>
                                </button>
                            </div>
                        </motion.div>
                    )}
                </AnimatePresence>

                <button
                    onClick={() => setIsMenuOpen(!isMenuOpen)}
                    className="h-14 w-14 bg-primary text-primary-foreground rounded-full shadow-lg hover:shadow-xl flex items-center justify-center transition-transform hover:scale-105 active:scale-95"
                >
                    <Settings2 className="w-6 h-6" />
                </button>
            </div>

            {/* Pagination Controls */}
            <div className="fixed bottom-8 left-1/2 -translate-x-1/2 flex items-center gap-4 bg-background/80 backdrop-blur px-6 py-3 rounded-full border shadow-sm hover:shadow-md transition-all">
                <button
                    onClick={() => handlePageChange(Math.max(0, currentPage - 1))}
                    disabled={currentPage === 0}
                    className="p-2 hover:bg-accent rounded-full disabled:opacity-30"
                >
                    <ArrowLeft className="w-4 h-4" />
                </button>

                <span className="font-mono text-sm min-w-[80px] text-center cursor-pointer hover:underline">
                    {currentPage + 1} / {totalPages}
                </span>

                <button
                    onClick={() => handlePageChange(Math.min(totalPages - 1, currentPage + 1))}
                    disabled={currentPage === totalPages - 1}
                    className="p-2 hover:bg-accent rounded-full disabled:opacity-30"
                >
                    <ArrowRight className="w-4 h-4" />
                </button>
            </div>

        </div>
    );
}
