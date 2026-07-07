
import { Element, Achievement, PlayerRecords } from './types';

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
  brickRepulsor: '#3b82f6', // Blue
  brickHealerDrone: '#f43f5e', // Rose
  brickHive: '#d97706',    // Amber
  brickBarrier: '#27272a', // Zinc 800 - Indestructible Walls
  
  // Special Set 2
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

  // Survivor Special Bricks (New)
  brickIron: '#57534e', // Stone-600
  brickBlackHole: '#09090b', // Zinc-950
  brickParasite: '#881337', // Rose-900
  brickSurvivorExplosive: '#b91c1c', // Red-700
  brickPrism: '#e2e8f0', // Slate-200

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
  elNote: '#a78bfa',     // Violet 400 (Music Note)
};

// Official Initial Stats
// Anchors: Power 5, Mass 1, Speed 10.
// Base Damage = (5 + 1*5) * (10/5) = 20.
export const INITIAL_DEMO_STATS = {
  characterId: 'NORMAL',
  
  // CHALLENGES
  challengeModifiers: [] as string[],
  activeRunAnomalies: [] as string[],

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
  
  // NEW V3.5 Upgrades
  hasCannonball: false,
  hasMissileUpgrade: false,
  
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

  // NEW: Wok Perks
  perkFermentation: 0,
  perkMasteryBBQ: 0,
  perkMasteryCold: 0,
  perkMasteryDark: 0,
  perkMasteryStirfry: 0,
  perkMasteryPremade: 0,
  perkMasteryChaos: 0,

  // Multipliers
  scoreMult: 1.0,
  maxHealth: 5,
  currentHealth: 5,
  armor: 0,
  gold: 4,          // Start with 4 to force strategy (Ball costs 5)
  totalScore: 0,
  tier: 1,          // Current Tier (Ante)
  rerollCost: 2,    // Initial Reroll Cost
  trinkets: [],
  disabledTrinkets: [] as string[], // NEW: For Lockdown Bricks
  activeAnomalies: [],
  unlockedTrinketSlots: 8, // Default
  totalVoltStacksApplied: 0,
  stockTimer: 0,
  phantomBallsLost: 0, // NEW
  crystalsGained: 0, // NEW
  isEndless: false, // NEW

  // NEW V3.3 Mechanics
  tempArmor: 0,
  maxTempArmor: 3,
  currentFocus: 0,
  activeFocusLevel: 0,
  unbeatableShieldCharges: 3,
  elementalBricksBroken: 0,
  activeStageFlags: [] as string[],
  tempArmorLostThisStage: 0, // NEW V3.5
  
  // NEW V4.0 Rhythm
  hasRhythmEngine: false,
  rhythmLevel: 2, // Start at Level 2
  currentBeats: 0,
  beatsRequired: 2, // Start at 2 beats
  nextWindowTime: 0,
  isWindowActive: false,
  
  // NEW V4.1 Rhythm Trinkets
  bonusComboPerHit: 0,
  nextTurnMassBonus: 0,
  nextTurnOmniElement: false,
  
  // NEW V4.6 Cooking
  dishCounts: { BBQ: 0, COLD: 0, DARK: 0, STIRFRY: 0, PREMADE: 0, CHAOS: 0 },
  totalDishesCollected: 0,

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
    LEGENDARY: '#f97316', // Orange-500 (Previously Red)
    HIDDEN: '#ef4444' // Red-500 (For Non-Purchasable)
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

export const TAG_TRANSLATIONS: Record<string, string> = {
    'ELEMENTAL': '元素',
    'FIRE': '火焰',
    'ICE': '寒冰',
    'VOLT': '雷电',
    'POISON': '剧毒',
    'ARCANE': '奥术',
    'NOTE': '音符', // NEW
    'PHYSICS': '物理',
    'COMBO': '连击',
    'ECONOMY': '经济',
    'GOLD': '金币',
    'SURVIVAL': '生存',
    'ARMOR': '护甲',
    'FOCUS': '聚能',
    'DAMAGE': '伤害',
    'SPEED': '速度',
    'AOE': '范围',
    'RNG': '随机',
    'RED': '红色', // Keep for Hidden
    'ORANGE': '橙色', // New for Legendary
    'HIDDEN': '隐藏',
    'SCORING': '得分',
    'SKILL': '技巧',
    'SPECIAL': '特殊',
    'SLOTS': '槽位',
    'POWER': '力量',
    'PADDLE': '挡板',
    'BALLS': '弹珠',
    'RISK': '风险'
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
        costs: [2, 6, 10, 14, 18]
    },
    {
        id: 'G_SPEED',
        name: '弹珠速度强化',
        description: '每级增加 0.2 弹珠速度',
        icon: 'FastForward',
        maxLevel: 5,
        costs: [2, 6, 10, 14, 18]
    },
    {
        id: 'G_POWER',
        name: '挡板力量强化',
        description: '每级增加 1 点力量',
        icon: 'Activity',
        maxLevel: 5,
        costs: [2, 6, 10, 14, 18]
    },
    {
        id: 'G_FIRE',
        name: '火焰灼烧强化',
        description: '每级提高 20% 灼烧效果',
        icon: 'Flame',
        maxLevel: 5,
        costs: [2, 6, 10, 14, 18]
    },
    {
        id: 'G_ICE',
        name: '寒冰冻结强化',
        description: '每级提高 20% 冻结效果',
        icon: 'Snowflake',
        maxLevel: 5,
        costs: [2, 6, 10, 14, 18]
    },
    {
        id: 'G_VOLT',
        name: '雷暴迸发强化',
        description: '每级提高 20% 迸发伤害',
        icon: 'Zap',
        maxLevel: 5,
        costs: [2, 6, 10, 14, 18]
    },
    {
        id: 'G_POISON',
        name: '毒液易伤强化',
        description: '每级提高 20% 易伤效果',
        icon: 'FlaskConical',
        maxLevel: 5,
        costs: [2, 6, 10, 14, 18]
    },
    {
        id: 'G_BRICK_HP',
        name: '砖块生命强化',
        description: '每级提高 10% 砖块生命值',
        icon: 'Box',
        maxLevel: 5,
        costs: [2, 6, 10, 14, 18]
    },
    {
        id: 'G_GOLD',
        name: '获取金币强化',
        description: '每级提高 1 块基础金币获取',
        icon: 'Coins',
        maxLevel: 5,
        costs: [2, 6, 10, 14, 18]
    },
    // NEW UPGRADES
    {
        id: 'G_START_ARMOR',
        name: '起始护甲强化',
        description: '每局游戏开始时，获得额外护甲',
        icon: 'Shield',
        maxLevel: 3,
        costs: [20, 40, 60]
    },
    {
        id: 'G_REVIVE',
        name: '复活强化',
        description: '每局游戏抵挡一次致命伤害',
        icon: 'Heart', 
        maxLevel: 1,
        costs: [60]
    },
    {
        id: 'G_SPECIAL_CHANCE',
        name: '砖块品种强化',
        description: '增加特殊砖块生成的概率',
        icon: 'Box',
        maxLevel: 3,
        costs: [10, 20, 30]
    },
    {
        id: 'G_PADDLE_SPEED',
        name: '挡板移动强化',
        description: '增加挡板的移动响应速度',
        icon: 'Move', 
        maxLevel: 5,
        costs: [2, 6, 10, 14, 18]
    },
    {
        id: 'G_SHOP_SLOTS',
        name: '货物数量强化',
        description: '增加商店出售的物品数量',
        icon: 'ShoppingBag',
        maxLevel: 5,
        costs: [10, 20, 30, 40, 50]
    }
];

