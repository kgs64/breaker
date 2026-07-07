
import { useState, useEffect, useMemo, useCallback } from 'react';
import { INITIAL_SURVIVOR_STATS, SurvivorStats, SurvivorUpgrade } from '../SurvivorTypes';
import { generateUpgradeChoices } from '../upgrades/SurvivorUpgradeData';
import { saveSurvivorGame, loadSurvivorGame, clearSurvivorSave, hasSurvivorSave } from '../../../services/storageService';
import { soundManager } from '../../../services/soundManager';
import { addFloatingText } from '../../../systems/ParticleSystem';
import { getKineticOverloadBonus } from '../talents/VoltTalentLogic';

export type Phase = 'HUB' | 'CONFIG' | 'PLAYING' | 'LEVEL_UP' | 'GAME_OVER' | 'VICTORY' | 'DATABASE' | 'TALENT_VIEW';

export const useSurvivorGame = () => {
    const [stats, setStats] = useState<SurvivorStats>(INITIAL_SURVIVOR_STATS);
    const [phase, setPhase] = useState<Phase>('HUB');
    const [previousPhase, setPreviousPhase] = useState<Phase>('HUB');
    const [isPaused, setIsPaused] = useState(false);
    const [saveExists, setSaveExists] = useState(false);
    const [pendingMutations, setPendingMutations] = useState(0);
    const [upgradeChoices, setUpgradeChoices] = useState<SurvivorUpgrade[]>([]);
    const [showStatsOverlay, setShowStatsOverlay] = useState(false);
    const [settings, setSettings] = useState({ 
        enableEffects: true, 
        shakeIntensity: 100, 
        gameSpeed: 1,
        bgmVolume: 40,
        sfxVolume: 50 
    });

    const dynamicStats = useMemo(() => {
        let effPower = stats.paddlePower + (stats.randomStatBonuses?.power || 0) + (stats.currentBallPowerBonus || 0);
        
        const adrenLvl = stats.talentLevels['ADRENALINE'] || 0;
        if (adrenLvl > 0) {
            const missingHp = stats.maxHealth - stats.currentHealth;
            const factor = 0.05 + (adrenLvl * 0.05); 
            effPower *= (1 + missingHp * factor);
        }

        // VOLT: Kinetic Overload Bonus
        const voltOverloadLvl = stats.talentLevels['KINETIC_OVERLOAD'] || 0;
        if (voltOverloadLvl > 0 && stats.activeStageFlags) {
            // Note: In Survivor Mode, bricks are accessed via refs in physics, 
            // but for UI display we may need to approximate or pass state.
            // Simplified: Use a helper that takes current stats if bricks aren't here.
            // Since bricksRef is in SurvivorGameEngine, we can't easily get it here.
            // Instead, the physics engine will handle actual dmg, we just show base + known buffs.
            // We'll leave the dynamic power calculation to handle the static part of Overload if needed.
        }

        let bonusMass = (stats.randomStatBonuses?.mass || 0);
        let bonusSpeed = (stats.randomStatBonuses?.speed || 0);
        if (stats.talentLevels['EXP_ACCUM'] > 0) {
            bonusMass += pendingMutations * 1.0;
            bonusSpeed += pendingMutations * 1.0;
        }

        const swarmStacks = stats.swarmBuffs?.length || 0;
        if (swarmStacks > 0) {
            effPower += swarmStacks;
            bonusMass += swarmStacks;
        }

        return {
            power: Math.floor(effPower),
            mass: parseFloat((stats.ballMass + bonusMass).toFixed(1)),
            speed: parseFloat((stats.ballSpeed + bonusSpeed).toFixed(1)),
            isPowerBuffed: Math.floor(effPower) > stats.paddlePower,
            unusedPointsBonus: pendingMutations > 0 && stats.talentLevels['EXP_ACCUM'] > 0
        };
    }, [stats, pendingMutations]);

    useEffect(() => {
        if (hasSurvivorSave()) setSaveExists(true);
    }, []);

    useEffect(() => {
        soundManager.setVolumes(settings.bgmVolume / 100, settings.sfxVolume / 100);
    }, [settings.bgmVolume, settings.sfxVolume]);

    const launchGame = useCallback((allocation: any, isTestMode: boolean = false) => {
        const newStats = JSON.parse(JSON.stringify(INITIAL_SURVIVOR_STATS)) as SurvivorStats;
        newStats.ballMass += allocation.body * 0.5;
        newStats.ballSpeed += allocation.reaction * 1.0;
        newStats.paddlePower += allocation.strength * 3;
        newStats.xpMultiplier += allocation.wisdom * 0.05;
        newStats.paddleWidth = Math.floor(newStats.paddleWidth * (1 + allocation.tech * 0.05));
        
        if (isTestMode) {
            newStats.level = 30;
            newStats.maxHealth = 20;
            newStats.currentHealth = 20;
            let req = 100;
            for(let i=1; i<30; i++) req = Math.floor(req * 1.25);
            newStats.nextLevelXp = req;
            setPendingMutations(30);
        } else {
            setPendingMutations(0);
        }

        setStats(newStats);
        setUpgradeChoices([]); 
        setPhase('PLAYING');
        soundManager.playUI('CONFIRM');
        if (hasSurvivorSave()) { clearSurvivorSave(); setSaveExists(false); }
    }, []);

    const resumeGame = useCallback(() => {
        const saved = loadSurvivorGame();
        if (saved) {
            setStats(saved.stats);
            setUpgradeChoices([]); 
            setPhase('PLAYING');
            soundManager.playUI('CONFIRM');
        } else {
            setSaveExists(false);
        }
    }, []);

    const selectUpgrade = useCallback((upgrade: SurvivorUpgrade) => {
        soundManager.playUI('CONFIRM');
        
        let updatedStats: SurvivorStats;
        setStats(prev => {
            const next = { ...prev };
            if (upgrade.effect) Object.assign(next, upgrade.effect(next));
            next.acquiredUpgrades = [...next.acquiredUpgrades, upgrade.id];

            if (next.talentLevels['CRAZY_MUTATION']) {
                const roll = Math.random();
                if (roll < 0.33) {
                    next.randomStatBonuses.mass += 1;
                } else if (roll < 0.66) {
                    next.randomStatBonuses.speed += 1;
                } else {
                    next.randomStatBonuses.power += 2;
                }
            }
            updatedStats = next; 
            saveSurvivorGame(next);
            return next;
        });

        setPendingMutations(prevPending => {
            const newPending = prevPending - 1;
            
            if (newPending > 0) {
                setUpgradeChoices(generateUpgradeChoices(updatedStats.level, updatedStats));
            } else {
                setUpgradeChoices([]); 
                setPhase('PLAYING');
            }
            return newPending;
        });
    }, []);

    const recycleUpgrade = useCallback(() => {
        soundManager.playUI('CONFIRM');
        
        let updatedStats: SurvivorStats;
        setStats(prev => {
            const recycleXp = Math.floor(prev.nextLevelXp * 0.3);
            const next = { ...prev, xp: prev.xp + recycleXp };
            updatedStats = next;
            saveSurvivorGame(next);
            return next;
        });

        setPendingMutations(prevPending => {
            const newPending = prevPending - 1;
            if (newPending > 0) {
                setUpgradeChoices(generateUpgradeChoices(updatedStats.level, updatedStats));
            } else {
                setUpgradeChoices([]);
                setPhase('PLAYING');
            }
            return newPending;
        });
    }, []);

    const handleLevelUpTrigger = useCallback(() => {
        setPendingMutations(p => p + 1);
        soundManager.playPowerup();
    }, []);

    const openMutationMenu = useCallback(() => {
        if (upgradeChoices.length === 0) {
            setUpgradeChoices(generateUpgradeChoices(stats.level, stats));
        }
        setPhase('LEVEL_UP');
    }, [stats, upgradeChoices.length]);

    const openDatabase = useCallback((fromPhase: Phase) => {
        soundManager.playUI('CLICK');
        setPreviousPhase(fromPhase);
        setPhase('DATABASE');
    }, []);

    const closeDatabase = useCallback(() => {
        soundManager.playUI('CLICK');
        setPhase(previousPhase);
    }, [previousPhase]);

    const openTalentView = useCallback((fromPhase: Phase) => {
        soundManager.playUI('CLICK');
        setPreviousPhase(fromPhase);
        setPhase('TALENT_VIEW');
    }, []);

    const closeTalentView = useCallback(() => {
        soundManager.playUI('CLICK');
        setPhase(previousPhase);
    }, [previousPhase]);

    const togglePause = useCallback(() => {
        soundManager.playUI('CLICK');
        setIsPaused(prev => !prev);
    }, []);

    const saveAndExit = useCallback(() => {
        saveSurvivorGame(stats);
        setPhase('HUB');
    }, [stats]);

    return {
        state: { stats, phase, previousPhase, isPaused, settings, pendingMutations, upgradeChoices, showStatsOverlay, dynamicStats, saveExists },
        actions: { 
            setStats, setPhase, setIsPaused, setSettings, setShowStatsOverlay,
            launchGame, resumeGame, selectUpgrade, recycleUpgrade, handleLevelUpTrigger, 
            openMutationMenu, openDatabase, closeDatabase, togglePause, saveAndExit,
            openTalentView, closeTalentView
        }
    };
};
