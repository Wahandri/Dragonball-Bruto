import { Tier, CharacterBase, UserCharacter, PlayerProfile } from '../src/lib/types';
import { addXp, evolveCharacter } from '../src/lib/progression';
import { openChest } from '../src/lib/gacha';
import { simulateTeamBattle } from '../src/lib/battleEngine';

// Mock Data
const baseGoku: CharacterBase = {
    id: 1,
    name: 'Goku',
    race: 'Saiyan',
    image: 'url',
    baseStats: { hp: 100, attack: 20, defense: 10, speed: 15 },
    evolutionId: 2
};

const baseSSJGoku: CharacterBase = {
    id: 2,
    name: 'SSJ Goku',
    race: 'Saiyan',
    image: 'url',
    baseStats: { hp: 200, attack: 40, defense: 20, speed: 30 },
};

const allChars = [baseGoku, baseSSJGoku];

// Test Progression
console.log('--- Testing Progression ---');
let myGoku: UserCharacter = {
    instanceId: '1',
    characterId: 1,
    name: 'Goku',
    tier: Tier.C,
    level: 1,
    xp: 0,
    stats: baseGoku.baseStats
};

console.log('Lvl 1 Stats:', myGoku.stats);
myGoku = addXp(myGoku, 500, baseGoku); // Should level up
console.log(`Lvl ${myGoku.level} Stats:`, myGoku.stats);

// Test Evolution
if (myGoku.level >= 20) { // Force level up for test if needed, or just mock
    myGoku.level = 20;
    console.log('Evolving Goku...');
    myGoku = evolveCharacter(myGoku, baseGoku, baseSSJGoku);
    console.log('Evolved Goku:', myGoku.name, myGoku.tier, myGoku.stats);
}

// Test Gacha
console.log('\n--- Testing Gacha ---');
const player: PlayerProfile = {
    id: 'p1',
    username: 'Player1',
    coins: 1000,
    inventory: [],
    team: []
};

try {
    const result = openChest('chest_c', player, allChars);
    console.log('Opened Chest C:', result.character.name, result.character.tier);
    player.inventory.push(result.character);
} catch (e) {
    console.error(e);
}

// Test Battle
console.log('\n--- Testing Battle ---');
const teamA = [myGoku];
const teamB = [
    { ...myGoku, instanceId: 'cpu1', name: 'Evil Goku', stats: { ...myGoku.stats, hp: 50 } } // Weaker clone
];

const logs = simulateTeamBattle(teamA, teamB);
console.log(`Battle Logs (${logs.length} turns):`);
logs.forEach(l => console.log(`[${l.turn}] ${l.message}`));