export const DEFAULT_PLAYER_RECORDS: PlayerRecords = {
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
    totalRhythmBeats: 0, // Added
    bossesDefeated: 0,
    crystalsEarned: 0,
    anomaliesEncountered: 0,
    highestTierReached: 0,
    // NEW TRACKING
    maxBallsCount: 0,
    totalElementStormsTriggered: 0,
    
    recentRuns: []
};

// --- ACHIEVEMENTS ---
export const ACHIEVEMENTS: Achievement[] = [
    {
        id: 'ACH_FIRST_BLOOD',
        name: '初出茅庐',
        description: '踏上成神之路的第一步。',
        conditionDescription: '累计获得 1 场胜利。',
        rewardType: 'TRINKET',
        rewardId: 'divinity',
        statKey: 'totalWins',
        targetValue: 1
    },
    {
        id: 'ACH_CAPITALIST',
        name: '资本家',
        description: '金钱就是力量。',
        conditionDescription: '单局持有金币曾达到 80。',
        rewardType: 'TRINKET',
        rewardId: 'banker',
        statKey: 'mostGoldHeld',
        targetValue: 80
    },
    {
        id: 'ACH_COMBO_MASTER',
        name: '连击大师',
        description: '停不下来的狂乱。',
        conditionDescription: '单局最大连击数达到 200。',
        rewardType: 'TRINKET',
        rewardId: 'demon_pact',
        statKey: 'maxComboAchieved',
        targetValue: 200
    },
    {
        id: 'ACH_DEEP_DIVE',
        name: '深层探险',
        description: '凝视深渊。',
        conditionDescription: '到达第 4 层 (Tier 4)。',
        rewardType: 'TRINKET',
        rewardId: 'unbeatable_shield',
        statKey: 'highestTierReached',
        targetValue: 4
    },
    {
        id: 'ACH_DESTROYER',
        name: '破坏神',
        description: '万物皆虚，万事皆允。',
        conditionDescription: '累计造成 500,000 点伤害。',
        rewardType: 'TRINKET',
        rewardId: 'force_of_thousand',
        statKey: 'totalDamageDealt',
        targetValue: 500000
    },
    {
        id: 'ACH_BOUNTY_HUNTER',
        name: '赏金猎人',
        description: '首领克星。',
        conditionDescription: '累计击败 10 个 BOSS。',
        rewardType: 'TRINKET',
        rewardId: 'progenitor_virus',
        statKey: 'bossesDefeated',
        targetValue: 10
    },
    {
        id: 'ACH_FOCUS_EXPERT',
        name: '聚能专家',
        description: '掌控能量的流动。',
        conditionDescription: '累计激活聚能 50 次。',
        rewardType: 'TRINKET',
        rewardId: 'element_storm',
        statKey: 'totalFocusActivated',
        targetValue: 50
    },
    {
        id: 'ACH_RHYTHM_MASTER',
        name: '乐动达人',
        description: '演奏终章。',
        conditionDescription: '累计触发 100 次完美节拍(音符)。', 
        rewardType: 'TRINKET',
        rewardId: 'grand_movement',
        statKey: 'totalRhythmBeats',
        targetValue: 100
    },
    // NEW RARE ACHIEVEMENTS
    {
        id: 'ACH_VETERAN',
        name: '老兵',
        description: '在战场上存活下来。',
        conditionDescription: '累计游玩 10 局游戏。',
        rewardType: 'TRINKET',
        rewardId: 'pyromaniac',
        statKey: 'totalGamesPlayed',
        targetValue: 10
    },
    {
        id: 'ACH_PRECISION',
        name: '精密操作',
        description: '即使是微小的优势也能决定胜负。',
        conditionDescription: '单局最高连击达到 50。',
        rewardType: 'TRINKET',
        rewardId: 'graze',
        statKey: 'maxComboAchieved',
        targetValue: 50
    },
    {
        id: 'ACH_HIGH_VOLTAGE',
        name: '高压电',
        description: '造成一次令人印象深刻的打击。',
        conditionDescription: '最高单次伤害达到 200。',
        rewardType: 'TRINKET',
        rewardId: 'energy_battery',
        statKey: 'highestSingleHit',
        targetValue: 200
    },
    {
        id: 'ACH_COLD_SNAP',
        name: '寒潮',
        description: '粉碎一切阻碍。',
        conditionDescription: '累计击碎 500 个砖块。',
        rewardType: 'TRINKET',
        rewardId: 'ice_cola',
        statKey: 'totalBricksBroken',
        targetValue: 500
    },
    // --- NEW TRINKET ACHIEVEMENTS ---
    {
        id: 'ACH_PYLONS',
        name: '水晶塔',
        description: '你需要建造更多的水晶塔。',
        conditionDescription: '一局游戏中同时拥有 10 颗初始弹珠。',
        rewardType: 'TRINKET',
        rewardId: 'crystal_tower',
        statKey: 'maxBallsCount',
        targetValue: 10
    },
    {
        id: 'ACH_SPIRE_RELIC',
        name: '冰淇淋',
        description: '来自一座高台的奇怪遗物。',
        conditionDescription: '累计触发 12 次元素风暴效果。',
        rewardType: 'TRINKET',
        rewardId: 'ice_cream',
        statKey: 'totalElementStormsTriggered',
        targetValue: 12
    }
];
