
import { registerTalent } from './TalentRegistry';
import { Element } from '../../../types';
import { addFloatingText, spawnParticles, triggerShake, spawnLightning, spawnLightningArc, spawnSludgeCluster } from '../../../systems/ParticleSystem';
import { createBall } from '../../../entities/BallEntity';
import { CANVAS_WIDTH, CANVAS_HEIGHT, PADDLE_MARGIN_BOTTOM, COLORS } from '../../../constants';
import { soundManager } from '../../../services/soundManager';
import { applyElementOnHit } from '../../../entities/ElementSystem';
import { triggerVoltBurst } from './VoltTalentLogic';
import { updatePoisonHeartbeat, spreadPoison, transmutePoisonBalls, triggerBiohazardDetonation } from './PoisonTalentLogic';

// --- PYRO CATACLYSM (FIRE TREE) ---
registerTalent('PYRO_ELEMENT', {
    onBallHit: (ball, brick, refs, stats) => {
        brick.burnTimer = 600; 
        brick.burnStacks = (brick.burnStacks || 0) + 1;
        brick.flashTimer = 5;
    }
});

registerTalent('FIRE_BARRIER', {
    onBrickDestroyed: (brick, refs, stats, updateStats) => {
        if (brick.burnStacks && brick.burnStacks > 0) {
            updateStats(prev => {
                const barrierLvl = prev.talentLevels['FIRE_BARRIER'];
                if (!barrierLvl) return prev;
                const nextKills = (prev.burningDeathsAccumulator || 0) + 1;
                const req = 15;
                if (nextKills >= req) {
                    const gain = barrierLvl; 
                    addFloatingText(refs, brick.x, brick.y, `FIRE BARRIER +${gain}`, '#ef4444', 14);
                    return { 
                        ...prev, 
                        burningDeathsAccumulator: 0, 
                        tempArmor: Math.min(prev.maxTempArmor, prev.tempArmor + gain) 
                    };
                }
                return { ...prev, burningDeathsAccumulator: nextKills };
            });
        }
    }
});

registerTalent('SUNS_HEART', {
    onFrameUpdate: (refs, stats, updateStats, settings) => {
        const frame = refs.logicTimerRef.current;
        if (frame % 600 === 0) { 
            soundManager.playMegaBreak();
            triggerShake(refs, settings, 20);
            const px = refs.paddleRef.current.x; 
            const pw = stats.paddleWidth;
            const py = CANVAS_HEIGHT - PADDLE_MARGIN_BOTTOM;
            const centerX = px + pw/2;
            spawnParticles(refs, centerX, py, '#f97316', 60, settings, 'FIRE');
            addFloatingText(refs, centerX, py - 100, "SUN'S HEART!", '#ef4444', 32, 'CRIT');
            const rangeY = 250;
            refs.bricksRef.current.forEach(b => {
                if (b.hp > 0 && b.y < py) {
                    const overlapX = (b.x < px + pw) && (b.x + b.w > px);
                    const distY = py - (b.y + b.h);
                    const inRangeY = distY >= 0 && distY <= rangeY;
                    if (overlapX && inRangeY) {
                        b.y -= 150; 
                        b.burnTimer = 600; 
                        b.burnStacks = (b.burnStacks || 0) + 2;
                        b.flashTimer = 15;
                    }
                }
            });
        }
    }
});

// --- GLACIAL EPOCH (ICE TREE) ---
registerTalent('ICE_ELEMENT', {
    onBallHit: (ball, brick, refs, stats, updateStats) => {
        const flashLvl = stats.talentLevels['FLASH_FREEZE'] || 0;
        if (flashLvl > 0 && !stats.flashFreezeHistory.includes(brick.id)) {
            const reduction = flashLvl === 1 ? 0.05 : flashLvl === 2 ? 0.1 : 0.15;
            brick.hp -= Math.floor(brick.initialMaxHp * reduction);
            brick.flashTimer = 10;
            updateStats(prev => ({ ...prev, flashFreezeHistory: [...prev.flashFreezeHistory, brick.id] }));
            addFloatingText(refs, brick.x, brick.y, "FROST BITE", '#22d3ee', 12);
        }
        brick.freezeStacks = (brick.freezeStacks || 0) + 1;
        brick.flashTimer = 5;
    }
});

