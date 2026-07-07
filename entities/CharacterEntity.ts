
import { DemoPlayerStats, Element, Character } from '../types';
import { INITIAL_DEMO_STATS } from '../constants';
import { isModifierActive } from './ChallengeModifiers';
import { loadGlobalData } from '../services/storageService';
import { User, Flame, Ghost, Coins, Snowflake, Zap, FlaskConical, Terminal, Briefcase, Circle, Sparkles, Bot, Shield, Sword, Music, Utensils } from 'lucide-react';
import { TRINKET_REGISTRY } from './TrinketEntity';

export const CHARACTERS: Character[] = [
    {
        id: 'NORMAL',
        name: '标准型',
        description: '平衡的属性。5点生命值，无特殊加成。',
        initStats: {
            maxHealth: 5,
            currentHealth: 5,
        },
        icon: User
    },
    {
        id: 'WARRIOR',
        name: '战士',
        description: '获得力量时，额外获得 +3 力量。5点生命值。',
        initStats: {
            maxHealth: 5,
            currentHealth: 5,
        },
        icon: Sword
    },
    {
        id: 'FIRE',
        name: '火焰狂魔',
        description: '开局拥有火属性。4点生命值。',
        initStats: {
            maxHealth: 4,
            currentHealth: 4,
            paddleElement: Element.FIRE
        },
        icon: Flame
    },
    {
        id: 'ICE',
        name: '寒冰射手',
        description: '开局拥有冰属性。4点生命值。',
        initStats: {
            maxHealth: 4,
            currentHealth: 4,
            paddleElement: Element.ICE
        },
        icon: Snowflake
    },
    {
        id: 'VOLT',
        name: '电光人',
        description: '开局拥有雷属性。4点生命值。',
        initStats: {
            maxHealth: 4,
            currentHealth: 4,
            paddleElement: Element.VOLT
        },
        icon: Zap
    },
    {
        id: 'POISON',
        name: '炼金师',
        description: '开局拥有毒属性。每次攻击叠加易伤效果。4点生命值。',
        initStats: {
            maxHealth: 4,
            currentHealth: 4,
            paddleElement: Element.POISON
        },
        icon: FlaskConical
    },
    {
        id: 'MAGE',
        name: '魔法师',
        description: '开局拥有奥术。4点生命值。攻击生成塑能印记。',
        initStats: {
            maxHealth: 4,
            currentHealth: 4,
            paddleElement: Element.ARCANE
        },
        icon: Sparkles
    },
    {
        id: 'DJ',
        name: 'DJ',
        description: '4点生命值。开局携带“便携采样器”。',
        initStats: {
            maxHealth: 4,
            currentHealth: 4,
            trinkets: ['portable_sampler']
        },
        icon: Music
    },
    {
        id: 'CHEF',
        name: '大厨',
        description: '5点生命值。开局携带【挡板锅】。\n开启热锅爆炒模式！',
        initStats: {
            maxHealth: 5,
            currentHealth: 5,
            trinkets: ['iron_wok']
        },
        icon: Utensils
    },
    {
        id: 'ROBOT',
        name: '故障机器人',
        description: '4点生命值。开局携带“无限电池”。',
        initStats: {
            maxHealth: 4,
            currentHealth: 4,
            trinkets: ['infinite_battery']
        },
        icon: Bot
    },
    {
        id: 'DUMMY',
        name: '挨打假人',
        description: '4点生命值。开局携带“坚固壁垒”。',
        initStats: {
            maxHealth: 4,
            currentHealth: 4,
            trinkets: ['sturdy_bastion']
        },
        icon: Shield
    },
    {
        id: 'COWARD',
        name: '怕死鬼',
        description: '挡板长度翻倍。只有2点生命值。',
        initStats: {
            maxHealth: 2,
            currentHealth: 2,
            paddleWidth: 200 // Double default 100
        },
        icon: Ghost
    },
    {
        id: 'MISER',
        name: '守财奴',
        description: '获得金钱翻倍，但第一关无法使用商店。4点生命值。',
        initStats: {
            maxHealth: 4,
            currentHealth: 4,
            isShopLocked: true
        },
        icon: Coins
    },
    {
        id: 'COLLECTOR',
        name: '大收藏家',
        description: '饰品初始上限增加至10个。4点生命值。',
        initStats: {
            maxHealth: 4,
            currentHealth: 4,
            unlockedTrinketSlots: 10
        },
        icon: Briefcase
    },
    {
        id: 'MARBLEMAN',
        name: '弹珠超人',
        description: '弹珠巨大化且质量增加，但挡板变窄。',
        initStats: {
            maxHealth: 5,
            currentHealth: 5,
            ballMass: INITIAL_DEMO_STATS.ballMass + 2,
            paddleWidth: Math.floor(INITIAL_DEMO_STATS.paddleWidth * 0.7)
        },
        icon: Circle
    },
    {
        id: 'FLASH',
        name: '闪电侠',
        description: '弹珠发射速度翻倍。',
        initStats: {
            maxHealth: 4,
            currentHealth: 4,
            ballSpeed: INITIAL_DEMO_STATS.ballSpeed * 2
        },
        icon: Zap
    },
    {
        id: 'DEVELOPER',
        name: '开发者',
        description: '拥有系统最高权限。初始资金1000。',
        initStats: {
            maxHealth: 5,
            currentHealth: 5,
            gold: 1000
        },
        icon: Terminal
    }
];

