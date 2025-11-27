export enum Tier {
    D = 'D',
    C = 'C',
    B = 'B',
    A = 'A',
    S = 'S',
    SS = 'S+',
    Z = 'Z'
}

export interface DBZCharacterStats {
    hp: number;
    attack: number;
    defense: number;
    speed: number;
}

// Static Template (from API/JSON)
export interface CharacterBase {
    id: string | number; // Soporte para ambos formatos
    name: string;
    race: string;
    image?: string; // Ahora opcional
    baseStats: DBZCharacterStats; // Stats at Lvl 1, Tier D (or base tier)
    evolutionId?: number; // ID of the character it evolves into
    tier?: Tier; // Tier del personaje (si está definido)
    skills?: string[]; // Habilidades del personaje
    description?: string; // Descripción del personaje
}

// Instance owned by Player
export interface UserCharacter {
    instanceId: string; // Unique ID for this specific instance
    characterId: string | number; // Ref to CharacterBase (supports both formats)
    name: string; // Snapshot of name (in case base changes or custom names)
    tier: Tier;
    level: number;
    xp: number;
    stats: DBZCharacterStats; // Calculated stats based on Level + Tier
}

export interface PlayerProfile {
    id: string;
    username: string;
    coins: number;
    inventory: UserCharacter[];
    team: string[]; // Array of instanceIds
}

export interface BattleLog {
    turn: number;
    attacker: string;
    defender: string;
    damage: number;
    isCritical: boolean;
    isDodged: boolean;
    message: string;
    targetIsDead?: boolean; // New: indicates if this hit killed the target
}
