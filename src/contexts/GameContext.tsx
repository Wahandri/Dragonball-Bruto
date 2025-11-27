'use client';

import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { Tier, UserCharacter, PlayerProfile } from '../lib/types';
import { useLocalStorage } from '../hooks/useLocalStorage';
import { CHARACTERS_DB, getRandomLowTierCharacter, getCharacterById } from '../data/characters';
import { openChest } from '../lib/gachaService';

interface GameContextType {
    player: PlayerProfile | null;
    isLoading: boolean;
    addCoins: (amount: number) => void;
    addCharacter: (character: UserCharacter) => void;
    setActiveTeam: (teamIds: string[]) => void;
    buyChest: (tier: Tier) => Promise<UserCharacter | null>;
    initializeGame: () => Promise<void>;
    resetGame: () => void;
}

const GameContext = createContext<GameContextType | undefined>(undefined);

export function GameProvider({ children }: { children: ReactNode }) {
    const [player, setPlayer] = useLocalStorage<PlayerProfile | null>('dbz_player', null);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        // Check if game is initialized
        if (!player) {
            setIsLoading(false);
        } else {
            setIsLoading(false);
        }
    }, [player]);

    const initializeGame = async () => {
        setIsLoading(true);
        try {
            // Get a random low tier character from local DB
            const starter = getRandomLowTierCharacter();

            if (!starter) {
                console.error('No starter character found');
                setIsLoading(false);
                return;
            }

            const userChar: UserCharacter = {
                instanceId: crypto.randomUUID(),
                characterId: starter.id,
                name: starter.name,
                tier: starter.tier || Tier.D,
                level: 1,
                xp: 0,
                stats: { ...starter.baseStats }
            };

            const newPlayer: PlayerProfile = {
                id: crypto.randomUUID(),
                username: 'Player',
                coins: 500,
                inventory: [userChar],
                team: [userChar.instanceId]
            };

            setPlayer(newPlayer);
        } catch (error) {
            console.error('Error initializing game:', error);
        } finally {
            setIsLoading(false);
        }
    };

    const addCoins = (amount: number) => {
        if (!player) return;
        setPlayer({ ...player, coins: player.coins + amount });
    };

    const addCharacter = (character: UserCharacter) => {
        if (!player) return;
        setPlayer({
            ...player,
            inventory: [...player.inventory, character],
        });
    };

    const setActiveTeam = (teamIds: string[]) => {
        if (!player) return;
        setPlayer({ ...player, team: teamIds });
    };

    const buyChest = async (tier: Tier): Promise<UserCharacter | null> => {
        if (!player) return null;

        const result = openChest(tier, player.coins);

        if (result.error || !result.character) {
            return null;
        }

        setPlayer({
            ...player,
            coins: result.remainingCoins,
            inventory: [...player.inventory, result.character],
        });

        return result.character;
    };

    const resetGame = () => {
        setPlayer(null);
    };

    return (
        <GameContext.Provider
            value={{
                player,
                isLoading,
                addCoins,
                addCharacter,
                setActiveTeam,
                buyChest,
                initializeGame,
                resetGame,
            }}
        >
            {children}
        </GameContext.Provider>
    );
}

export function useGame() {
    const context = useContext(GameContext);
    if (context === undefined) {
        throw new Error('useGame must be used within a GameProvider');
    }
    return context;
}
