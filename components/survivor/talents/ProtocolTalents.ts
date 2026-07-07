
import { registerTalent } from './TalentRegistry';
import { createBall, createFreeBall } from '../../../entities/BallEntity';
import { Element } from '../../../types';
import { addFloatingText, triggerShake, spawnParticles } from '../../../systems/ParticleSystem';
import { soundManager } from '../../../services/soundManager';
import { CANVAS_HEIGHT, CANVAS_WIDTH, PADDLE_MARGIN_BOTTOM, COLORS } from '../../../constants';

// --- [哨兵协议] 天赋树 (SENTRY) ---
// (Already Implemented correctly in previous steps, kept as is)
registerTalent('SENTRY_MODULE', {
    onFrameUpdate: (refs, stats, updateStats, settings) => {
        const frame = refs.logicTimerRef.current;
        const magLvl = stats.talentLevels['EXTENDED_MAG'] || 0;
        const laserLvl = stats.talentLevels['PIERCING_LASER'] || 0;

        let fireRate = 60;
        if (magLvl === 1) fireRate = 46;
        else if (magLvl === 2) fireRate = 40;
        else if (magLvl === 3) fireRate = 30;

        if (frame % fireRate === 0) {
            const px = refs.paddleRef.current.x;
            const pw = stats.paddleWidth;
            const positions = magLvl > 0 ? [px + 10, px + pw - 10] : [px + 10];

            positions.forEach(x => {
                const b = createBall(0, 1, Element.PHYSICAL);
                if (laserLvl > 0) {
                    b.radius = 3; b.color = '#ef4444'; b.dy = -15;
                } else {
                    b.radius = 5; b.color = '#22d3ee'; b.dy = -10;
                }
                b.x = x; b.y = CANVAS_HEIGHT - PADDLE_MARGIN_BOTTOM - 20;
                b.active = true; b.stuck = false; b.dx = 0;
                
                (b as any).isSentryShot = true;
                (b as any).isLaser = laserLvl > 0;
                (b as any).pierceCount = laserLvl > 0 ? laserLvl : 0;
                
                const basePow = stats.paddlePower + (stats.randomStatBonuses?.power || 0) + (stats.currentBallPowerBonus || 0);
                let dmgRatio = 0.5;
                if (laserLvl === 1) dmgRatio = 0.2;
                else if (laserLvl === 2) dmgRatio = 0.3;
                else if (laserLvl === 3) dmgRatio = 0.5;
                
                (b as any).sentryDamage = Math.max(1, Math.floor(basePow * dmgRatio));
                
                refs.ballsRef.current.push(b);
            });
            if (laserLvl > 0) soundManager.playHit(false); 
            else soundManager.playHit(false);
        }
    }
});

registerTalent('NANO_REPAIR', {
    onBrickDestroyed: (brick, refs, stats, updateStats) => {
        if ((brick as any).lastHitBySentry) {
            const nanoLvl = stats.talentLevels['NANO_REPAIR'] || 0;
            const chance = nanoLvl === 1 ? 0.05 : nanoLvl === 2 ? 0.1 : 0.2;
            if (Math.random() < chance) {
                updateStats(prev => {
                    const nextScrap = (prev.scrapCount || 0) + 1;
                    if (nextScrap >= 10) {
                        addFloatingText(refs, refs.paddleRef.current.x, CANVAS_HEIGHT - 100, "NANO REPAIR +1 ARMOR", '#22d3ee', 14);
                        return { ...prev, scrapCount: 0, tempArmor: Math.min(prev.maxTempArmor, prev.tempArmor + 1) };
                    } else {
                        addFloatingText(refs, brick.x, brick.y, "SCRAP +1", '#94a3b8', 10);
                        return { ...prev, scrapCount: nextScrap };
                    }
                });
            }
        }
    }
});

