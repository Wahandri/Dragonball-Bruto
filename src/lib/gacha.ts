import { CharacterBase, UserCharacter, Tier, PlayerProfile } from './types';
import { calculateStats } from './progression';
import { v4 as uuidv4 } from 'uuid'; // We might need a UUID generator, or just use random string for now if uuid not installed.

// Simple ID generator if uuid is not available
function generateId(): string {
    return Math.random().toString(36).substring(2, 15) + Math.random().toString(36).substring(2, 15);
}

export interface Chest {
    id: string;
    name: string;
    cost: number;
    guaranteedTier: Tier; // Minimum tier? Or main tier?
    probabilities: Record<Tier, number>; // e.g. { [Tier.C]: 0.9, [Tier.B]: 0.1 }
}

export const CHESTS: Chest[] = [
    {
        id: 'chest_c',
        name: 'Basic Capsule',
        cost: 300,
        guaranteedTier: Tier.C,
        probabilities: {
            [Tier.D]: 0,
            [Tier.C]: 0.90,
            [Tier.B]: 0.10,
            [Tier.A]: 0,
            [Tier.S]: 0,
            [Tier.SS]: 0,
            [Tier.Z]: 0,
        }
    },
    {
        id: 'chest_b',
        name: 'Super Capsule',
        cost: 1000,
        guaranteedTier: Tier.B,
        probabilities: {
            [Tier.D]: 0,
            [Tier.C]: 0.40,
            [Tier.B]: 0.50,
            [Tier.A]: 0.10,
            [Tier.S]: 0,
            [Tier.SS]: 0,
            [Tier.Z]: 0,
        }
    },
    // Add more chests as needed
];

export function openChest(chestId: string, player: PlayerProfile, allCharacters: CharacterBase[]): { character: UserCharacter, remainingCoins: number } {
    const chest = CHESTS.find(c => c.id === chestId);
    if (!chest) throw new Error("Chest not found");

    if (player.coins < chest.cost) {
        throw new Error("Not enough coins");
    }

    // RNG for Tier
    const rand = Math.random();
    let cumulative = 0;
    let selectedTier = Tier.C; // Default

    for (const [tier, prob] of Object.entries(chest.probabilities)) {
        cumulative += prob;
        if (rand < cumulative) {
            selectedTier = tier as Tier;
            break;
        }
    }

    // Select random character from base list
    // Ideally we should filter by "can appear in gacha" or similar, but for now any char.
    const randomCharBase = allCharacters[Math.floor(Math.random() * allCharacters.length)];

    const newCharacter: UserCharacter = {
        instanceId: generateId(),
        characterId: randomCharBase.id,
        name: randomCharBase.name,
        tier: selectedTier,
        level: 1,
        xp: 0,
        stats: calculateStats(randomCharBase.baseStats, 1, selectedTier),
    };

    return {
        character: newCharacter,
        remainingCoins: player.coins - chest.cost,
    };
}
