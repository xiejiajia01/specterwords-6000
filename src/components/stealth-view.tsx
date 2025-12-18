"use client";

import React, { useState } from 'react';
import { WordData } from '@/lib/parser';
import { cn } from '@/lib/utils';
import { X, Sun, Moon, Bug, Volume2 } from 'lucide-react';

interface StealthViewProps {
    words: WordData[];
    currentPage: number;
    totalPages: number;
    onPageChange: (page: number) => void;
    onExit: () => void;
    searchQuery: string;
    setSearchQuery: (q: string) => void;
    toggleFavorite: (id: number) => void;
    isFavorite: (id: number) => boolean;
    showFavoritesOnly: boolean;
    setShowFavoritesOnly: (show: boolean) => void;
    playAudio: (word: string, id: number) => void;
    playingWordId: number | null;
}

export function StealthView({
    words, currentPage, totalPages, onPageChange, onExit, searchQuery, setSearchQuery, toggleFavorite, isFavorite, showFavoritesOnly, setShowFavoritesOnly, playAudio, playingWordId
}: StealthViewProps) {
    const [isLight, setIsLight] = useState(false);

    // Theme Colors
    const bg = isLight ? "bg-white" : "bg-[#1e1e1e]";
    const text = isLight ? "text-gray-800" : "text-[#d4d4d4]";
    const meta = isLight ? "text-gray-400" : "text-[#858585]";
    const border = isLight ? "border-gray-200" : "border-[#333]";
    const hover = isLight ? "hover:bg-gray-100" : "hover:bg-[#2a2d2e]";
    const inputBg = isLight ? "bg-gray-50" : "bg-[#2d2d2d]";

    // Syntax Highlight
    const cKeyword = isLight ? "text-purple-600" : "text-[#569cd6]"; // const, word
    const cType = isLight ? "text-teal-600" : "text-[#9cdcfe]";    // type/pos
    const cString = isLight ? "text-red-700" : "text-[#ce9178]";   // string/meaning
    const cComment = isLight ? "text-green-600" : "text-[#6a9955]"; // comment

    return (
        <div className={cn("fixed inset-0 z-[100] font-mono p-4 text-sm overflow-hidden flex flex-col", bg, text)}>
            {/* Fake VS Code Header */}
            <div className={cn("flex justify-between items-center mb-4 border-b pb-2 select-none shrink-0", border)}>
                <div className={cn("flex gap-4 text-xs", meta)}>
                    <span>src/data/words.log</span>
                    <span>Ln {currentPage * 36 + 1}, Col 1</span>
                    <span>{showFavoritesOnly ? "[DEBUG MODE]" : "UTF-8"}</span>
                </div>
                <div className="flex items-center gap-4">
                    <button
                        onClick={() => setShowFavoritesOnly(!showFavoritesOnly)}
                        className={cn("text-xs hover:text-green-500 transition-colors flex items-center gap-1", meta, showFavoritesOnly && "text-green-500")}
                        title="Start Debugging (Show Bookmarks)"
                    >
                        <Bug className="w-3 h-3" />
                    </button>
                    <button
                        onClick={() => setIsLight(!isLight)}
                        className={cn("text-xs hover:text-primary transition-colors", meta)}
                        title="Toggle Light/Dark Log"
                    >
                        {isLight ? <Moon className="w-3 h-3" /> : <Sun className="w-3 h-3" />}
                    </button>
                    <div className={cn("text-xs", cKeyword)}>TypeScript React Mode</div>
                    <button
                        onClick={onExit}
                        className="hover:bg-red-500 hover:text-white p-1 rounded transition-colors"
                        title="Exit Stealth Mode"
                    >
                        <X className="w-4 h-4" />
                    </button>
                </div>
            </div>

            {/* Log Content - Scrollable */}
            <div className="flex-1 overflow-y-auto space-y-0.5 min-h-0 pb-12">
                {words.map((word) => {
                    const fav = isFavorite(word.id);
                    return (
                        <div key={word.id} className={cn("flex gap-4 px-2 py-0.5 rounded cursor-default items-center group", hover)}>
                            {/* Gutter / Line Number  - Clickable for Favorite */}
                            <div
                                onClick={(e) => { e.stopPropagation(); toggleFavorite(word.id); }}
                                className={cn("w-10 text-right shrink-0 select-none text-xs flex justify-end gap-1 cursor-pointer hover:text-yellow-500", fav ? "text-yellow-600 font-bold" : "opacity-50", meta)}
                                title="Toggle Bookmark"
                            >
                                {fav ? <span>*</span> : <span className="opacity-0 group-hover:opacity-100 transition-opacity">*</span>}
                                <span>{word.id}</span>
                            </div>

                            {/* Content */}
                            <div className="flex flex-1 gap-2 items-baseline whitespace-nowrap overflow-hidden">
                                <span className={cn("font-bold", cKeyword)}>{word.word}</span>
                                <button
                                    onClick={(e) => { e.stopPropagation(); playAudio(word.word, word.id); }}
                                    className={cn(
                                        "opacity-0 group-hover:opacity-100 transition-opacity p-0.5 hover:scale-110",
                                        playingWordId === word.id && "opacity-100 text-blue-400 animate-pulse"
                                    )}
                                    title="Play pronunciation"
                                >
                                    <Volume2 className="w-3 h-3" />
                                </button>
                                {word.phonetic && <span className={cn("text-xs", cComment)}>[{word.phonetic}]</span>}
                                <span className={cn("text-xs italic", cType)}>{word.pos}</span>
                                <span className={cString}>&quot;{word.meaning}&quot;</span>
                                <span className={cn("text-xs truncate flex-1 block opacity-80", cComment)}>
                                     // {word.examples[0] || word.notes[0] || ""}
                                </span>
                            </div>
                        </div>
                    );
                })}

                {!words.length && <div className={cn("px-14", meta)}>// No matches found</div>}
            </div>

            {/* Bottom Controls Container */}
            <div className={cn("absolute bottom-0 right-0 left-0 p-2 border-t flex justify-between items-center select-none", bg, border)}>
                {/* Search Bar (Moved Bottom Right aligned) */}
                <div className="flex items-center gap-2">
                    <span className={cn("text-xs", meta)}>grep:</span>
                    <input
                        type="text"
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        placeholder="filter..."
                        className={cn("bg-transparent border-b border-dashed outline-none text-xs w-32 focus:w-48 transition-all", text, border)}
                    />
                </div>

                {/* Pagination */}
                <div className={cn("flex gap-4 text-xs", meta)}>
                    <button onClick={() => onPageChange(currentPage - 1)} disabled={currentPage === 0} className="hover:underline disabled:opacity-30">{'< Prev'}</button>
                    <span>Page {currentPage + 1} of {totalPages}</span>
                    <button onClick={() => onPageChange(currentPage + 1)} disabled={currentPage === totalPages - 1} className="hover:underline disabled:opacity-30">{'Next >'}</button>
                </div>
            </div>
        </div>
    );
}
