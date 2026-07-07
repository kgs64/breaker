
import { COLORS } from '../constants';

export interface CompendiumEntry {
    id: string;
    name: string;
    description: string;
    stats?: Record<string, string | number>;
    color?: string;
    tags?: string[];
}

export const BRICK_DATA: CompendiumEntry[] = [
    {
        id: 'NORMAL',
        name: '标准模组',
        description: '基础的建筑单元。没有特殊能力。',
        stats: { '基础生命': 45, '击破得分': 50 },
        color: COLORS.brickNormal
    },
    {
        id: 'HARD',
        name: '硬化装甲',
        description: '经过强化的防御单元，需要多次撞击。',
        stats: { '基础生命': 80, '抗性': '无' },
        color: COLORS.brickHard
    },
    {
        id: 'EXPLOSIVE',
        name: '不稳定核心',
        description: '内部极不稳定的砖块，击破时造成范围爆炸伤害。',
        stats: { '基础生命': 45, '效果': '范围伤害' },
        color: COLORS.brickExplosive
    },
    {
        id: 'MULTIBALL',
        name: '多重球',
        description: '击破后释放两颗额外的物理弹珠。',
        stats: { '基础生命': 45, '效果': '+2 弹珠' },
        color: '#3b82f6'
    },
    {
        id: 'HEALER_DRONE',
        name: '维修无人机',
        description: '周期性修复周围受损的砖块。',
        stats: { '基础生命': 55, '修复': '20 HP/5s' },
        color: COLORS.brickHealerDrone
    },
    {
        id: 'REPULSOR',
        name: '斥力护盾',
        description: '生成强力排斥场。完全免疫低伤害的撞击。',
        stats: { '基础生命': 50, '阈值': '>30 伤害' },
        color: COLORS.brickRepulsor
    },
    {
        id: 'HIVE_CORE',
        name: '感染源',
        description: '生态威胁的核心。免疫暴击，极其坚固。',
        stats: { '基础生命': 140, '特性': '暴击免疫' },
        color: COLORS.brickHive
    },
    {
        id: 'BARRIER',
        name: '屏障墙',
        description: '坚固的结构，用于限制区域。',
        stats: { '基础生命': 2000 },
        color: COLORS.brickBarrier
    },
    {
        id: 'FRACTURE_PARENT',
        name: '碎裂砖块',
        description: '本体血量低，但被击破后会产生三个高生命值的小砖块。',
        stats: { '基础生命': 35, '亡语': '生成3碎片' },
        color: COLORS.brickFracture
    },
    {
        id: 'COMBO_BONUS',
        name: '连击砖',
        description: '击破后获得 20 层连击。',
        stats: { '基础生命': 50, '效果': '+20 连击' },
        color: COLORS.brickCombo
    },
    {
        id: 'SHIELDED',
        name: '护盾砖',
        description: '抵消第一次受到的撞击伤害。',
        stats: { '基础生命': 100, '护盾': '1次免疫' },
        color: COLORS.brickShield
    },
    {
        id: 'INSULATED',
        name: '绝缘砖',
        description: '免疫雷电迸发和标记。',
        stats: { '基础生命': 80, '免疫': '雷电' },
        color: COLORS.brickInsulated
    },
    {
        id: 'ICE_BLOCK',
        name: '冰块砖',
        description: '免疫冰冻。受火焰弹珠碰撞效果翻倍。',
        stats: { '基础生命': 80, '免疫': '冰冻', '弱点': '火焰 x2' },
        color: COLORS.brickIceBlock
    },
    {
        id: 'SHIFTER',
        name: '游走砖块',
        description: '会左右移动的特殊砖块，难以瞄准。',
        stats: { '基础生命': 70, '特性': '横向移动' },
        color: COLORS.brickShifter
    },
    {
        id: 'FACTORY',
        name: '生产工厂',
        description: '每5秒生产一个低质量的垃圾砖块。',
        stats: { '基础生命': 120, '效果': '产出废料' },
        color: COLORS.brickFactory
    },
    {
        id: 'JUNK',
        name: '工业废料',
        description: '生产工厂的副产物。高分但具有坠落危险，触底扣血。',
        stats: { '基础生命': 20, '得分': 500, '威胁': '坠落伤害' },
        color: '#000000'
    },
    {
        id: 'ACCELERATOR',
        name: '加速器',
        description: '弹珠经过时速度大幅提升。',
        stats: { '基础生命': 50, '效果': '速度爆发' },
        color: COLORS.brickAccelerator
    },

    // BOSS BRICKS
    {
        id: 'LOCKDOWN',
        name: '封锁砖',
        description: '高威胁目标。每一块封锁砖禁用两个饰品能力。',
        stats: { '基础生命': 170, '效果': '禁用2饰品' },
        color: COLORS.brickLockdown
    },
    {
        id: 'DOOM',
        name: '毁灭砖',
        description: '极度危险。被击破后直接扣除玩家生命值。',
        stats: { '基础生命': 30, '亡语': '-1 玩家HP' },
        color: COLORS.brickDoom
    },
    {
        id: 'DEMON',
        name: '恶魔砖',
        description: '被击中后减少 20 层连击数。',
        stats: { '基础生命': 140, '受击': '-20 连击' },
        color: COLORS.brickDemon
    },
    {
        id: 'ZOMBIE',
        name: '丧尸砖',
        description: '可得分数减半。每 10 秒感染一个相邻砖块。',
        stats: { '基础生命': 120, '得分': '50%', '扩撒': '10s' },
        color: COLORS.brickZombie
    },
    {
        id: 'RAINBOW',
        name: '彩虹砖',
        description: '免疫一切元素能力。',
        stats: { '基础生命': 80, '特性': '元素免疫' },
        color: COLORS.brickRainbow
    },
    {
        id: 'FORTRESS',
        name: '堡垒砖',
        description: '被击破后前方生成三块小砖块保护后方。',
        stats: { '基础生命': 200, '亡语': '生成3前卫' },
        color: COLORS.brickFortress
    }
];