registerTalent('ICE_SHATTER', {
    onBrickDestroyed: (brick, refs, stats) => {
        const shatterLvl = stats.talentLevels['ICE_SHATTER'] || 0;
        if (shatterLvl > 0 && brick.freezeStacks && brick.freezeStacks > 0) {
            const range = shatterLvl === 1 ? 70 : shatterLvl === 2 ? 100 : 150;
            
            refs.bricksRef.current.forEach(other => {
                if (other !== brick && other.hp > 0) {
                    const dist = Math.hypot((other.x + other.w/2) - (brick.x + brick.w/2), (other.y + other.h/2) - (brick.y + brick.h/2));
                    if (dist < range) {
                        other.freezeStacks = (other.freezeStacks || 0) + 1;
                        other.flashTimer = 5;
                    }
                }
            });
            spawnParticles(refs, brick.x + brick.w/2, brick.y + brick.h/2, '#22d3ee', 15, { enableEffects: true }, 'ICE_SHARD');
            soundManager.playIceShatter(1);
        }
    }
});

registerTalent('ICE_LANCE', {
    onFrameUpdate: (refs, stats, updateStats) => {
        const frame = refs.logicTimerRef.current;
        const lanceLvl = stats.talentLevels['ICE_LANCE'] || 0;
        if (lanceLvl > 0 && frame % 60 === 0) {
            const px = refs.paddleRef.current.x + stats.paddleWidth / 2;
            const b = createBall(0, 1, Element.ICE);
            b.radius = 4; b.x = px; b.y = CANVAS_HEIGHT - PADDLE_MARGIN_BOTTOM - 20;
            b.active = true; b.stuck = false; b.dx = 0; b.dy = -15; b.color = '#7dd3fc';
            (b as any).isIceLance = true;
            (b as any).lanceDmgMult = lanceLvl === 1 ? 0.2 : lanceLvl === 2 ? 0.3 : 0.5;
            refs.ballsRef.current.push(b);
            soundManager.playHit(false);
        }
    }
});

registerTalent('BLIZZARD', {
    onFrameUpdate: (refs, stats, updateStats, settings) => {
        const frame = refs.logicTimerRef.current;
        if (frame % 60 === 0) {
            updateStats(prev => {
                let nextTimer = (prev.blizzardTimer || 3600) - 60;
                let nextActive = (prev.blizzardActiveTimer || 0);
                if (nextTimer <= 0) {
                    triggerShake(refs, settings, 15);
                    soundManager.playBGM('RHYTHM');
                    addFloatingText(refs, CANVAS_WIDTH/2, 200, "BLIZZARD!!!", '#22d3ee', 40, 'CRIT');
                    refs.bricksRef.current.forEach(b => { if (b.hp > 0 && b.type !== 'BARRIER') { b.freezeStacks = (b.freezeStacks || 0) + 5; b.flashTimer = 20; } });
                    return { ...prev, blizzardTimer: 3600, blizzardActiveTimer: 300 }; 
                }
                if (nextActive > 0) nextActive -= 60;
                return { ...prev, blizzardTimer: nextTimer, blizzardActiveTimer: nextActive };
            });
        }
        if (stats.blizzardActiveTimer > 0 && frame % 5 === 0) {
            spawnParticles(refs, Math.random() * CANVAS_WIDTH, -20, '#fff', 2, settings, 'SNOWFLAKE');
        }
    }
});

// --- THUNDER OVERLOAD (VOLT TREE) ---

