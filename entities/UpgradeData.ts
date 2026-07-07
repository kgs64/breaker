
import { DemoPlayerStats, Element, DishType } from '../types';
import { Target, Box, Zap, Bomb, Move, Divide, Flame, Snowflake, FlaskConical, RefreshCw, Anchor, Coins, Activity, Shield, Copy, Rocket, Layers, Sparkles, Orbit, Utensils, Skull, Soup, Archive } from 'lucide-react';
import { SHOP_PRICES } from '../constants';

export interface ShopUpgrade {
    id: string;
    name: string;
    description: string;
    cost: number;
    icon: any;
    effect: (s: DemoPlayerStats) => DemoPlayerStats;
    checkOwned?: (s: DemoPlayerStats) => boolean;
    maxPurchases?: number; // New: Limit purchases
    currencyType?: 'GOLD' | 'DISH_ANY' | 'DISH_BBQ' | 'DISH_COLD' | 'DISH_STIRFRY' | 'DISH_PREMADE' | 'DISH_DARK' | 'DISH_CHAOS'; // NEW: Currency Override
    baseCost?: number; // NEW: Base cost for stacking logic calculation
}

export const BALL_UPGRADES: ShopUpgrade[] = [
    // --- STANDARD ---
    {
        id: 'MASS_UP',
        name: '重力核心',
        description: '弹珠质量 +0.5 (全属性)',
        cost: SHOP_PRICES.BALL,
        icon: Target,
        effect: (s) => ({ ...s, ballMass: s.ballMass + 0.5 })
    },
    {
        id: 'MULTI_BALL',
        name: '多重弹道',
        description: '初始弹珠数量 +1',
        cost: 8, // Changed from SHOP_PRICES.BALL * 2
        icon: Box,
        effect: (s) => ({ ...s, ballCount: s.ballCount + 1 })
    },
    {
        id: 'SPEED_UP',
        name: '加速引擎',
        description: '弹珠速度 +1',
        cost: SHOP_PRICES.BALL,
        icon: Zap,
        effect: (s) => ({ ...s, ballSpeed: s.ballSpeed + 1 })
    },
    // --- NEW V3.5 CANNONBALL TREE ---
    {
        id: 'CANNONBALL_TRANSFORM',
        name: '炮弹变形',
        description: '初始弹珠变为炮弹：速度x2，力量x2，质量x2。失去所有元素能力。',
        cost: 10,
        icon: Orbit,
        effect: (s) => ({ ...s, hasCannonball: true }),
        checkOwned: (s) => !!s.hasCannonball
    },
    {
        id: 'MISSILE_UPGRADE',
        name: '导弹升级',
        description: '你的炮弹每撞击5次挡板充能完毕，下次命中引发3x3爆炸。',
        cost: 10,
        icon: Bomb,
        effect: (s) => ({ ...s, hasMissileUpgrade: true }),
        checkOwned: (s) => !s.hasCannonball || !!s.hasMissileUpgrade // Hide if no cannonball, or owned
    },
    // --- NEW PERKS ---
    {
        id: 'KINETIC_PERK',
        name: '动能弹珠',
        description: '撞击有 10% 概率增加该弹珠速度',
        cost: 5,
        icon: Move,
        effect: (s) => ({ ...s, perkKinetic: true }),
        checkOwned: (s) => s.perkKinetic,
        maxPurchases: 5
    },
    {
        id: 'SPLIT_PERK',
        name: '分裂弹珠',
        description: '击破砖块后有 10% 概率分裂新弹珠',
        cost: 4, // Changed from 7
        icon: Divide,
        effect: (s) => ({ ...s, perkSplit: true }),
        checkOwned: (s) => s.perkSplit,
        maxPurchases: 5
    },
    {
        id: 'BLAST_PERK',
        name: '爆破弹珠',
        description: '下一次发射获得：爆炸AOE + 双倍动能 (一次性)',
        cost: 8, // Changed from 10
        icon: Bomb,
        effect: (s) => ({ ...s, buffBlastLaunch: true }),
        checkOwned: (s) => s.buffBlastLaunch
    },
    // --- NEW PERKS V2 ---
    {
        id: 'REVIVAL_COMBO',
        name: '复生连击',
        description: '弹珠破碎后，下一次发射开始时获得 +2 连击数 (可叠加)',
        cost: 2, // Changed from 5
        icon: RefreshCw,
        effect: (s) => ({ ...s, perkRevivalCombo: s.perkRevivalCombo + 1 })
        // Repeatable
    },
    {
        id: 'KINETIC_SUBVERSION',
        name: '动能颠覆',
        description: '速度-1，质量+1，力量+5 (最大5次)',
        cost: 5, // Changed from 10
        icon: Anchor,
        effect: (s) => ({ ...s, ballSpeed: Math.max(1, s.ballSpeed - 1), ballMass: s.ballMass + 1, paddlePower: s.paddlePower + 5 }),
        maxPurchases: 5
    },
    {
        id: 'GOLD_INGOT',
        name: '金元宝',
        description: '初始弹珠破碎后给予 +1 金币 (可叠加)',
        cost: 4, // Changed from 6
        icon: Coins,
        effect: (s) => ({ ...s, perkGoldIngot: s.perkGoldIngot + 1 }),
        maxPurchases: 5
    },
    // --- ELEMENTAL MASS ---
    {
        id: 'FIRE_MASS',
        name: '炎核加重',
        description: '火焰弹珠质量 +1',
        cost: 4,
        icon: Flame,
        effect: (s) => ({ ...s, massModFire: s.massModFire + 1 })
    },
    {
        id: 'ICE_MASS',
        name: '冰核加重',
        description: '寒冰弹珠质量 +1',
        cost: 4,
        icon: Snowflake,
        effect: (s) => ({ ...s, massModIce: s.massModIce + 1 })
    },
    {
        id: 'VOLT_MASS',
        name: '雷核加重',
        description: '雷电弹珠质量 +1',
        cost: 4,
        icon: Zap,
        effect: (s) => ({ ...s, massModVolt: s.massModVolt + 1 })
    },
    {
        id: 'POISON_MASS',
        name: '毒核加重',
        description: '剧毒弹珠质量 +1',
        cost: 4,
        icon: FlaskConical,
        effect: (s) => ({ ...s, massModPoison: s.massModPoison + 1 })
    },
    {
        id: 'ARCANE_MASS',
        name: '奥弹强化',
        description: '奥术弹珠质量 +1',
        cost: 4,
        icon: Sparkles,
        effect: (s) => ({ ...s, massModArcane: s.massModArcane + 1 })
    }
];

