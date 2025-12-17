import { parseWords } from '../src/lib/parser';
import path from 'path';
import fs from 'fs';

const filePath = path.join(process.cwd(), 'src/data/words.md');
console.log('Reading from:', filePath);

try {
    const words = parseWords(filePath);
    console.log(`Total parsed words: ${words.length}`);

    // Find gaps in IDs
    if (words.length > 0) {
        let lastId = 0;
        const missing: number[] = [];
        for (const w of words) {
            if (w.id !== lastId + 1) {
                for (let i = lastId + 1; i < w.id; i++) {
                    missing.push(i);
                }
            }
            lastId = w.id;
        }

        console.log(`Max ID found: ${lastId}`);
        console.log(`Missing IDs count: ${missing.length}`);
        if (missing.length > 0) {
            console.log(`First 10 missing IDs: ${missing.slice(0, 10).join(', ')} ...`);
        }

        // Check for garbage being appended to examples
        const weirdExamples = words.filter(w => w.examples.some(ex => /^\d+$/.test(ex.trim()) || ex.includes('新东方')));
        console.log(`Words with suspicious examples (numbers or headers): ${weirdExamples.length}`);
        if (weirdExamples.length > 0) {
            console.log('Sample suspicious word:', JSON.stringify(weirdExamples[0], null, 2));
        }
    }

} catch (error) {
    console.error('Error parsing words:', error);
}
