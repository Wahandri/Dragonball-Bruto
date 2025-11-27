'use client';

import { useState } from 'react';
import { useGame } from '../contexts/GameContext';
import Battle from '../components/Battle';
import Shop from '../components/Shop';
import TeamManager from '../components/TeamManager';

export default function Home() {
  const { player, isLoading, initializeGame } = useGame();
  const [currentScreen, setCurrentScreen] = useState<'menu' | 'battle' | 'shop' | 'team'>('menu');
  const [battleWon, setBattleWon] = useState(false);
  const [coinsEarned, setCoinsEarned] = useState(0);

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-orange-900 via-red-900 to-purple-900 flex items-center justify-center">
        <div className="text-center">
          <div className="text-6xl mb-4 animate-pulse">🐉</div>
          <div className="text-2xl text-yellow-300 font-bold">Loading...</div>
        </div>
      </div>
    );
  }

  if (!player) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-orange-900 via-red-900 to-purple-900 flex items-center justify-center p-8">
        <div className="text-center max-w-2xl">
          <h1 className="text-6xl font-bold text-yellow-300 mb-4">🐉 Dragon Ball Z</h1>
          <h2 className="text-4xl font-bold text-white mb-8">Battle Arena</h2>
          <p className="text-xl text-gray-300 mb-8">
            ¡Empieza tu aventura con un personaje aleatorio!
          </p>
          <button
            onClick={initializeGame}
            className="px-12 py-6 bg-yellow-500 hover:bg-yellow-600 text-black font-bold rounded-lg text-2xl transform transition-all hover:scale-110 shadow-2xl"
          >
            Start Game
          </button>
        </div>
      </div>
    );
  }

  if (currentScreen === 'battle') {
    return (
      <Battle
        onBattleEnd={(won, coins) => {
          setBattleWon(won);
          setCoinsEarned(coins);
          setCurrentScreen('menu');
        }}
        onBackToMenu={() => setCurrentScreen('menu')}
      />
    );
  }

  if (currentScreen === 'shop') {
    return <Shop onBackToMenu={() => setCurrentScreen('menu')} />;
  }

  if (currentScreen === 'team') {
    return <TeamManager onBackToMenu={() => setCurrentScreen('menu')} />;
  }

  // Main Menu
  return (
    <div className="min-h-screen bg-gradient-to-br from-orange-900 via-red-900 to-purple-900 p-8">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="text-center mb-12">
          <h1 className="text-6xl font-bold text-yellow-300 mb-2">🐉 Dragon Ball Z</h1>
          <h2 className="text-3xl font-bold text-white">Battle Arena</h2>
        </div>

        {/* Player Stats */}
        <div className="bg-black/40 backdrop-blur rounded-lg p-6 mb-8">
          <div className="flex justify-between items-center">
            <div>
              <h3 className="text-2xl font-bold text-white">{player.username}</h3>
              <p className="text-gray-300">Team Size: {player.inventory.length} characters</p>
            </div>
            <div className="text-right">
              <div className="text-4xl font-bold text-yellow-300">💰 {player.coins}</div>
              <div className="text-sm text-gray-400">Coins</div>
            </div>
          </div>
        </div>

        {/* Battle Result Notification */}
        {battleWon !== null && coinsEarned > 0 && (
          <div className="bg-green-600 border-4 border-green-400 rounded-lg p-6 mb-8 text-center animate-pulse">
            <div className="text-3xl font-bold text-white mb-2">
              {battleWon ? '🎉 Victory!' : '💀 Defeat!'}
            </div>
            <div className="text-xl text-white">
              Earned {coinsEarned} coins!
            </div>
          </div>
        )}

        {/* Menu Options */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <button
            onClick={() => setCurrentScreen('battle')}
            className="bg-gradient-to-br from-red-600 to-red-800 hover:from-red-500 hover:to-red-700 rounded-xl p-8 transform transition-all hover:scale-105 shadow-2xl"
          >
            <div className="text-6xl mb-4">⚔️</div>
            <h3 className="text-3xl font-bold text-white mb-2">Battle</h3>
            <p className="text-gray-200">Fight enemies and earn coins</p>
          </button>

          <button
            onClick={() => setCurrentScreen('shop')}
            className="bg-gradient-to-br from-purple-600 to-purple-800 hover:from-purple-500 hover:to-purple-700 rounded-xl p-8 transform transition-all hover:scale-105 shadow-2xl"
          >
            <div className="text-6xl mb-4">🏪</div>
            <h3 className="text-3xl font-bold text-white mb-2">Shop</h3>
            <p className="text-gray-200">Buy capsules to get new characters</p>
          </button>

          <button
            onClick={() => setCurrentScreen('team')}
            className="bg-gradient-to-br from-blue-600 to-blue-800 hover:from-blue-500 hover:to-blue-700 rounded-xl p-8 transform transition-all hover:scale-105 shadow-2xl"
          >
            <div className="text-6xl mb-4">👥</div>
            <h3 className="text-3xl font-bold text-white mb-2">Team</h3>
            <p className="text-gray-200">Organize your battle team</p>
          </button>
        </div>

        {/* Current Team Preview */}
        <div className="mt-8 bg-black/40 backdrop-blur rounded-lg p-6">
          <h3 className="text-2xl font-bold text-yellow-300 mb-4">Current Team</h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {player.team.slice(0, 3).map((instanceId, index) => {
              const char = player.inventory.find(c => c.instanceId === instanceId);
              if (!char) return null;

              return (
                <div
                  key={instanceId}
                  className="bg-gradient-to-br from-blue-600/30 to-blue-800/30 rounded-lg p-4 border-2 border-blue-400"
                >
                  <div className="text-sm text-gray-300 mb-1">#{index + 1}</div>
                  <h4 className="text-xl font-bold text-white">{char.name}</h4>
                  <div className="text-sm text-gray-300">Level {char.level}</div>
                  <div className="text-xs text-yellow-300">Tier {char.tier}</div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