registerTalent('VOLT_ELEMENT', {
    onBallHit: (ball, brick, refs, stats, updateStats) => {
        brick.voltMarked = true;
        const chainLvl = stats.talentLevels['CHAIN_LIGHTNING'] || 0;
        triggerVoltBurst(refs, chainLvl);
        brick.flashTimer = 5;
    }
});

registerTalent('TESLA_COIL', {
    onFrameUpdate: (refs, stats, updateStats) => {
        const frame = refs.logicTimerRef.current;
        const teslaLvl = stats.talentLevels['TESLA_COIL'] || 0;
        const interval = teslaLvl === 1 ? 120 : teslaLvl === 2 ? 90 : 60;

        if (frame % interval === 0) {
            const px = refs.paddleRef.current.x + stats.paddleWidth / 2;
            const py = CANVAS_HEIGHT - PADDLE_MARGIN_BOTTOM;

            const targets = refs.bricksRef.current
                .filter(b => b.hp > 0 && b.type !== 'BARRIER')
                .sort((a, b) => {
                    const distA = Math.hypot(a.x - px, a.y - py);
                    const distB = Math.hypot(b.x - px, b.y - py);
                    return distA - distB;
                })
                .slice(0, 3);

            targets.forEach(t => {
                t.hp -= 10;
                t.flashTimer = 5;
                t.voltMarked = true;
                spawnLightningArc(refs, px, py, t.x + t.w/2, t.y + t.h/2, COLORS.elVolt, 2);
            });
            if (targets.length > 0) {
                soundManager.playVolt();
                triggerVoltBurst(refs, stats.talentLevels['CHAIN_LIGHTNING'] || 0);
            }
        }
    }
});

registerTalent('MJOLNIR', {
    onFrameUpdate: (refs, stats, updateStats) => {
        const frame = refs.logicTimerRef.current;
        if (frame % 60 === 0) {
            triggerVoltBurst(refs, stats.talentLevels['CHAIN_LIGHTNING'] || 0);
        }
    },
    onBallUpdate: (ball, refs, stats) => {
        if (ball.isInitial && !ball.isPhantom) {
            ball.color = COLORS.elVolt;
            const range = 100;
            refs.bricksRef.current.forEach(b => {
                if (b.hp > 0 && !b.voltMarked) {
                    const dist = Math.hypot(b.x + b.w/2 - ball.x, b.y + b.h/2 - ball.y);
                    if (dist < range) {
                        b.voltMarked = true;
                        b.isPermVolt = true; 
                        addFloatingText(refs, b.x, b.y, "CHARGED", COLORS.elVolt, 10);
                    }
                }
            });
        }
    }
});

// --- VENOM CORROSION (POISON TREE) ---
registerTalent('POISON_ELEMENT', {
    onBallHit: (ball, brick, refs, stats) => {
        // 初始施加一层
        brick.poisonStacks = Math.min(10, (brick.poisonStacks || 0) + 1);
        brick.flashTimer = 5;
    },
    onFrameUpdate: (refs, stats, updateStats) => {
        const frame = refs.logicTimerRef.current;
        if (frame % 60 === 0) {
            updatePoisonHeartbeat(refs, stats, updateStats);
        }
    },
    onBrickDestroyed: (brick, refs, stats) => {
        spreadPoison(brick, refs, stats);
        transmutePoisonBalls(brick, refs, stats);
    }
});

registerTalent('BIOHAZARD', {
    onFrameUpdate: (refs, stats, updateStats) => {
        const frame = refs.logicTimerRef.current;
        if (frame % 60 === 0) {
            updateStats(prev => {
                const nextCD = (prev.biohazardTimer || 1800) - 60;
                if (nextCD <= 0) {
                    triggerBiohazardDetonation(refs, stats, updateStats);
                    return { ...prev, biohazardTimer: 1800 };
                }
                return { ...prev, biohazardTimer: nextCD };
            });
        }
    }
});
