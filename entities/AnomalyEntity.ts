
import { Anomaly } from '../types';

export const ANOMALIES: Anomaly[] = [
    { 
        id: 'CRIT', 
        name: '弱点透视', 
        description: '本局所有攻击造成 200% 伤害', 
        cost: 3, 
        rarity: 'RARE' 
    },
    { 
        id: 'GREED', 
        name: '黄金狂热', 
        description: '本局结算金币翻倍', 
        cost: 4, 
        rarity: 'LEGENDARY' 
    },
    { 
        id: 'GIANT', 
        name: '巨型核心', 
        description: '弹珠体积翻倍，更容易击中砖块', 
        cost: 2, 
        rarity: 'COMMON' 
    },
    { 
        id: 'GLASS', 
        name: '玻璃大炮', 
        description: '伤害 +50，但最大 HP 锁定为 1', 
        cost: 3, 
        rarity: 'RARE' 
    },
    {
        id: 'LUCKY',
        name: '幸运七',
        description: '初始分数增加 777',
        cost: 2, 
        rarity: 'COMMON'
    }
];
