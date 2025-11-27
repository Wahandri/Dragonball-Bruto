'use client';

import { useState, useEffect } from 'react';
import { Tier, CharacterBase } from '../lib/types';
import { CHEST_COSTS } from '../lib/gachaService';
import { useGame } from '../contexts/GameContext';
import { getCharacterById } from '../lib/apiService';

interface ShopProps {
    onBackToMenu: () => void;
}

export default function Shop({ onBackToMenu }: ShopProps) {
    const { player, buyChest } = useGame();
    const [selectedTier, setSelectedTier] = useState<Tier | null>(null);
    const [openingChest, setOpeningChest] = useState(false);
    const [revealedCharacter, setRevealedCharacter] = useState<any>(null);
    const [revealedCharData, setRevealedCharData] = useState<CharacterBase | null>(null);

    const handleBuyChest = async (tier: Tier) => {
        setSelectedTier(tier);
        setOpeningChest(true);

        const character = await buyChest(tier);

        if (character) {
            const charData = await getCharacterById(character.characterId);
            setRevealedCharData(charData);
        }

        setTimeout(() => {
            setRevealedCharacter(character);
            setOpeningChest(false);
        }, 1500);
    };

    const resetShop = () => {
        setSelectedTier(null);
        setRevealedCharacter(null);
        setRevealedCharData(null);
    };

    const chests = [
        { tier: Tier.D, name: 'Bronze Capsule', color: 'from-gray-600 to-gray-800' },
        { tier: Tier.C, name: 'Silver Capsule', color: 'from-green-600 to-green-800' },
        { tier: Tier.B, name: 'Gold Capsule', color: 'from-blue-600 to-blue-800' },
        { tier: Tier.A, name: 'Platinum Capsule', color: 'from-purple-600 to-purple-800' },
        { tier: Tier.S, name: 'Diamond Capsule', color: 'from-pink-600 to-pink-800' },
    ];

    return (
        <div className="min-h-screen bg-gradient-to-br from-purple-900 via-pink-900 to-red-900 p-8">
            <div className="max-w-6xl mx-auto">
                <div className="flex items-center justify-between mb-8">
                    <button
                        onClick={onBackToMenu}
                        className="px-4 py-2 bg-gray-700 hover:bg-gray-600 text-white rounded-lg flex items-center gap-2 transition-all"
                    >
                        ← Back to Menu
                    </button>
                    <h1 className="text-4xl font-bold text-yellow-300">🏪 Capsule Shop</h1>
                    <div className="bg-yellow-500 px-6 py-3 rounded-lg">
                        <span className="text-2xl font-bold text-black">💰 {player?.coins || 0}</span>
                    </div>
                </div>

                {!revealedCharacter && !openingChest && (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {chests.map((chest) => (
                            <div
                                key={chest.tier}
                                className={`bg-gradient-to-br ${chest.color} rounded-xl p-6 shadow-2xl transform transition-all hover:scale-105 cursor-pointer`}
                                onClick={() => handleBuyChest(chest.tier)}
                            >
                                <div className="text-center">
                                    <div className="text-6xl mb-4">📦</div>
                                    <h3 className="text-2xl font-bold text-white mb-2">{chest.name}</h3>
                                    <div className="text-4xl font-bold text-yellow-300 mb-4">
                                        {CHEST_COSTS[chest.tier]} 💰
                                    </div>
                                    <div className="text-sm text-gray-200">
                                        Tier {chest.tier}
                                    </div>
                                    <div className="mt-4 text-xs text-gray-300">
                                        90% {chest.tier} tier<br />10% higher tier
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                )}

                {openingChest && (
                    <div className="flex items-center justify-center h-96">
                        <div className="text-center">
                            <div className="text-9xl animate-bounce">📦</div>
                            <div className="text-3xl font-bold text-yellow-300 mt-8 animate-pulse">
                                Opening Capsule...
                            </div>
                        </div>
                    </div>
                )}

                {revealedCharacter && (
                    <div className="flex items-center justify-center">
                        <div className="bg-gradient-to-br from-yellow-400 to-orange-500 rounded-xl p-8 shadow-2xl max-w-md animate-pulse">
                            <div className="text-center">
                                <div className="text-6xl mb-4">✨</div>
                                {revealedCharData?.image && (
                                    <img
                                        src={revealedCharData.image}
                                        alt={revealedCharacter.name}
                                        className="w-32 h-32 object-cover rounded-full mx-auto mb-4 border-4 border-yellow-600"
                                    />
                                )}
                                <h2 className="text-4xl font-bold text-white mb-4">
                                    {revealedCharacter.name}
                                </h2>
                                <div className="bg-black/30 rounded-lg p-4 mb-6">
                                    <div className="text-yellow-300 font-bold mb-2">Stats</div>
                                    <div className="grid grid-cols-2 gap-2 text-white">
                                        <div>HP: {revealedCharacter.stats.hp}</div>
                                        <div>ATK: {revealedCharacter.stats.attack}</div>
                                        <div>DEF: {revealedCharacter.stats.defense}</div>
                                        <div>SPD: {revealedCharacter.stats.speed}</div>
                                    </div>
                                </div>
                                <div className="text-2xl font-bold text-black mb-4">
                                    Tier {revealedCharacter.tier} • Level {revealedCharacter.level}
                                </div>
                                <button
                                    onClick={resetShop}
                                    className="px-8 py-4 bg-black hover:bg-gray-800 text-yellow-300 font-bold rounded-lg text-xl w-full"
                                >
                                    Continue Shopping
                                </button>
                            </div>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}
