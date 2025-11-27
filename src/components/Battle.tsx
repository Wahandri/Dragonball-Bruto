'use client';

import { useState, useEffect } from 'react';
import { UserCharacter, BattleLog, CharacterBase, Tier } from '../lib/types';
import { simulateTeamBattle } from '../lib/battleEngine';
import { useGame } from '../contexts/GameContext';
import { getCharacterById } from '../lib/apiService';
import { CHARACTERS_DB, getRandomLowTierCharacter } from '../data/characters';

interface BattleProps {
    onBattleEnd: (won: boolean, coinsEarned: number) => void;
    onBackToMenu: () => void;
}

export default function Battle({ onBattleEnd, onBackToMenu }: BattleProps) {
    const { player } = useGame();
    const [battleLogs, setBattleLogs] = useState<BattleLog[]>([]);
    const [currentLogIndex, setCurrentLogIndex] = useState(0);
    const [isAnimating, setIsAnimating] = useState(false);
    const [playerTeamState, setPlayerTeamState] = useState<UserCharacter[]>([]);
    const [enemyTeamState, setEnemyTeamState] = useState<UserCharacter[]>([]);
    const [battleComplete, setBattleComplete] = useState(false);
    const [playerCharData, setPlayerCharData] = useState<CharacterBase | null>(null);
    const [enemyCharData, setEnemyCharData] = useState<CharacterBase | null>(null);

    useEffect(() => {
        if (!player) return;

        // Get player team
        const team = player.team
            .map(id => player.inventory.find(c => c.instanceId === id))
            .filter((c): c is UserCharacter => c !== undefined);

        // Generate enemy team (random low tier characters)
        const enemyCharacter = getRandomLowTierCharacter();
        const enemies: UserCharacter[] = [
            {
                instanceId: crypto.randomUUID(),
                characterId: enemyCharacter.id,
                name: enemyCharacter.name,
                tier: enemyCharacter.tier || Tier.D,
                level: 1,
                xp: 0,
                stats: { ...enemyCharacter.baseStats },
            },
        ];

        setPlayerTeamState(team);
        setEnemyTeamState(enemies);

        // Fetch character images from API OR fallback to local data
        const fetchCharData = async (id: number) => {
            const apiChar = await getCharacterById(id);
            if (apiChar) return apiChar;
            // Fallback to local DB
            return CHARACTERS_DB.find(c => c.id === id) || null;
        };

        if (team[0]) {
            fetchCharData(team[0].characterId).then(char => setPlayerCharData(char));
        }
        if (enemies[0]) {
            fetchCharData(enemies[0].characterId).then(char => setEnemyCharData(char));
        }

        // Start battle simulation
        const logs = simulateTeamBattle(team, enemies);
        setBattleLogs(logs);
    }, [player]);

    useEffect(() => {
        if (currentLogIndex >= battleLogs.length) {
            if (battleLogs.length > 0) {
                setBattleComplete(true);
                // Determine winner
                const lastLog = battleLogs[battleLogs.length - 1];
                const won = lastLog.message.includes('Team A Wins');
                onBattleEnd(won, won ? 100 : 0);
            }
            return;
        }

        const timer = setTimeout(() => {
            setIsAnimating(true);
            setTimeout(() => {
                setIsAnimating(false);
                setCurrentLogIndex(prev => prev + 1);
            }, 500);
        }, 1000);

        return () => clearTimeout(timer);
    }, [currentLogIndex, battleLogs, onBattleEnd]);

    const currentLog = battleLogs[currentLogIndex];
    const playerChar = playerTeamState[0];
    const enemyChar = enemyTeamState[0];

    return (
        <div className="min-h-screen bg-gradient-to-br from-blue-900 via-purple-900 to-pink-900 p-8">
            <div className="max-w-4xl mx-auto">
                {/* Header with Back Button */}
                <div className="flex items-center justify-between mb-8">
                    <button
                        onClick={onBackToMenu}
                        className="px-4 py-2 bg-gray-700 hover:bg-gray-600 text-white rounded-lg flex items-center gap-2 transition-all"
                    >
                        ← Back to Menu
                    </button>
                    <h1 className="text-4xl font-bold text-yellow-300">⚔️ Battle Arena</h1>
                    <div className="w-32"></div> {/* Spacer for centering */}
                </div>

                {/* Battle Stage */}
                <div className="bg-black/40 backdrop-blur rounded-lg p-8 mb-6 relative overflow-hidden">
                    <div className="flex justify-between items-center mb-8">
                        {/* Player Side */}
                        <div className="flex-1 flex justify-center">
                            {playerChar && (
                                <div className={`transition-transform duration-500 ${isAnimating && currentLog?.attacker === playerChar.name ? 'translate-x-20 scale-110' : ''}`}>
                                    <div className="text-center">
                                        {playerCharData?.image ? (
                                            <img
                                                src={playerCharData.image}
                                                alt={playerChar.name}
                                                className="w-48 h-48 object-contain mx-auto mb-4 drop-shadow-2xl"
                                                onError={(e) => {
                                                    e.currentTarget.style.display = 'none';
                                                }}
                                            />
                                        ) : (
                                            <div className="w-48 h-48 flex items-center justify-center text-9xl mb-4">
                                                🥋
                                            </div>
                                        )}
                                        <h3 className="text-2xl font-bold text-blue-300 mb-2">{playerChar.name}</h3>
                                        <div className="bg-blue-500/20 rounded-lg p-3">
                                            <div className="text-sm text-gray-300 mb-1">HP</div>
                                            <div className="w-full bg-gray-700 rounded-full h-6">
                                                <div
                                                    className="bg-green-500 h-6 rounded-full transition-all duration-300 flex items-center justify-center text-xs font-bold text-white"
                                                    style={{ width: '100%' }}
                                                >
                                                    {playerChar.stats.hp}
                                                </div>
                                            </div>
                                        </div>
                                        <div className="mt-3 text-sm text-gray-300 grid grid-cols-2 gap-2">
                                            <div>⚔️ ATK: {playerChar.stats.attack}</div>
                                            <div>🛡️ DEF: {playerChar.stats.defense}</div>
                                        </div>
                                    </div>
                                </div>
                            )}
                        </div>

                        <div className="text-4xl mx-8">⚡</div>

                        {/* Enemy Side */}
                        <div className="flex-1 flex justify-center">
                            {enemyChar && (
                                <div className={`transition-transform duration-500 ${isAnimating && currentLog?.attacker === enemyChar.name ? '-translate-x-20 scale-110' : ''}`}>
                                    <div className="text-center">
                                        {enemyCharData?.image ? (
                                            <img
                                                src={enemyCharData?.image}
                                                alt={enemyChar.name}
                                                className="w-48 h-48 object-contain mx-auto mb-4 drop-shadow-2xl"
                                                onError={(e) => {
                                                    e.currentTarget.style.display = 'none';
                                                }}
                                            />
                                        ) : (
                                            <div className="w-48 h-48 flex items-center justify-center text-9xl mb-4">
                                                👹
                                            </div>
                                        )}
                                        <h3 className="text-2xl font-bold text-red-300 mb-2">{enemyChar.name}</h3>
                                        <div className="bg-red-500/20 rounded-lg p-3">
                                            <div className="text-sm text-gray-300 mb-1">HP</div>
                                            <div className="w-full bg-gray-700 rounded-full h-6">
                                                <div
                                                    className="bg-red-500 h-6 rounded-full transition-all duration-300 flex items-center justify-center text-xs font-bold text-white"
                                                    style={{ width: '100%' }}
                                                >
                                                    {enemyChar.stats.hp}
                                                </div>
                                            </div>
                                        </div>
                                        <div className="mt-3 text-sm text-gray-300 grid grid-cols-2 gap-2">
                                            <div>⚔️ ATK: {enemyChar.stats.attack}</div>
                                            <div>🛡️ DEF: {enemyChar.stats.defense}</div>
                                        </div>
                                    </div>
                                </div>
                            )}
                        </div>
                    </div>

                    {/* Current Action */}
                    {currentLog && (
                        <div className="text-center">
                            <div className={`inline-block px-6 py-3 rounded-lg ${currentLog.isCritical ? 'bg-yellow-500/80' :
                                currentLog.isDodged ? 'bg-gray-500/80' :
                                    'bg-white/80'
                                } text-black font-bold text-lg animate-pulse`}>
                                {currentLog.message}
                            </div>
                        </div>
                    )}
                </div>

                {/* Battle Log */}
                <div className="bg-black/60 rounded-lg p-6 h-64 overflow-y-auto">
                    <h3 className="text-xl font-bold text-yellow-300 mb-4">Battle Log</h3>
                    <div className="space-y-2 font-mono text-sm">
                        {battleLogs.slice(0, currentLogIndex + 1).map((log, i) => (
                            <div
                                key={i}
                                className={`${log.isCritical ? 'text-yellow-300' :
                                    log.isDodged ? 'text-gray-400' :
                                        log.targetIsDead ? 'text-red-400 font-bold' :
                                            'text-green-300'
                                    }`}
                            >
                                Turn {log.turn}: {log.message}
                            </div>
                        ))}
                    </div>
                </div>

                {battleComplete && (
                    <div className="mt-6 text-center">
                        <button
                            onClick={() => window.location.reload()}
                            className="px-8 py-4 bg-yellow-500 hover:bg-yellow-600 text-black font-bold rounded-lg text-xl"
                        >
                            Return to Menu
                        </button>
                    </div>
                )}
            </div>
        </div>
    );
}
