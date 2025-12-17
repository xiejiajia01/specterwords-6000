import { parseWords, WordData } from '../src/lib/parser';
import path from 'path';

const filePath = path.join(process.cwd(), 'src/data/words.md');
console.log('Reading from:', filePath);

try {
    const words = parseWords(filePath);
    console.log(`Parsed ${words.length} words.`);

    const allIds = new Set(words.map(w => w.id));
    const missingIds: number[] = [];

    // Assuming 1 to 6000
    for (let i = 1; i <= 6000; i++) {
        if (!allIds.has(i)) {
            missingIds.push(i);
        }
    }

    console.log(`\nFound ${missingIds.length} missing IDs.`);
    if (missingIds.length > 0) {
        console.log('Missing IDs:', missingIds.join(', '));
    } else {
        console.log('No missing IDs!');
    }

    // Also verify the single letter issue
    // The user says "g" instead of "girl".
    // This likely means the parser is capturing "g" and the rest as phonetic/meaning?
    // Let's check a few samples around ID 365 (girl) or similar.
    // Wait, looking at the screenshot, "g" is shown as word, and "irl [g3:1] n..." is shown below.
    // This means the regex `([a-zA-Z\-\s]+?)` is matching lazily and stopping at the first letter if something follows?
    // Or maybe `girl` [g3:1] line format...
    // Let's print some suspicious words where 'word' length is 1 but it shouldn't be (e.g. not 'a' or 'I').

    const suspicious = words.filter(w => w.word.length === 1 && !['a', 'i', 'A', 'I'].includes(w.word));
    console.log(`\nSuspicious single-letter words: ${suspicious.length}`);
    if (suspicious.length > 0) {
        console.log('Sample suspicious:', JSON.stringify(suspicious.slice(0, 5), null, 2));
    }

} catch (error) {
    console.error('Error:', error);
}