export const MECHANIC_DATA: CompendiumEntry[] = [
    {
        id: 'GAME_TERMS',
        name: '游戏术语定义',
        description: '一局游戏分为5层(Tier)，每一层有3回合(Stage)。一个回合里每次弹珠发射被称为发射轮次(Launch)。',
        stats: { '结构': '局 > 层 > 回合 > 发射' },
        tags: ['CORE', 'RULES']
    },
    {
        id: 'COMBO',
        name: '连击系统',
        description: '连续击中增加倍率。2.5秒未命中中断。基础连击数：仅作用于一个回合的第一个发射轮次。',
        stats: { '成长': '+0.1x / 击', '基础值': '仅限首发' },
        tags: ['SCORING']
    },
    {
        id: 'KINETIC',
        name: '动能伤害公式',
        description: '伤害基于物理公式计算。',
        stats: { 
            '公式': '(力量 + 质量*5) * (速度/5)',
            '基础伤害': '~20'
        },
        tags: ['CORE']
    },
    {
        id: 'OVERKILL',
        name: '伤害溢出',
        description: '当造成的伤害高于砖块剩余生命值时，溢出部分转化为1.7倍得分。',
        stats: { '倍率': '1.7x' },
        tags: ['SCORING']
    },
    {
        id: 'TEMP_ARMOR',
        name: '临时护甲',
        description: '在一个回合(Stage)中获得的护甲值。优先于永久护甲和生命值被消耗。回合结束时清零。',
        stats: { '上限': '5 (3个槽)', '优先级': '最高' },
        tags: ['SURVIVAL', 'NEW']
    },
    {
        id: 'FOCUS',
        name: '聚能机制',
        description: '在回合(Stage)内积累的能量。激活时消耗所有点数来触发聚能饰品的效果。发射后无法激活。',
        stats: { '限制': '无', '重置': '关卡结束' },
        tags: ['ENERGY', 'NEW']
    },
    {
        id: 'FIRE',
        name: '元素：火',
        description: '可叠加的点燃。每一层点燃使砖块每次受到 5% 最大生命值伤害。',
        stats: { '伤害': '5% MaxHP / 层', '持续': '3s' },
        tags: ['ELEMENT']
    },
    {
        id: 'ICE',
        name: '元素：冰',
        description: '冻结目标。每层冻结永久减少砖块 10% 最大生命值。',
        stats: { '效果': '-10% MaxHP / 层' },
        tags: ['ELEMENT']
    },
    {
        id: 'VOLT',
        name: '元素：雷',
        description: '标记目标。当任意雷元素弹珠破碎时，引爆所有标记。',
        stats: { '伤害': '20 + 10 * 标记数' },
        tags: ['ELEMENT']
    },
    {
        id: 'POISON',
        name: '元素：毒',
        description: '腐蚀目标。每层中毒使砖块受到 30% 额外伤害。',
        stats: { '伤害修正': '+30% / 层' },
        tags: ['ELEMENT']
    },
    {
        id: 'ARCANE',
        name: '元素：奥术',
        description: '塑能印记。攻击施加印记，印记被击破后生成幻影弹珠。',
        stats: { '效果': '生成幻影球' },
        tags: ['ELEMENT']
    },
    {
        id: 'NOTE',
        name: '机制：音符',
        description: '标记目标。被击破时，将印记转移至另一个随机砖块。',
        stats: { '效果': '死后转移' },
        tags: ['MECHANIC', 'NOTE']
    },
    {
        id: 'RHYTHM',
        name: '律动采样',
        description: '持有【便携采样器】开启。在随机的采样窗口期击球完成乐谱。乐谱槽上限为5个。',
        stats: { '触发': '完美击球', '最大': '5 拍' },
        tags: ['MECHANIC', 'NEW']
    },
    {
        id: 'COOKING',
        name: '机制：烹饪',
        description: '持有【挡板锅】开启。击破砖块时掉落菜肴，接住可累计菜品数并得分。',
        stats: { '品类': '烧烤/冷品/黑暗/爆炒/预制/混乱', '奖励': '数量++/得分' },
        tags: ['MECHANIC', 'NEW']
    }
];
