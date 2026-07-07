
import { GameRefs, Brick, Element } from '../../../types';
import { addFloatingText, spawnParticles, spawnLightning, spawnLightningArc, triggerShake } from '../../../systems/ParticleSystem';
import { soundManager } from '../../../services/soundManager';
import { COLORS } from '../../../constants';

/**
 * 核心：感电迸发
 * @param origin 触发源砖块（可选，用于视觉定位）
 * @param chainJumps 连锁跳跃次数（由 Chain Lightning 分支提供）
 */
export const triggerVoltBurst = (
    refs: GameRefs, 
    chainJumps: number = 0, 
    damageOverride: number = 20
) => {
    const bricks = refs.bricksRef.current;
    const markedBricks = bricks.filter(b => b.hp > 0 && b.voltMarked);
    
    if (markedBricks.length === 0) return;

    // 视觉反馈
    soundManager.playThunder();
    triggerShake(refs, { shakeIntensity: 100 }, 10);

    // 存储本轮迸发处理的砖块，避免在连锁中重复处理
    const processedIds = new Set<string>();

    const executeDamage = (target: Brick, isInitial: boolean, sourceX?: number, sourceY?: number) => {
        if (processedIds.has(target.id)) return;
        processedIds.add(target.id);

        target.hp -= damageOverride;
        target.flashTimer = 5;
        
        const tx = target.x + target.w/2;
        const ty = target.y + target.h/2;

        // 视觉效果：
        if (isInitial) {
            // 初始点：天降闪电
            spawnLightning(refs, tx, ty, COLORS.elVolt, 3);
        } else if (sourceX !== undefined && sourceY !== undefined) {
            // 连锁点：闪电链连接
            spawnLightningArc(refs, sourceX, sourceY, tx, ty, COLORS.elVolt, 2);
        }

        addFloatingText(refs, target.x, target.y, `-${damageOverride}`, '#fff', 18, 'CRIT');

        // 移除标记逻辑：非永久标记则移除
        if (!target.isPermVolt) {
            target.voltMarked = false;
        }

        // 连锁跳跃处理
        if (isInitial && chainJumps > 0) {
            // 寻找最近的未标记且活着的砖块
            const candidates = bricks
                .filter(b => b.hp > 0 && !b.voltMarked && b.id !== target.id)
                .sort((a, b) => {
                    const distA = Math.hypot(a.x - target.x, a.y - target.y);
                    const distB = Math.hypot(b.x - target.x, b.y - target.y);
                    return distA - distB;
                })
                .slice(0, chainJumps);

            candidates.forEach(c => {
                c.voltMarked = true;
                // 递归执行损伤，传递来源坐标以绘制链条
                executeDamage(c, false, tx, ty);
            });
        }
    };

    // 对全场已有标记砖块执行
    markedBricks.forEach(b => executeDamage(b, true));
};

/**
 * 获取感电对挡板力量的加成
 */
export const getKineticOverloadBonus = (bricks: Brick[], level: number): number => {
    if (level <= 0) return 0;
    const markedCount = bricks.filter(b => b.hp > 0 && b.voltMarked).length;
    const bonusPerMark = level === 1 ? 0.5 : level === 2 ? 1 : 2;
    return markedCount * bonusPerMark;
};
