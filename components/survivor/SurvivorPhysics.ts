
import React from 'react';
import { SurvivorStats } from './SurvivorTypes';
import { GameRefs, Brick, Ball, Element } from '../../types';
import { updatePaddle } from '../../entities/PaddleEntity';
import { updateBall, createBall, createFreeBall, enforceMinVerticalVelocity } from '../../entities/BallEntity';
import { updateBrick, createBrick } from '../../entities/BrickEntity';
import { spawnParticles, addFloatingText, triggerShake, spawnBallBreak, spawnLightning, spawnLightningArc } from '../../systems/ParticleSystem';
import { soundManager } from '../../services/soundManager';
import { CANVAS_WIDTH, CANVAS_HEIGHT, PADDLE_MARGIN_BOTTOM, IS_MOBILE, COLORS } from '../../constants';
import { getActiveTalentHooks } from './talents/TalentRegistry';
import { applyElementOnHit } from '../../entities/ElementSystem';
import { getKineticOverloadBonus } from './talents/VoltTalentLogic';

// Import talents to ensure registration
import './talents/BasicTalents';
import './talents/ProtocolTalents';
import './talents/ElementalTalents';
import './talents/BallTalents'; 

const SHAPES = [
    [[1, 1, 1, 1]], [[1, 1], [1, 1]], [[0, 1, 0], [1, 1, 1]], [[1, 0], [1, 0], [1, 1]], [[0, 1], [0, 1], [1, 1]], [[0, 1, 1], [1, 1, 0]], [[1, 1, 0], [0, 1, 1]], [[1]], [[0, 1, 0], [1, 1, 1], [0, 1, 0]]
];

export const spawnSurvivorWave = (refs: GameRefs, stats: SurvivorStats) => {
    const cols = IS_MOBILE ? 8 : 12;
    const padding = 6;
    const availableWidth = CANVAS_WIDTH - 20; 
    const brickW = (availableWidth - (cols - 1) * padding) / cols;
    
    const timeSec = stats.timeAlive;
    const timeHpScale = 1.0 + (Math.floor(timeSec / 120) * 0.3);
    const timeSpeedScale = 1.0 + (Math.floor(timeSec / 120) * 0.05);

    let spawnCount = 1 + (Math.random() < 0.5 ? 0 : 1);
    if (timeSec > 300) spawnCount += 1;

    for (let s = 0; s < spawnCount; s++) {
        const shape = SHAPES[Math.floor(Math.random() * SHAPES.length)];
        const startCol = Math.floor(Math.random() * (cols - shape[0].length + 1));
        const startY = -60 - (Math.random() * 60); 

        shape.forEach((row, r) => {
            row.forEach((cell, c) => {
                if (cell === 1) {
                    const b = createBrick(`SURV-${Date.now()}-${s}-${r}-${c}`, 10 + (startCol + c) * (brickW + padding), startY + r * (24 + padding), brickW, 24, 0.4 * timeHpScale, Element.PHYSICAL, 'NORMAL');
                    b.fallSpeed = (0.15 + Math.random() * 0.05) * timeSpeedScale;
                    refs.bricksRef.current.push(b);
                }
            });
        });
    }
};

