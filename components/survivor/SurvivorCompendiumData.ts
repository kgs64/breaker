
import { COLORS } from '../../constants';
import { CompendiumEntry } from '../../entities/CompendiumData';

export const SURVIVOR_BRICK_DATA: CompendiumEntry[] = [
    {
        id: 'IRON',
        name: '防爆板 // IRON',
        description: '【暴徒】极其顽固。它们飞速俯冲并在中场停顿，故意挡住你的去路。',
        stats: { '硬度': '爆表', '俯冲速度': '0.3+', '策略': '中场碰瓷' },
        color: COLORS.brickIron,
        tags: ['THUG', 'BLOCKER']
    },
    {
        id: 'BLACK_HOLE',
        name: '奇点疙瘩 // VOID',
        description: '【异变】屏幕中央冒出来的引力怪胎，会吞噬你的注意力。',
        stats: { '血量': '极高', '引力': '狂乱', '效果': '重力阱' },
        color: COLORS.brickBlackHole,
        tags: ['MUTATION', 'VOID']
    },
    {
        id: 'SURVIVOR_EXPLOSIVE',
        name: '红温炸弹 // BOOM',
        description: '【异变】爆炸砖块的野蛮版。要是让它摸到底线，你的血条会瞬间蒸发。',
        stats: { '脆弱度': '高', '溅射': '全屏', '底线伤害': '-2 HP' },
        color: COLORS.brickSurvivorExplosive,
        tags: ['MUTATION', 'AOE']
    },
    {
        id: 'SURVIVOR_ELITE',
        name: '巨型铁桶 // TITAN',
        description: '【暴徒】这些巨物占地极大，慢慢悠悠地挤向你，试图把你彻底压扁。',
        stats: { '吨位': '2x2', '下沉': '0.05', '威胁': '压路机' },
        color: '#f59e0b',
        tags: ['THUG', 'GIANT']
    },
    {
        id: 'SURVIVOR_WARSHIP',
        name: '空袭航母 // ACE',
        description: '【暴徒】会制造麻烦的飞船。它们周期性地喷射飞弹，击落它们能换取巨额赏金。',
        stats: { '威胁': '空中打击', '战利品': 'XP++' },
        color: '#1e40af',
        tags: ['THUG', 'AERIAL']
    }
];

