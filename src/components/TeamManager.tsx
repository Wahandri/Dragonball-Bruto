'use client';

import { useState, useEffect } from 'react';
import { useGame } from '../contexts/GameContext';
import { UserCharacter, CharacterBase } from '../lib/types';
import { getCharacterById } from '../lib/apiService';

interface TeamManagerProps {
    onBackToMenu: () => void;
}

export default function TeamManager({ onBackToMenu }: TeamManagerProps) {
    const { player, setActiveTeam } = useGame();
    const [selectedTeam, setSelectedTeam] = useState<string[]>(player?.team || []);
    const [charImages, setCharImages] = useState<Map<number, string>>(new Map());

    // Fetch character images
    useEffect(() => {
        const fetchImages = async () => {
            if (!player) return;
            const imageMap = new Map<number, string>();

            for (const char of player.inventory) {
                const charData = await getCharacterById(char.characterId);
                if (charData?.image) {
                    imageMap.set(char.characterId, charData.image);
                }
            }

            setCharImages(imageMap);
        };

        fetchImages();
    }, [player]);

    const toggleCharacter = (instanceId: string) => {
        if (selectedTeam.includes(instanceId)) {
            setSelectedTeam(selectedTeam.filter(id => id !== instanceId));
        } else {
            if (selectedTeam.length < 3) {
                setSelectedTeam([...selectedTeam, instanceId]);
            }
        }
    };

    const saveTeam = () => {
        setActiveTeam(selectedTeam);
        alert('Team saved!');
    };

    const moveUp = (instanceId: string) => {
        const index = selectedTeam.indexOf(instanceId);
        if (index > 0) {
            const newTeam = [...selectedTeam];
            [newTeam[index], newTeam[index - 1]] = [newTeam[index - 1], newTeam[index]];
            setSelectedTeam(newTeam);
        }
    };

    const moveDown = (instanceId: string) => {
        const index = selectedTeam.indexOf(instanceId);
        if (index < selectedTeam.length - 1) {
            const newTeam = [...selectedTeam];
            [newTeam[index], newTeam[index + 1]] = [newTeam[index + 1], newTeam[index]];
            setSelectedTeam(newTeam);
        }
    };

    return (
        <div className="min-h-screen bg-gradient-to-br from-indigo-900 via-purple-900 to-pink-900 p-8">
            <div className="max-w-6xl mx-auto">
                <div className="flex items-center justify-between mb-8">
                    <button
                        onClick={onBackToMenu}
                        className="px-4 py-2 bg-gray-700 hover:bg-gray-600 text-white rounded-lg flex items-center gap-2 transition-all"
                    >
                        ← Back to Menu
                    </button>
                    <h1 className="text-4xl font-bold text-yellow-300">👥 Team Manager</h1>
                    <div className="w-32"></div>
                </div>

                {/* Active Team */}
                <div className="bg-black/40 backdrop-blur rounded-lg p-6 mb-8">
                    <h2 className="text-2xl font-bold text-yellow-300 mb-4">
                        Active Team ({selectedTeam.length}/3)
                    </h2>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
                        {selectedTeam.map((instanceId, index) => {
                            const char = player?.inventory.find(c => c.instanceId === instanceId);
                            if (!char) return null;

                            return (
                                <div
                                    key={instanceId}
                                    className="bg-gradient-to-br from-blue-600 to-blue-800 rounded-lg p-4 border-4 border-yellow-400"
                                >
                                    <div className="flex justify-between items-start mb-2">
                                        <div className="text-2xl font-bold text-white">#{index + 1}</div>
                                        <div className="flex gap-2">
                                            <button
                                                onClick={() => moveUp(instanceId)}
                                                className="px-2 py-1 bg-white/20 hover:bg-white/30 rounded text-sm"
                                                disabled={index === 0}
                                            >
                                                ▲
                                            </button>
                                            <button
                                                onClick={() => moveDown(instanceId)}
                                                className="px-2 py-1 bg-white/20 hover:bg-white/30 rounded text-sm"
                                                disabled={index === selectedTeam.length - 1}
                                            >
                                                ▼
                                            </button>
                                        </div>
                                    </div>
                                    {charImages.get(char.characterId) && (
                                        <img
                                            src={charImages.get(char.characterId)}
                                            alt={char.name}
                                            className="w-20 h-20 object-cover rounded-full mx-auto mb-2 border-2 border-yellow-400"
                                        />
                                    )}
                                    <h3 className="text-xl font-bold text-white mb-2">{char.name}</h3>
                                    <div className="text-sm text-gray-200">
                                        Level {char.level} • Tier {char.tier}
                                    </div>
                                    <div className="mt-2 text-xs text-gray-300">
                                        HP: {char.stats.hp} | ATK: {char.stats.attack}
                                    </div>
                                    <button
                                        onClick={() => toggleCharacter(instanceId)}
                                        className="mt-3 w-full px-3 py-1 bg-red-500 hover:bg-red-600 rounded text-sm font-bold"
                                    >
                                        Remove
                                    </button>
                                </div>
                            );
                        })}
                        {[...Array(3 - selectedTeam.length)].map((_, i) => (
                            <div
                                key={`empty-${i}`}
                                className="bg-gray-800/30 border-2 border-dashed border-gray-600 rounded-lg p-4 flex items-center justify-center h-48"
                            >
                                <div className="text-gray-500 text-center">
                                    <div className="text-4xl mb-2">➕</div>
                                    <div>Empty Slot</div>
                                </div>
                            </div>
                        ))}
                    </div>
                    <button
                        onClick={saveTeam}
                        className="w-full px-6 py-4 bg-green-600 hover:bg-green-700 text-white font-bold rounded-lg text-xl"
                    >
                        Save Team
                    </button>
                </div>

                {/* All Characters */}
                <div className="bg-black/40 backdrop-blur rounded-lg p-6">
                    <h2 className="text-2xl font-bold text-yellow-300 mb-4">Your Collection</h2>
                    <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-4">
                        {player?.inventory.map((char) => {
                            const isInTeam = selectedTeam.includes(char.instanceId);
                            return (
                                <div
                                    key={char.instanceId}
                                    className={`rounded-lg p-4 cursor-pointer transition-all ${isInTeam
                                        ? 'bg-blue-600/50 border-2 border-blue-400'
                                        : 'bg-gray-700/50 hover:bg-gray-600/50'
                                        }`}
                                    onClick={() => !isInTeam && toggleCharacter(char.instanceId)}
                                >
                                    {charImages.get(char.characterId) && (
                                        <img
                                            src={charImages.get(char.characterId)}
                                            alt={char.name}
                                            className="w-16 h-16 object-cover rounded-full mx-auto mb-2"
                                        />
                                    )}
                                    <h3 className="text-lg font-bold text-white mb-1">{char.name}</h3>
                                    <div className="text-xs text-gray-300">Lvl {char.level}</div>
                                    <div className="text-xs text-yellow-300">Tier {char.tier}</div>
                                    {isInTeam && (
                                        <div className="mt-2 text-xs bg-blue-500 rounded px-2 py-1 text-center">
                                            In Team
                                        </div>
                                    )}
                                </div>
                            );
                        })}
                    </div>
                </div>
            </div>
        </div>
    );
}