export const updateSurvivorPhysics = (
    refs: GameRefs,
    stats: SurvivorStats,
    updateStats: (fn: (prev: SurvivorStats) => SurvivorStats) => void,
    settings: { enableEffects: boolean, shakeIntensity: number },
    onLevelUp: () => void,
    onGameOver: () => void,
    onVictory: () => void
) => {
    if (stats.timeAlive >= 1200) { onVictory(); return; } 

    const frame = refs.logicTimerRef.current;
    const deadlineY = CANVAS_HEIGHT - PADDLE_MARGIN_BOTTOM - 60;
    const activeHooks = getActiveTalentHooks(stats);

    // 1. Talent Passive Update
    activeHooks.forEach(h => h.onFrameUpdate?.(refs, stats, updateStats, settings));

    // 2. Permanent Ball Respawn
    const activePermanentBallCount = refs.ballsRef.current.filter(b => b.active && !b.isPhantom && !(b as any).isLivingArmorMinion && !(b as any).isSentryShot && !(b as any).isSwarmBall && !(b as any).isAcidBall).length;
    if (activePermanentBallCount < stats.ballCount) {
        const newBall = createBall(0, 1, stats.paddleElement);
        newBall.active = true; newBall.stuck = false; 
        newBall.x = refs.paddleRef.current.x + stats.paddleWidth / 2;
        newBall.y = CANVAS_HEIGHT - PADDLE_MARGIN_BOTTOM - 20;
        newBall.dx = (Math.random() - 0.5) * stats.ballSpeed; newBall.dy = -stats.ballSpeed;
        
        const lastClaimFrame = refs.lastPowerTransferFrame?.current || 0;
        if (stats.tempPowerTransfer > 0 && (frame - lastClaimFrame > 10)) {
            newBall.bonusPower = (newBall.bonusPower || 0) + stats.tempPowerTransfer;
            updateStats(prev => ({ ...prev, tempPowerTransfer: 0 }));
            if (refs.lastPowerTransferFrame) refs.lastPowerTransferFrame.current = frame;
            addFloatingText(refs, newBall.x, newBall.y, `INHERIT +${Math.floor(stats.tempPowerTransfer)}`, '#fbbf24', 16);
        }
        refs.ballsRef.current.push(newBall);
    }

    updatePaddle(refs.paddleRef.current, refs.targetXRef.current, 'FOLLOW', 10);

    // --- FIRE BARRIER LOGIC ---
    const fireBarrierLvl = stats.talentLevels['FIRE_BARRIER'] || 0;
    if (fireBarrierLvl > 0) {
        const wallH = 30; 
        const wallY = CANVAS_HEIGHT / 2 - (wallH / 2);
        if (frame % 15 === 0) { 
            refs.bricksRef.current.forEach(b => {
                if (b.hp > 0 && b.y < wallY + wallH && b.y + b.h > wallY) {
                    applyElementOnHit(b, Element.FIRE, 1, {});
                }
            });
        }
    }

    // 4. Bricks Update
    refs.bricksRef.current.forEach(b => {
        let currentFallSpeed = b.fallSpeed || 0;
        if (b.freezeStacks && b.freezeStacks > 0) {
            const flashLvl = stats.talentLevels['FLASH_FREEZE'] || 0;
            let ratio = 0.5;
            if (flashLvl === 1) ratio = 0.4;
            else if (flashLvl === 2) ratio = 0.3;
            else if (flashLvl === 3) ratio = 0.2;
            currentFallSpeed *= ratio;
        }
        b.y += currentFallSpeed;
        updateBrick(b);
    });

    // VOLT: Dynamic Overload Calculation
    const voltOverloadLvl = stats.talentLevels['KINETIC_OVERLOAD'] || 0;
    const voltPowerBonus = getKineticOverloadBonus(refs.bricksRef.current, voltOverloadLvl);

    // Track Main Ball Power for UI Sync
    let maxBallPowerBonus = 0;

    refs.ballsRef.current.forEach(ball => {
        if (!ball.active) return;

        // --- RESET RADIUS EACH FRAME ---
        // This ensures multiplicative radius modifiers (Empower Star, Survival Fittest) 
        // calculate from a clean slate and stack correctly without runaway growth or overwriting.
        ball.radius = ball.baseRadius;

        activeHooks.forEach(h => h.onBallUpdate?.(ball, refs, stats, updateStats));

        if (!ball.stuck) {
            ball.flightTimer = (ball.flightTimer || 0) + 1;
        }

        const isSentry = (ball as any).isSentryShot;
        const isSwarm = (ball as any).isSwarmBall;
        const isLance = (ball as any).isIceLance;
        const isAcid = (ball as any).isAcidBall;
        const isMinion = (ball as any).isLivingArmorMinion;
        const isMain = !ball.isPhantom && !isSentry && !isSwarm && !isLance && !isAcid && !isMinion;

        // Capture power for UI
        if (isMain) {
            const currentBonus = (ball.tempPower || 0) + (ball.bonusPower || 0);
            if (currentBonus > maxBallPowerBonus) maxBallPowerBonus = currentBonus;
        }

        if (isSentry || isSwarm || isLance || isAcid) {
            ball.y += ball.dy; ball.x += ball.dx;
            
            for (const b of refs.bricksRef.current) {
                if (b.hp > 0 && ball.x > b.x && ball.x < b.x + b.w && ball.y > b.y && ball.y < b.y + b.h) {
                    let dmg = (ball as any).sentryDamage || Math.max(1, Math.floor(stats.paddlePower * 0.5));
                    
                    if (isLance) {
                        const basePow = stats.paddlePower + (stats.randomStatBonuses?.power || 0) + voltPowerBonus;
                        dmg = Math.floor(basePow * ((ball as any).lanceDmgMult || 0.2));
                        
                        const isFrozen = b.freezeStacks && b.freezeStacks > 0;
                        b.hp -= dmg; 
                        b.flashTimer = 5;
                        spawnParticles(refs, ball.x, ball.y, '#7dd3fc', 3, settings, 'SPARK');

                        if (!isFrozen) {
                            ball.active = false;
                            break;
                        } else {
                            continue;
                        }
                    }

                    if (isAcid) { b.poisonStacks = Math.min(10, (b.poisonStacks || 0) + 1); dmg = 10; }
                    if (isSwarm) { dmg = Math.max(1, Math.floor(stats.paddlePower * 0.3)); }

                    b.hp -= dmg; b.flashTimer = 5;
                    if (isSentry) (b as any).lastHitBySentry = true;
                    if (isSwarm) activeHooks.forEach(h => h.onBallHit?.(ball, b, refs, stats, updateStats));

                    if (isSentry && (ball as any).pierceCount > 0) { 
                        (ball as any).pierceCount--;
                    }
                    else if (isSwarm) {
                        (ball as any).swarmHits--;
                        if ((ball as any).swarmHits <= 0) {
                            ball.active = false;
                            activeHooks.forEach(h => h.onBallDestroyed?.(ball, refs, stats, updateStats));
                        }
                        break;
                    }
                    else { 
                        ball.active = false; 
                        break; 
                    }
                }
            }
            if (isAcid && (ball as any).acidTimer-- <= 0) ball.active = false;
            if (ball.y < -100 || ball.y > CANVAS_HEIGHT + 100 || ball.x < -100 || ball.x > CANVAS_WIDTH + 100) {
                ball.active = false;
            }
            return; 
        }

        updateBall(ball, refs.paddleRef.current, stats.paddleWidth, () => {
            spawnBallBreak(refs, ball.x, ball.y, ball.color, settings);
            activeHooks.forEach(h => h.onBallDestroyed?.(ball, refs, stats, updateStats));
            if (ball.isPhantom || isMinion) ball.active = false;
        });

        if (ball.active && !ball.stuck && ball.dy > 0) {
            const paddleY = CANVAS_HEIGHT - PADDLE_MARGIN_BOTTOM - 10;
            if (ball.y + ball.radius >= paddleY && ball.y - ball.radius <= paddleY + 20) {
                const paddleX = refs.paddleRef.current.x;
                const paddleW = stats.paddleWidth;
                if (ball.x >= paddleX && ball.x <= paddleX + paddleW) {
                    const relativeIntersect = (ball.x - paddleX) / paddleW;
                    const MAX_BOUNCE_ANGLE = (60 * Math.PI) / 180;
                    let bounceAngle = (relativeIntersect - 0.5) * 2 * MAX_BOUNCE_ANGLE;
                    ball.dy = -Math.abs(ball.dy);
                    ball.dx = Math.sqrt(ball.dx**2 + ball.dy**2) * Math.sin(bounceAngle);
                    activeHooks.forEach(h => h.onPaddleHit?.(ball, refs, stats, updateStats));
                    soundManager.playPaddle();
                }
            }
        }

        // 砖块碰撞
        refs.bricksRef.current.forEach(b => {
            if (b.hp > 0 && ball.x < b.x + b.w + ball.radius && ball.x > b.x - ball.radius && ball.y < b.y + b.h + ball.radius && ball.y > b.y - ball.radius) {
                ball.dy *= -1;
                
                let mass = stats.ballMass + (ball.massBonus || 0);
                let speed = Math.sqrt(ball.dx**2 + ball.dy**2);
                
                // 核心伤害公式注入 Volt Overload 力量加成
                let damage = (stats.paddlePower + (stats.randomStatBonuses?.power || 0) + (ball.tempPower || 0) + (ball.bonusPower || 0) + mass * 5 + voltPowerBonus) * (speed / 5);
                
                if (stats.blizzardActiveTimer > 0) damage *= 5.0;

                // POISON: Corrosion Damage Amplification
                if (b.poisonStacks && b.poisonStacks > 0) {
                    const rotLvl = stats.talentLevels['DEEP_ROT'] || 0;
                    const bonusPerStack = rotLvl === 1 ? 0.25 : rotLvl === 2 ? 0.30 : rotLvl === 3 ? 0.35 : 0.20;
                    damage *= (1 + b.poisonStacks * bonusPerStack);
                }

                const finalDmg = Math.floor(damage);
                b.hp -= finalDmg; b.flashTimer = 5;
                
                activeHooks.forEach(h => h.onBallHit?.(ball, b, refs, stats, updateStats));
                addFloatingText(refs, b.x + b.w/2, b.y, `${finalDmg}`, finalDmg > 100 ? '#ef4444' : '#fff', finalDmg > 100 ? 20 : 14);
                soundManager.playHit(finalDmg > 100);
            }
        });
    });

    // 3. UI SYNC (Throttle this to avoid heavy re-renders, e.g., every 30 frames)
    if (frame % 30 === 0) {
        // Only update if there is a discrepancy to minimize renders
        if (Math.abs(stats.currentBallPowerBonus - maxBallPowerBonus) > 0.1) {
            updateStats(prev => ({ ...prev, currentBallPowerBonus: maxBallPowerBonus }));
        }
    }

    let totalXpGain = 0;
    let breachDamage = 0;
    refs.bricksRef.current = refs.bricksRef.current.filter(b => {
        if (b.hp > 0 && b.y + b.h >= deadlineY) {
            breachDamage++;
            activeHooks.forEach(h => h.onPlayerDamage?.(1, refs, stats, updateStats));
            return false;
        }
        if (b.hp <= 0) {
            totalXpGain += (b.scoreValue || 20);
            activeHooks.forEach(h => h.onBrickDestroyed?.(b, refs, stats, updateStats));
            spawnParticles(refs, b.x+b.w/2, b.y+b.h/2, b.color, 8, settings);
            return false;
        }
        return true;
    });

    if (totalXpGain > 0 || breachDamage > 0) {
        updateStats(prev => {
            let nextXp = prev.xp + Math.floor(totalXpGain * prev.xpMultiplier);
            let nextLvl = prev.level; let nextReq = prev.nextLevelXp;
            while (nextXp >= nextReq) { nextXp -= nextReq; nextLvl++; nextReq = Math.floor(nextReq * 1.25); onLevelUp(); }
            let nextHp = Math.max(0, prev.currentHealth - breachDamage);
            if (nextHp <= 0) onGameOver();
            return { ...prev, xp: nextXp, level: nextLvl, nextLevelXp: nextReq, currentHealth: nextHp, totalScore: prev.totalScore + totalXpGain };
        });
    }
    if (frame % 300 === 0) spawnSurvivorWave(refs, stats);
};
