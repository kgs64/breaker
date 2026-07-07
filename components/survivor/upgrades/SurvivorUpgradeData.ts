
import { SurvivorUpgrade, SurvivorStats, UpgradeRarity } from '../SurvivorTypes';
import { Heart, FastForward, Zap, Star, Disc, Activity, Database, TrendingUp, Cpu, Server, Shield, Sword, RefreshCw, Ghost, FlameKindling, Bomb, Target, Box, Archive, Skull, Dna, Layers, Droplet, Waves, Scale, Crown, Flame, Sun, MoveUp, AlertTriangle, Snowflake, Wind, ThermometerSnowflake, MountainSnow, Hammer, Cable, Gauge, FlaskConical, Biohazard, CloudFog, TestTube, Wand, Bot, Crosshair, Radar, Recycle, Satellite, Bug, Egg, Syringe, ShieldAlert, Infinity } from 'lucide-react';
import { Element } from '../../../types';

export const SURVIVOR_UPGRADES: SurvivorUpgrade[] = [
    { 
        id: 'TEMP_REPAIR', 
        name: '紧急缝补', 
        description: '伤口包扎：生命值 +1。', 
        category: 'HARDWARE', 
        rarity: 'WHITE', 
        icon: Heart,
        effect: s => ({ 
            ...s, 
            currentHealth: Math.min(s.maxHealth, s.currentHealth + 1) 
        })
    },
    // --- [寒冰纪元] 天赋树 ---
    {
        id: 'ICE_ELEMENT',
        name: '寒冰元素',
        description: '【I级】弹珠获得寒冰属性。冻结砖块，使其下降速度减少50%，持续5秒。（一次满级）',
        category: 'INVASION_PROTOCOL',
        rarity: 'WHITE',
        icon: Snowflake,
        effect: s => ({
            ...s,
            talentLevels: { ...s.talentLevels, 'ICE_ELEMENT': 1 },
            paddleElement: Element.ICE
        })
    },
    {
        id: 'FLASH_FREEZE',
        name: '急速冻结',
        description: '【II级 支路A】减速效果提升至(60%/70%/80%)，首次冻结时削减目标(5%/10%/15%)最大生命值。',
        category: 'INVASION_PROTOCOL',
        rarity: 'BLUE',
        icon: ThermometerSnowflake,
        effect: s => {
            const lvl = (s.talentLevels['FLASH_FREEZE'] || 0) + 1;
            return { ...s, talentLevels: { ...s.talentLevels, 'FLASH_FREEZE': lvl } };
        }
    },
    {
        id: 'ICE_SHATTER',
        name: '寒冰爆破',
        description: '【II级 支路B】被冻结的砖块死亡后，对周围(70px/100px/150px)范围的砖块施加一层冻结。',
        category: 'INVASION_PROTOCOL',
        rarity: 'BLUE',
        icon: Bomb,
        effect: s => {
            const lvl = (s.talentLevels['ICE_SHATTER'] || 0) + 1;
            return { ...s, talentLevels: { ...s.talentLevels, 'ICE_SHATTER': lvl } };
        }
    },
    {
        id: 'ICE_LANCE',
        name: '冰锥术',
        description: '【II级 支路C】挡板每1秒发射冰锥。可以穿透冻结单位，撞击非冻结砖块后消失，造成(20%/30%/50%)动能伤害。',
        category: 'INVASION_PROTOCOL',
        rarity: 'BLUE',
        icon: MoveUp,
        effect: s => {
            const lvl = (s.talentLevels['ICE_LANCE'] || 0) + 1;
            return { ...s, talentLevels: { ...s.talentLevels, 'ICE_LANCE': lvl } };
        }
    },
    {
        id: 'BLIZZARD',
        name: '暴雪',
        description: '【终极形态】需2个支路满级。每60秒产生持续5秒的暴风雪。全屏冻结，弹珠伤害提高500%。',
        category: 'CORE',
        rarity: 'GOLD',
        icon: MountainSnow,
        effect: s => ({
            ...s,
            talentLevels: { ...s.talentLevels, 'BLIZZARD': 1 }
        })
    },
    // --- [惯性狂热] 天赋树 ---
    {
        id: 'INERTIAL_DRIVE',
        name: '惯性驱动',
        description: '弹珠每飞行 1 秒，本次飞行的力量获得临时 +1/1.5/2（满三级，弹珠破碎和撞击挡板后重置）。',
        category: 'BALL_TALENT',
        rarity: 'WHITE',
        icon: Zap,
        effect: s => {
            const lvl = (s.talentLevels['INERTIAL_DRIVE'] || 0) + 1;
            return { ...s, talentLevels: { ...s.talentLevels, 'INERTIAL_DRIVE': lvl } };
        }
    },
    {
        id: 'POWER_ACCUM',
        name: '力量聚集',
        description: '支线A：你的初始弹珠破碎后，将这颗弹珠的力量加值以（30%/40%/60%）的比例继承给下一颗初始弹珠。',
        category: 'BALL_TALENT',
        rarity: 'BLUE',
        icon: FlameKindling,
        effect: s => {
            const lvl = (s.talentLevels['POWER_ACCUM'] || 0) + 1;
            return { ...s, talentLevels: { ...s.talentLevels, 'POWER_ACCUM': lvl } };
        }
    },
    {
        id: 'EMPOWER_STAR',
        name: '赋能星',
        description: '支线B：你的弹珠每拥有一点力量，体积增加（10%/15%/20%），质量增加（1/2/3）。',
        category: 'BALL_TALENT',
        rarity: 'BLUE',
        icon: Star,
        effect: s => {
            const lvl = (s.talentLevels['EMPOWER_STAR'] || 0) + 1;
            return { ...s, talentLevels: { ...s.talentLevels, 'EMPOWER_STAR': lvl } };
        }
    },
    {
        id: 'FINAL_SINGULARITY',
        name: '终焉奇点',
        description: '【终极强化】弹珠获得质量+3，力量+3。碰撞产生微型爆炸，对 120px 内砖块造成 50% 动能伤害。',
        category: 'CORE',
        rarity: 'GOLD',
        icon: Disc,
        effect: s => ({
            ...s,
            talentLevels: { ...s.talentLevels, 'FINAL_SINGULARITY': 1 },
            ballMass: s.ballMass + 3,
            paddlePower: s.paddlePower + 3
        })
    },
    // --- [拦截壁垒] 天赋树 ---
    {
        id: 'DYNAMIC_CACHE',
        name: '动态缓存',
        description: '每摧毁20个砖块，获得 1/2/3 点临时护甲（上限 5 层）（满三级）。',
        category: 'INVASION_PROTOCOL',
        rarity: 'WHITE',
        icon: Shield,
        effect: s => {
            const lvl = (s.talentLevels['DYNAMIC_CACHE'] || 0) + 1;
            return { ...s, talentLevels: { ...s.talentLevels, 'DYNAMIC_CACHE': lvl } };
        }
    },
    {
        id: 'SPIKE_MODULE',
        name: '棘刺模块',
        description: '支线 A：临时护甲受伤时，对警戒线 30px 内敌机造成 200%/250%/300% 挡板力量的反击伤害。',
        category: 'INVASION_PROTOCOL',
        rarity: 'BLUE',
        icon: Sword,
        effect: s => {
            const lvl = (s.talentLevels['SPIKE_MODULE'] || 0) + 1;
            return { ...s, talentLevels: { ...s.talentLevels, 'SPIKE_MODULE': lvl } };
        }
    },
    {
        id: 'ENERGY_RECYCLE',
        name: '能量回收',
        description: '支线 B：你每损失（5/4/3）个临时护甲，自动获得 1 点临时护甲。',
        category: 'INVASION_PROTOCOL',
        rarity: 'BLUE',
        icon: RefreshCw,
        effect: s => {
            const lvl = (s.talentLevels['ENERGY_RECYCLE'] || 0) + 1;
            return { ...s, talentLevels: { ...s.talentLevels, 'ENERGY_RECYCLE': lvl } };
        }
    },
    {
        id: 'LIVING_ARMOR',
        name: '活体护甲',
        description: '【终极强化】每10秒恢复1点护甲。每点护甲为你派出一颗小型子弹珠伴随作战。',
        category: 'CORE',
        rarity: 'GOLD',
        icon: Ghost,
        effect: s => ({
            ...s,
            talentLevels: { ...s.talentLevels, 'LIVING_ARMOR': 1 }
        })
    },
    // --- [数据增殖] 天赋树 ---
    {
        id: 'CACHE_MODULE',
        name: '数据窃取',
        description: '【I级】被动黑入系统，每秒钟获得当前升级需要经验的（1%/1.5%/2%）。',
        category: 'INVASION',
        rarity: 'WHITE',
        icon: Archive,
        effect: s => {
            const lvl = (s.talentLevels['CACHE_MODULE'] || 0) + 1;
            return { ...s, talentLevels: { ...s.talentLevels, 'CACHE_MODULE': lvl } };
        }
    },
    {
        id: 'DATA_MINING',
        name: '深层挖掘',
        description: '【II级】击破砖块获得的经验得到额外加成，加成等于当前升级需要经验的（0.5%/1%/1.5%）。',
        category: 'INVASION',
        rarity: 'BLUE',
        icon: Database,
        effect: s => {
            const lvl = (s.talentLevels['DATA_MINING'] || 0) + 1;
            return { ...s, talentLevels: { ...s.talentLevels, 'DATA_MINING': lvl } };
        }
    },
    {
        id: 'EXP_ACCUM',
        name: '经验聚集',
        description: '【II级】知识就是力量。你每拥有一个未被使用的升级点数，弹珠获得 1 点质量和 1 点速度。',
        category: 'INVASION',
        rarity: 'BLUE',
        icon: Layers,
        effect: s => {
            const lvl = (s.talentLevels['EXP_ACCUM'] || 0) + 1;
            return { ...s, talentLevels: { ...s.talentLevels, 'EXP_ACCUM': lvl } };
        }
    },
    {
        id: 'CRAZY_MUTATION',
        name: '疯狂突变',
        description: '【终极形态】进化的尽头是混乱。你每次升级，弹珠获得永久的随机属性（+1质量 / +1速度 / +2力量）。',
        category: 'CORE',
        rarity: 'GOLD',
        icon: Dna,
        effect: s => ({
            ...s,
            talentLevels: { ...s.talentLevels, 'CRAZY_MUTATION': 1 }
        })
    },
    // --- [血肉代偿] 天赋树 ---
    {
        id: 'ADRENALINE',
        name: '肾上腺素',
        description: '【I级】你的生命值越低，伤害越高。每损失 1 点生命值，伤害提升（10%/15%/20%）。',
        category: 'HARDWARE',
        rarity: 'WHITE',
        icon: Activity,
        effect: s => {
            const lvl = (s.talentLevels['ADRENALINE'] || 0) + 1;
            return { ...s, talentLevels: { ...s.talentLevels, 'ADRENALINE': lvl } };
        }
    },
    {
        id: 'PAIN_ECHO',
        name: '痛苦回响',
        description: '【II级】受到伤害时，释放全屏冲击波造成（100/200/400）点伤害，并击退底部敌人。',
        category: 'HARDWARE',
        rarity: 'BLUE',
        icon: Waves,
        effect: s => {
            const lvl = (s.talentLevels['PAIN_ECHO'] || 0) + 1;
            return { ...s, talentLevels: { ...s.talentLevels, 'PAIN_ECHO': lvl } };
        }
    },
    {
        id: 'BLOOD_THIRST',
        name: '鲜血渴望',
        description: '【II级】击破砖块有（0.5%/1.0%/2.0%）的概率恢复 1 点生命值和 1 点临时护甲。',
        category: 'HARDWARE',
        rarity: 'BLUE',
        icon: Droplet,
        effect: s => {
            const lvl = (s.talentLevels['BLOOD_THIRST'] || 0) + 1;
            return { ...s, talentLevels: { ...s.talentLevels, 'BLOOD_THIRST': lvl } };
        }
    },
    {
        id: 'REAPERS_GAMBIT',
        name: '死神赌局',
        description: '【终极形态】HP锁定为1。护甲上限10。每击杀50敌人回满护甲。伤害+300%。',
        category: 'CORE',
        rarity: 'GOLD',
        icon: Skull,
        effect: s => ({
            ...s,
            talentLevels: { ...s.talentLevels, 'REAPERS_GAMBIT': 1 },
            maxHealth: 1,
            currentHealth: 1,
            maxTempArmor: 10,
            tempArmor: 10 
        })
    },
    // --- [哨兵协议] 天赋树 ---
    {
        id: 'SENTRY_MODULE',
        name: '肩炮模组',
        description: '【I级】挡板左侧安装哨兵炮。每1秒发射能量弹，造成50%当前力量伤害。（一次满级）',
        category: 'HARDWARE',
        rarity: 'WHITE',
        icon: Bot,
        effect: s => ({
            ...s,
            talentLevels: { ...s.talentLevels, 'SENTRY_MODULE': 1 }
        })
    },
    {
        id: 'EXTENDED_MAG',
        name: '扩容弹仓',
        description: '【II级 支路A】哨兵炮升级为双联装（左右各一），射速提升（30%/50%/100%）。',
        category: 'HARDWARE',
        rarity: 'BLUE',
        icon: Crosshair,
        effect: s => {
            const lvl = (s.talentLevels['EXTENDED_MAG'] || 0) + 1;
            return { ...s, talentLevels: { ...s.talentLevels, 'EXTENDED_MAG': lvl } };
        }
    },
    {
        id: 'PIERCING_LASER',
        name: '穿透激光',
        description: '【II级 支路B】实弹替换为激光。体积减小50%。伤害降低至（20%/30%/50%）当前力量，但可穿透（1/2/3）个目标。',
        category: 'HARDWARE',
        rarity: 'BLUE',
        icon: Radar,
        effect: s => {
            const lvl = (s.talentLevels['PIERCING_LASER'] || 0) + 1;
            return { ...s, talentLevels: { ...s.talentLevels, 'PIERCING_LASER': lvl } };
        }
    },
    {
        id: 'NANO_REPAIR',
        name: '纳米维修',
        description: '【II级 支路C】你的哨兵弹珠击杀有（5%/10%/20%）概率收集“护甲碎片”。10护甲碎片自动转化为1临时护甲。',
        category: 'HARDWARE',
        rarity: 'BLUE',
        icon: Recycle,
        effect: s => {
            const lvl = (s.talentLevels['NANO_REPAIR'] || 0) + 1;
            return { ...s, talentLevels: { ...s.talentLevels, 'NANO_REPAIR': lvl } };
        }
    },
    {
        id: 'ORBITAL_STRIKE',
        name: '天基动能炮',
        description: '【终极形态】需2个支路满级。每20秒标记敌人最多的区域（150px范围）。一秒后降下爆炸弹珠造成（1000%伤害）。',
        category: 'CORE',
        rarity: 'GOLD',
        icon: Satellite,
        effect: s => ({
            ...s,
            talentLevels: { ...s.talentLevels, 'ORBITAL_STRIKE': 1 }
        })
    },
    // --- [虫群协议] 天赋树 (Swarm) ---
    {
        id: 'HIVE_HEART',
        name: '母巢之心',
        description: '【I级】你的初始弹珠被虫族寄生，获得肉色材质。被虫族弹珠撞击的砖块获得【寄生印记】。（一次满级）',
        category: 'BALL_TALENT',
        rarity: 'WHITE',
        icon: Bug,
        effect: s => ({
            ...s,
            talentLevels: { ...s.talentLevels, 'HIVE_HEART': 1 }
        })
    },
    {
        id: 'SWARM_HATCH',
        name: '孵化虫卵',
        description: '【II级 支路A】被寄生的砖块死亡时，（20%/30%/50%）概率孵化出两个微型虫族弹珠，命中两次后消失，可施加印记。',
        category: 'BALL_TALENT',
        rarity: 'BLUE',
        icon: Egg,
        effect: s => {
            const lvl = (s.talentLevels['SWARM_HATCH'] || 0) + 1;
            return { ...s, talentLevels: { ...s.talentLevels, 'SWARM_HATCH': lvl } };
        }
    },
    {
        id: 'SWARM_DRAIN',
        name: '养分汲取',
        description: '【II级 支路B】每（30/20/15）秒恢复1HP。若有寄生砖块死亡，冷却时间立刻减少（2/3/5）秒。',
        category: 'BALL_TALENT',
        rarity: 'BLUE',
        icon: Syringe,
        effect: s => {
            const lvl = (s.talentLevels['SWARM_DRAIN'] || 0) + 1;
            return { ...s, talentLevels: { ...s.talentLevels, 'SWARM_DRAIN': lvl } };
        }
    },
    {
        id: 'SWARM_GUARD',
        name: '虫群护卫',
        description: '【II级 支路C】获得临时护甲或生命值时，（20%/30%/50%）概率发射一颗微型虫族弹珠。',
        category: 'BALL_TALENT',
        rarity: 'BLUE',
        icon: ShieldAlert,
        effect: s => {
            const lvl = (s.talentLevels['SWARM_GUARD'] || 0) + 1;
            return { ...s, talentLevels: { ...s.talentLevels, 'SWARM_GUARD': lvl } };
        }
    },
    {
        id: 'SURVIVAL_FITTEST',
        name: '适者生存',
        description: '【终极形态】虫族弹珠消失时被主弹珠吞噬，每颗使主球获得+1力量/+1质量/+5%体积，持续10秒（效果独立计算）。',
        category: 'CORE',
        rarity: 'GOLD',
        icon: Infinity,
        effect: s => ({
            ...s,
            talentLevels: { ...s.talentLevels, 'SURVIVAL_FITTEST': 1 }
        })
    },
    {
        id: 'PYRO_ELEMENT',
        name: '烈火元素',
        description: '【I级】弹珠获得火焰属性。灼烧每秒造成3%生命值伤害，持续10秒。（一次满级）',
        category: 'INVASION_PROTOCOL',
        rarity: 'WHITE',
        icon: Flame,
        effect: s => ({
            ...s,
            talentLevels: { ...s.talentLevels, 'PYRO_ELEMENT': 1 },
            paddleElement: Element.FIRE
        })
    },
    {
        id: 'FLASH_STRIKE',
        name: '闪焰强袭',
        description: '【II级 支路A】灼烧持续时间缩短至(8/6/4)秒，但伤害频率提升为每秒(2/3/5)次。',
        category: 'INVASION_PROTOCOL',
        rarity: 'BLUE',
        icon: Zap,
        effect: s => {
            const lvl = (s.talentLevels['FLASH_STRIKE'] || 0) + 1;
            return { ...s, talentLevels: { ...s.talentLevels, 'FLASH_STRIKE': lvl } };
        }
    },
    {
        id: 'CORE_IMPACT',
        name: '火核冲击',
        description: '【II级 支路B】场上每有一个燃烧的砖块，弹珠质量增加(0.3/0.6/1.0)点。',
        category: 'INVASION_PROTOCOL',
        rarity: 'BLUE',
        icon: Target,
        effect: s => {
            const lvl = (s.talentLevels['CORE_IMPACT'] || 0) + 1;
            return { ...s, talentLevels: { ...s.talentLevels, 'CORE_IMPACT': lvl } };
        }
    },
    {
        id: 'FIRE_BARRIER',
        name: '火焰屏障',
        description: '【II级 支路C】在场景中央生成一道横向的火墙。经过的砖块被点燃。火墙每参与击杀15个单位，获得(1/2/3)点临时护甲。',
        category: 'INVASION_PROTOCOL',
        rarity: 'BLUE',
        icon: AlertTriangle,
        effect: s => {
            const lvl = (s.talentLevels['FIRE_BARRIER'] || 0) + 1;
            return { ...s, talentLevels: { ...s.talentLevels, 'FIRE_BARRIER': lvl } };
        }
    },
    {
        id: 'SUNS_HEART',
        name: '烈日灼心',
        description: '【终极形态】需2个支路满级。每10秒，挡板喷射烈焰（宽度同挡板），对上方250px区域施加灼烧并强制击退150px。',
        category: 'CORE',
        rarity: 'GOLD',
        icon: Sun,
        effect: s => ({
            ...s,
            talentLevels: { ...s.talentLevels, 'SUNS_HEART': 1 }
        })
    },
    {
        id: 'VOLT_ELEMENT',
        name: '雷电元素',
        description: '【I级】弹珠获得雷电属性。撞击施加【感电】，随后引爆全场【感电】砖块造成20基础伤害并移除印记。',
        category: 'INVASION_PROTOCOL',
        rarity: 'WHITE',
        icon: Zap,
        effect: s => ({
            ...s,
            talentLevels: { ...s.talentLevels, 'VOLT_ELEMENT': 1 },
            paddleElement: Element.VOLT
        })
    },
    {
        id: 'CHAIN_LIGHTNING',
        name: '连锁闪电',
        description: '【II级 支路A】触发迸发时，闪电跳跃至最近的(1/2/3)个额外砖块，造成同等伤害并施加感电。',
        category: 'INVASION_PROTOCOL',
        rarity: 'BLUE',
        icon: Cable,
        effect: s => {
            const lvl = (s.talentLevels['CHAIN_LIGHTNING'] || 0) + 1;
            return { ...s, talentLevels: { ...s.talentLevels, 'CHAIN_LIGHTNING': lvl } };
        }
    },
    {
        id: 'KINETIC_OVERLOAD',
        name: '动能过载',
        description: '【II级 支路B】场上每个【感电】标记为你的弹珠提供(0.5/1/2)点力量。',
        category: 'INVASION_PROTOCOL',
        rarity: 'BLUE',
        icon: Gauge,
        effect: s => {
            const lvl = (s.talentLevels['KINETIC_OVERLOAD'] || 0) + 1;
            return { ...s, talentLevels: { ...s.talentLevels, 'KINETIC_OVERLOAD': lvl } };
        }
    },
    {
        id: 'TESLA_COIL',
        name: '磁暴线圈',
        description: '【II级 支路C】挡板每隔(2/1.5/1)秒，自动对最近3个敌人造成10伤害并施加感电。',
        category: 'INVASION_PROTOCOL',
        rarity: 'BLUE',
        icon: Zap,
        effect: s => {
            const lvl = (s.talentLevels['TESLA_COIL'] || 0) + 1;
            return { ...s, talentLevels: { ...s.talentLevels, 'TESLA_COIL': lvl } };
        }
    },
    {
        id: 'MJOLNIR',
        name: '雷神之锤',
        description: '【终极形态】需2个支路满级。初始弹珠飞行时对100px内单位施加永久感电，且每秒触发一次全场迸发。',
        category: 'CORE',
        rarity: 'GOLD',
        icon: Hammer,
        effect: s => ({
            ...s,
            talentLevels: { ...s.talentLevels, 'MJOLNIR': 1 }
        })
    },
    {
        id: 'POISON_ELEMENT',
        name: '剧毒元素',
        description: '【I级】弹珠获得剧毒属性。施加【腐蚀】，拥有者每秒自增1层（上限10层），每层受到的伤害增加20%。',
        category: 'INVASION_PROTOCOL',
        rarity: 'WHITE',
        icon: FlaskConical,
        effect: s => ({
            ...s,
            talentLevels: { ...s.talentLevels, 'POISON_ELEMENT': 1 },
            paddleElement: Element.POISON
        })
    },
    {
        id: 'DEEP_ROT',
        name: '深度溃烂',
        description: '【II级 支路A】每层【腐蚀】伤害加成提升至(25%/30%/35%)，且每秒流失(0.3%/0.5%/0.7%)最大生命值。',
        category: 'INVASION_PROTOCOL',
        rarity: 'BLUE',
        icon: Skull,
        effect: s => {
            const lvl = (s.talentLevels['DEEP_ROT'] || 0) + 1;
            return { ...s, talentLevels: { ...s.talentLevels, 'DEEP_ROT': lvl } };
        }
    },
    {
        id: 'VIRAL_OUTBREAK',
        name: '病毒爆发',
        description: '【II级 支路B】被腐蚀的砖块死亡时，将其拥有(50%/75%/100%)层数的毒素传染给70px直径内的所有砖块。',
        category: 'INVASION_PROTOCOL',
        rarity: 'BLUE',
        icon: Biohazard,
        effect: s => {
            const lvl = (s.talentLevels['VIRAL_OUTBREAK'] || 0) + 1;
            return { ...s, talentLevels: { ...s.talentLevels, 'VIRAL_OUTBREAK': lvl } };
        }
    },
    {
        id: 'ALCHEMY_TRANSMUTE',
        name: '炼金转化',
        description: '【II级 支路C】当腐蚀层数>4的砖块死亡时，爆出(1/2/3)颗持续3秒的剧毒元素弹珠。',
        category: 'INVASION_PROTOCOL',
        rarity: 'BLUE',
        icon: Wand,
        effect: s => {
            const lvl = (s.talentLevels['ALCHEMY_TRANSMUTE'] || 0) + 1;
            return { ...s, talentLevels: { ...s.talentLevels, 'ALCHEMY_TRANSMUTE': lvl } };
        }
    },
    {
        id: 'BIOHAZARD',
        name: '生化危机',
        description: '【终极形态】每30秒引爆全场毒素（层数x20伤害）并清除标记。若击杀则生成持续5秒的100px毒云。',
        category: 'CORE',
        rarity: 'GOLD',
        icon: CloudFog,
        effect: s => ({
            ...s,
            talentLevels: { ...s.talentLevels, 'BIOHAZARD': 1 }
        })
    }
];

