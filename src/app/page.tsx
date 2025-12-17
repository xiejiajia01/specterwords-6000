import { parseWords } from "@/lib/parser";
import { WordDisplay } from "@/components/word-display";
import path from "path";

// Function to get words on server side
async function getWords() {
  const filePath = path.join(process.cwd(), "src/data/words.md");
  // In a real app with SSG, we might want to cache this or use getStaticProps (not in App Router)
  // App Router components are server components by default (except "use client")
  // So this runs on request or build time if static
  return parseWords(filePath);
}

export default async function Home() {
  const words = await getWords();

  return (
    <main className="min-h-screen flex flex-col items-center justify-between p-2 sm:p-24 transition-colors">
      <WordDisplay words={words} />

      {/* Footer just in case */}
      <footer className="w-full text-center py-4 text-xs text-muted-foreground opacity-10">
        Moyu Words (c) 2025
      </footer>
    </main>
  );
}
