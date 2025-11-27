import { UserCharacter, BattleLog } from './types';

export function simulateTeamBattle(teamA: UserCharacter[], teamB: UserCharacter[]): BattleLog[] {
    const logs: BattleLog[] = [];

    // Create mutable copies of teams to track HP during battle
    // We need to track current HP for each fighter.
    // Let's create a wrapper or just clone and add currentHp property?
    // UserCharacter has stats.hp (max). We need state.

    interface FighterState {
        original: UserCharacter;
        currentHp: number;
        name: string; // Convenience
        speed: number;
        attack: number;
        defense: number;
    }

    const createFighter = (c: UserCharacter): FighterState => ({
        original: c,
        currentHp: c.stats.hp,
        name: c.name,
        speed: c.stats.speed,
        attack: c.stats.attack,
        defense: c.stats.defense,
    });

    const fightersA = teamA.map(createFighter);
    const fightersB = teamB.map(createFighter);

    let indexA = 0;
    let indexB = 0;
    let turn = 1;
    const MAX_TURNS = 200; // Increased for team battles

    while (indexA < fightersA.length && indexB < fightersB.length && turn <= MAX_TURNS) {
        const charA = fightersA[indexA];
        const charB = fightersB[indexB];

        // Speed check for this specific matchup
        // If it's a new matchup (just switched), speed determines who goes first?
        // For simplicity, let's re-evaluate speed every turn or just alternate based on speed.
        // Let's stick to the previous logic: faster char is "attacker" in the turn context?
        // Or standard turn-based:
        // Turn 1: A attacks B (if A faster).
        // Turn 2: B attacks A.
        // But if speed difference is huge, maybe double attack?
        // Let's keep it simple: Speed determines who attacks FIRST in the round.
        // Actually, let's just do: Attacker is determined by speed + random initiative?
        // Or just alternating turns, but who starts is speed based.

        // Let's use a "Round" system where both attack, but faster first.
        // If faster kills slower, slower doesn't attack.

        const first = charA.speed >= charB.speed ? charA : charB;
        const second = first === charA ? charB : charA;

        // --- First Attacks Second ---
        const damage1 = calculateDamage(first, second);
        second.currentHp -= damage1.amount;

        logs.push({
            turn,
            attacker: first.name,
            defender: second.name,
            damage: damage1.amount,
            isCritical: damage1.isCritical,
            isDodged: damage1.isDodged,
            message: `${first.name} attacks ${second.name} for ${damage1.amount}!${damage1.isCritical ? ' (CRITICAL)' : ''}${damage1.isDodged ? ' (DODGED)' : ''}`,
            targetIsDead: second.currentHp <= 0
        });

        if (second.currentHp <= 0) {
            logs.push({
                turn,
                attacker: first.name,
                defender: second.name,
                damage: 0,
                isCritical: false,
                isDodged: false,
                message: `${second.name} is defeated!`,
                targetIsDead: true
            });

            // Switch fighter
            if (second === charA) indexA++;
            else indexB++;

            turn++;
            continue; // Next iteration with new fighter
        }

        // --- Second Attacks First (if alive) ---
        const damage2 = calculateDamage(second, first);
        first.currentHp -= damage2.amount;

        logs.push({
            turn,
            attacker: second.name,
            defender: first.name,
            damage: damage2.amount,
            isCritical: damage2.isCritical,
            isDodged: damage2.isDodged,
            message: `${second.name} attacks ${first.name} for ${damage2.amount}!${damage2.isCritical ? ' (CRITICAL)' : ''}${damage2.isDodged ? ' (DODGED)' : ''}`,
            targetIsDead: first.currentHp <= 0
        });

        if (first.currentHp <= 0) {
            logs.push({
                turn,
                attacker: second.name,
                defender: first.name,
                damage: 0,
                isCritical: false,
                isDodged: false,
                message: `${first.name} is defeated!`,
                targetIsDead: true
            });

            // Switch fighter
            if (first === charA) indexA++;
            else indexB++;
        }

        turn++;
    }

    // Determine winner
    if (indexA >= fightersA.length) {
        logs.push({ turn, attacker: 'System', defender: 'System', damage: 0, isCritical: false, isDodged: false, message: 'Team B Wins!' });
    } else if (indexB >= fightersB.length) {
        logs.push({ turn, attacker: 'System', defender: 'System', damage: 0, isCritical: false, isDodged: false, message: 'Team A Wins!' });
    } else {
        logs.push({ turn, attacker: 'System', defender: 'System', damage: 0, isCritical: false, isDodged: false, message: 'Draw! Time limit reached.' });
    }

    return logs;
}

function calculateDamage(attacker: { attack: number, speed: number }, defender: { defense: number, speed: number }): { amount: number, isCritical: boolean, isDodged: boolean } {
    const speedDiff = defender.speed - attacker.speed;
    const dodgeChance = Math.max(0.05, Math.min(0.50, 0.05 + (speedDiff / 200)));

    if (Math.random() < dodgeChance) {
        return { amount: 0, isCritical: false, isDodged: true };
    }

    const rawDamage = attacker.attack * (100 / (100 + defender.defense));
    const isCritical = Math.random() < 0.10;
    const multiplier = isCritical ? 1.5 : 1.0;
    const variance = (Math.random() * 0.2) + 0.9;

    return {
        amount: Math.floor(rawDamage * multiplier * variance),
        isCritical,
        isDodged: false
    };
}
