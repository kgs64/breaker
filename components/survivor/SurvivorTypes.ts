
import { DemoPlayerStats, Element } from '../../types';

// --- UPGRADE SYSTEM ---
export type UpgradeCategory = 'INVASION' | 'HARDWARE' | 'CORE' | 'BRICKS' | 'BALL_TALENT' | 'INVASION_PROTOCOL';
export type UpgradeRarity = 'WHITE' | 'BLUE' | 'PURPLE' | 'GOLD';

export interface SurvivorUpgrade {
    id: string;
    name: string;
    description: string;
    category: UpgradeCategory;
    rarity: UpgradeRarity;
    icon: any; 
    weight?: number; 
    effect?: (stats: SurvivorStats) => SurvivorStats; 
}

export interface PoisonCloud {
    id: string;
    x: number;
    y: number;
    radius: number;
    timer: number; // Frames remaining
}

export interface ScorchedZone {
    x: number;
    y: number;
    w: number;
    h: number;
    timer: number;
}

export interface SurvivorStats extends DemoPlayerStats {
    // Survivor specific
    timeAlive: number; 
    xp: number; 
    level: number; 
    nextLevelXp: number; 
    
    // Difficulty Scaling
    difficultyMultiplier: number; 
    
    // Mechanics
    deadlineY: number; 
    xpMultiplier: number; 
    hpRegenRate: number; 
    
    // Protocol State Tracking
    xpUntilNextArmor: number;
    ballFlightTime: number; 
    
    // Talent System V2
    talentLevels: Record<string, number>; 
    tempPowerTransfer: number; 
    currentBallPowerBonus: number; 

    // --- [Dynamic Cache - Armor Tree] Tracking ---
    bricksDestroyedForArmor: number;
    tempArmorLostAccumulator: number;
    livingArmorTimer: number;

    // --- [Data Cache - XP Tree] Tracking ---
    unusedUpgradePoints: number; 
    randomStatBonuses: { mass: number, speed: number, power: number }; 

    // --- [Flesh Payment - HP Tree] Tracking ---
    killsForReaper: number; 

    // --- [Pyro Cataclysm - Fire Tree] Tracking ---
    sunHeartTimer: number; 
    burningDeathsAccumulator: number; 

    // --- [Glacial Epoch - Ice Tree] Tracking ---
    blizzardTimer: number; 
    blizzardActiveTimer: number; 
    iceLanceTimer: number; 
    flashFreezeHistory: string[];

    // --- [Thunder Overload - Volt Tree] Tracking ---
    teslaCoilTimer: number;

    // --- [Venom Corrosion - Poison Tree] Tracking ---
    biohazardTimer: number;
    poisonClouds: PoisonCloud[];

    // --- [Sentry Protocol - Sentry Tree] Tracking ---
    sentryTimer: number;
    scrapCount: number; 
    orbitalTimer: number; 
    scorchedEarth: ScorchedZone[];

    // --- [Swarm Protocol - Swarm Tree] Tracking ---
    swarmRegenTimer: number; 
    swarmBuffs: { timer: number }[]; 

    // Upgrade Inventory
    acquiredUpgrades: string[]; 
}

export const INITIAL_SURVIVOR_STATS: SurvivorStats = {
    characterId: 'SURVIVOR',
    challengeModifiers: [],
    activeRunAnomalies: [],
    
    paddlePower: 5,
    paddleWidth: 100,
    paddleElement: Element.PHYSICAL,
    ballMass: 1.0,
    ballSpeed: 6, 
    ballCount: 1,
    
    perkKinetic: false,
    perkSplit: false,
    buffBlastLaunch: false,
    perkRevivalCombo: 0,
    perkGoldIngot: 0,
    hasCannonball: false,
    hasMissileUpgrade: false,
    perkRailgun: false,
    perkMoneyBoard: 0,
    hasDualPaddle: false,
    hasElementalAdaptation: false,
    additionalElements: [],
    
    massModFire: 0,
    massModIce: 0,
    massModVolt: 0,
    massModPoison: 0,
    massModArcane: 0,

    perkFermentation: 0,
    perkMasteryBBQ: 0,
    perkMasteryCold: 0,
    perkMasteryDark: 0,
    perkMasteryStirfry: 0,
    perkMasteryPremade: 0,
    perkMasteryChaos: 0,
    
    scoreMult: 1.0,
    maxHealth: 10, 
    currentHealth: 10,
    armor: 0,
    gold: 0, 
    totalScore: 0,
    tier: 1,
    rerollCost: 2,
    trinkets: [],
    disabledTrinkets: [],
    activeAnomalies: [],
    unlockedTrinketSlots: 10,
    upgradeCounts: {},
    
    tempArmor: 0,
    maxTempArmor: 5,
    currentFocus: 0,
    activeFocusLevel: 0,
    unbeatableShieldCharges: 3,
    elementalBricksBroken: 0,
    activeStageFlags: [],
    tempArmorLostThisStage: 0, 

    hasRhythmEngine: false,
    rhythmLevel: 1,
    currentBeats: 0,
    beatsRequired: 2,
    nextWindowTime: 0,
    isWindowActive: false,
    
    dishCounts: { BBQ: 0, COLD: 0, DARK: 0, STIRFRY: 0, PREMADE: 0, CHAOS: 0 },
    totalDishesCollected: 0,

    timeAlive: 0,
    xp: 0,
    level: 1,
    nextLevelXp: 100, 
    difficultyMultiplier: 1.0,
    deadlineY: 0, 
    xpMultiplier: 1.0, 
    hpRegenRate: 0,
    xpUntilNextArmor: 500,
    ballFlightTime: 0,
    
    talentLevels: {},
    tempPowerTransfer: 0,
    currentBallPowerBonus: 0,
    
    bricksDestroyedForArmor: 0,
    tempArmorLostAccumulator: 0,
    livingArmorTimer: 0,

    unusedUpgradePoints: 0,
    randomStatBonuses: { mass: 0, speed: 0, power: 0 },

    killsForReaper: 0,

    sunHeartTimer: 0,
    burningDeathsAccumulator: 0,

    blizzardTimer: 0,
    blizzardActiveTimer: 0,
    iceLanceTimer: 0,
    flashFreezeHistory: [],

    teslaCoilTimer: 0,

    biohazardTimer: 1800, // 30s initial CD
    poisonClouds: [],

    sentryTimer: 0,
    scrapCount: 0,
    orbitalTimer: 0,
    scorchedEarth: [],

    swarmRegenTimer: 1800,
    swarmBuffs: [],

    acquiredUpgrades: []
};