export const PADDLE_UPGRADES: ShopUpgrade[] = [
    { 
        id: 'POWER_UP',
        name: "液压强化", 
        description: "力量 +5", 
        cost: SHOP_PRICES.PADDLE_UPGRADE, 
        icon: Activity, 
        effect: (s) => ({ ...s, paddlePower: s.paddlePower + 5 }), 
        checkOwned: () => false 
    },
    { 
        id: 'WIDTH_UP',
        name: "宽幅加长", 
        description: "宽度 +10% (最大5次)", 
        cost: SHOP_PRICES.PADDLE_UPGRADE, 
        icon: Shield, 
        effect: (s) => ({ ...s, paddleWidth: s.paddleWidth * 1.1 }), 
        checkOwned: () => false,
        maxPurchases: 5
    },
    { 
        id: 'SWAP_FIRE',
        name: "燃烧模块", 
        description: "转火属性", 
        cost: SHOP_PRICES.ELEMENT_SWAP, 
        icon: Flame, 
        effect: (s) => s.hasElementalAdaptation ? ({...s, additionalElements: [...(s.additionalElements||[]), Element.FIRE]}) : ({ ...s, paddleElement: Element.FIRE }), 
        checkOwned: (s) => s.paddleElement === Element.FIRE || (s.additionalElements && s.additionalElements.includes(Element.FIRE)) || false
    },
    { 
        id: 'SWAP_ICE',
        name: "冷却系统", 
        description: "转冰属性", 
        cost: SHOP_PRICES.ELEMENT_SWAP, 
        icon: Snowflake, 
        effect: (s) => s.hasElementalAdaptation ? ({...s, additionalElements: [...(s.additionalElements||[]), Element.ICE]}) : ({ ...s, paddleElement: Element.ICE }), 
        checkOwned: (s) => s.paddleElement === Element.ICE || (s.additionalElements && s.additionalElements.includes(Element.ICE)) || false
    },
    { 
        id: 'SWAP_VOLT',
        name: "引雷针", 
        description: "转雷属性", 
        cost: SHOP_PRICES.ELEMENT_SWAP, 
        icon: Zap, 
        effect: (s) => s.hasElementalAdaptation ? ({...s, additionalElements: [...(s.additionalElements||[]), Element.VOLT]}) : ({ ...s, paddleElement: Element.VOLT }), 
        checkOwned: (s) => s.paddleElement === Element.VOLT || (s.additionalElements && s.additionalElements.includes(Element.VOLT)) || false
    },
    { 
        id: 'SWAP_POISON',
        name: "炼金勺", 
        description: "转毒属性", 
        cost: SHOP_PRICES.ELEMENT_SWAP, 
        icon: FlaskConical, 
        effect: (s) => s.hasElementalAdaptation ? ({...s, additionalElements: [...(s.additionalElements||[]), Element.POISON]}) : ({ ...s, paddleElement: Element.POISON }), 
        checkOwned: (s) => s.paddleElement === Element.POISON || (s.additionalElements && s.additionalElements.includes(Element.POISON)) || false
    },
    { 
        id: 'SWAP_ARCANE',
        name: "奥术学习", 
        description: "转奥术", 
        cost: 10, 
        icon: Sparkles, 
        effect: (s) => s.hasElementalAdaptation ? ({...s, additionalElements: [...(s.additionalElements||[]), Element.ARCANE]}) : ({ ...s, paddleElement: Element.ARCANE }), 
        checkOwned: (s) => s.paddleElement === Element.ARCANE || (s.additionalElements && s.additionalElements.includes(Element.ARCANE)) || false
    },
    
    // REMOVED DUAL PADDLE
    { 
        id: 'RAILGUN',
        name: "磁轨炮", 
        description: "反弹增加速度/力量", 
        cost: 10, 
        icon: Rocket, 
        effect: (s) => ({ ...s, perkRailgun: true }), 
        checkOwned: (s) => s.perkRailgun 
    },
    { 
        id: 'ADAPTATION',
        name: "元素适应", 
        description: "可兼容多种元素 (仅限开发者)", 
        cost: 20, 
        icon: Layers, 
        effect: (s) => ({ ...s, hasElementalAdaptation: true }), 
        checkOwned: (s) => s.characterId !== 'DEVELOPER' || s.hasElementalAdaptation 
    },
    { 
        id: 'MONEY_BOARD',
        name: "金钱板", 
        description: "反弹 +10% 概率获得金币 (可叠加)", 
        cost: 4, // Changed from 10
        icon: Coins, 
        effect: (s) => ({ ...s, perkMoneyBoard: s.perkMoneyBoard + 1 }),
        maxPurchases: 5
    }
];

