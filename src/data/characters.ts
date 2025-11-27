import { CharacterBase, DBZCharacterStats, Tier } from '../lib/types';
import charactersJson from './characters.json';

interface LocalCharacterData {
    id: string;
    nombre: string;
    imag: string;
    ki: string;
    rango: string;
    raza: string;
    genero: string;
    skills: string[];
    descripcion: string;
}

// Mapeo de rangos a Tier
function mapRangoToTier(rango: string): Tier {
    switch (rango) {
        case 'D': return Tier.D;
        case 'C': return Tier.C;
        case 'B': return Tier.B;
        case 'A': return Tier.A;
        case 'S': return Tier.S;
        case 'S+': return Tier.SS;
        case 'Z': return Tier.Z;
        default: return Tier.D;
    }
}

// Calcular stats basados en el ki
function calculateStatsFromKi(kiString: string): DBZCharacterStats {
    // Remover puntos y convertir a número
    const ki = parseInt(kiString.replace(/\./g, ''));

    // Cálculos basados en ki (similar a la API)
    const baseHp = Math.max(100, Math.floor(ki / 100000));
    const baseAttack = Math.max(20, Math.floor(ki / 200000));
    const baseDef = Math.max(10, Math.floor(ki / 300000));
    const baseSpeed = Math.max(15, Math.floor(ki / 150000));

    return {
        hp: baseHp,
        attack: baseAttack,
        defense: baseDef,
        speed: baseSpeed
    };
}

// Convertir el formato local al formato del juego
function mapLocalCharToCharacterBase(localChar: LocalCharacterData): CharacterBase {
    return {
        id: localChar.id,
        name: localChar.nombre,
        race: localChar.raza,
        image: localChar.imag,
        baseStats: calculateStatsFromKi(localChar.ki),
        tier: mapRangoToTier(localChar.rango),
        skills: localChar.skills,
        description: localChar.descripcion
    };
}

// Base de datos de personajes adaptada
export const CHARACTERS_DB: CharacterBase[] = (charactersJson as LocalCharacterData[])
    .map(mapLocalCharToCharacterBase);

// Función para obtener personajes por tier
export function getCharactersByTier(tier: Tier): CharacterBase[] {
    return CHARACTERS_DB.filter(char => char.tier === tier);
}

// Función para obtener un personaje aleatorio de tier bajo (D/C)
export function getRandomLowTierCharacter(): CharacterBase {
    const lowTierChars = CHARACTERS_DB.filter(char =>
        char.tier === Tier.D || char.tier === Tier.C
    );
    return lowTierChars[Math.floor(Math.random() * lowTierChars.length)];
}

// Función para obtener personaje por ID (nuevo formato string)
export function getCharacterById(id: string): CharacterBase | undefined {
    return CHARACTERS_DB.find(char => char.id === id);
}

// Exportar también el mapeo para uso en otros lugares
export { mapRangoToTier, calculateStatsFromKi };
