import { Tier, UserCharacter } from './types';
import { CHARACTERS_DB } from '../data/characters';

export const CHEST_COSTS: Record<Tier, number> = {
    [Tier.D]: 100,
    [Tier.C]: 300,
    [Tier.B]: 1000,
    [Tier.A]: 2500,
    [Tier.S]: 5000,
    [Tier.SS]: 10000,
    [Tier.Z]: 50000,
};

const TIER_ORDER: Tier[] = [Tier.D, Tier.C, Tier.B, Tier.A, Tier.S, Tier.SS, Tier.Z];

function getNextTier(tier: Tier): Tier {
    const index = TIER_ORDER.indexOf(tier);
    if (index === -1 || index === TIER_ORDER.length - 1) return tier;
    return TIER_ORDER[index + 1];
}

function generateId(): string {
    return Math.random().toString(36).substring(2, 15) + Math.random().toString(36).substring(2, 15);
}

export function openChest(tier: Tier, playerCoins: number): { character?: UserCharacter; error?: string; remainingCoins: number } {
    const cost = CHEST_COSTS[tier];

    if (playerCoins < cost) {
        return { error: 'Not enough coins', remainingCoins: playerCoins };
    }

    // Determine result tier (90% current, 10% next)
    const roll = Math.random();
    const resultTier = roll < 0.9 ? tier : getNextTier(tier);

    // Filter characters by result tier
    // For simplicity, we'll use Tier.D for ids 1-2, Tier.C for id 3, Tier.B for id 4
    const tierToIds: Record<Tier, number[]> = {
        [Tier.D]: [1, 2],
        [Tier.C]: [3],
        [Tier.B]: [4],
        [Tier.A]: [],
        [Tier.S]: [],
        [Tier.SS]: [],
        [Tier.Z]: [],
    };

    const possibleIds = tierToIds[resultTier];
    if (possibleIds.length === 0) {
        return { error: `No characters found for tier ${resultTier}`, remainingCoins: playerCoins };
    }

    const randomId = possibleIds[Math.floor(Math.random() * possibleIds.length)];
    const selectedChar = CHARACTERS_DB.find(c => c.id === randomId);

    if (!selectedChar) {
        return { error: 'Character not found', remainingCoins: playerCoins };
    }

    // Create UserCharacter instance
    const newCharacter: UserCharacter = {
        instanceId: generateId(),
        characterId: selectedChar.id,
        name: selectedChar.name,
        tier: resultTier,
        level: 1,
        xp: 0,
        stats: {
            hp: selectedChar.baseStats.hp,
            attack: selectedChar.baseStats.attack,
            defense: selectedChar.baseStats.defense,
            speed: selectedChar.baseStats.speed,
        },
    };

    return {
        character: newCharacter,
        remainingCoins: playerCoins - cost,
    };
}