registerTalent('ORBITAL_STRIKE', {
    onFrameUpdate: (refs, stats, updateStats, settings) => {
        const frame = refs.logicTimerRef.current;
        const COOLDOWN = 1200; 
        const DELAY = 60; 
        const timer = stats.orbitalTimer || 0;

        if ((stats.orbitalTimer || 0) < COOLDOWN) {
            updateStats(prev => ({ ...prev, orbitalTimer: (prev.orbitalTimer || 0) + 1 }));
            return;
        }

        if (timer === COOLDOWN) {
            const bricks = refs.bricksRef.current.filter(b => b.hp > 0);
            if (bricks.length === 0) {
                updateStats(prev => ({ ...prev, orbitalTimer: 0 }));
                return;
            }

            let bestX = CANVAS_WIDTH / 2;
            let bestY = CANVAS_HEIGHT / 3;
            let maxCount = -1;
            const SAMPLES = 10;
            
            for (let i = 0; i < SAMPLES; i++) {
                const sample = bricks[Math.floor(Math.random() * bricks.length)];
                const cx = sample.x + sample.w/2;
                const cy = sample.y + sample.h/2;
                let count = 0;
                for (const b of bricks) {
                    if (b.x < cx + 75 && b.x + b.w > cx - 75 && b.y < cy + 75 && b.y + b.h > cy - 75) {
                        count++;
                    }
                }
                if (count > maxCount) {
                    maxCount = count;
                    bestX = cx;
                    bestY = cy;
                }
            }

            addFloatingText(refs, bestX, bestY, "TARGET LOCKED", '#ef4444', 20);
            for(let i=0; i<20; i++) {
                spawnParticles(refs, bestX - 75 + Math.random()*150, bestY - 75, '#ef4444', 1, settings, 'SPARK');
                spawnParticles(refs, bestX - 75 + Math.random()*150, bestY + 75, '#ef4444', 1, settings, 'SPARK');
                spawnParticles(refs, bestX - 75, bestY - 75 + Math.random()*150, '#ef4444', 1, settings, 'SPARK');
                spawnParticles(refs, bestX + 75, bestY - 75 + Math.random()*150, '#ef4444', 1, settings, 'SPARK');
            }
            
            updateStats(prev => ({
                ...prev,
                orbitalTimer: timer + 1,
                scorchedEarth: [...prev.scorchedEarth, { x: bestX, y: bestY, w: 0, h: 0, timer: -1 }] 
            }));
            
            soundManager.playAlert();
        } 
        else if (timer > COOLDOWN && timer < COOLDOWN + DELAY) {
            updateStats(prev => ({ ...prev, orbitalTimer: timer + 1 }));
        }
        else if (timer >= COOLDOWN + DELAY) {
            const marker = stats.scorchedEarth.find(z => z.timer === -1);
            if (marker) {
                const tx = marker.x;
                const ty = marker.y;
                const damage = stats.paddlePower * 10;
                
                refs.bricksRef.current.forEach(b => {
                    if (b.hp > 0 && b.x < tx + 75 && b.x + b.w > tx - 75 && b.y < ty + 75 && b.y + b.h > ty - 75) {
                        b.hp -= damage;
                        b.flashTimer = 20;
                    }
                });

                spawnParticles(refs, tx, ty, '#ef4444', 50, settings, 'FIRE');
                triggerShake(refs, settings, 25);
                soundManager.playMegaBreak();
                addFloatingText(refs, tx, ty, "ORBITAL STRIKE!", '#ef4444', 32, 'CRIT');
            }

            updateStats(prev => ({
                ...prev,
                orbitalTimer: 0,
                scorchedEarth: prev.scorchedEarth.filter(z => z.timer !== -1)
            }));
        }
    }
});

// --- [虫群协议] 天赋树 (SWARM) ---

// Helper to spawn swarm ball
const spawnSwarmBall = (x: number, y: number, refs: any) => {
    // Fleshy Pink Color
    const sb = createFreeBall(x, y, Element.PHYSICAL, 5, []);
    sb.radius = 3; 
    sb.color = '#fb7185'; // Rose-400
    sb.dx = (Math.random() - 0.5) * 6; 
    sb.dy = -4 - Math.random() * 4;
    (sb as any).isSwarmBall = true;
    (sb as any).swarmHits = 2; // Lasts 2 hits
    refs.ballsRef.current.push(sb);
}

registerTalent('HIVE_HEART', {
    onBallUpdate: (ball, refs, stats) => {
        // Visual: Main balls become fleshy
        if (!ball.isPhantom && !(ball as any).isSentryShot && !(ball as any).isSwarmBall && !(ball as any).isLivingArmorMinion) {
            if (ball.color !== '#fb7185') ball.color = '#fb7185';
        }
    },
    onBallHit: (ball, brick, refs, stats) => {
        const isSwarm = (ball as any).isSwarmBall;
        const isMain = !ball.isPhantom && !(ball as any).isSentryShot && !isSwarm && !(ball as any).isLivingArmorMinion;
        
        // Both Main and Swarm balls apply parasite
        if ((isMain || isSwarm) && !(brick as any).isParasitized) {
            (brick as any).isParasitized = true;
            addFloatingText(refs, brick.x, brick.y, "INFESTED", '#fb7185', 10);
        }
    },
    onBrickDestroyed: (brick, refs, stats, updateStats) => {
        // This is now handled under specific branches (Hatch/Drain) 
        // But we need checks here if branches are active
        if (!(brick as any).isParasitized) return;

        // BRANCH A: Hatch
        const hatchLvl = stats.talentLevels['SWARM_HATCH'] || 0;
        if (hatchLvl > 0) {
            const chance = hatchLvl === 1 ? 0.2 : hatchLvl === 2 ? 0.3 : 0.5;
            if (Math.random() < chance) {
                spawnSwarmBall(brick.x + brick.w/2, brick.y + brick.h/2, refs);
                spawnSwarmBall(brick.x + brick.w/2, brick.y + brick.h/2, refs);
            }
        }

        // BRANCH B: Drain
        const drainLvl = stats.talentLevels['SWARM_DRAIN'] || 0;
        if (drainLvl > 0) {
            const reduce = drainLvl === 1 ? 120 : drainLvl === 2 ? 180 : 300; // 2s, 3s, 5s (Frames)
            updateStats(prev => ({ ...prev, swarmRegenTimer: (prev.swarmRegenTimer || 0) - reduce }));
        }
    }
});

