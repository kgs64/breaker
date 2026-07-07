

export interface ChallengeModifier {
    id: string;
    name: string;
    description: string;
    tier: number; // 1-7
    color: string;
}

export const CHALLENGE_MODIFIERS: ChallengeModifier[] = [
    {
        id: 'CHALLENGE_BASELINE',
        name: '畸变一：常数',
        description: '标准世界线。无任何异常参数。',
        tier: 1,
        color: '#ffffff'
    },
    {
        id: 'CHALLENGE_HP_UP',
        name: '畸变二：硬化',
        description: '所有砖块结构强度提升 20%。',
        tier: 2,
        color: '#86efac' // Green-300
    },
    {
        id: 'CHALLENGE_SCORE_UP',
        name: '畸变三：通胀',
        description: '过关所需的目标分数提升 30%。',
        tier: 3,
        color: '#fde047' // Yellow-300
    },
    {
        id: 'CHALLENGE_PRICE_UP',
        name: '畸变四：垄断',
        description: '黑市商店的所有价格上涨 20%。',
        tier: 4,
        color: '#fbbf24' // Amber-400
    },
    {
        id: 'CHALLENGE_SLOT_DOWN',
        name: '畸变五：匮乏',
        description: '初始饰品栏上限被锁定为 6 个。',
        tier: 5,
        color: '#f87171' // Red-400
    },
    {
        id: 'CHALLENGE_WEAK',
        name: '畸变六：疲软',
        description: '初始挡板力量降低（最小为1）。',
        tier: 6,
        color: '#a855f7' // Purple-500
    },
    {
        id: 'CHALLENGE_BOSS_RUSH',
        name: '畸变七：炼狱',
        description: '所有关卡都被识别为 BOSS 关卡（高强度、BOSS词缀）。',
        tier: 7,
        color: '#000000' // Black
    },
    {
        id: 'CHALLENGE_DOUBLE_BOSS',
        name: '畸变八：灾厄',
        description: '双重 BOSS！所有 BOSS 关卡将同时出现两个首领机制。',
        tier: 8,
        color: '#ef4444' // Red-500
    }
];

export const isModifierActive = (mods: string[] | undefined, id: string): boolean => {
    return mods ? mods.includes(id) : false;
};