export const generateUpgradeChoices = (level: number, currentStats: SurvivorStats): SurvivorUpgrade[] => {
    const tLvl = currentStats.talentLevels;
    const getU = (id: string) => SURVIVOR_UPGRADES.find(u => u.id === id);

    const candidates: { upgrade: SurvivorUpgrade, weight: number }[] = [];
    const addCandidate = (id: string, weight: number) => {
        const u = getU(id);
        if (u) candidates.push({ upgrade: u, weight });
    };

    const WEIGHT_ULTIMATE = 1000;
    const WEIGHT_BRANCH_NEW = 20; 
    const WEIGHT_UPGRADE_EXISTING = 10; 
    const WEIGHT_ROOT_NEW = 2; 
    const WEIGHT_REPAIR = 1;

    const processTree = (root: string, branches: string[], ult: string, maxRootLvl: number = 1, maxBranchLvl: number = 3) => {
        const rootLvl = tLvl[root] || 0;
        if (rootLvl < maxRootLvl) {
            addCandidate(root, rootLvl > 0 ? WEIGHT_UPGRADE_EXISTING : WEIGHT_ROOT_NEW);
        } else {
            let activeBranches = 0;
            let maxedBranches = 0;
            branches.forEach(br => {
                const bLvl = tLvl[br] || 0;
                if (bLvl > 0) activeBranches++;
                if (bLvl >= maxBranchLvl) maxedBranches++;
            });

            const maxAllowedBranches = branches.length >= 3 ? 2 : 1;

            branches.forEach(br => {
                const bLvl = tLvl[br] || 0;
                const canPick = bLvl > 0 || (activeBranches < maxAllowedBranches);
                if (bLvl < maxBranchLvl && canPick) {
                    addCandidate(br, bLvl > 0 ? WEIGHT_UPGRADE_EXISTING : WEIGHT_BRANCH_NEW);
                }
            });

            if ((tLvl[ult] || 0) === 0 && maxedBranches >= maxAllowedBranches) {
                addCandidate(ult, WEIGHT_ULTIMATE);
            }
        }
    };

    processTree('HIVE_HEART', ['SWARM_HATCH', 'SWARM_DRAIN', 'SWARM_GUARD'], 'SURVIVAL_FITTEST', 1, 3);
    processTree('DYNAMIC_CACHE', ['SPIKE_MODULE', 'ENERGY_RECYCLE'], 'LIVING_ARMOR', 3, 3);
    processTree('INERTIAL_DRIVE', ['POWER_ACCUM', 'EMPOWER_STAR'], 'FINAL_SINGULARITY', 3, 3);
    processTree('CACHE_MODULE', ['DATA_MINING', 'EXP_ACCUM'], 'CRAZY_MUTATION', 3, 3); 
    processTree('ADRENALINE', ['PAIN_ECHO', 'BLOOD_THIRST'], 'REAPERS_GAMBIT', 3, 3);
    processTree('SENTRY_MODULE', ['EXTENDED_MAG', 'PIERCING_LASER', 'NANO_REPAIR'], 'ORBITAL_STRIKE', 1, 3);

    const pyroStarted = (tLvl['PYRO_ELEMENT'] || 0) > 0;
    const iceStarted = (tLvl['ICE_ELEMENT'] || 0) > 0;
    const voltStarted = (tLvl['VOLT_ELEMENT'] || 0) > 0;
    const poisonStarted = (tLvl['POISON_ELEMENT'] || 0) > 0;
    const anyElement = pyroStarted || iceStarted || voltStarted || poisonStarted;

    if (!anyElement || pyroStarted) processTree('PYRO_ELEMENT', ['FLASH_STRIKE', 'CORE_IMPACT', 'FIRE_BARRIER'], 'SUNS_HEART', 1, 3);
    if (!anyElement || iceStarted) processTree('ICE_ELEMENT', ['FLASH_FREEZE', 'ICE_SHATTER', 'ICE_LANCE'], 'BLIZZARD', 1, 3);
    if (!anyElement || voltStarted) processTree('VOLT_ELEMENT', ['CHAIN_LIGHTNING', 'KINETIC_OVERLOAD', 'TESLA_COIL'], 'MJOLNIR', 1, 3);
    if (!anyElement || poisonStarted) processTree('POISON_ELEMENT', ['DEEP_ROT', 'VIRAL_OUTBREAK', 'ALCHEMY_TRANSMUTE'], 'BIOHAZARD', 1, 3);

    addCandidate('TEMP_REPAIR', WEIGHT_REPAIR);

    const finalChoices: SurvivorUpgrade[] = [];
    const PICK_COUNT = 4;
    const uniqueCandidates = Array.from(new Set(candidates.map(c => c.upgrade.id)))
        .map(id => candidates.find(c => c.upgrade.id === id)!);

    const golds = uniqueCandidates.filter(c => c.upgrade.rarity === 'GOLD');
    golds.forEach(g => {
        if (finalChoices.length < PICK_COUNT) {
            finalChoices.push(g.upgrade);
            const idx = uniqueCandidates.indexOf(g);
            if (idx > -1) uniqueCandidates.splice(idx, 1);
        }
    });

    while (finalChoices.length < PICK_COUNT && uniqueCandidates.length > 0) {
        const totalWeight = uniqueCandidates.reduce((sum, c) => sum + c.weight, 0);
        let randomVal = Math.random() * totalWeight;
        for (let i = 0; i < uniqueCandidates.length; i++) {
            randomVal -= uniqueCandidates[i].weight;
            if (randomVal <= 0) {
                finalChoices.push(uniqueCandidates[i].upgrade);
                uniqueCandidates.splice(i, 1);
                break;
            }
        }
    }
    while (finalChoices.length < PICK_COUNT) finalChoices.push(getU('TEMP_REPAIR')!);
    return finalChoices;
};