registerTalent('SWARM_DRAIN', {
    onFrameUpdate: (refs, stats, updateStats) => {
        const drainLvl = stats.talentLevels['SWARM_DRAIN'] || 0;
        const frame = refs.logicTimerRef.current;
        // 30s, 20s, 15s
        const interval = drainLvl === 1 ? 1800 : drainLvl === 2 ? 1200 : 900;
        
        if (frame % 60 === 0) {
            updateStats(prev => {
                const currentTimer = prev.swarmRegenTimer !== undefined ? prev.swarmRegenTimer : interval;
                const nextTimer = currentTimer - 60;
                
                if (nextTimer <= 0) {
                    addFloatingText(refs, refs.paddleRef.current.x, CANVAS_HEIGHT - 120, "HIVE REGEN +1", '#4ade80', 20);
                    soundManager.playPowerup();
                    return { 
                        ...prev, 
                        swarmRegenTimer: interval, // Reset
                        currentHealth: Math.min(prev.maxHealth, prev.currentHealth + 1) 
                    };
                }
                return { ...prev, swarmRegenTimer: nextTimer };
            });
        }
    }
});

registerTalent('SWARM_GUARD', {
    onFrameUpdate: (refs, stats, updateStats) => {
        const guardLvl = stats.talentLevels['SWARM_GUARD'] || 0;
        if (guardLvl === 0) return;

        // Use refs to track previous state to detect increases
        // Initialize if missing
        if (!(refs as any).swarmGuardTracker) {
            (refs as any).swarmGuardTracker = { hp: stats.currentHealth, armor: stats.tempArmor };
            return;
        }

        const last = (refs as any).swarmGuardTracker;
        const currentHp = stats.currentHealth;
        const currentArmor = stats.tempArmor;

        if (currentHp > last.hp || currentArmor > last.armor) {
            // Trigger Spawn
            const chance = guardLvl === 1 ? 0.2 : guardLvl === 2 ? 0.3 : 0.5;
            if (Math.random() < chance) {
                const px = refs.paddleRef.current.x + stats.paddleWidth / 2;
                spawnSwarmBall(px, CANVAS_HEIGHT - PADDLE_MARGIN_BOTTOM - 20, refs);
                addFloatingText(refs, px, CANVAS_HEIGHT - 100, "SWARM GUARD!", '#fb7185', 14);
            }
        }

        // Update Tracker
        (refs as any).swarmGuardTracker = { hp: currentHp, armor: currentArmor };
    }
});

registerTalent('SURVIVAL_FITTEST', {
    onBallDestroyed: (ball, refs, stats, updateStats) => {
        if ((ball as any).isSwarmBall) {
            // Add a buff stack (10 seconds = 600 frames)
            updateStats(prev => ({
                ...prev,
                swarmBuffs: [...(prev.swarmBuffs || []), { timer: 600 }]
            }));
        }
    },
    onFrameUpdate: (refs, stats, updateStats) => {
        // Decrement timers and remove expired
        if (stats.swarmBuffs && stats.swarmBuffs.length > 0) {
            updateStats(prev => ({
                ...prev,
                swarmBuffs: prev.swarmBuffs.map(b => ({ timer: b.timer - 1 })).filter(b => b.timer > 0)
            }));
        }
    },
    onBallUpdate: (ball, refs, stats) => {
        // Apply buffs to MAIN ball
        const isMain = !ball.isPhantom && !(ball as any).isSentryShot && !(ball as any).isSwarmBall && !(ball as any).isLivingArmorMinion;
        if (isMain) {
            const stack = stats.swarmBuffs ? stats.swarmBuffs.length : 0;
            
            // Set properties for other systems if needed (power is mostly visual/stats overlay now)
            (ball as any).swarmPower = stack; 
            (ball as any).swarmMass = stack;
            
            // Multiplicative Scaling for Radius
            // We use *= because radius is reset to baseRadius at the start of physics loop
            ball.radius *= (1 + stack * 0.05);
        }
    }
});
