
export interface RunAnomaly {
    id: string;
    name: string;
    description: string;
    icon: string; // Lucide icon name or emoji
    color: string;
}

export const RUN_ANOMALIES: RunAnomaly[] = [
    {
        id: 'ANOMALY_RICH',
        name: '黄金泡沫',
        description: '本局游戏获得金币翻倍，但是无法获得利息。',
        icon: 'Coins',
        color: '#fbbf24' // Amber
    },
    {
        id: 'ANOMALY_ZOMBIE',
        name: '生化危机',
        description: '本局游戏里充满了丧尸砖块（会回血、扩散）。',
        icon: 'Biohazard',
        color: '#65a30d' // Lime-600
    },
    {
        id: 'ANOMALY_HOARDER',
        name: '强制捆绑',
        description: '开局获得6个随机饰品，但无法出售，且占用槽位。',
        icon: 'ShoppingBag',
        color: '#a855f7' // Purple
    },
    {
        id: 'ANOMALY_COMPACT',
        name: '纳米压缩',
        description: '本局游戏的砖块宽度减少 30%，但血量翻倍。',
        icon: 'Minimize',
        color: '#ef4444' // Red
    },
    {
        id: 'ANOMALY_CHAOS',
        name: '混沌理论',
        description: '所有砖块的元素属性将完全随机化。',
        icon: 'Dices',
        color: '#f472b6' // Pink-400
    },
    {
        id: 'ANOMALY_GLASS',
        name: '玻璃大炮',
        description: '最大生命值锁定为 1，但所有伤害提升 200%。',
        icon: 'Skull',
        color: '#ef4444' // Red-500
    },
    {
        id: 'ANOMALY_GIANT',
        name: '巨物恐惧',
        description: '弹珠体积翻倍，但挡板宽度减少 30%。',
        icon: 'Circle',
        color: '#3b82f6' // Blue-500
    },
    {
        id: 'ANOMALY_INFLATION',
        name: '通货膨胀',
        description: '商店价格翻倍，但关卡获得金币变为 3 倍。',
        icon: 'TrendingUp',
        color: '#10b981' // Emerald-500
    },
    {
        id: 'ANOMALY_VAMPIRE',
        name: '吸血鬼',
        description: '无法获得利息和奖励金币。每击碎 50 个砖块增加 1 点最大生命值。',
        icon: 'Heart',
        color: '#be123c' // Rose-700
    },
    {
        id: 'ANOMALY_NONE',
        name: '标准世界',
        description: '无任何环境畸变。',
        icon: 'Circle',
        color: '#d4d4d8' // Zinc
    }
];
