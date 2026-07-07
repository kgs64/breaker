
import { Element } from './types';

// Mobile Detection
const isClient = typeof window !== 'undefined';
const isSmall = isClient && window.innerWidth < 768;

export const IS_MOBILE = isSmall;

// Dynamic Canvas Resolution
// Mobile: 450x800 (~9:16 aspect ratio)
// Desktop: 800x600 (4:3 aspect ratio)
export const CANVAS_WIDTH = isSmall ? 450 : 800;
export const CANVAS_HEIGHT = isSmall ? 800 : 600;

// PADDLE POSITIONING
// Mobile: Leave space at bottom for fingers (140px)
// Desktop: Standard low position (30px)
export const PADDLE_MARGIN_BOTTOM = isSmall ? 140 : 30;

export const MAX_TRINKETS = 16; // Hard cap for UI rendering

// 新波普粗野主义配色
export const COLORS = {
  background: '#ffffff', // 纯白底色，方便画黑色网格
  paddle: '#000000',     // 纯黑挡板
  ball: '#ef4444',       // 亮红
  text: '#000000',       // 纯黑文字
  
  // 砖块颜色
  brickNormal: '#a3e635', // 酸性绿 (lime-400)
  brickHard: '#1e293b',   // 深岩灰 (slate-800)
  brickExplosive: '#f97316', // 亮橙 (orange-500)
  brickHealing: '#ec4899', // 亮粉 (pink-500)
  brickJunk: '#000000', // 垃圾块 (Override by glitch effect)

  // New Lab Bricks
  brickGravity: '#8b5cf6', // Violet
  brickRepulsor: '#3b82f6', // Blue
  brickPrism: '#e879f9',   // Fuchsia
  brickHealerDrone: '#f43f5e', // Rose
  brickHive: '#d97706',    // Amber
  brickStealth: '#94a3b8', // Slate (variable opacity)
  brickTurret: '#7f1d1d',  // Red 900
  brickBarrier: '#27272a', // Zinc 800 - Indestructible Walls
  
  // Special Set 2
  brickReflector: '#22d3ee', // Cyan 400
  brickFracture: '#78350f', // Amber 900
  brickCombo: '#fcd34d',    // Amber 300
  brickShield: '#2563eb',   // Blue 600
  brickInsulated: '#525252', // Neutral 600
  brickIceBlock: '#bae6fd', // Sky 200
  
  // Special Set 3 (New)
  brickShifter: '#14b8a6', // Teal 500
  brickFactory: '#57534e', // Stone 600
  brickAccelerator: '#f59e0b', // Amber 500
  brickDeco: '#e5e7eb', // Gray 200

  // BOSS BRICKS
  brickLockdown: '#000000', // Black with red lock
  brickDoom: '#991b1b', // Red 800
  brickDemon: '#4c1d95', // Violet 900
  brickZombie: '#3f6212', // Lime 800
  brickRainbow: '#ffffff', // White (Special render)
  brickFortress: '#1c1917', // Stone 900

  accent: '#8b5cf6', // 亮紫
  gold: '#fbbf24',   // 琥珀色

  // Demo Elements
  elPhysical: '#18181b', // Black
  elFire: '#ef4444',     // Red
  elIce: '#06b6d4',      // Cyan
  elVolt: '#facc15',     // Yellow
  elPoison: '#a855f7',   // Purple (Poison)
  elArcane: '#d946ef',   // Fuchsia 500 (Arcane)
  elPhantom: '#e9d5ff',  // Purple 200 (Phantom Ball)
};

// Official Initial Stats
// Anchors: Power 5, Mass 1, Speed 10.
// Base Damage = (5 + 1*5) * (10/5) = 20.
export const INITIAL_DEMO_STATS = {
  characterId: 'NORMAL',
  
  // CHALLENGES
  challengeModifiers: [] as string[],

  paddlePower: 5,   
  paddleWidth: isSmall ? 80 : 100, // Slightly smaller paddle on mobile relative to logic width
  paddleElement: Element.PHYSICAL,
  ballMass: 1.0,
  ballSpeed: isSmall ? 9 : 7,      // Slightly faster logic speed on mobile to cover taller screen
  ballCount: 1,
  
  // Perks
  perkKinetic: false,
  perkSplit: false,
  buffBlastLaunch: false,
  
  // NEW PERKS V2 (Ball)
  perkRevivalCombo: 0,
  perkGoldIngot: 0,
  
  // NEW PERKS V2 (Paddle)
  perkRailgun: false,
  perkMoneyBoard: 0,
  hasDualPaddle: false,
  hasElementalAdaptation: false,
  additionalElements: [] as Element[],

  // Elemental Mass Modifiers
  massModFire: 0,
  massModIce: 0,
  massModVolt: 0,
  massModPoison: 0,
  massModArcane: 0, // NEW

  scoreMult: 1.0,
  maxHealth: 5,
  currentHealth: 5,
  armor: 0,
  gold: 4,          // Start with 4 to force strategy (Ball costs 5)
  totalScore: 0,
  tier: 1,          // Current Tier (Ante)
  rerollCost: 2,    // Initial Reroll Cost
  trinkets: [],
  activeAnomalies: [],
  unlockedTrinketSlots: 8, // Default
  totalVoltStacksApplied: 0,
  stockTimer: 0,
  phantomBallsLost: 0, // NEW
  crystalsGained: 0, // NEW

  // NEW V3.3 Mechanics
  tempArmor: 0,
  maxTempArmor: 3,
  currentFocus: 0,
  activeFocusLevel: 0,
  unbeatableShieldCharges: 3,
  elementalBricksBroken: 0,
  activeStageFlags: [] as string[],

  // NEW V3.4 Shop Scaling
  upgradeCounts: {},

  // GLOBAL MULTIPLIERS (Default 1.0 or 0)
  globalBurnMult: 1.0,
  globalFreezeMult: 1.0,
  globalVoltMult: 1.0,
  globalPoisonMult: 1.0,
  globalBrickHpMult: 1.0,
  baseGoldPerStage: 0
};

