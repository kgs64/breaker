
import { Trinket } from '../types';
import { TRINKET_PRICES } from '../constants';

export const TRINKET_REGISTRY: Record<string, Trinket> = {
    // --- WHITE (COMMON) ---
    'big_marble': {
        id: 'big_marble',
        name: '大弹珠',
        description: '你的弹珠体积增大 50%。',
        icon: 'Circle',
        rarity: 'COMMON',
        price: TRINKET_PRICES.COMMON,
        tags: ['PHYSICS']
    },
    'slingshot': {
        id: 'slingshot',
        name: '弹弓',
        description: '发射弹珠的速度提升 50%。',
        icon: 'MoveUp',
        rarity: 'COMMON',
        price: TRINKET_PRICES.COMMON,
        tags: ['PHYSICS', 'SPEED']
    },
    'ice_cube': {
        id: 'ice_cube',
        name: '小冰块',
        description: '击破被冻结的砖块时，随机对两个砖块施加两层冻结。',
        icon: 'Snowflake',
        rarity: 'COMMON',
        price: TRINKET_PRICES.COMMON,
        tags: ['ELEMENTAL', 'ICE']
    },
    'napkin': {
        id: 'napkin',
        name: '餐巾纸',
        description: '挡板长度翻倍，但受到伤害增加 1 点。',
        icon: 'Scroll',
        rarity: 'COMMON',
        price: TRINKET_PRICES.COMMON,
        tags: ['PADDLE', 'RISK']
    },
    'range_hood': {
        id: 'range_hood',
        name: '抽油烟机',
        description: '开启强力吸风模式！掉落的菜肴会自动飘向你的挡板，大幅降低接取难度。',
        icon: 'Wind',
        rarity: 'COMMON',
        price: TRINKET_PRICES.COMMON,
        tags: ['MECHANIC', 'SPECIAL'],
        cookingRelated: true
    },
    'bbq_stand': {
        id: 'bbq_stand',
        name: '烧烤摊',
        description: '发射时消耗 10 个烧烤菜肴。若成功，本轮次获得 40 层连击数。',
        icon: 'Flame',
        rarity: 'COMMON',
        price: TRINKET_PRICES.COMMON,
        tags: ['MECHANIC', 'FIRE', 'COMBO'],
        cookingRelated: true
    },
    'falling_thunder': {
        id: 'falling_thunder',
        name: '落雷',
        description: '如果具有雷电标记的砖块被击破了，随机对一个砖块施加雷电标记。',
        icon: 'CloudLightning',
        rarity: 'COMMON',
        price: TRINKET_PRICES.COMMON,
        tags: ['ELEMENTAL', 'VOLT']
    },
    'last_stand': {
        id: 'last_stand',
        name: '破釜沉舟',
        description: '当你的生命只剩下一点时，下一个发射轮次获得 40 层连击数。',
        icon: 'FlagTriangleRight',
        rarity: 'COMMON',
        price: TRINKET_PRICES.COMMON,
        tags: ['SURVIVAL', 'COMBO']
    },
    'cursive_script': {
        id: 'cursive_script',
        name: '连笔字',
        description: '弹珠破碎后，获得数量等于该弹珠撞击总次数的连击数。',
        icon: 'Scroll',
        rarity: 'COMMON',
        price: TRINKET_PRICES.COMMON,
        tags: ['COMBO']
    },
    'silver_bracelet': {
        id: 'silver_bracelet',
        name: '白银手镯',
        description: '出售时额外获得 6 金币。',
        icon: 'Circle',
        rarity: 'COMMON',
        price: TRINKET_PRICES.COMMON,
        tags: ['ECONOMY', 'GOLD']
    },
    'score_wall': {
        id: 'score_wall',
        name: '计分墙',
        description: '弹珠每撞击挡板一次，下一个发射轮次获得 3 层连击。',
        icon: 'Activity',
        rarity: 'COMMON',
        price: TRINKET_PRICES.COMMON,
        tags: ['COMBO', 'PADDLE']
    },
    // NEW ARCANE
    'catalyst': {
        id: 'catalyst',
        name: '催化剂',
        description: '幻影弹珠持续时间变为 3 秒。每颗幻影弹珠消失时，获得 4 层连击。',
        icon: 'Sparkles',
        rarity: 'COMMON',
        price: TRINKET_PRICES.COMMON,
        tags: ['ELEMENTAL', 'ARCANE', 'COMBO']
    },
    // NEW MECHANICS (COMMON)
    'focus_bracelet': {
        id: 'focus_bracelet',
        name: '聚能手环',
        description: '每当你获得 12 次连击，获得 1 点聚能。',
        icon: 'Activity',
        rarity: 'COMMON',
        price: TRINKET_PRICES.COMMON,
        tags: ['FOCUS', 'COMBO']
    },
    'element_crystal': {
        id: 'element_crystal',
        name: '元素晶体',
        description: '你的元素弹珠每击破 12 个砖块，获得 1 点聚能。',
        icon: 'Gem',
        rarity: 'COMMON',
        price: TRINKET_PRICES.COMMON,
        tags: ['FOCUS', 'ELEMENTAL']
    },
    'infinite_battery': {
        id: 'infinite_battery',
        name: '无限电池',
        description: '每个发射轮次开始时，你获得 2 点聚能。',
        icon: 'BatteryCharging',
        rarity: 'COMMON',
        price: TRINKET_PRICES.COMMON,
        tags: ['FOCUS']
    },
    'sturdy_bastion': {
        id: 'sturdy_bastion',
        name: '坚固壁垒',
        description: '每个回合开始时，你获得 1 点临时护甲值。',
        icon: 'Shield',
        rarity: 'COMMON',
        price: TRINKET_PRICES.COMMON,
        tags: ['ARMOR', 'SURVIVAL']
    },
    // NEW RHYTHM
    'portable_sampler': {
        id: 'portable_sampler',
        name: '便携采样器',
        description: '开启律动采样。在随机采样窗口内完美击球完成乐谱。乐谱层数越高施加越多音符，满层重置。',
        icon: 'Speaker', // Fallback handled in shop
        rarity: 'COMMON',
        price: TRINKET_PRICES.COMMON,
        tags: ['NOTE', 'SKILL'] // Removed ELEMENTAL
    },
    'tuning_fork': {
        id: 'tuning_fork',
        name: '音叉',
        description: '完成乐谱时，额外施加 1 个音符印记。',
        icon: 'Activity',
        rarity: 'COMMON',
        price: TRINKET_PRICES.COMMON,
        tags: ['NOTE'] // Removed ELEMENTAL
    },

    // --- BLUE (RARE) ---
    'crystal_tower': {
        id: 'crystal_tower',
        name: '水晶塔',
        description: '你需要建造更多的水晶塔。你的弹珠上限 +2。', // Updated Description
        icon: 'Castle',
        rarity: 'RARE',
        price: TRINKET_PRICES.RARE,
        tags: ['BALLS', 'PHYSICS']
    },
    'buffet_basket': {
        id: 'buffet_basket',
        name: '自助餐篮',
        description: '接住新菜肴时，额外获得 [当前对应库存数 x 10] 的分数。混合菜品视为所有种类。',
        icon: 'ShoppingBag',
        rarity: 'RARE',
        price: TRINKET_PRICES.RARE,
        tags: ['MECHANIC', 'SCORING'],
        cookingRelated: true
    },
    'pyromaniac': {
        id: 'pyromaniac',
        name: '纵火狂',
        description: '每有一块点燃的砖块，你的弹珠获得力量+0.5。',
        icon: 'Flame',
        rarity: 'RARE',
        price: TRINKET_PRICES.RARE,
        tags: ['ELEMENTAL', 'FIRE', 'POWER']
    },
    'parting_gift': {
        id: 'parting_gift',
        name: '临别礼物',
        description: '火元素弹珠破碎时，随机给予 5 个砖块两层灼烧。',
        icon: 'Gift',
        rarity: 'RARE',
        price: TRINKET_PRICES.RARE,
        tags: ['ELEMENTAL', 'FIRE']
    },
    'graze': {
        id: 'graze',
        name: '擦弹！',
        description: '极限救球成功时，连击层数增加 20。',
        icon: 'Wind',
        rarity: 'RARE',
        price: TRINKET_PRICES.RARE,
        tags: ['COMBO', 'SKILL']
    },
    'ice_cola': {
        id: 'ice_cola',
        name: '冰可乐',
        description: '击破被冻结的砖块时，获得 +15 连击数。',
        icon: 'CupSoda',
        rarity: 'RARE',
        price: TRINKET_PRICES.RARE,
        tags: ['ELEMENTAL', 'ICE', 'COMBO']
    },
    'acupuncture': {
        id: 'acupuncture',
        name: '针灸',
        description: '弹珠体积缩小 30%，但毒素易伤效果提高 50%。',
        icon: 'Minimize',
        rarity: 'RARE',
        price: TRINKET_PRICES.RARE,
        tags: ['ELEMENTAL', 'POISON', 'PHYSICS']
    },
    'multiplier_poker': {
        id: 'multiplier_poker',
        name: '倍率扑克',
        description: '你获得的基础连击数翻倍。',
        icon: 'Spade',
        rarity: 'RARE',
        price: TRINKET_PRICES.RARE,
        tags: ['COMBO']
    },
    'joker_card': {
        id: 'joker_card',
        name: '小丑牌',
        description: '解锁三个饰品栏，并获得“大麦克香蕉”。',
        icon: 'Smile',
        rarity: 'RARE',
        price: TRINKET_PRICES.RARE,
        tags: ['SPECIAL', 'SLOTS']
    },
    'big_mac_banana': {
        id: 'big_mac_banana',
        name: '大麦克香蕉',
        description: '基础连击数 +15。每回合结束有 1/15 概率出售自己。',
        icon: 'Banana',
        rarity: 'RARE',
        price: 7, 
        tags: ['COMBO', 'ECONOMY']
    },
    'energy_battery': {
        id: 'energy_battery',
        name: '强能电池',
        description: '迸发基础伤害 +10，每层叠加伤害 +5。',
        icon: 'BatteryCharging',
        rarity: 'RARE',
        price: TRINKET_PRICES.RARE,
        tags: ['ELEMENTAL', 'VOLT', 'DAMAGE']
    },
    'brave_game': {
        id: 'brave_game',
        name: '勇敢者游戏',
        description: '所有砖块生命值翻倍，但你的得分也翻倍。',
        icon: 'Sword',
        rarity: 'RARE',
        price: TRINKET_PRICES.RARE,
        tags: ['SCORING']
    },
    'fragile_crystal': {
        id: 'fragile_crystal',
        name: '易碎水晶球',
        description: '你施加的冰冻层数翻倍。',
        icon: 'Gem',
        rarity: 'RARE',
        price: TRINKET_PRICES.RARE,
        tags: ['ELEMENTAL', 'ICE']
    },
    'gold_digger': {
        id: 'gold_digger',
        name: '淘金大户',
        description: '你获得的基础金币 +5。',
        icon: 'Coins',
        rarity: 'RARE',
        price: TRINKET_PRICES.RARE,
        tags: ['ECONOMY', 'GOLD']
    },
    'banker': {
        id: 'banker',
        name: '银行家',
        description: '你获得的利息翻倍。',
        icon: 'Landmark',
        rarity: 'RARE',
        price: TRINKET_PRICES.RARE,
        tags: ['ECONOMY', 'GOLD']
    },
    'a_share': {
        id: 'a_share',
        name: 'A股',
        description: '金币获取量翻倍。两回合后，不再获得利息和奖励金币。',
        icon: 'TrendingUp',
        rarity: 'RARE',
        price: TRINKET_PRICES.RARE,
        tags: ['ECONOMY', 'GOLD']
    },
    'gravity_core': {
        id: 'gravity_core',
        name: '重力核心',
        description: '弹珠获得 +1 质量。每点质量使体积增加 50%。',
        icon: 'Circle',
        rarity: 'RARE',
        price: TRINKET_PRICES.RARE,
        tags: ['PHYSICS']
    },
    'gold_bracelet': {
        id: 'gold_bracelet',
        name: '黄金手镯',
        description: '出售时额外获得 10 金币。',
        icon: 'Circle',
        rarity: 'RARE',
        price: TRINKET_PRICES.RARE,
        tags: ['ECONOMY', 'GOLD']
    },
    'violet': {
        id: 'violet',
        name: '紫罗兰',
        description: '每当你施加中毒时，获得 2 层连击数。',
        icon: 'FlaskRound',
        rarity: 'RARE',
        price: TRINKET_PRICES.RARE,
        tags: ['ELEMENTAL', 'POISON', 'COMBO']
    },
    'lone_wolf': {
        id: 'lone_wolf',
        name: '独狼',
        description: '弹珠上限锁定为1。吸收的属性只能保留一个发射轮次。',
        icon: 'Circle',
        rarity: 'RARE',
        price: TRINKET_PRICES.RARE,
        tags: ['PHYSICS', 'POWER']
    },
    'coward_shield': {
        id: 'coward_shield',
        name: '胆小鬼之盾',
        description: '发射轮次开始时，将额外弹珠转化为临时护甲值（例如3球变为1球+2甲）。',
        icon: 'Shield',
        rarity: 'RARE',
        price: TRINKET_PRICES.RARE,
        tags: ['SURVIVAL', 'ARMOR', 'BALLS']
    },
    'charge_shield': {
        id: 'charge_shield',
        name: '冲锋盾',
        description: '拥有临时护甲时，受伤翻倍。但每损失 1 点护甲，本回合弹珠质量 +5。',
        icon: 'Shield',
        rarity: 'RARE',
        price: TRINKET_PRICES.RARE,
        tags: ['ARMOR', 'PHYSICS', 'RISK']
    },
    // NEW ARCANE
    'shaping_wand': {
        id: 'shaping_wand',
        name: '塑形法棒',
        description: '挡板缩小 30%。将接触到的幻影弹珠变为普通物理弹珠。',
        icon: 'Sparkles',
        rarity: 'RARE',
        price: TRINKET_PRICES.RARE,
        tags: ['ELEMENTAL', 'ARCANE', 'PADDLE']
    },
    // NEW MECHANICS (RARE)
    'thunder_bullet': {
        id: 'thunder_bullet',
        name: '雷霆子弹',
        description: '聚能3：你的弹珠获得雷电元素和火焰元素，持续一个发射轮次。',
        icon: 'Zap',
        rarity: 'RARE',
        price: TRINKET_PRICES.RARE,
        tags: ['FOCUS', 'ELEMENTAL'],
        focusCost: 3
    },
    'convex_lens': {
        id: 'convex_lens',
        name: '凸透镜',
        description: '聚能X：消耗任意聚能皆可激活，当你获得连击时，获得的连击数+(X/4)，持续一个发射轮次。',
        icon: 'Circle',
        rarity: 'RARE',
        price: TRINKET_PRICES.RARE,
        tags: ['FOCUS', 'COMBO'],
        focusCost: 0 // Variable
    },
    'lightsaber': {
        id: 'lightsaber',
        name: '光剑',
        description: '聚能6：你的弹珠会立刻摧毁触碰到的第一个砖块，持续一个回合(Stage)。',
        icon: 'Sword',
        rarity: 'RARE',
        price: TRINKET_PRICES.RARE,
        tags: ['FOCUS', 'DAMAGE'],
        focusCost: 6
    },
    'spiked_shield': {
        id: 'spiked_shield',
        name: '棘甲盾',
        description: '你每拥有 1 点临时护甲值，弹珠质量增加 1 点。',
        icon: 'Shield',
        rarity: 'RARE',
        price: TRINKET_PRICES.RARE,
        tags: ['ARMOR', 'PHYSICS']
    },
    'explosive_fireball': {
        id: 'explosive_fireball',
        name: '爆燃火球',
        description: '聚能4：你的下一次发射获得爆破弹珠的效果。',
        icon: 'Flame',
        rarity: 'RARE',
        price: TRINKET_PRICES.RARE,
        tags: ['FOCUS', 'FIRE'],
        focusCost: 4
    },
    'ball_lightning': {
        id: 'ball_lightning',
        name: '球状闪电',
        description: '击破雷电标记砖块时，不再造成伤害，改为对 3x3 范围施加雷电标记。',
        icon: 'CloudLightning',
        rarity: 'RARE', 
        price: TRINKET_PRICES.RARE,
        tags: ['ELEMENTAL', 'VOLT']
    },
    // NEW RHYTHM
    'speed_bump': {
        id: 'speed_bump',
        name: '减速带',
        description: '采样窗口持续时间翻倍。',
        icon: 'Minus',
        rarity: 'RARE',
        price: TRINKET_PRICES.RARE,
        tags: ['NOTE', 'SKILL']
    },
    'sonic_boom': {
        id: 'sonic_boom',
        name: '音爆',
        description: '快速双击屏幕：引爆所有音符印记，对周围 3x3 造成动能伤害。',
        icon: 'Volume2',
        rarity: 'RARE',
        price: TRINKET_PRICES.RARE,
        tags: ['NOTE', 'DAMAGE', 'SPECIAL']
    },
    'improvisation': {
        id: 'improvisation',
        name: '即兴发挥',
        description: '当挡板静止且弹珠在飞行时，每 1 秒获得一格乐谱充能。',
        icon: 'Music',
        rarity: 'RARE',
        price: TRINKET_PRICES.RARE,
        tags: ['NOTE', 'SKILL']
    },
    // EXPANSION V4.3
    'fortissimo': {
        id: 'fortissimo',
        name: '强音',
        description: '聚能6：随机施加两个音符印记。',
        icon: 'CloudLightning', // Using generic for Music
        rarity: 'RARE',
        price: TRINKET_PRICES.RARE,
        tags: ['FOCUS', 'NOTE'],
        focusCost: 6
    },

    // --- PURPLE (EPIC) ---
    'ice_cream': {
        id: 'ice_cream',
        name: '冰淇淋',
        description: '来自一座高台的奇怪遗物。回合结束时，未使用的【聚能】不会清零，而是保留到下一回合。', // Updated Description
        icon: 'IceCream',
        rarity: 'EPIC',
        price: TRINKET_PRICES.EPIC,
        tags: ['FOCUS', 'ECONOMY']
    },
    'refrigerator': {
        id: 'refrigerator',
        name: '冰箱',
        description: '冷品掉落数量翻倍。你持有的所有菜品都视为冷品（可享受冷品精通加成）。',
        icon: 'Snowflake',
        rarity: 'EPIC',
        price: TRINKET_PRICES.EPIC,
        tags: ['MECHANIC', 'ICE', 'SCORING'],
        cookingRelated: true
    },
    'fire_scarf': {
        id: 'fire_scarf',
        name: '火焰围巾',
        description: '被点燃伤害击破的砖块爆炸，对一个相邻的砖块造成一次动能伤害并施加点燃。',
        icon: 'WrapText',
        rarity: 'EPIC',
        price: TRINKET_PRICES.EPIC,
        tags: ['ELEMENTAL', 'FIRE', 'AOE']
    },
    'ice_axe': {
        id: 'ice_axe',
        name: '破冰斧',
        description: '对冻结砖块伤害翻倍，对未冻结砖块伤害减半。',
        icon: 'Axe',
        rarity: 'EPIC',
        price: TRINKET_PRICES.EPIC,
        tags: ['ELEMENTAL', 'ICE', 'DAMAGE']
    },
    'liquid_nitrogen': {
        id: 'liquid_nitrogen',
        name: '液氮',
        description: '游戏开始时，对第一层和最后一层砖块施加 6 层冻结。',
        icon: 'FlaskRound',
        rarity: 'EPIC',
        price: TRINKET_PRICES.EPIC,
        tags: ['ELEMENTAL', 'ICE']
    },
    'poison_pocket': {
        id: 'poison_pocket',
        name: '毒口袋',
        description: '你施加的毒层数翻倍。',
        icon: 'ShoppingBag',
        rarity: 'EPIC',
        price: TRINKET_PRICES.EPIC,
        tags: ['ELEMENTAL', 'POISON']
    },
    'chain_lightning': {
        id: 'chain_lightning',
        name: '连锁闪电',
        description: '你的雷电迸发效果会触发两次。',
        icon: 'Repeat',
        rarity: 'EPIC',
        price: TRINKET_PRICES.EPIC,
        tags: ['ELEMENTAL', 'VOLT']
    },
    'fire_thunder': {
        id: 'fire_thunder',
        name: '火雷霆',
        description: '迸发效果触发时，对周围 3x3 范围施加灼伤。',
        icon: 'FlameKindling',
        rarity: 'EPIC',
        price: TRINKET_PRICES.EPIC,
        tags: ['ELEMENTAL', 'VOLT', 'FIRE']
    },
    'coin_blast': {
        id: 'coin_blast',
        name: '金币爆破',
        description: '持有金币数量的一半增加到基础连击数上。',
        icon: 'Banknote',
        rarity: 'EPIC',
        price: TRINKET_PRICES.EPIC,
        tags: ['ECONOMY', 'COMBO']
    },
    'cognitive_bias': {
        id: 'cognitive_bias',
        name: '认知偏差',
        description: '获得连击时 +6。每个发射轮次 -2，下个回合重置。',
        icon: 'Zap',
        rarity: 'EPIC',
        price: TRINKET_PRICES.EPIC,
        tags: ['COMBO']
    },
    'moon_bracelet': {
        id: 'moon_bracelet',
        name: '月亮手镯',
        description: '出售时，下回合基础连击数 +40。',
        icon: 'Circle',
        rarity: 'EPIC',
        price: TRINKET_PRICES.EPIC,
        tags: ['ECONOMY', 'COMBO']
    },
    'kaleidoscope': {
        id: 'kaleidoscope',
        name: '万花筒',
        description: '每击破 8 个中毒砖块，在挡板生成一颗随机元素弹珠。',
        icon: 'Atom',
        rarity: 'EPIC',
        price: TRINKET_PRICES.EPIC,
        tags: ['ELEMENTAL', 'POISON', 'RNG']
    },
    // NEW ARCANE
    'mana_storm': {
        id: 'mana_storm',
        name: '法力风暴',
        description: '每当你失去 15 个幻影弹珠时，在你的挡板上添加一个新的奥术弹珠。',
        icon: 'CloudLightning',
        rarity: 'EPIC',
        price: TRINKET_PRICES.EPIC,
        tags: ['ELEMENTAL', 'ARCANE']
    },
    // NEW MECHANICS (EPIC)
    'split_primal_light': {
        id: 'split_primal_light',
        name: '分裂原光',
        description: '聚能6：你获得 3 颗不同元素的弹珠，持续一个发射轮次。',
        icon: 'Atom',
        rarity: 'EPIC',
        price: TRINKET_PRICES.EPIC,
        tags: ['FOCUS', 'ELEMENTAL'],
        focusCost: 6
    },
    // NEW RHYTHM
    'combo_beat': {
        id: 'combo_beat',
        name: '连击节拍',
        description: '每施加一个音符印记，本回合击打砖块获得的基础连击数 +1。',
        icon: 'Activity',
        rarity: 'EPIC',
        price: TRINKET_PRICES.EPIC,
        tags: ['NOTE', 'COMBO']
    },
    // EXPANSION V4.3
    'voice_of_thunder': {
        id: 'voice_of_thunder',
        name: '雷暴之声',
        description: '你施加音符印记的同时，也会施加雷电标记。',
        icon: 'CloudLightning',
        rarity: 'EPIC',
        price: TRINKET_PRICES.EPIC,
        tags: ['NOTE', 'ELEMENTAL', 'VOLT']
    },
    // EXPANSION V4.5 (New Request)
    'superconductor': {
        id: 'superconductor',
        name: '超导线圈',
        description: '冰冻状态下的砖块被视为“绝缘失效”。对冰冻砖块施加雷电标记时，会直接触发一次雷电迸发，且不消耗标记。',
        icon: 'Zap',
        rarity: 'EPIC',
        price: TRINKET_PRICES.EPIC,
        tags: ['ELEMENTAL', 'ICE', 'VOLT']
    },
    'heavy_shackles': {
        id: 'heavy_shackles',
        name: '沉重的镣铐',
        description: '挡板移动速度降低 50%，但挡板力量翻倍。',
        icon: 'Anchor', // Anchor icon represents weight/shackle
        rarity: 'EPIC',
        price: TRINKET_PRICES.EPIC,
        tags: ['PADDLE', 'POWER', 'RISK']
    },

    // --- ORANGE (LEGENDARY) - WAS RED ---
    'golden_spatula': {
        id: 'golden_spatula',
        name: '金铲铲',
        description: '每发射轮次开始，消耗所有品种菜肴各 5 个。若成功，触发全屏元素风暴。',
        icon: 'Utensils',
        rarity: 'LEGENDARY',
        price: TRINKET_PRICES.LEGENDARY,
        tags: ['MECHANIC', 'ORANGE', 'AOE', 'ELEMENTAL'],
        cookingRelated: true
    },
    'phantom_troupe': {
        id: 'phantom_troupe',
        name: '幻影旅团',
        description: '你获得的幻影弹珠数量翻倍。',
        icon: 'Sparkles',
        rarity: 'LEGENDARY',
        price: TRINKET_PRICES.LEGENDARY,
        tags: ['ELEMENTAL', 'ARCANE', 'ORANGE']
    },
    'elemental_mutator': {
        id: 'elemental_mutator',
        name: '元素异变器',
        description: '你的弹珠每碰撞一次，便变化成随机元素的弹珠。',
        icon: 'Atom',
        rarity: 'LEGENDARY',
        price: TRINKET_PRICES.LEGENDARY,
        tags: ['ELEMENTAL', 'ORANGE', 'RNG']
    },
    'progenitor_virus': {
        id: 'progenitor_virus',
        name: '原体病毒',
        description: '毒素每 1 秒向周围扩散，感染者也会继续传播。',
        icon: 'Biohazard',
        rarity: 'LEGENDARY',
        price: TRINKET_PRICES.LEGENDARY,
        tags: ['ELEMENTAL', 'ORANGE', 'POISON', 'AOE']
    },
    'force_of_thousand': {
        id: 'force_of_thousand',
        name: '万钧之力',
        description: '基础连击数等于本局游戏施加的所有迸发标记数。',
        icon: 'Weight',
        rarity: 'LEGENDARY',
        price: TRINKET_PRICES.LEGENDARY,
        tags: ['ELEMENTAL', 'ORANGE', 'VOLT', 'COMBO']
    },
    'eternal_fire': {
        id: 'eternal_fire',
        name: '永恒之火',
        description: '灼烧永不消失，且每 2 秒随机扩散至一个相邻砖块。',
        icon: 'Orbit',
        rarity: 'LEGENDARY',
        price: TRINKET_PRICES.LEGENDARY,
        tags: ['ELEMENTAL', 'ORANGE', 'FIRE', 'AOE']
    },
    'demon_pact': {
        id: 'demon_pact',
        name: '恶魔契约',
        description: '最大HP减半，获得金币减半，所有获得的连击数翻倍。',
        icon: 'Skull',
        rarity: 'LEGENDARY',
        price: TRINKET_PRICES.LEGENDARY,
        tags: ['ORANGE', 'COMBO', 'SURVIVAL']
    },
    'cheater': {
        id: 'cheater',
        name: '老千',
        description: '基础连击数作用于所有发射轮次（不仅仅是回合首发）。',
        icon: 'Spade',
        rarity: 'LEGENDARY',
        price: TRINKET_PRICES.LEGENDARY,
        tags: ['ORANGE', 'COMBO']
    },
    'divinity': {
        id: 'divinity',
        name: '神格',
        description: 'MaxHP=1，无法获得护甲。连击获取和伤害翻 3 倍。',
        icon: 'Orbit',
        rarity: 'LEGENDARY',
        price: TRINKET_PRICES.LEGENDARY,
        tags: ['ORANGE', 'COMBO', 'SURVIVAL', 'DAMAGE']
    },
    'sun_bracelet': {
        id: 'sun_bracelet',
        name: '太阳手镯',
        description: '出售时，下回合总得分翻倍。',
        icon: 'Circle',
        rarity: 'LEGENDARY',
        price: TRINKET_PRICES.LEGENDARY,
        tags: ['ORANGE', 'ECONOMY', 'SCORING']
    },
    // NEW ARCANE
    'creation_power': {
        id: 'creation_power',
        name: '创世之力',
        description: '你的幻影弹珠会随机获得火焰，寒冰，剧毒和雷电元素，不可叠加。',
        icon: 'Orbit',
        rarity: 'LEGENDARY',
        price: TRINKET_PRICES.LEGENDARY,
        tags: ['ELEMENTAL', 'ARCANE', 'ORANGE']
    },
    // NEW MECHANICS (LEGENDARY)
    'element_storm': {
        id: 'element_storm',
        name: '元素风暴',
        description: '聚能12：为当前所有的砖块施加随机的元素印记，这个效果每 6 秒会重复一次，持续一个回合(Stage)。',
        icon: 'Zap',
        rarity: 'LEGENDARY',
        price: TRINKET_PRICES.LEGENDARY,
        tags: ['FOCUS', 'ELEMENTAL', 'ORANGE'],
        focusCost: 12
    },
    'unbeatable_shield': {
        id: 'unbeatable_shield',
        name: '不败之盾',
        description: '如果你的生命值将要归零，立刻获得 1 点临时护甲抵抗死亡。每局限 3 次。耗尽后变为破败之盾。',
        icon: 'Shield',
        rarity: 'LEGENDARY',
        price: TRINKET_PRICES.LEGENDARY,
        tags: ['ARMOR', 'SURVIVAL', 'ORANGE']
    },
    // NEW RHYTHM
    'grand_movement': {
        id: 'grand_movement',
        name: '华丽乐章',
        description: '发射结束时收集所有音符印记。根据数量获得连击、金币、质量、全元素属性等终结技效果。',
        icon: 'Music',
        rarity: 'LEGENDARY',
        price: TRINKET_PRICES.LEGENDARY,
        tags: ['NOTE', 'ORANGE', 'SPECIAL']
    },
    // EXPANSION V4.3
    'garage_band': {
        id: 'garage_band',
        name: '库乐队',
        description: '解锁3个饰品栏，然后随机获得三个普通饰品。',
        icon: 'Speaker', 
        rarity: 'LEGENDARY',
        price: TRINKET_PRICES.LEGENDARY,
        tags: ['ORANGE', 'SLOTS', 'RNG', 'NOTE']
    },
    
    // NEW: IRON WOK
    'iron_wok': {
        id: 'iron_wok',
        name: '挡板锅',
        description: '启用【热锅】物理：挡板变为凹面，弹珠会短暂吸附并可甩出（增加离心速度）。\n启用【火核】系统：弹珠随撞击升温，高温造成暴击与穿透。\n启用【烹饪】系统：击破砖块掉落菜肴，接住得分并增加连击。',
        icon: 'Utensils', // UPDATED ICON
        rarity: 'LEGENDARY',
        price: TRINKET_PRICES.LEGENDARY,
        tags: ['ORANGE', 'PHYSICS', 'SPECIAL', 'MECHANIC'],
        cookingRelated: true
    },
    
    'broken_shield': {
        id: 'broken_shield',
        name: '破败之盾',
        description: '没有任何效果。出售也不会获得金币。',
        icon: 'Shield',
        rarity: 'HIDDEN',
        price: 0,
        tags: ['RED'] // Non-purchasable stays Red
    },

    // --- HIDDEN (Non-Shop) ---
    'omni_thunder': {
        id: 'omni_thunder',
        name: '万界雷',
        description: '你的弹珠获得所有元素且施加元素层数翻倍。',
        icon: 'Orbit',
        rarity: 'HIDDEN',
        price: 0,
        tags: ['ELEMENTAL', 'HIDDEN', 'RED']
    },
    'galaxy_bracelet': {
        id: 'galaxy_bracelet',
        name: '银河手镯',
        description: '持有银金日月四手镯时自动合成。出售获得500金币，永久+50基础连击，+50%伤害。',
        icon: 'Orbit',
        rarity: 'HIDDEN',
        price: 0,
        tags: ['HIDDEN', 'RED']
    }
};
