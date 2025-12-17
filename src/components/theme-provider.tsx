"use client"

import * as React from "react"
import { ThemeProvider as NextThemesProvider } from "next-themes"

// Helper to get props type from the component itself if not exported
type ThemeProviderProps = React.ComponentProps<typeof NextThemesProvider>;

export function ThemeProvider({ children, ...props }: ThemeProviderProps) {
    return <NextThemesProvider {...props}>{children}</NextThemesProvider>
}