export const initializeCharacter = (charId: string, modifiers: string[] = [], anomalyIds: string[] = ['ANOMALY_NONE']): DemoPlayerStats => {
    const char = CHARACTERS.find(c => c.id === charId) || CHARACTERS[0];
    const globalData = loadGlobalData();
    const upgrades = globalData.upgrades || {};

    // Base Stats
    const stats: DemoPlayerStats = {
        ...INITIAL_DEMO_STATS,
        characterId: char.id,
        challengeModifiers: modifiers,
        activeRunAnomalies: anomalyIds, // Store array
        ...char.initStats,
        // Ensure starting HP matches Max HP if overridden
        currentHealth: char.initStats.maxHealth || INITIAL_DEMO_STATS.maxHealth,
        gold: char.initStats.gold !== undefined ? char.initStats.gold : INITIAL_DEMO_STATS.gold,
        // Default unlock slots if not specified
        unlockedTrinketSlots: char.initStats.unlockedTrinketSlots || 8,
        // Init logic timers
        stockTimer: 0,
        phantomBallsLost: 0,
        crystalsGained: 0,
        activeStageFlags: [], // Explicitly satisfy required property due to spread mechanics
        // Merge starting trinkets if any
        trinkets: char.initStats.trinkets ? [...char.initStats.trinkets] : [],
        isEndless: false,
        // Init Rhythm Stats if character has sampler
        hasRhythmEngine: char.initStats.trinkets?.includes('portable_sampler') || false,
        nextWindowTime: 0,
        permaLockedTrinkets: []
    };

    // --- APPLY RUN ANOMALY EFFECTS (Stackable) ---
    anomalyIds.forEach(id => {
        if (id === 'ANOMALY_HOARDER') {
            // Grant 6 random trinkets
            const allTrinkets = Object.values(TRINKET_REGISTRY).filter(t => t.rarity !== 'HIDDEN' && t.rarity !== 'LEGENDARY' && !t.cookingRelated); 
            const shuffled = [...allTrinkets].sort(() => 0.5 - Math.random());
            const selected = shuffled.slice(0, 6).map(t => t.id);
            
            stats.trinkets = [...stats.trinkets, ...selected];
            stats.permaLockedTrinkets = [...(stats.permaLockedTrinkets || []), ...selected];
            
            // Ensure slots are enough
            if (stats.unlockedTrinketSlots < 6) stats.unlockedTrinketSlots = 6;
        }
        else if (id === 'ANOMALY_GLASS') {
            stats.maxHealth = 1;
            stats.currentHealth = 1;
            stats.globalDamageMult = (stats.globalDamageMult || 1.0) + 2.0; // +200% = 3x total
        }
        else if (id === 'ANOMALY_GIANT') {
            stats.paddleWidth = Math.floor(stats.paddleWidth * 0.7); // -30%
            // Note: Ball Size doubling is handled in DemoGameEngine init via checks
        }
    });

    // --- APPLY GLOBAL UPGRADES ---
    // 1. Mass (+0.2 per level)
    if (upgrades['G_MASS']) stats.ballMass += upgrades['G_MASS'] * 0.2;
    // 2. Speed (+0.2 per level)
    if (upgrades['G_SPEED']) stats.ballSpeed += upgrades['G_SPEED'] * 0.2;
    // 3. Power (+1 per level)
    if (upgrades['G_POWER']) stats.paddlePower += upgrades['G_POWER'];
    
    // 4. Element Multipliers (Base 1.0 + 0.2 per level)
    if (upgrades['G_FIRE']) stats.globalBurnMult = 1.0 + (upgrades['G_FIRE'] * 0.2);
    if (upgrades['G_ICE']) stats.globalFreezeMult = 1.0 + (upgrades['G_ICE'] * 0.2);
    if (upgrades['G_VOLT']) stats.globalVoltMult = 1.0 + (upgrades['G_VOLT'] * 0.2);
    if (upgrades['G_POISON']) stats.globalPoisonMult = 1.0 + (upgrades['G_POISON'] * 0.2);

    // 5. Brick HP (+10% per level)
    if (upgrades['G_BRICK_HP']) stats.globalBrickHpMult = 1.0 + (upgrades['G_BRICK_HP'] * 0.1);

    // 6. Gold (+1 per level)
    if (upgrades['G_GOLD']) stats.baseGoldPerStage = upgrades['G_GOLD'];

    // 7. Start Armor
    if (upgrades['G_START_ARMOR']) stats.armor += upgrades['G_START_ARMOR']; // 1, 2, 3
    
    // 8. Revive
    if (upgrades['G_REVIVE']) stats.hasGlobalRevive = true;

    // 9. Special Chance
    if (upgrades['G_SPECIAL_CHANCE']) stats.globalSpecialBrickBonus = upgrades['G_SPECIAL_CHANCE'];

    // 10. Paddle Speed
    if (upgrades['G_PADDLE_SPEED']) stats.globalPaddleSpeedMod = upgrades['G_PADDLE_SPEED'];

    // 11. Shop Slots
    if (upgrades['G_SHOP_SLOTS']) stats.globalShopSlotBonus = upgrades['G_SHOP_SLOTS'];


    // --- APPLY CHALLENGE MODIFIERS ---

    // Challenge 5: SLOT DOWN (Max 6)
    if (isModifierActive(modifiers, 'CHALLENGE_SLOT_DOWN')) {
        stats.unlockedTrinketSlots = 6;
    }

    // Challenge 6: WEAK (Power Down)
    if (isModifierActive(modifiers, 'CHALLENGE_WEAK')) {
        stats.paddlePower = Math.max(1, stats.paddlePower - 2);
    }

    return stats;
};
