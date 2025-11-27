import fs from 'fs';
import path from 'path';
import { DBZCharacter, DBZCharacterStats } from '../src/lib/types';

const API_URL = 'https://dragonball-api.com/api/characters?limit=30';
const OUTPUT_FILE = path.join(process.cwd(), 'src/data/characters.json');

interface ApiCharacter {
    id: number;
    name: string;
    ki: string;
    maxKi: string;
    race: string;
    gender: string;
    description: string;
    image: string;
    affiliation: string;
    deletedAt: string | null;
}

async function fetchCharacters(): Promise<ApiCharacter[]> {
    console.log(`Fetching characters from ${API_URL}...`);
    const response = await fetch(API_URL);
    if (!response.ok) {
        throw new Error(`Failed to fetch characters: ${response.statusText}`);
    }
    const data = await response.json();
    // The API returns an object with 'items' array if paginated, or just array if limit is used sometimes.
    // Checking structure. Based on docs/usage, it might return { items: [], meta: ... } or just [].
    // Let's handle both.
    if (Array.isArray(data)) {
        return data;
    } else if (data.items && Array.isArray(data.items)) {
        return data.items;
    }
    return [];
}

function parseKi(kiStr: string): number {
    if (!kiStr || kiStr.toLowerCase() === 'unknown') {
        return 0;
    }
    // Remove dots, commas, and spaces
    const cleanStr = kiStr.replace(/[.,\s]/g, '');
    const val = parseInt(cleanStr, 10);
    return isNaN(val) ? 0 : val;
}

function calculateStats(ki: number): DBZCharacterStats {
    // Base stats range: 10 - 100
    // Ki can range from very small to billions.
    // Log10 of 1 = 0
    // Log10 of 1,000,000,000 (1 billion) = 9
    // Log10 of 100,000,000,000,000 (100 trillion) = 14

    // We want a scale roughly 10-100.
    // Let's use log10(ki) * factor + base.

    let logKi = ki > 0 ? Math.log10(ki) : 1; // avoid log(0)
    if (logKi < 1) logKi = 1;

    // Factor to scale it up.
    // If max realistic Ki is ~10^15 (super high), log is 15.
    // 15 * 6 = 90. + 10 base = 100.
    const factor = 6;
    const base = 10;

    const baseStatVal = Math.floor(logKi * factor + base);

    // Add some randomness so not all stats are identical for same Ki
    const randomize = (val: number) => {
        const variance = Math.floor(val * 0.2); // 20% variance
        const offset = Math.floor(Math.random() * variance * 2) - variance;
        return Math.max(10, Math.min(100, val + offset));
    };

    return {
        hp: randomize(baseStatVal * 1.2), // HP slightly higher
        attack: randomize(baseStatVal),
        defense: randomize(baseStatVal * 0.8), // Defense slightly lower
        speed: randomize(baseStatVal),
    };
}

async function main() {
    try {
        const rawCharacters = await fetchCharacters();
        console.log(`Fetched ${rawCharacters.length} characters.`);

        const processedCharacters: DBZCharacter[] = rawCharacters.map((char) => {
            const kiVal = parseKi(char.ki);

            // If Ki is 0 (unknown), generate random low stats (10-30 range)
            let stats: DBZCharacterStats;
            if (kiVal === 0) {
                stats = {
                    hp: Math.floor(Math.random() * 20) + 10,
                    attack: Math.floor(Math.random() * 20) + 10,
                    defense: Math.floor(Math.random() * 20) + 10,
                    speed: Math.floor(Math.random() * 20) + 10,
                };
            } else {
                stats = calculateStats(kiVal);
            }

            return {
                id: char.id,
                name: char.name,
                race: char.race,
                image: char.image,
                maxKi: char.ki, // Keep original string for display
                stats: stats,
            };
        });

        // Filter out characters without images if any
        const validCharacters = processedCharacters.filter(c => c.image);

        fs.writeFileSync(OUTPUT_FILE, JSON.stringify(validCharacters, null, 2));
        console.log(`Successfully saved ${validCharacters.length} characters to ${OUTPUT_FILE}`);

    } catch (error) {
        console.error('Error in seed script:', error);
        process.exit(1);
    }
}

main();
