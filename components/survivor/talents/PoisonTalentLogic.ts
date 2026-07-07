
import { GameRefs, Brick, Element } from '../../../types';
import { addFloatingText, spawnParticles, triggerShake } from '../../../systems/ParticleSystem';
import { soundManager } from '../../../services/soundManager';
import { COLORS, CANVAS_WIDTH, CANVAS_HEIGHT } from '../../../constants';
import { createFreeBall } from '../../../entities/BallEntity';
import { SurvivorStats, PoisonCloud } from '../SurvivorTypes';

/**
 * 剧毒核心：自动叠层与流失生命
 */
export const updatePoisonHeartbeat = (refs: GameRefs, stats: SurvivorStats, updateStats: (fn: (prev: SurvivorStats) => SurvivorStats) => void) => {
    const bricks = refs.bricksRef.current;
    const deepRotLvl = stats.talentLevels['DEEP_ROT'] || 0;
    const drainRatio = deepRotLvl === 1 ? 0.003 : deepRotLvl === 2 ? 0.005 : deepRotLvl === 3 ? 0.007 : 0;

    bricks.forEach(b => {
        if (b.hp <= 0) return;
        
        const stacks = b.poisonStacks || 0;
        if (stacks > 0) {
            // 1. 自动叠层 (上限10)
            b.poisonStacks = Math.min(10, stacks + 1);
            
            // 2. 深度溃烂：百分比扣血
            if (drainRatio > 0) {
                const leak = Math.max(1, Math.floor(b.initialMaxHp * drainRatio * b.poisonStacks));
                b.hp -= leak;
                b.flashTimer = 2;
            }
        }
    });

    // 处理毒云逻辑
    if (stats.poisonClouds.length > 0) {
        updateStats(prev => {
            const nextClouds = prev.poisonClouds.map(c => ({ ...c, timer: c.timer - 60 })).filter(c => c.timer > 0);
            return { ...prev, poisonClouds: nextClouds };
        });

        stats.poisonClouds.forEach(cloud => {
            bricks.forEach(b => {
                if (b.hp <= 0 || b.type === 'BARRIER') return;
                const dist = Math.hypot(b.x + b.w/2 - cloud.x, b.y + b.h/2 - cloud.y);
                if (dist < cloud.radius) {
                    // 毒云内每秒获得一层腐蚀
                    b.poisonStacks = Math.min(10, (b.poisonStacks || 0) + 1);
                    b.flashTimer = 2;
                }
            });
        });
    }
};

/**
 * 支路 B：病毒爆发 (传播逻辑)
 */
export const spreadPoison = (origin: Brick, refs: GameRefs, stats: SurvivorStats) => {
    const viralLvl = stats.talentLevels['VIRAL_OUTBREAK'] || 0;
    // 注意：如果是引爆致死，poisonStacks会被清零，因此这里必须检查是否 > 0。
    // 引爆致死不触发传染（逻辑上是被消耗了），这是符合预期的平衡。
    if (viralLvl <= 0 || !origin.poisonStacks) return;

    const ratio = viralLvl === 1 ? 0.5 : viralLvl === 2 ? 0.75 : 1.0;
    const stacksToSpread = Math.ceil(origin.poisonStacks * ratio);
    
    // FIX: Radius increased from 35 to 90 to reliably hit neighbors
    const radius = 90; 

    let spreadCount = 0;
    const originCx = origin.x + origin.w/2;
    const originCy = origin.y + origin.h/2;

    refs.bricksRef.current.forEach(target => {
        if (target.hp <= 0 || target === origin || target.type === 'BARRIER') return;
        
        const targetCx = target.x + target.w/2;
        const targetCy = target.y + target.h/2;
        const dist = Math.hypot(targetCx - originCx, targetCy - originCy);
        
        if (dist < radius) {
            target.poisonStacks = Math.min(10, (target.poisonStacks || 0) + stacksToSpread);
            target.flashTimer = 5;
            spreadCount++;
        }
    });

    if (spreadCount > 0) {
        spawnParticles(refs, originCx, originCy, COLORS.elPoison, 10, { enableEffects: true }, 'SLUDGE');
        // Visual Ripple for Spread
        refs.particlesRef.current.push({
            x: originCx, y: originCy,
            dx: 0, dy: 0,
            life: 0.5, maxLife: 0.5,
            size: 10,
            color: COLORS.elPoison,
            type: 'SHOCKWAVE'
        });
    }
};

/**
 * 支路 C：炼金转化 (产球逻辑)
 */
export const transmutePoisonBalls = (origin: Brick, refs: GameRefs, stats: SurvivorStats) => {
    const alcLvl = stats.talentLevels['ALCHEMY_TRANSMUTE'] || 0;
    if (alcLvl <= 0 || (origin.poisonStacks || 0) <= 4) return;

    const ballCount = alcLvl; // 1, 2, 3
    for(let i=0; i<ballCount; i++) {
        const b = createFreeBall(origin.x + origin.w/2, origin.y + origin.h/2, Element.POISON, 6);
        (b as any).isAcidBall = true;
        (b as any).acidTimer = 180; // 3 seconds
        refs.ballsRef.current.push(b);
    }
    
    addFloatingText(refs, origin.x, origin.y, "ALCHEMY!", COLORS.elPoison, 16);
};

/**
 * 终极形态：生化危机 (全场引爆)
 */
export const triggerBiohazardDetonation = (refs: GameRefs, stats: SurvivorStats, updateStats: (fn: (prev: SurvivorStats) => SurvivorStats) => void) => {
    const bricks = refs.bricksRef.current;
    let kills = 0;
    let lastKillPos = { x: CANVAS_WIDTH/2, y: CANVAS_HEIGHT/2 };

    soundManager.playMegaBreak();
    triggerShake(refs, { shakeIntensity: 150 }, 15);
    addFloatingText(refs, CANVAS_WIDTH/2, 200, "BIOHAZARD DETONATION", COLORS.elPoison, 40, 'CRIT');

    bricks.forEach(b => {
        if (b.hp > 0 && b.poisonStacks && b.poisonStacks > 0) {
            const dmg = b.poisonStacks * 20;
            const willDie = dmg >= b.hp;
            
            b.hp -= dmg;
            b.poisonStacks = 0; // 引爆清除标记，这也阻止了后续的病毒扩散（符合逻辑：毒素已爆发）
            b.flashTimer = 15;
            
            if (willDie) {
                kills++;
                lastKillPos = { x: b.x + b.w/2, y: b.y + b.h/2 };
            }
            
            addFloatingText(refs, b.x, b.y, `-${dmg}`, COLORS.elPoison, 14);
        }
    });

    if (kills > 0) {
        updateStats(prev => {
            const newCloud: PoisonCloud = {
                id: `cloud-${Date.now()}`,
                x: lastKillPos.x,
                y: lastKillPos.y,
                radius: 100,
                timer: 300 // 5 seconds
            };
            
            // 最多存续3个
            let nextClouds = [...prev.poisonClouds, newCloud];
            if (nextClouds.length > 3) {
                nextClouds.shift();
            }
            return { ...prev, poisonClouds: nextClouds };
        });
    }
};