export const SURVIVOR_SYSTEM_DATA: CompendiumEntry[] = [
    {
        id: 'TALENT_INERTIA',
        name: '惯性驱动协议',
        description: '【基因突变】基于飞行时间的爆发系统。只要不回头，力量就会一直涨！',
        stats: { 
            '核心机制': '飞行积攒 (+1-2/s)', 
            '支线 A': '力量聚集 (死后传承 100-200%)',
            '支线 B': '赋能星 (力量转体型/质量)',
            '终极': '终焉奇点 (碰撞AOE)'
        },
        tags: ['MUTATION', 'RIOT', 'OFFENSIVE']
    },
    {
        id: 'TALENT_SENTRY',
        name: '哨兵协议',
        description: '【基因突变】基于自动火力的压制系统。安装自动哨兵炮进行火力覆盖，甚至召唤天基打击。',
        stats: { 
            '核心机制': '肩炮模组 (自动射击)', 
            '支线 A': '扩容弹仓 (双持/射速UP)',
            '支线 B': '穿透激光 (群体穿透)',
            '支线 C': '纳米维修 (击杀产甲)',
            '终极': '天基动能炮 (全屏定点爆破)'
        },
        tags: ['MUTATION', 'RIOT', 'OFFENSIVE', 'TECH']
    },
    {
        id: 'TALENT_SWARM',
        name: '虫群协议',
        description: '【基因突变】非元素的寄生系统。通过感染砖块来实现资源循环与自我进化。',
        stats: { 
            '核心机制': '母巢之心 (寄生标记)', 
            '支线 A': '孵化虫卵 (亡语产子)',
            '支线 B': '养分汲取 (HP回溯)',
            '支线 C': '虫群护卫 (受甲反击)',
            '终极': '适者生存 (吞噬进化)'
        },
        tags: ['MUTATION', 'RIOT', 'ORGANIC', 'EVOLUTION']
    },
    {
        id: 'TALENT_CACHE',
        name: '数据增殖协议',
        description: '【基因突变】专注于成长的协议。通过囤积点数来换取被动属性，或者追求无限的随机突变。',
        stats: { 
            '核心机制': '数据窃取 (1-2%/s 挂机经验)', 
            '支线 A': '深层挖掘 (0.5-1.5%/击破 额外经验)',
            '支线 B': '经验聚集 (未用点数转属性)',
            '终极': '疯狂突变 (+1质量/+1速度/+2力量)'
        },
        tags: ['MUTATION', 'RIOT', 'UTILITY']
    },
    {
        id: 'TALENT_ARMOR',
        name: '拦截壁垒协议',
        description: '【基因突变】在敌人的尸体上建立防御。杀得越多，盾越厚；盾越厚，反击越猛。',
        stats: { 
            '核心机制': '动态缓存 (20击杀领奖)', 
            '支线 A': '棘刺模块 (受击反弹 200-300%)',
            '支线 B': '能量回收 (损耗补偿)',
            '终极': '活体护甲 (自愈+共生弹珠)'
        },
        tags: ['MUTATION', 'RIOT', 'DEFENSIVE']
    },
    {
        id: 'TALENT_FLESH',
        name: '血肉代偿协议',
        description: '【基因突变】高风险高回报的狂战士体系。通过卖血换取伤害，或在死亡边缘反复横跳。',
        stats: { 
            '核心机制': '肾上腺素 (低血增伤)', 
            '支线 A': '痛苦回响 (受伤全屏反击)',
            '支线 B': '鲜血渴望 (击杀回血)',
            '终极': '死神赌局 (1HP锁定+无限护甲潜力)'
        },
        tags: ['MUTATION', 'RIOT', 'BERSERK']
    },
    {
        id: 'TALENT_PYRO',
        name: '烈火焚天协议',
        description: '【基因突变】操控烈焰的特殊协议。专注于高频燃烧、动态质量或防守反击。与[寒冰/雷霆]互斥。',
        stats: { 
            '核心机制': '烈火元素 (3%/s 灼烧)', 
            '支线 A': '闪焰强袭 (5次/s 高频点燃)',
            '支线 B': '火核冲击 (燃烧增加质量)',
            '支线 C': '火焰屏障 (火墙+回甲)',
            '终极': '烈日灼心 (全屏喷射+击退)'
        },
        tags: ['MUTATION', 'RIOT', 'ELEMENTAL', 'FIRE']
    },
    {
        id: 'TALENT_ICE',
        name: '寒冰纪元协议',
        description: '【基因突变】操控极寒的特殊协议。专注于控制、削血或投射物攻击。与[烈火/雷霆]互斥。',
        stats: { 
            '核心机制': '寒冰元素 (50% 减速)', 
            '支线 A': '急速冻结 (HP削减/强减速)',
            '支线 B': '寒冰爆破 (冻结扩散)',
            '支线 C': '冰锥术 (穿透冰层)',
            '终极': '暴雪 (全屏冻结+500%伤害)'
        },
        tags: ['MUTATION', 'RIOT', 'ELEMENTAL', 'ICE']
    },
    {
        id: 'TALENT_VOLT',
        name: '雷霆超载协议',
        description: '【基因突变】操控雷电的特殊协议。专注于连锁、爆发或速度。与[烈火/寒冰]互斥。',
        stats: { 
            '核心机制': '雷电元素 (Burst 爆发)', 
            '支线 A': '连锁闪电 (扩散传导)', 
            '支线 B': '动能过载 (速度/伤害加成)',
            '支线 C': '磁暴线圈 (自动炮台)',
            '终极': '雷神之锤 (永久感电+光环)'
        },
        tags: ['MUTATION', 'RIOT', 'ELEMENTAL', 'VOLT']
    },
    {
        id: 'TALENT_POISON',
        name: '剧毒腐蚀协议',
        description: '【基因突变】操控剧毒的特殊协议。专注于DoT、扩散或炼金。与[烈火/寒冰/雷霆]互斥。',
        stats: { 
            '核心机制': '剧毒元素 (易伤 Max 10)', 
            '支线 A': '深度溃烂 (%生命流失)', 
            '支线 B': '病毒爆发 (亡语扩散)', 
            '支线 C': '炼金转化 (击杀产球)',
            '终极': '生化危机 (全屏引爆+毒云)'
        },
        tags: ['MUTATION', 'RIOT', 'ELEMENTAL', 'POISON']
    },
    {
        id: 'GROWTH_CURVE',
        name: '疯狂曲线',
        description: '时间越久，它们就越疯。在这个世界里，温和就是死罪。',
        stats: { 
            'HP 暴走': '+30% / 2min', 
            '密度狂热': '+20% / 2min',
            '下沉提速': '+5% / 2min'
        },
        tags: ['WILD', 'MATH', 'DANGER']
    }
];
