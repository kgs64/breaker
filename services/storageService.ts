
import { DemoPlayerStats, GlobalSaveData, PlayerRecords, RunRecord, Achievement } from '../types';
import { DEFAULT_PLAYER_RECORDS, ACHIEVEMENTS } from '../constants';
import { SurvivorStats } from '../components/survivor/SurvivorTypes';

const RUN_SAVE_KEY = 'NEO_POP_BREAKER_RUN_V1';
const GLOBAL_SAVE_KEY = 'NEO_POP_BREAKER_GLOBAL_V1';
const SURVIVOR_SAVE_KEY = 'NEO_POP_BREAKER_SURVIVOR_V1';

export interface SaveData {
  stats: DemoPlayerStats;
  tier: number;
  stageIndex: number;
  timestamp: number;
}

export interface SurvivorSaveData {
    stats: SurvivorStats;
    timestamp: number;
}

// --- RUN SAVE ---

export const saveGame = (stats: DemoPlayerStats, tier: number, stageIndex: number) => {
  try {
    const data: SaveData = {
      stats,
      tier,
      stageIndex,
      timestamp: Date.now(),
    };
    localStorage.setItem(RUN_SAVE_KEY, JSON.stringify(data));
  } catch (e) {
    console.warn('Failed to save game:', e);
  }
};

export const loadGame = (): SaveData | null => {
  try {
    const raw = localStorage.getItem(RUN_SAVE_KEY);
    if (!raw) return null;
    return JSON.parse(raw) as SaveData;
  } catch (e) {
    console.warn('Failed to load save:', e);
    return null;
  }
};

export const clearSave = () => {
  localStorage.removeItem(RUN_SAVE_KEY);
};

export const hasSave = (): boolean => {
  return !!localStorage.getItem(RUN_SAVE_KEY);
};

// --- SURVIVOR SAVE ---

export const saveSurvivorGame = (stats: SurvivorStats) => {
    try {
        const data: SurvivorSaveData = {
            stats,
            timestamp: Date.now()
        };
        localStorage.setItem(SURVIVOR_SAVE_KEY, JSON.stringify(data));
    } catch (e) {
        console.warn('Failed to save survivor game:', e);
    }
};

export const loadSurvivorGame = (): SurvivorSaveData | null => {
    try {
        const raw = localStorage.getItem(SURVIVOR_SAVE_KEY);
        if (!raw) return null;
        return JSON.parse(raw) as SurvivorSaveData;
    } catch (e) {
        console.warn('Failed to load survivor save:', e);
        return null;
    }
};

export const clearSurvivorSave = () => {
    localStorage.removeItem(SURVIVOR_SAVE_KEY);
};

export const hasSurvivorSave = (): boolean => {
    return !!localStorage.getItem(SURVIVOR_SAVE_KEY);
};

// --- GLOBAL SAVE (Persistent) ---

const DEFAULT_GLOBAL_DATA: GlobalSaveData = {
    crystals: 0,
    upgrades: {},
    records: DEFAULT_PLAYER_RECORDS,
    unlockedAchievements: [],
    settings: {
        bgmVolume: 40,
        sfxVolume: 50,
        shakeIntensity: 80,
        enableEffects: true,
        targetFPS: 60 // Default FPS
    }
};

export const loadGlobalData = (): GlobalSaveData => {
    try {
        const raw = localStorage.getItem(GLOBAL_SAVE_KEY);
        if (!raw) return DEFAULT_GLOBAL_DATA;
        const data = JSON.parse(raw);
        // Merge with default to handle schema updates
        return {
            ...DEFAULT_GLOBAL_DATA,
            ...data,
            upgrades: { ...DEFAULT_GLOBAL_DATA.upgrades, ...data.upgrades },
            settings: { ...DEFAULT_GLOBAL_DATA.settings, ...data.settings },
            records: { ...DEFAULT_PLAYER_RECORDS, ...data.records }, // Ensure records exist
            unlockedAchievements: data.unlockedAchievements || []
        };
    } catch (e) {
        return DEFAULT_GLOBAL_DATA;
    }
};

export const saveGlobalData = (data: GlobalSaveData) => {
    try {
        localStorage.setItem(GLOBAL_SAVE_KEY, JSON.stringify(data));
    } catch (e) {
        console.warn('Failed to save global data:', e);
    }
};

export const addCrystals = (amount: number) => {
    const data = loadGlobalData();
    data.crystals = (data.crystals || 0) + amount;
    saveGlobalData(data);
};

export const resetGlobalUpgrades = () => {
    const data = loadGlobalData();
    data.upgrades = {};
    saveGlobalData(data);
};

export const fullReset = () => {
    try {
        localStorage.removeItem(RUN_SAVE_KEY);
        localStorage.removeItem(GLOBAL_SAVE_KEY);
        localStorage.removeItem(SURVIVOR_SAVE_KEY);
    } catch (e) {
        console.warn('Failed to reset data:', e);
    }
};

// --- STATS AGGREGATION & ACHIEVEMENTS ---

const checkAchievements = (records: PlayerRecords, unlocked: string[]): string[] => {
    const newlyUnlocked: string[] = [];
    
    ACHIEVEMENTS.forEach(ach => {
        if (unlocked.includes(ach.id)) return;
        
        let conditionMet = false;
        
        // Use automated logic if statKey is present
        if (ach.statKey && ach.targetValue !== undefined) {
            const currentVal = records[ach.statKey];
            if (typeof currentVal === 'number' && currentVal >= ach.targetValue) {
                conditionMet = true;
            }
        }
        
        if (conditionMet) {
            newlyUnlocked.push(ach.id);
        }
    });
    
    return newlyUnlocked;
};

