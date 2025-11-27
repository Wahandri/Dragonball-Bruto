import { CharacterBase, DBZCharacterStats, Tier } from './types';
import { CHARACTERS_DB } from '../data/characters';

interface APICharacter {
    id: number;
    name: string;
    ki: string;
    maxKi: string;
    race: string;
    gender: string;
    description: string;
    image: string;
    affiliation: string;
}

interface APIResponse {
    items: APICharacter[];
    meta: {
        totalItems: number;
        itemCount: number;
        itemsPerPage: number;
        totalPages: number;
        currentPage: number;
    };
    links: {
        first: string;
        previous: string;
        next: string;
        last: string;
    };
}

// Map API character to our game format
function mapAPICharacter(apiChar: APICharacter, tier: Tier): CharacterBase {
    // Parse ki values for stats
    const baseKi = parseInt(apiChar.ki) || 100;
    const maxKi = parseInt(apiChar.maxKi) || 1000;

    // Create stats based on ki values
    const kiRatio = baseKi / Math.max(maxKi, 1);
    const baseStats: DBZCharacterStats = {
        hp: Math.max(100, Math.floor(baseKi / 10)),
        attack: Math.max(20, Math.floor(baseKi / 20)),
        defense: Math.max(10, Math.floor(baseKi / 30)),
        speed: Math.max(15, Math.floor((kiRatio * 100))),
    };

    return {
        id: apiChar.id,
        name: apiChar.name,
        race: apiChar.race,
        image: apiChar.image,
        baseStats,
        // Low tier characters might evolve
        evolutionId: undefined,
    };
}

// Determine tier based on ki
function getTierFromKi(ki: string): Tier {
    const kiValue = parseInt(ki) || 0;
    if (kiValue < 500) return Tier.D;
    if (kiValue < 1000) return Tier.C;
    if (kiValue < 5000) return Tier.B;
    if (kiValue < 10000) return Tier.A;
    if (kiValue < 50000) return Tier.S;
    if (kiValue < 100000) return Tier.SS;
    return Tier.Z;
}

let cachedCharacters: CharacterBase[] | null = null;

export async function fetchAllCharacters(): Promise<CharacterBase[]> {
    if (cachedCharacters) return cachedCharacters;

    try {
        const response = await fetch('https://dragonball-api.com/api/characters?limit=100');
        if (!response.ok) throw new Error('Failed to fetch characters');

        const data: APIResponse = await response.json();

        cachedCharacters = data.items.map(char =>
            mapAPICharacter(char, getTierFromKi(char.ki))
        );

        return cachedCharacters;
    } catch (error) {
        console.error('Error fetching characters:', error);
        // Fallback to local data if API fails
        return [];
    }
}

export async function getRandomStarterCharacter(): Promise<CharacterBase | null> {
    const allChars = await fetchAllCharacters();

    // Filter for low tier starters (D and C tier)
    const starters = allChars.filter(char => {
        const tier = getTierFromKi(char.baseStats.hp.toString());
        return tier === Tier.D || tier === Tier.C;
    });

    if (starters.length === 0) return null;

    return starters[Math.floor(Math.random() * starters.length)];
}

export async function getCharacterById(id: string | number): Promise<CharacterBase | null> {
    // First try local DB
    const localChar = CHARACTERS_DB.find(char => char.id === id);
    if (localChar) return localChar;

    // If it's a number, try API
    if (typeof id === 'number') {
        const allChars = await fetchAllCharacters();
        return allChars.find(char => char.id === id) || null;
    }

    return null;
}
