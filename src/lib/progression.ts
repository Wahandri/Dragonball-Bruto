import { CharacterBase, UserCharacter, Tier, DBZCharacterStats } from './types';

const TIER_MULTIPLIERS: Record<Tier, number> = {
    [Tier.D]: 1.0,
    [Tier.C]: 1.2,
    [Tier.B]: 1.5,
    [Tier.A]: 2.0,
    [Tier.S]: 3.0,
    [Tier.SS]: 4.5,
    [Tier.Z]: 7.0,
};

const LEVEL_CAP = 20;
const XP_BASE = 100; // XP needed for level 2 = 100 * 1^1.5

export function getXpForNextLevel(level: number): number {
    return Math.floor(XP_BASE * Math.pow(level, 1.5));
}

export function calculateStats(baseStats: DBZCharacterStats, level: number, tier: Tier): DBZCharacterStats {
    const tierMult = TIER_MULTIPLIERS[tier];
    // Linear growth per level: 10% of base stats per level
    const levelMult = 1 + (level - 1) * 0.1;

    return {
        hp: Math.floor(baseStats.hp * tierMult * levelMult),
        attack: Math.floor(baseStats.attack * tierMult * levelMult),
        defense: Math.floor(baseStats.defense * tierMult * levelMult),
        speed: Math.floor(baseStats.speed * tierMult * levelMult), // Speed might need diminishing returns
    };
}

export function addXp(character: UserCharacter, amount: number, baseChar: CharacterBase): UserCharacter {
    let newXp = character.xp + amount;
    let newLevel = character.level;

    // Level up loop
    while (newLevel < LEVEL_CAP && newXp >= getXpForNextLevel(newLevel)) {
        newXp -= getXpForNextLevel(newLevel);
        newLevel++;
    }

    // Cap XP at max level
    if (newLevel === LEVEL_CAP) {
        newXp = 0;
    }

    return {
        ...character,
        level: newLevel,
        xp: newLevel === LEVEL_CAP ? 0 : newXp,
        stats: calculateStats(baseChar.baseStats, newLevel, character.tier),
    };
}

export function canEvolve(character: UserCharacter, baseChar: CharacterBase): boolean {
    return character.level >= LEVEL_CAP && !!baseChar.evolutionId;
}

export function evolveCharacter(character: UserCharacter, baseChar: CharacterBase, nextBaseChar: CharacterBase): UserCharacter {
    if (!canEvolve(character, baseChar)) {
        throw new Error("Character cannot evolve yet.");
    }

    // Evolution logic:
    // - Reset Level to 1
    // - Increase Tier (Logic to determine next tier? For now, let's assume +1 Tier or defined in base)
    // - Actually, the user requirement says "Increase Tier".
    // Let's assume a simple Tier progression for now: D -> C -> B -> A -> S -> SS -> Z

    const tiers = Object.values(Tier);
    const currentTierIdx = tiers.indexOf(character.tier);
    const nextTier = currentTierIdx < tiers.length - 1 ? tiers[currentTierIdx + 1] : character.tier;

    return {
        ...character,
        characterId: nextBaseChar.id,
        name: nextBaseChar.name, // Update name to new form
        level: 1,
        xp: 0,
        tier: nextTier,
        stats: calculateStats(nextBaseChar.baseStats, 1, nextTier),
    };
}