// NEW: Incremental Flush (Real-time Recording)
// Adds delta stats to global records immediately and checks for unlocks.
export const flushGlobalStats = (
    delta: Partial<PlayerRecords>,
    absolutes?: { 
        highestScore?: number, 
        mostGoldHeld?: number, 
        highestTierReached?: number, 
        maxComboAchieved?: number,
        maxBallsCount?: number // Added
    }
): string[] => {
    const data = loadGlobalData();
    const r = data.records;

    // 1. Apply Deltas (Cumulative)
    if (delta.totalDamageDealt) r.totalDamageDealt += delta.totalDamageDealt;
    if (delta.totalBricksBroken) r.totalBricksBroken += delta.totalBricksBroken;
    if (delta.totalGoldEarned) r.totalGoldEarned += delta.totalGoldEarned;
    if (delta.totalFocusActivated) r.totalFocusActivated += delta.totalFocusActivated;
    if (delta.totalBallsLaunched) r.totalBallsLaunched += delta.totalBallsLaunched;
    if (delta.bossesDefeated) r.bossesDefeated += delta.bossesDefeated;
    if (delta.totalShopPurchases) r.totalShopPurchases += delta.totalShopPurchases;
    if (delta.totalRerolls) r.totalRerolls += delta.totalRerolls;
    if (delta.totalRhythmBeats) r.totalRhythmBeats += delta.totalRhythmBeats;
    if (delta.crystalsEarned) r.crystalsEarned += delta.crystalsEarned;
    if (delta.anomaliesEncountered) r.anomaliesEncountered += delta.anomaliesEncountered;
    
    // NEW: Cumulative Element Storms
    if (delta.totalElementStormsTriggered) r.totalElementStormsTriggered = (r.totalElementStormsTriggered || 0) + delta.totalElementStormsTriggered;
    
    // 2. Apply Absolutes (High Water Marks)
    if (absolutes) {
        if (absolutes.highestScore !== undefined) r.highestScore = Math.max(r.highestScore, absolutes.highestScore);
        if (absolutes.mostGoldHeld !== undefined) r.mostGoldHeld = Math.max(r.mostGoldHeld, absolutes.mostGoldHeld);
        if (absolutes.highestTierReached !== undefined) r.highestTierReached = Math.max(r.highestTierReached, absolutes.highestTierReached);
        if (absolutes.maxComboAchieved !== undefined) r.maxComboAchieved = Math.max(r.maxComboAchieved, absolutes.maxComboAchieved);
        if (delta.highestSingleHit !== undefined) r.highestSingleHit = Math.max(r.highestSingleHit, delta.highestSingleHit);
        
        // NEW: Max Balls
        if (absolutes.maxBallsCount !== undefined) r.maxBallsCount = Math.max(r.maxBallsCount || 0, absolutes.maxBallsCount);
    }
    
    // 3. Merge Trinket Counts
    if (delta.trinketPurchaseCounts) {
        Object.entries(delta.trinketPurchaseCounts).forEach(([id, count]) => {
            r.trinketPurchaseCounts[id] = (r.trinketPurchaseCounts[id] || 0) + count;
        });
    }

    // 4. Check Achievements
    const newUnlocks = checkAchievements(r, data.unlockedAchievements);
    if (newUnlocks.length > 0) {
        data.unlockedAchievements = [...data.unlockedAchievements, ...newUnlocks];
    }

    // 5. Save
    saveGlobalData(data);
    return newUnlocks;
};

export const getAchievementProgress = (records: PlayerRecords, achId: string): { current: number, target: number } => {
    const ach = ACHIEVEMENTS.find(a => a.id === achId);
    if (!ach || !ach.statKey || ach.targetValue === undefined) return { current: 0, target: 1 };
    
    const current = records[ach.statKey];
    return {
        current: typeof current === 'number' ? current : 0,
        target: ach.targetValue
    };
};

export const updateGlobalRecords = (
    finalStats: DemoPlayerStats,
    result: 'WIN' | 'LOSS',
    sessionStats: {
        // These are passed for Run History purposes mostly, 
        // as the actual counts should have been flushed incrementally already.
        // However, we do a final "ensure" or just save the run record.
    }
): string[] => {
    const data = loadGlobalData();
    const r = data.records;

    // Update Meta Stats
    r.totalGamesPlayed += 1;
    if (result === 'WIN') r.totalWins += 1;
    else r.totalLosses += 1;

    // Run History
    const newRun: RunRecord = {
        timestamp: Date.now(),
        characterId: finalStats.characterId,
        tier: finalStats.tier,
        stage: 0, 
        totalScore: finalStats.totalScore,
        result: result,
        trinkets: finalStats.trinkets,
        finalBuildName: "Standard Build" 
    };

    r.recentRuns.unshift(newRun);
    if (r.recentRuns.length > 5) r.recentRuns.pop();

    // Final Check (Just in case)
    const newUnlocks = checkAchievements(r, data.unlockedAchievements);
    if (newUnlocks.length > 0) {
        data.unlockedAchievements = [...data.unlockedAchievements, ...newUnlocks];
    }

    saveGlobalData(data);
    return newUnlocks;
};