export const ECONOMY = {
    BASE_CLEAR_REWARD: 8, // Changed to 8
    INTEREST_CAP: 8,      // Changed to 8
    INTEREST_THRESHOLD: 5, // Gold needed for 1 interest
    REROLL_BASE: 2,
    REROLL_INC: 2 
};

export const SHOP_PRICES = {
    BALL: 5, 
    PADDLE_UPGRADE: 8,
    ELEMENT_SWAP: 10,
    ANOMALY_COMMON: 2,  
    ANOMALY_RARE: 3,    
    ANOMALY_LEGENDARY: 4 
};

// All Prices Increased by +2
export const TRINKET_PRICES = {
    COMMON: 7,    // Was 5
    RARE: 10,     // Was 8
    EPIC: 14,     // Was 12
    LEGENDARY: 22 // Was 20
};

export const RARITY_COLORS = {
    COMMON: '#ffffff', // White
    RARE: '#60a5fa',   // Blue-400
    EPIC: '#c084fc',   // Purple-400
    LEGENDARY: '#f87171', // Red-400
    HIDDEN: '#ef4444' // Red-500
};

export const DIFFICULTY_SETTINGS = {
  EASY: { 
    label: '简单', 
    speedMod: 0.8, 
    hpMod: 0.8, 
    scoreMod: 0.8,
    color: '#a3e635' // lime
  },
  NORMAL: { 
    label: '普通', 
    speedMod: 1.0, 
    hpMod: 1.0, 
    scoreMod: 1.0,
    color: '#06b6d4' // cyan
  },
  HARD: { 
    label: '困难', 
    speedMod: 1.3, 
    hpMod: 1.5, 
    scoreMod: 1.5,
    color: '#ef4444' // red
  },
};

// --- GLOBAL UPGRADES ---
export interface GlobalUpgradeDef {
    id: string;
    name: string;
    description: string;
    icon: string; // Lucide icon name
    maxLevel: number;
    costs: number[]; // Array of costs per level
    // Helper to calculate stat based on level
    apply?: (stats: any, level: number) => void;
}

export const GLOBAL_UPGRADES_DATA: GlobalUpgradeDef[] = [
    {
        id: 'G_MASS',
        name: '弹珠质量强化',
        description: '每级增加 0.2 弹珠质量',
        icon: 'Weight',
        maxLevel: 5,
        costs: [2, 4, 6, 8, 10]
    },
    {
        id: 'G_SPEED',
        name: '弹珠速度强化',
        description: '每级增加 0.2 弹珠速度',
        icon: 'FastForward',
        maxLevel: 5,
        costs: [2, 4, 6, 8, 10]
    },
    {
        id: 'G_POWER',
        name: '挡板力量强化',
        description: '每级增加 1 点力量',
        icon: 'Activity',
        maxLevel: 5,
        costs: [2, 4, 6, 8, 10]
    },
    {
        id: 'G_FIRE',
        name: '火焰灼烧强化',
        description: '每级提高 20% 灼烧效果',
        icon: 'Flame',
        maxLevel: 5,
        costs: [2, 4, 6, 8, 10]
    },
    {
        id: 'G_ICE',
        name: '寒冰冻结强化',
        description: '每级提高 20% 冻结效果',
        icon: 'Snowflake',
        maxLevel: 5,
        costs: [2, 4, 6, 8, 10]
    },
    {
        id: 'G_VOLT',
        name: '雷暴迸发强化',
        description: '每级提高 20% 迸发伤害',
        icon: 'Zap',
        maxLevel: 5,
        costs: [2, 4, 6, 8, 10]
    },
    {
        id: 'G_POISON',
        name: '毒液易伤强化',
        description: '每级提高 20% 易伤效果',
        icon: 'FlaskConical',
        maxLevel: 5,
        costs: [2, 4, 6, 8, 10]
    },
    {
        id: 'G_BRICK_HP',
        name: '砖块生命强化',
        description: '每级提高 10% 砖块生命值',
        icon: 'Box',
        maxLevel: 5,
        costs: [2, 4, 6, 8, 10]
    },
    {
        id: 'G_GOLD',
        name: '获取金币强化',
        description: '每级提高 1 块基础金币获取',
        icon: 'Coins',
        maxLevel: 5,
        costs: [2, 4, 6, 8, 10]
    }
];

export const DEFAULT_PLAYER_RECORDS = {
    totalGamesPlayed: 0,
    totalWins: 0,
    totalLosses: 0,
    totalScore: 0,
    highestScore: 0,
    totalBricksBroken: 0,
    totalDamageDealt: 0,
    highestSingleHit: 0,
    totalGoldEarned: 0,
    mostGoldHeld: 0,
    totalShopPurchases: 0,
    totalRerolls: 0,
    trinketPurchaseCounts: {},
    totalBallsLaunched: 0,
    maxComboAchieved: 0,
    totalFocusActivated: 0,
    bossesDefeated: 0,
    crystalsEarned: 0,
    anomaliesEncountered: 0,
    highestTierReached: 0,
    recentRuns: []
};
