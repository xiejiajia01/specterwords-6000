import fs from 'fs';
import path from 'path';

export interface WordData {
    id: number;
    word: string;
    phonetic?: string;
    pos?: string;
    meaning: string;
    notes: string[];
    examples: string[];
}

export function parseWords(filePath: string): WordData[] {
    const fileContent = fs.readFileSync(filePath, 'utf-8');
    const lines = fileContent.split('\n');
    const words: WordData[] = [];

    let currentWord: WordData | null = null;

    // Fixed regex:
    // Group 1: ID
    // Group 2: Word (greedy match until space+bracket OR space+pos OR end of line)
    // We need to be careful. The previous one `+?` was too lazy.
    // The format is `ID. WORD [phonetic] POS info` OR `ID. WORD POS info`
    // Let's try matching word as `[a-zA-Z\-\s]+` but stopping before `[` or localized characters if possible.
    // Actually, usually there is a space before `[` or a space before lower case POS.
    // Let's rely on the fact that the word is usually uppercase or capitalized standard chars? No, they are mixed.
    // Example failure: `1. the [ðə]` -> matched `t`, remainder `he [ðə]`.
    // This is because `[a-zA-Z\-\s]+?` matches `t`, and `(?:\s+\[)?` matches empty (checked optional), then `\s*(.*)` matches `he [ðə]`.

    // We want to force it to consume as much as possible until the phonetic block or POS.
    // If `[` exists, it's easy. If not, it's hard.
    // But wait, the failure examples ALL have phonetics?
    // `1. the [ðə]`
    // `2. be [bi]`
    // So the issue is specifically when phonetics ARE present but the middle group matches empty?
    // No, `(?:\s+\[(.*?)\])?` expects space then [.
    // In `1. the [ðə]`:
    // `(\d+)\.` -> matches `1.`
    // `([a-zA-Z\-\s]+?)` -> matches `the` (if spaces exist?)
    // Wait, `the` is followed by space ` `.
    // If I use `+?`, it matches `t`. Then checks next group `(?:\s+\[(.*?)\])?`.
    // Does `he ` match `\s+\[...`? No. So optional group is skipped.
    // Then `\s*(.*)` matches `he ...`.
    // So `+?` is indeed the problem when the optional group IS skipped but shouldn't be.

    // Pivot: Split by `[` if present?
    // Or just be greedy `+`?
    // If I use `+`, `1. the [ðə]`
    // `([a-zA-Z\-\s]+)` will match `the ` (space included).
    // Then `(?:\s+\[`... matches `[ðə]`.
    // This seems safer. Let's try greedy matching for the word.
    // Fixed regex:
    // Group 1: ID
    // Match dot OR full-width dot `(?:\\.|．)`
    // Group 2: Word including apostrophes (greedy match)
    const wordRegex = /^(\d+)(?:\.|．)\s+([a-zA-Z\-\s'’]+)(?:\[(.*?)\])?\s*(.*)$/;

    for (let line of lines) {
        line = line.trim();
        if (!line) continue;

        // Filter out known garbage/headers
        if (/^\d+$/.test(line)) continue; // Pure numbers like "24"
        if (line.includes("讲义") || line.includes("此讲义")) continue;
        if (line.includes("主讲老师")) continue;
        if (line.includes("精析")) continue;

        const match = line.match(wordRegex);
        // Heuristic: Match must look like a word definition. 
        // Sometimes "1. the" matches, but if remainder is empty, is it valid? Yes.

        if (match) {
            const id = parseInt(match[1]);
            const word = match[2].trim();
            const phonetic = match[3]?.trim();
            let remainder = match[4]?.trim();

            // Extract POS if present at start of remainder
            // Common POS: v. n. adj. adv. prep. conj. pron. det. num. int.
            // Also patterns like "vt." "vi."
            let pos = '';

            // Simple POS extraction regex from remainder
            const posMatch = remainder.match(/^([a-z]+\.?)\s+(.*)$/);
            if (posMatch) {
                // Check if it looks like a pos
                if (posMatch[1].length < 10 && (posMatch[1].endsWith('.') || ['v', 'n', 'adj', 'adv'].includes(posMatch[1]))) {
                    pos = posMatch[1];
                    remainder = posMatch[2];
                }
            }

            if (currentWord) {
                words.push(currentWord);
            }

            currentWord = {
                id,
                word,
                phonetic,
                pos,
                meaning: remainder,
                notes: [],
                examples: []
            };
        } else if (currentWord) {
            // Append to current word
            if (line.startsWith('◆') || line.startsWith('贴士：')) {
                currentWord.notes.push(line.replace(/^[◆\s]+/, '').replace(/^贴士：/, '').trim());
            } else if (line.toLowerCase().startsWith('e.g.')) {
                currentWord.examples.push(line.replace(/^e\.g\.\s*/i, '').trim());
            } else {
                // Append context logic
                // If it starts with [a-z], might be continuation of example
                // If it looks like Chinese, might be note or meaning continuation
                if (currentWord.examples.length > 0) {
                    currentWord.examples[currentWord.examples.length - 1] += ' ' + line;
                } else if (currentWord.notes.length > 0) {
                    currentWord.notes[currentWord.notes.length - 1] += ' ' + line;
                } else {
                    // If we have no examples/notes yet, maybe it's part of meaning?
                    // or just a note.
                    currentWord.notes.push(line);
                }
            }
        }
    }

    if (currentWord) {
        words.push(currentWord);
    }

    return words;
}
