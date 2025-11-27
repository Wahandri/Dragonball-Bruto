'use client';

import { useState } from 'react';
import { openChest, CHEST_COSTS } from '../../lib/gachaService';
import { simulateTeamBattle } from '../../lib/battleEngine';
import { CHARACTERS_DB } from '../../data/characters';
import { UserCharacter, Tier } from '../../lib/types';

export default function DebugPage() {
    const [logs, setLogs] = useState<string[]>([]);
    const [coins, setCoins] = useState(10000);

    const addLog = (msg: string, data?: any) => {
        const timestamp = new Date().toLocaleTimeString();
        const entry = `[${timestamp}] ${msg}${data ? '\n' + JSON.stringify(data, null, 2) : ''}`;
        setLogs(prev => [entry, ...prev]);
    };

    const handleGacha = (tier: Tier) => {
        const result = openChest(tier, coins);

        if (result.error) {
            addLog(`❌ Gacha Failed: ${result.error}`);
        } else {
            setCoins(result.remainingCoins);
            addLog(`✅ Gacha Success! (Cost: ${CHEST_COSTS[tier]} coins)`, result.character);
        }
    };

    const handleBattle = () => {
        // Create dummy teams
        const createDummyChar = (id: number): UserCharacter => {
            const base = CHARACTERS_DB.find(c => c.id === id);
            if (!base) throw new Error('Char not found');
            return {
                instanceId: crypto.randomUUID(),
                characterId: base.id,
                name: base.name,
                tier: Tier.C,
                level: 1,
                xp: 0,
                stats: {
                    hp: base.baseStats.hp,
                    attack: base.baseStats.attack,
                    defense: base.baseStats.defense,
                    speed: base.baseStats.speed,
                }
            };
        };

        try {
            const playerTeam = [createDummyChar(3)]; // Goku Base
            const enemyTeam = [createDummyChar(1), createDummyChar(2)]; // Saibaman + Soldado

            addLog('⚔️ Starting Battle: Goku vs (Saibaman + Soldado Freezer)');

            const battleLogs = simulateTeamBattle(playerTeam, enemyTeam);

            addLog(`📋 Battle Complete! Total turns: ${battleLogs.length}`,
                battleLogs.map(log => log.message));
        } catch (e: any) {
            addLog('❌ Battle Error:', e.message);
        }
    };

    return (
        <div className="min-h-screen bg-gradient-to-br from-orange-900 via-red-900 to-purple-900 p-8">
            <div className="max-w-6xl mx-auto">
                <h1 className="text-4xl font-bold mb-2 text-yellow-300">🐉 DBZ Game Engine Debugger</h1>
                <p className="text-gray-300 mb-8">Motor del juego - Tipos, Datos y Funciones Puras</p>

                <div className="bg-black/40 backdrop-blur p-6 rounded-lg mb-6">
                    <h2 className="text-2xl font-bold text-yellow-400 mb-4">💰 Coins: {coins}</h2>

                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
                        <button
                            onClick={() => handleGacha(Tier.D)}
                            className="px-4 py-3 bg-gray-600 text-white rounded hover:bg-gray-700 font-bold"
                        >
                            Tier D<br />
                            <span className="text-sm">Cost: {CHEST_COSTS[Tier.D]}</span>
                        </button>

                        <button
                            onClick={() => handleGacha(Tier.C)}
                            className="px-4 py-3 bg-green-600 text-white rounded hover:bg-green-700 font-bold"
                        >
                            Tier C<br />
                            <span className="text-sm">Cost: {CHEST_COSTS[Tier.C]}</span>
                        </button>

                        <button
                            onClick={() => handleGacha(Tier.B)}
                            className="px-4 py-3 bg-blue-600 text-white rounded hover:bg-blue-700 font-bold"
                        >
                            Tier B<br />
                            <span className="text-sm">Cost: {CHEST_COSTS[Tier.B]}</span>
                        </button>

                        <button
                            onClick={() => setCoins(10000)}
                            className="px-4 py-3 bg-yellow-600 text-white rounded hover:bg-yellow-700 font-bold"
                        >
                            Reset Coins
                        </button>
                    </div>

                    <button
                        onClick={handleBattle}
                        className="w-full px-6 py-4 bg-red-600 text-white rounded-lg hover:bg-red-700 font-bold text-xl"
                    >
                        ⚔️ Test Battle (Goku vs Saibaman+Soldado)
                    </button>
                </div>

                <div className="bg-black text-green-400 p-6 rounded-lg h-[500px] overflow-auto font-mono text-sm">
                    {logs.length === 0 ? (
                        <div className="text-gray-500">
              // Esperando input...<br />
              // Click buttons above to test Gacha or Battle systems<br />
              // All game logic is in src/lib (Types, Data, Functions)
                        </div>
                    ) : (
                        logs.map((log, i) => (
                            <div key={i} className="mb-4 pb-4 border-b border-green-900/30">
                                <pre className="whitespace-pre-wrap">{log}</pre>
                            </div>
                        ))
                    )}
                </div>
            </div>
        </div>
    );
}