// --- NEW WOK UPGRADES ---
export const WOK_UPGRADES: ShopUpgrade[] = [
    {
        id: 'WOK_FERMENTATION',
        name: '发酵缸',
        description: '每获得10个菜肴，获得1块金币 (可叠加)。',
        currencyType: 'DISH_ANY',
        baseCost: 20,
        cost: 20, // Initial cost used for display before scaling logic applies
        icon: Archive, 
        effect: (s) => ({ ...s, perkFermentation: s.perkFermentation + 1 })
    },
    {
        id: 'WOK_MASTERY_BBQ',
        name: '烧烤精通',
        description: '烧烤得分翻倍 (可叠加)。',
        currencyType: 'DISH_BBQ',
        baseCost: 40,
        cost: 40,
        icon: Flame,
        effect: (s) => ({ ...s, perkMasteryBBQ: s.perkMasteryBBQ + 1 })
    },
    {
        id: 'WOK_MASTERY_COLD',
        name: '冷品精通',
        description: '冷品得分翻倍 (可叠加)。',
        currencyType: 'DISH_COLD',
        baseCost: 40,
        cost: 40,
        icon: Snowflake,
        effect: (s) => ({ ...s, perkMasteryCold: s.perkMasteryCold + 1 })
    },
    {
        id: 'WOK_MASTERY_STIRFRY',
        name: '爆炒精通',
        description: '爆炒得分翻倍 (可叠加)。',
        currencyType: 'DISH_STIRFRY',
        baseCost: 40,
        cost: 40,
        icon: Zap,
        effect: (s) => ({ ...s, perkMasteryStirfry: s.perkMasteryStirfry + 1 })
    },
    {
        id: 'WOK_MASTERY_PREMADE',
        name: '预制菜精通',
        description: '预制菜得分翻倍 (可叠加)。',
        currencyType: 'DISH_PREMADE',
        baseCost: 40,
        cost: 40,
        icon: Sparkles,
        effect: (s) => ({ ...s, perkMasteryPremade: s.perkMasteryPremade + 1 })
    },
    {
        id: 'WOK_MASTERY_DARK',
        name: '黑暗料理精通',
        description: '黑暗料理得分翻倍 (可叠加)。',
        currencyType: 'DISH_DARK',
        baseCost: 40,
        cost: 40,
        icon: Skull,
        effect: (s) => ({ ...s, perkMasteryDark: s.perkMasteryDark + 1 })
    },
    {
        id: 'WOK_MASTERY_CHAOS',
        name: '厨艺精通',
        description: '混合菜肴得分翻倍 (可叠加)。',
        currencyType: 'DISH_CHAOS',
        baseCost: 40,
        cost: 40,
        icon: Utensils,
        effect: (s) => ({ ...s, perkMasteryChaos: s.perkMasteryChaos + 1 })
    }
];
