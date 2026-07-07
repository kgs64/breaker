
import React from 'react';
import { GameRefs, GameCallbacks, DemoPlayerStats, DemoStageConfig, Element, Brick, DishType } from '../types';
import { CANVAS_WIDTH, CANVAS_HEIGHT, PADDLE_MARGIN_BOTTOM, COLORS, IS_MOBILE } from '../constants';
import { updatePaddle } from '../entities/PaddleEntity';
import { updateBall, enforceMinVerticalVelocity, createFreeBall, createBall } from '../entities/BallEntity';
import { createBrick, updateBrick } from '../entities/BrickEntity';
import { applyElementOnHit, applyNoteMark, processFireReaction, processVoltReaction, clusterBricks } from '../entities/ElementSystem';
import { spawnParticles, addFloatingText, triggerShake, spawnLightning, spawnFireCluster, spawnIceCluster, spawnSludgeCluster, spawnBallBreak } from './ParticleSystem';

// Fix: Added helper to gather session stats from refs for callbacks
const gatherSessionStatsFromRefs = (refs: GameRefs) => {
    return {
        damageDealt: refs.statsRunDamageRef.current,
        bricksBroken: refs.statsRunBricksRef.current,
        highestHit: refs.statsRunHighestHitRef.current,
        maxCombo: refs.statsRunMaxComboRef.current,
        focusUses: refs.statsRunFocusUsesRef.current,
        shopPurchases: refs.statsRunShopPurchasesRef.current,
        rerolls: refs.statsRunRerollsRef.current,
        ballsLaunched: refs.statsRunBallsLaunchedRef.current,
        bossesKilled: refs.statsRunBossesKilledRef.current,
        trinketsBought: refs.statsTrinketsBoughtRef.current,
        elementStorms: refs.statsRunElementStormsRef.current
    };
};

export const spawnPhantomBall = (refs: GameRefs, stats: DemoPlayerStats, x: number, y: number, callbacks: GameCallbacks, hasTrinket: (id: string) => boolean) => {
    // LONE WOLF: Absorb (Temporary)
    if (hasTrinket('lone_wolf')) {
        let count = 1;
        // Synergy with Phantom Troupe: Double absorption
        if (hasTrinket('phantom_troupe')) count = 2;

        refs.loneWolfTempStatsRef.current.power += count;
        refs.loneWolfTempStatsRef.current.mass += count;
        addFloatingText(refs, x, y, count > 1 ? "ABSORBED x2" : "ABSORBED", COLORS.elPhysical, 16);
        callbacks.playSound('POWERUP');
        return;
    }

    // CAP: 40
    const activePhantoms = refs.ballsRef.current.filter(b => b.active && b.isPhantom).length;
    if (activePhantoms >= 40) return;

    const speed = stats.ballSpeed * 1.0; 
    let element = Element.PHYSICAL;
    let extras: Element[] = [];
    
    if (hasTrinket('creation_power')) {
        const els = [Element.FIRE, Element.ICE, Element.VOLT, Element.POISON];
        element = els[Math.floor(Math.random() * els.length)];
    }

    const ball = createFreeBall(x, y, element, speed, extras);
    ball.isPhantom = true;
    ball.maxPhantomTime = hasTrinket('catalyst') ? 3 * 60 : 2 * 60; // 2s (Base) or 3s (Catalyst)
    ball.phantomTimer = ball.maxPhantomTime;
    ball.color = COLORS.elPhantom;
    ball.radius = 6; 
    refs.ballsRef.current.push(ball);
    
    // Phantom Troupe: Double Spawn
    if (hasTrinket('phantom_troupe')) {
        if (activePhantoms + 1 >= 40) return; // Check cap again
        
        const ball2 = createFreeBall(x, y, element, speed, extras);
        ball2.isPhantom = true;
        ball2.maxPhantomTime = ball.maxPhantomTime;
        ball2.phantomTimer = ball.maxPhantomTime;
        ball2.color = COLORS.elPhantom;
        ball2.radius = 6;
        ball2.dx = -ball.dx;
        refs.ballsRef.current.push(ball2);
    }
    
    addFloatingText(refs, x, y, "PHANTOM", COLORS.elPhantom, 12);
};

export const updatePhysics = (
    refs: GameRefs, 
    stats: DemoPlayerStats, 
    setStats: React.Dispatch<React.SetStateAction<DemoPlayerStats>>,
    stageConfig: DemoStageConfig,
    settings: { enableEffects: boolean, shakeIntensity: number },
    callbacks: GameCallbacks,
    controlMode: 'FOLLOW' | 'DIRECT'
) => {
    // HELPER: Check if trinket is owned AND active (not disabled)
    const hasTrinket = (id: string) => stats.trinkets.includes(id) && !stats.disabledTrinkets.includes(id);
    const isWokMode = hasTrinket('iron_wok');

    // 1. Update Paddle
    let effectivePWidth = stats.paddleWidth;
    if (hasTrinket('napkin')) effectivePWidth *= 2;
    if (hasTrinket('shaping_wand')) effectivePWidth = Math.floor(effectivePWidth * 0.7);
    
    // Pass Global Speed Mod AND Trinket Speed Multiplier
    // Heavy Shackles: 0.5x speed
    const trinketSpeedMult = hasTrinket('heavy_shackles') ? 0.5 : 1.0;
    
    updatePaddle(refs.paddleRef.current, refs.targetXRef.current, controlMode, stats.globalPaddleSpeedMod || 0, trinketSpeedMult);

    const isLoneWolf = hasTrinket('lone_wolf');

    // 2. Dynamic Radius Update
    refs.ballsRef.current.forEach(ball => {
        if (hasTrinket('gravity_core')) {
                const effectiveMass = stats.ballMass + (isLoneWolf ? refs.loneWolfTempStatsRef.current.mass : 0) + (ball.massBonus || 0);
                ball.radius = ball.baseRadius * (1 + 0.2 * effectiveMass);
        }
    });
    
    // UPDATE BRICKS LOGIC (Movement, Timers)
    const paddleCenterX = refs.paddleRef.current.x + effectivePWidth / 2;
    const hasRangeHood = hasTrinket('range_hood');

    refs.bricksRef.current.forEach(b => {
        updateBrick(b);
        
        // Range Hood Logic
        if (hasRangeHood && b.type === 'DISH' && b.hp > 0 && b.y > 0) { // Only attract if on screen
             const dx = paddleCenterX - (b.x + b.w / 2);
             const suctionSpeed = 3.0; // Attraction Speed
             if (Math.abs(dx) > suctionSpeed) {
                 b.x += Math.sign(dx) * suctionSpeed;
             } else {
                 b.x += dx; // Snap
             }
        }
    });

    // 3. Periodic Logic
    const frame = refs.logicTimerRef.current;
    const stdFrame = 60; // 1 second roughly at 60fps

    // RHYTHM ENGINE LOGIC (V4.0)
    if (stats.hasRhythmEngine) {
        const now = Date.now();
        // Window Duration logic...
        let windowDuration = Math.max(800, 2000 - (stats.rhythmLevel - 1) * 200);
        
        // SPEED BUMP Trinket: Double window duration
        if (hasTrinket('speed_bump')) {
            windowDuration *= 2;
        }
        
        // Initialize or Update Window State
        if (stats.nextWindowTime === 0 || now > stats.nextWindowTime + windowDuration + 5000) {
             const randomDelay = 2000 + Math.random() * 3000;
             setStats(prev => ({ ...prev, nextWindowTime: now + randomDelay, isWindowActive: false }));
        } else {
             if (!stats.isWindowActive && now >= stats.nextWindowTime) {
                 setStats(prev => ({ ...prev, isWindowActive: true }));
                 callbacks.playSound('ALERT'); 
             }
             else if (stats.isWindowActive && now >= stats.nextWindowTime + windowDuration) {
                 const randomDelay = 2000 + Math.random() * 3000;
                 setStats(prev => {
                     return { ...prev, isWindowActive: false, nextWindowTime: now + randomDelay };
                 });
             }
        }
    }

    // IMPROVISATION (New Logic V4.2): Stationary Paddle + Active Ball
    if (stats.hasRhythmEngine && hasTrinket('improvisation')) {
        const activeBalls = refs.ballsRef.current.some(b => b.active && !b.stuck);
        const currentPaddleX = refs.paddleRef.current.x;
        const lastPaddleX = refs.lastPaddleXRef.current;
        
        // Check movement (threshold 0.1)
        const isStationary = Math.abs(currentPaddleX - lastPaddleX) < 0.1;
        
        if (activeBalls && isStationary) {
            refs.paddleStationaryFramesRef.current++;
            
            // 1 Second = 60 Frames (Was 120)
            if (refs.paddleStationaryFramesRef.current >= 60) {
                refs.paddleStationaryFramesRef.current = 0;
                
                // Trigger Beat Fill
                setStats(prev => {
                    const currentReq = prev.beatsRequired;
                    const newBeats = prev.currentBeats + 1;
                    const isFull = newBeats >= currentReq; 
                    
                    if (isFull) {
                        const currentLvl = prev.rhythmLevel; // Should match currentReq normally
                        let marksApplied = 0; // TRACK APPLIED MARKS

                        // LOGIC:
                        if (currentLvl < 5) {
                             // Mark specific amount (equal to level)
                             const targets = refs.bricksRef.current.filter(b => b.type !== 'BARRIER' && b.type !== 'JUNK' && b.type !== 'FORTRESS' && b.type !== 'RAINBOW' && !b.noteMarked);
                             const shuffled = targets.sort(() => 0.5 - Math.random());
                             shuffled.slice(0, currentLvl).forEach(b => {
                                 if (applyNoteMark(b, { voiceOfThunder: hasTrinket('voice_of_thunder') })) marksApplied++;
                             });
                             addFloatingText(refs, CANVAS_WIDTH/2, CANVAS_HEIGHT/2, `RHYTHM LV${currentLvl}`, COLORS.elNote, 30);
                        } else {
                             // Level 5: Mark All
                             refs.bricksRef.current.forEach(b => {
                                if (b.type !== 'BARRIER' && b.type !== 'JUNK' && b.type !== 'FORTRESS' && b.type !== 'RAINBOW') {
                                    if (applyNoteMark(b, { voiceOfThunder: hasTrinket('voice_of_thunder') })) marksApplied++;
                                }
                            });
                            addFloatingText(refs, CANVAS_WIDTH/2, CANVAS_HEIGHT/2, "FULL RESONANCE!", COLORS.elNote, 40);
                        }
                        callbacks.playSound('POWERUP');
                        
                        let nextComboBonus = prev.bonusComboPerHit || 0;
                        if (hasTrinket('combo_beat')) {
                            // Scale with actual marks applied this turn
                            nextComboBonus += marksApplied; 
                        }

                        // RESET LOGIC:
                        // If 5 -> Reset to 2. Else +1.
                        const nextLvl = currentLvl >= 5 ? 2 : currentLvl + 1;

                        return { 
                            ...prev, 
                            currentBeats: 0, 
                            beatsRequired: nextLvl,
                            rhythmLevel: nextLvl,
                            bonusComboPerHit: nextComboBonus
                        };
                    } else {
                        addFloatingText(refs, CANVAS_WIDTH/2, CANVAS_HEIGHT - 100, "IMPROVISATION", COLORS.elNote, 14);
                        return { ...prev, currentBeats: newBeats };
                    }
                });
            }
        } else {
            // Reset timer if moved or no balls
            refs.paddleStationaryFramesRef.current = 0;
        }
        
        refs.lastPaddleXRef.current = currentPaddleX;
    }

    // 1-SECOND INTERVAL LOGIC
    if (frame % stdFrame === 0) {
        // Progenitor Virus
        if (hasTrinket('progenitor_virus')) {
            const infected = refs.bricksRef.current.filter(b => b.poisonStacks && b.poisonStacks > 0);
            infected.forEach(src => {
                refs.bricksRef.current.forEach(target => {
                        const dx = Math.abs(target.x - src.x);
                        const dy = Math.abs(target.y - src.y);
                        if (dx <= src.w + 10 && dy <= src.h + 10 && target !== src) {
                            if (!target.poisonStacks) {
                                applyElementOnHit(target, Element.POISON);
                                addFloatingText(refs, target.x, target.y, "INFECT", COLORS.elPoison, 10);
                            }
                        }
                });
            });
        }
    }

    // 2-SECOND INTERVAL (Healer, Eternal Fire)
    if (frame % (stdFrame * 2) === 0) {
        // HEALER DRONE
        refs.bricksRef.current.forEach(b => {
            if (b.type === 'HEALER_DRONE') {
                refs.bricksRef.current.forEach(target => {
                        if (target !== b && target.hp < target.maxHp && target.type !== 'BARRIER') {
                            const dist = Math.sqrt((target.x - b.x)**2 + (target.y - b.y)**2);
                            if (dist < 100) {
                                const healAmt = 20;
                                target.hp = Math.min(target.maxHp, target.hp + healAmt);
                                addFloatingText(refs, target.x, target.y, `+${healAmt}`, COLORS.brickHealing, 12);
                            }
                        }
                });
            }
        });

        // ETERNAL FIRE
        if (hasTrinket('eternal_fire')) {
            const burning = refs.bricksRef.current.filter(b => b.burnTimer && b.burnTimer > 0);
            burning.forEach(src => {
                const neighbors = refs.bricksRef.current.filter(target => {
                    const dx = Math.abs(target.x - src.x);
                    const dy = Math.abs(target.y - src.y);
                    return (dx <= src.w + 10 && dy <= src.h + 10 && target !== src);
                });
                
                if (neighbors.length > 0) {
                    const target = neighbors[Math.floor(Math.random() * neighbors.length)];
                    applyElementOnHit(target, Element.FIRE, 1, { eternalFire: true });
                }
            });
        }
    }

    // 6-SECOND INTERVAL (Element Storm)
    if (frame % (stdFrame * 6) === 0) {
        if (stats.activeStageFlags.includes('ELEMENT_STORM')) {
             const elements = [Element.FIRE, Element.ICE, Element.VOLT, Element.POISON];
             let appliedCount = 0;
             refs.bricksRef.current.forEach(b => {
                 if (b.type !== 'BARRIER' && b.type !== 'RAINBOW' && b.type !== 'FORTRESS') {
                     const rand = elements[Math.floor(Math.random() * elements.length)];
                     applyElementOnHit(b, rand, 1, {}, () => {});
                     spawnParticles(refs, b.x+b.w/2, b.y+b.h/2, '#fbbf24', 2, settings);
                     appliedCount++;
                 }
             });
             if (appliedCount > 0) {
                 addFloatingText(refs, CANVAS_WIDTH/2, 200, "STORM PULSE!", '#fbbf24', 32);
                 refs.statsRunElementStormsRef.current++; // NEW: Track storm triggers
             }
        }
    }

    // --- ENDLESS MODE UPDATE (10s Tick) ---
    if (stats.isEndless) {
        refs.endlessSpawnTimerRef.current++;
        if (refs.endlessSpawnTimerRef.current >= 600) { // 10 Seconds
            refs.endlessSpawnTimerRef.current = 0;
            const brickStep = 24 + 8; // Height + Padding
            
            // 1. Shift all non-falling bricks down
            refs.bricksRef.current.forEach(b => {
                if (b.type !== 'DISH' && b.type !== 'JUNK') {
                    b.y += brickStep;
                }
            });
            
            // 2. Spawn a new row at the top (y=80)
            const cols = IS_MOBILE ? 7 : 10;
            const padding = 8;
            const availableWidth = CANVAS_WIDTH - 40;
            const brickW = (availableWidth - (cols - 1) * padding) / cols;
            const hpScalar = stageConfig.brickHpScalar;
            
            for (let c = 0; c < cols; c++) {
                let type: Brick['type'] = 'NORMAL';
                let element = Element.PHYSICAL;
                
                // Randomization for new row
                if (Math.random() < 0.2) {
                    const els = [Element.FIRE, Element.ICE, Element.VOLT, Element.POISON, Element.ARCANE];
                    element = els[Math.floor(Math.random() * els.length)];
                }
                if (Math.random() < 0.1) type = 'HARD';
                if (Math.random() < 0.02) type = 'EXPLOSIVE';
                
                const b = createBrick(
                    `ENDLESS-${Date.now()}-${c}`,
                    20 + c * (brickW + padding),
                    80, // Top Row Y
                    brickW,
                    24,
                    hpScalar,
                    element,
                    type
                );
                refs.bricksRef.current.push(b);
            }
            
            addFloatingText(refs, CANVAS_WIDTH/2, 120, "TIER ADVANCING...", '#ef4444', 24);
            callbacks.playSound('ALERT');
        }
    }

    // 4. Per-Brick Timer Logic (Zombie, Factory)
    refs.bricksRef.current.forEach(b => {
        if (b.type === 'ZOMBIE') {
            if (b.timer !== undefined && b.timer <= 0) {
                b.timer = b.maxDelay; 
                const neighbors = refs.bricksRef.current.filter(target => {
                    const dx = Math.abs(target.x - b.x);
                    const dy = Math.abs(target.y - b.y);
                    return (dx <= b.w + 10 && dy <= b.h + 10 && target !== b && target.type !== 'ZOMBIE' && target.type !== 'BARRIER');
                });
                if (neighbors.length > 0) {
                    const target = neighbors[Math.floor(Math.random() * neighbors.length)];
                    target.type = 'ZOMBIE';
                    target.color = COLORS.brickZombie;
                    target.maxDelay = 600; 
                    target.timer = 600;
                    target.hp = target.maxHp;
                    target.burnTimer = 0;
                    target.burnStacks = 0;
                    target.freezeStacks = 0;
                    target.voltMarked = false;
                    target.poisonStacks = 0;
                    target.evocationMarked = false;
                    target.virusTimer = 0;
                    addFloatingText(refs, target.x, target.y, "INFECTED", COLORS.brickZombie, 12);
                }
            }
        }
        else if (b.type === 'FACTORY') {
            if (b.timer !== undefined && b.timer <= 0) {
                b.timer = b.maxDelay;
                const spawnY = b.y + b.h + 10;
                const blocked = refs.bricksRef.current.some(other => 
                    Math.abs(other.x - b.x) < 5 && Math.abs(other.y - spawnY) < 5
                );
                
                if (!blocked && spawnY < CANVAS_HEIGHT - 200) {
                     refs.bricksRef.current.push(createBrick(
                         `FACT-${Date.now()}`,
                         b.x, spawnY, b.w, b.h,
                         1,
                         Element.PHYSICAL,
                         'JUNK'
                     ));
                     addFloatingText(refs, b.x, b.y, "PRODUCTION", '#fff', 12);
                }
            }
        }
    });

    // 6. Ball Updates & Collision
    refs.ballsRef.current.forEach(ball => {
            
            // --- WOK PHYSICS RELEASE LOGIC ---
            if (ball.stuck && isWokMode && ball.wokTimer !== undefined) {
                ball.wokTimer--;
                if (ball.wokTimer <= 0) {
                    // TOSS IT
                    const paddleVel = refs.paddleRef.current.velocity;
                    // REDUCED FORCE: Smoother tossing
                    const tossForce = Math.abs(paddleVel) * 0.08; // Reduced further for control
                    const speed = stats.ballSpeed + tossForce;
                    
                    // Angle Logic: 
                    // Velocity determines horizontal force
                    // Base launch is UP, paddle adds Sideways
                    ball.stuck = false;
                    ball.dy = -speed;
                    // REDUCED LATERAL: Less wild flying
                    ball.dx = paddleVel * 0.2; // Reduced further
                    
                    // Heat Up
                    ball.heat = (ball.heat || 0) + 1;
                    if (ball.heat > 3) addFloatingText(refs, ball.x, ball.y - 20, "SEARING!", '#f97316', 16);
                    if (ball.heat > 6) addFloatingText(refs, ball.x, ball.y - 20, "PLASMA!", '#3b82f6', 20);
                    
                    callbacks.playSound('EXPLOSION'); // Heavy tossing sound
                    spawnParticles(refs, ball.x, ball.y, '#f97316', 5, settings, 'FIRE');
                }
            }

            // --- WOK GRAVITY LOGIC ---
            if (!ball.stuck && isWokMode && ball.dy < 10) {
                ball.dy += 0.15; // Gravity
            }

            // Rescue Logic
            const paddleHitY = CANVAS_HEIGHT - PADDLE_MARGIN_BOTTOM - 10;
            const hitWindow = 20; 
            if (!ball.stuck && ball.y > paddleHitY && ball.y < paddleHitY + hitWindow) {
                if (ball.x >= refs.paddleRef.current.x - 30 && ball.x <= refs.paddleRef.current.x + effectivePWidth + 30) {
                    // For non-Wok mode rescue
                    if (!isWokMode && ball.dy > 0) {
                        ball.dy = -Math.abs(ball.dy);
                        ball.dx += (Math.random() - 0.5) * 4;
                        callbacks.playSound('POWERUP');
                        addFloatingText(refs, ball.x, ball.y, "RESCUE!", COLORS.accent, 16);
                        
                        if (hasTrinket('graze')) {
                            refs.comboRef.current += 20; 
                            addFloatingText(refs, ball.x, ball.y - 20, "+20 COMBO", COLORS.accent, 14);
                            callbacks.playSound('COMBO', refs.comboRef.current);
                        }
                    }
                }
            }
    
            updateBall(
                ball, 
                refs.paddleRef.current, 
                effectivePWidth, 
                () => {
                    // --- BALL MISS LOGIC ---
                    spawnBallBreak(refs, ball.x, ball.y, ball.color, settings);
                    callbacks.playSound('BALL_LOST');

                    const hasVoltProperty = ball.element === Element.VOLT || ball.additionalElements?.includes(Element.VOLT);

                    if (hasVoltProperty) {
                        const triggered = processVoltReaction(
                            refs.bricksRef.current, 
                            (x, y, c, n) => spawnParticles(refs, x, y, c, n, settings),
                            (x, y, t, c, s, type) => addFloatingText(refs, x, y, t, c, s, type), 
                            () => triggerShake(refs, settings, 10),
                            (x, y, c, s) => spawnLightning(refs, x, y, c, s),
                            () => callbacks.playSound('THUNDER'), 
                            {
                                chainLightning: hasTrinket('chain_lightning'),
                                energyBattery: hasTrinket('energy_battery'),
                                fireThunder: hasTrinket('fire_thunder'),
                                ballLightning: hasTrinket('ball_lightning'),
                            },
                            stats.globalVoltMult
                        );
                        if (triggered) callbacks.playSound('VOLT');
                    }
                    
                    if (ball.element === Element.FIRE || ball.additionalElements?.includes(Element.FIRE)) {
                        if (hasTrinket('parting_gift')) {
                            const targets = [...refs.bricksRef.current].sort(() => Math.random() - 0.5).slice(0, 5);
                            targets.forEach(b => {
                                applyElementOnHit(b, Element.FIRE, 2, {});
                                b.flashTimer = 10;
                            });
                        }
                    }

                    if (ball.isPhantom) {
                        if (hasTrinket('catalyst')) {
                            refs.comboRef.current += 4;
                            addFloatingText(refs, ball.x, ball.y, "+4 COMBO (CATALYST)", '#fff', 14);
                        }
                        
                        if (hasTrinket('mana_storm')) {
                            setStats(prev => {
                                const newLost = (prev.phantomBallsLost || 0) + 1;
                                if (newLost >= 15) { 
                                    setTimeout(() => {
                                        const rewardBall = createFreeBall(refs.paddleRef.current.x + effectivePWidth/2, CANVAS_HEIGHT - 60, Element.ARCANE, stats.ballSpeed, stats.additionalElements);
                                        refs.ballsRef.current.push(rewardBall);
                                        addFloatingText(refs, refs.paddleRef.current.x, CANVAS_HEIGHT - 80, "MANA STORM!", COLORS.elArcane, 20);
                                        callbacks.playSound('POWERUP');
                                    }, 100);
                                    return { ...prev, phantomBallsLost: 0 };
                                }
                                return { ...prev, phantomBallsLost: newLost };
                            });
                        }
                        return; 
                    }

                    // COOL DOWN (Wok Mode)
                    if (isWokMode && ball.heat && ball.heat > 0) {
                        ball.heat = Math.max(0, ball.heat - 3); // Significant cooldown on miss
                        addFloatingText(refs, ball.x, ball.y, "COOLED DOWN", '#60a5fa', 14);
                    }

                    const remainingBalls = refs.ballsRef.current.filter(b => b.active && !b.isPhantom).length;
                    
                    if (hasTrinket('cursive_script') && ball.hitCount && ball.hitCount > 0) {
                        setStats(prev => ({
                            ...prev,
                            pendingComboBonus: (prev.pendingComboBonus || 0) + (ball.hitCount || 0)
                        }));
                        refs.pendingCursiveScriptBonusRef.current += ball.hitCount;
                        addFloatingText(refs, ball.x, ball.y, `STORED ${ball.hitCount} COMBO`, '#fff', 16);
                    }
                    
                    if (stats.perkRevivalCombo > 0 && remainingBalls === 0 && !refs.isHarvestingRef.current) {
                        refs.nextTurnComboBonusRef.current += 2 * stats.perkRevivalCombo;
                    }
                    
                    if (stats.perkGoldIngot > 0 && ball.isInitial) {
                        const goldAmount = stats.perkGoldIngot;
                        setStats(prev => ({...prev, gold: prev.gold + goldAmount}));
                        addFloatingText(refs, ball.x, ball.y, `+${goldAmount} GOLD`, COLORS.gold, 16);
                    }
                    
                    callbacks.playSound('EXPLOSION');
                    triggerShake(refs, settings, 20);
                    
                    // --- GRAND MOVEMENT LOGIC (End of Launch) ---
                    if (remainingBalls === 0 && hasTrinket('grand_movement') && !refs.isHarvestingRef.current) {
                        const noteBricks = refs.bricksRef.current.filter(b => b.noteMarked);
                        const count = noteBricks.length;
                        
                        if (count > 0) {
                            let addedCombo = 0;
                            let goldGain = 0;
                            let massBonus = 0;
                            let allElements = false;
                            
                            if (count >= 1) {
                                addedCombo += 10;
                                goldGain += 2;
                            }
                            if (count >= 6) {
                                addedCombo += 10; 
                                goldGain += 6; 
                                massBonus += 2;
                            }
                            if (count >= 11) {
                                addedCombo += 10; 
                                goldGain += 2; 
                                allElements = true;
                            }
                            if (count >= 16) {
                                addedCombo += 20; 
                                const els = [Element.FIRE, Element.ICE, Element.VOLT, Element.POISON];
                                refs.bricksRef.current.forEach(b => {
                                    if (b.type !== 'BARRIER') {
                                        applyElementOnHit(b, els[Math.floor(Math.random()*4)]);
                                        applyElementOnHit(b, els[Math.floor(Math.random()*4)]);
                                    }
                                });
                                addFloatingText(refs, CANVAS_WIDTH/2, 200, "GRAND FINALE!", COLORS.elNote, 32);
                            }
                            
                            refs.nextTurnComboBonusRef.current += addedCombo;
                            setStats(prev => ({ 
                                ...prev, 
                                gold: prev.gold + goldGain,
                                nextTurnMassBonus: (prev.nextTurnMassBonus || 0) + massBonus,
                                nextTurnOmniElement: prev.nextTurnOmniElement || allElements
                            }));
                            
                            addFloatingText(refs, CANVAS_WIDTH/2, CANVAS_HEIGHT - 120, `MOVEMENT: ${count} NOTES`, COLORS.elNote, 24);
                            if (goldGain > 0) addFloatingText(refs, CANVAS_WIDTH/2, CANVAS_HEIGHT - 90, `+${goldGain} GOLD`, COLORS.gold, 20);
                            
                            noteBricks.forEach(b => {
                                b.noteMarked = false;
                                spawnParticles(refs, b.x + b.w/2, b.y + b.h/2, COLORS.elNote, 3, settings);
                            });
                            callbacks.playSound('POWERUP');
                        }
                    }
                    
                    if (remainingBalls > 0) {
                        return;
                    }

                    refs.comboRef.current = 0; 
                    
                    if (refs.isHarvestingRef.current) {
                        refs.harvestLivesRef.current--;
                        callbacks.setDisplayHarvestLives(refs.harvestLivesRef.current);
                        if (refs.harvestLivesRef.current <= 0) {
                                if (hasTrinket('napkin')) setStats(s => ({ ...s, paddleWidth: Math.floor(s.paddleWidth * 0.8) }));
                                if (hasTrinket('big_mac_banana') && Math.random() < (1/15)) {
                                    setStats(s => ({ ...s, trinkets: s.trinkets.filter(t => t !== 'big_mac_banana'), gold: s.gold + 5 }));
                                }
                                // Fix: Added required sessionStats argument to onLevelComplete call
                                callbacks.onLevelComplete(refs.hpRef.current, refs.armorRef.current, refs.scoreRef.current, true, gatherSessionStatsFromRefs(refs));
                        } else {
                                callbacks.resetTurn();
                        }
                    } else if (refs.objectiveMetRef.current) {
                            refs.pausedRef.current = true;
                            callbacks.setShowObjectiveChoice(true);
                    } else {
                        const hasChargeShield = hasTrinket('charge_shield');
                        const isProtected = stats.tempArmor > 0;
                        let damageToTake = (hasChargeShield && isProtected) ? 2 : 1;
                        if (hasTrinket('napkin')) damageToTake += 1; // Napkin penalty: +1 Damage Taken
                        
                        for(let i=0; i<damageToTake; i++) {
                            if (stats.tempArmor > 0) {
                                const newTemp = stats.tempArmor - 1;
                                const extraLost = (stats.tempArmorLostThisStage || 0) + 1;
                                setStats(prev => ({ 
                                    ...prev, 
                                    tempArmor: newTemp,
                                    tempArmorLostThisStage: extraLost 
                                }));
                                addFloatingText(refs, CANVAS_WIDTH/2, CANVAS_HEIGHT - 100, "TEMP ARMOR BREAK!", '#facc15', 24);
                            } else if (refs.armorRef.current > 0) {
                                refs.armorRef.current--;
                                callbacks.setDisplayArmor(refs.armorRef.current);
                            } else {
                                if (refs.hpRef.current <= 1 && hasTrinket('unbeatable_shield') && stats.unbeatableShieldCharges > 0) {
                                    setStats(prev => {
                                        const newCharges = prev.unbeatableShieldCharges - 1;
                                        let newTrinkets = prev.trinkets;
                                        if (newCharges <= 0) {
                                            newTrinkets = prev.trinkets.map(t => t === 'unbeatable_shield' ? 'broken_shield' : t);
                                            addFloatingText(refs, CANVAS_WIDTH/2, CANVAS_HEIGHT/2, "SHIELD BROKEN!", '#ef4444', 32);
                                        } else {
                                            addFloatingText(refs, CANVAS_WIDTH/2, CANVAS_HEIGHT/2, "DEATH DEFIED!", '#facc15', 32);
                                        }
                                        return { 
                                            ...prev, 
                                            unbeatableShieldCharges: newCharges,
                                            trinkets: newTrinkets,
                                            tempArmor: 1 
                                        };
                                    });
                                } 
                                else if (refs.hpRef.current <= 1 && stats.hasGlobalRevive) {
                                    setStats(prev => ({ ...prev, hasGlobalRevive: false }));
                                    addFloatingText(refs, CANVAS_WIDTH/2, CANVAS_HEIGHT/2, "REVIVED!", '#3b82f6', 40);
                                    callbacks.playSound('POWERUP');
                                }
                                else {
                                    refs.hpRef.current--;
                                    callbacks.setDisplayHp(refs.hpRef.current);
                                }
                            }
                        }
                        
                        if (refs.hpRef.current <= 0) {
                            // Fix: Added required sessionStats argument to onGameOver call
                            callbacks.onGameOver(gatherSessionStatsFromRefs(refs));
                        } else {
                            callbacks.resetTurn();
                        }
                    }
                }
            );

            // --- PADDLE COLLISION LOGIC ---
            if (ball.active && !ball.stuck) {
                const paddleHitY = CANVAS_HEIGHT - PADDLE_MARGIN_BOTTOM - 10;
                
                let hitMain = (ball.y + ball.radius >= paddleHitY) && 
                                (ball.y - ball.radius <= paddleHitY + hitWindow) &&
                                (ball.x >= refs.paddleRef.current.x) && 
                                (ball.x <= refs.paddleRef.current.x + effectivePWidth);
                
                // WOK SUCTION (Extended Range)
                if (isWokMode && !hitMain && ball.dy > 0) {
                    const suctionRange = 30; // Extra pixels on each side
                    const inSuctionBox = (ball.y + ball.radius >= paddleHitY) && 
                                         (ball.y - ball.radius <= paddleHitY + hitWindow + 20) && // Taller window
                                         (ball.x >= refs.paddleRef.current.x - suctionRange) && 
                                         (ball.x <= refs.paddleRef.current.x + effectivePWidth + suctionRange);
                    if (inSuctionBox) hitMain = true;
                }
                
                // --- PADDLE vs DISH Collision (Catching Food) ---
                refs.bricksRef.current.forEach(b => {
                    if (b.type === 'DISH' && b.hp > 0) {
                        // Check intersection with paddle
                        if (b.y + b.h >= paddleHitY && b.y < paddleHitY + hitWindow &&
                            b.x + b.w > refs.paddleRef.current.x && b.x < refs.paddleRef.current.x + effectivePWidth) {
                                b.hp = 0; // Caught
                                
                                // NEW: Gain Combo on catch (treated like a standard ball hit)
                                let comboGain = 1;
                                
                                // Apply Standard Combo Multipliers
                                if (hasTrinket('demon_pact')) comboGain *= 2; 
                                if (hasTrinket('divinity')) comboGain *= 3;
                                
                                // Apply Additive Combo Bonuses
                                if (hasTrinket('cognitive_bias')) {
                                    comboGain += refs.cognitiveBiasBonusRef.current;
                                }
                                if (hasTrinket('convex_lens') && stats.activeFocusLevel > 0) {
                                    comboGain += (stats.activeFocusLevel / 4);
                                }
                                if (stats.bonusComboPerHit && stats.bonusComboPerHit > 0) {
                                    comboGain += stats.bonusComboPerHit;
                                }

                                // Soft Cap Logic
                                if (refs.comboRef.current > 100 && comboGain > 0) {
                                    comboGain *= 0.5;
                                }

                                if (comboGain > 0) {
                                    refs.comboRef.current += comboGain;
                                    // Round to 1 decimal place to keep UI clean
                                    refs.comboRef.current = Math.round(refs.comboRef.current * 10) / 10;
                                    refs.comboTimerRef.current = 300; // Reset Combo Timer (5s at 60fps)
                                    
                                    // Trigger Focus Bracelet
                                    if (hasTrinket('focus_bracelet') && Math.floor(refs.comboRef.current) % 12 === 0 && Math.floor(refs.comboRef.current) > 0) {
                                        setStats(prev => ({ ...prev, currentFocus: prev.currentFocus + 1 }));
                                    }
                                }

                                // NEW: Update Dish Stats instead of just Score/Combo
                                if (b.dishType && stats.dishCounts !== undefined) {
                                    
                                    // 1. Calculate Score based on Mastery Perks
                                    let baseScore = b.scoreValue || 100;
                                    let perkMult = 1;
                                    
                                    const hasRefrig = hasTrinket('refrigerator'); // NEW: Refrigerator applies Cold mastery to all

                                    if (b.dishType === 'BBQ') perkMult += (stats.perkMasteryBBQ || 0);
                                    if (b.dishType === 'COLD' || hasRefrig) perkMult += (stats.perkMasteryCold || 0); // Refrigerator Effect
                                    if (b.dishType === 'DARK') perkMult += (stats.perkMasteryDark || 0);
                                    if (b.dishType === 'STIRFRY') perkMult += (stats.perkMasteryStirfry || 0);
                                    if (b.dishType === 'PREMADE') perkMult += (stats.perkMasteryPremade || 0);
                                    if (b.dishType === 'CHAOS') perkMult += (stats.perkMasteryChaos || 0);
                                    
                                    // NEW: Apply Combo Multiplier to Dish Score
                                    const comboMult = 1 + (refs.comboRef.current * 0.1);
                                    let finalDishScore = Math.floor(baseScore * perkMult * comboMult);
                                    
                                    // --- BUFFET BASKET (NEW) ---
                                    if (hasTrinket('buffet_basket')) {
                                        const currentCount = stats.dishCounts[b.dishType] || 0;
                                        const chaosCount = stats.dishCounts['CHAOS'] || 0;
                                        // Bonus = (Current Count + Chaos Count) * 10
                                        const buffetBonus = (currentCount + chaosCount) * 10;
                                        finalDishScore += buffetBonus;
                                        addFloatingText(refs, b.x, b.y - 40, `BUFFET +${buffetBonus}`, '#60a5fa', 14);
                                    }

                                    // 2. State Update (Counters & Score)
                                    setStats(prev => {
                                        const newTotal = (prev.totalDishesCollected || 0) + 1;
                                        
                                        // Fermentation Logic: Gain 1 gold per 10 dishes collected total
                                        let goldGain = 0;
                                        if (prev.perkFermentation > 0 && newTotal % 10 === 0) {
                                            goldGain = prev.perkFermentation;
                                        }

                                        return {
                                            ...prev,
                                            dishCounts: {
                                                ...prev.dishCounts,
                                                [b.dishType!]: (prev.dishCounts[b.dishType!] || 0) + 1
                                            },
                                            totalDishesCollected: newTotal,
                                            gold: prev.gold + goldGain
                                        };
                                    });
                                    
                                    // 3. Visual Feedback
                                    let label = "CAUGHT!";
                                    let color = '#fff';
                                    if (b.dishType === 'BBQ') { label = "BBQ +1"; color = '#f97316'; }
                                    if (b.dishType === 'COLD') { label = "COLD +1"; color = '#67e8f9'; }
                                    if (b.dishType === 'DARK') { label = "DARK +1"; color = '#a855f7'; }
                                    if (b.dishType === 'STIRFRY') { label = "FRY +1"; color = '#facc15'; }
                                    if (b.dishType === 'PREMADE') { label = "PREMADE +1"; color = '#d946ef'; }
                                    if (b.dishType === 'CHAOS') { label = "CHAOS +1"; color = '#a1a1aa'; }
                                    
                                    if (perkMult > 1) {
                                        label += ` (x${perkMult})`;
                                    }
                                    
                                    addFloatingText(refs, b.x, b.y - 20, label, color, 20, 'CRIT');
                                    spawnParticles(refs, b.x+b.w/2, b.y, color, 10, settings, 'SPARK');
                                    callbacks.playSound('COMBO', refs.comboRef.current);
                                    
                                    // Fermentation Visual
                                    const currentTotal = stats.totalDishesCollected + 1;
                                    if (stats.perkFermentation > 0 && currentTotal % 10 === 0) {
                                        addFloatingText(refs, b.x, b.y - 50, `FERMENT: +${stats.perkFermentation} GOLD`, COLORS.gold, 24);
                                    }
                                    
                                    refs.scoreRef.current += finalDishScore;
                                } else {
                                    // Fallback for non-dish types or missing stats
                                    refs.scoreRef.current += b.scoreValue || 100;
                                    callbacks.playSound('COMBO', refs.comboRef.current);
                                }
                        }
                    }
                });

                const dualY = paddleHitY - 15; 
                const dualX = refs.paddleRef.current.x + effectivePWidth / 2 + 10;
                const dualW = effectivePWidth * 0.5;
                
                let hitDual = false;
                if (stats.hasDualPaddle) {
                    if (ball.y + ball.radius >= dualY && ball.y - ball.radius <= dualY + 15 &&
                        ball.x >= dualX && ball.x <= dualX + dualW) {
                            hitDual = true;
                        }
                }

                if ((hitMain || hitDual) && ball.dy > 0) {
                    
                    // --- WOK LOGIC ---
                    if (isWokMode) {
                        ball.stuck = true;
                        ball.wokTimer = 10; // 10 frames delay (~0.16s)
                        ball.dy = 0;
                        ball.dx = 0;
                        ball.offsetX = ball.x - (refs.paddleRef.current.x + effectivePWidth / 2);
                        
                        addFloatingText(refs, ball.x, ball.y - 20, "WOK!", '#fff', 12);
                        // Trigger slight steam/smoke
                        spawnParticles(refs, ball.x, ball.y, '#d4d4d8', 3, settings, 'ASH');
                        
                        return; // Stop standard bounce processing
                    }

                    // --- RHYTHM BEAT LOGIC (Corrected V4.3 + Visuals) ---
                    if (stats.hasRhythmEngine && stats.isWindowActive) {
                        setStats(prev => {
                            const currentReq = prev.beatsRequired;
                            const newBeats = prev.currentBeats + 1;
                            const isFull = newBeats >= currentReq; 
                            
                            addFloatingText(refs, ball.x, ball.y - 40, "PERFECT BEAT!", COLORS.elNote, 18);
                            // New Visual & Sound
                            spawnParticles(refs, ball.x, ball.y, COLORS.elNote, 1, settings, 'RHYTHM_RIPPLE');
                            if ((callbacks as any).playRhythmHit) (callbacks as any).playRhythmHit(); // Fallback safe
                            else callbacks.playSound('HIT', true);

                            spawnParticles(refs, ball.x, ball.y, COLORS.elNote, 10, settings, 'NOTE');
                            
                            if (isFull) {
                                const currentLvl = prev.rhythmLevel; // Assume aligned with currentReq
                                let marksApplied = 0; // NEW: TRACK MARKS APPLIED
                                
                                // LOGIC:
                                if (currentLvl < 5) {
                                     // Mark specific amount equal to current level
                                     const targets = refs.bricksRef.current.filter(b => b.type !== 'BARRIER' && b.type !== 'JUNK' && b.type !== 'FORTRESS' && b.type !== 'RAINBOW' && !b.noteMarked);
                                     const shuffled = targets.sort(() => 0.5 - Math.random());
                                     shuffled.slice(0, currentLvl).forEach(b => {
                                         if (applyNoteMark(b, { voiceOfThunder: hasTrinket('voice_of_thunder') })) marksApplied++;
                                     });
                                     addFloatingText(refs, CANVAS_WIDTH/2, CANVAS_HEIGHT/2, `RHYTHM LV${currentLvl}`, COLORS.elNote, 30);
                                } else {
                                     // Level 5: Mark All
                                     refs.bricksRef.current.forEach(b => {
                                        if (b.type !== 'BARRIER' && b.type !== 'JUNK' && b.type !== 'FORTRESS' && b.type !== 'RAINBOW') {
                                            if (applyNoteMark(b, { voiceOfThunder: hasTrinket('voice_of_thunder') })) marksApplied++;
                                        }
                                    });
                                    addFloatingText(refs, CANVAS_WIDTH/2, CANVAS_HEIGHT/2, "FULL RESONANCE!", COLORS.elNote, 40);
                                }
                                callbacks.playSound('POWERUP');
                                
                                // COMBO BEAT Check
                                let nextComboBonus = prev.bonusComboPerHit || 0;
                                if (hasTrinket('combo_beat')) {
                                    // Scale with actual marks applied this turn
                                    nextComboBonus += marksApplied; 
                                }

                                // Reset to 0 beats, Increment Level OR Reset if maxed
                                // If 5 -> Reset to 2. Else +1.
                                const nextLvl = currentLvl >= 5 ? 2 : currentLvl + 1;

                                return {
                                    ...prev,
                                    currentBeats: 0,
                                    beatsRequired: nextLvl, 
                                    rhythmLevel: nextLvl,
                                    bonusComboPerHit: nextComboBonus
                                };
                            } else {
                                return { ...prev, currentBeats: newBeats }; 
                            }
                        });
                    } else {
                        // Standard Paddle Hit Sound if not rhythm
                        callbacks.playSound('PADDLE');
                    }
                    // -----------------------------

                    if (hasTrinket('score_wall')) {
                        refs.scoreWallHitsRef.current++;
                    }

                    if (ball.isCannonball && stats.hasMissileUpgrade && !ball.isMissileReady) {
                        refs.missileChargeRef.current++;
                        if (refs.missileChargeRef.current >= 5) {
                            ball.isMissileReady = true;
                            refs.missileChargeRef.current = 0;
                            addFloatingText(refs, ball.x, ball.y - 20, "MISSILE READY!", '#ef4444', 16);
                            callbacks.playSound('POWERUP');
                        }
                    }

                    if (hasTrinket('shaping_wand') && ball.isPhantom) {
                        ball.isPhantom = false;
                        ball.element = Element.PHYSICAL;
                        ball.maxPhantomTime = undefined;
                        ball.phantomTimer = undefined;
                        ball.radius = 8;
                        ball.color = COLORS.ball;
                        addFloatingText(refs, ball.x, ball.y, "MATERIALIZED", COLORS.ball, 16);
                        callbacks.playSound('POWERUP');
                    }
                    
                    if (hasTrinket('elemental_mutator')) {
                        const els = [Element.FIRE, Element.ICE, Element.VOLT, Element.POISON, Element.ARCANE];
                        const rand = els[Math.floor(Math.random() * els.length)];
                        ball.element = rand;
                        addFloatingText(refs, ball.x, ball.y, "MUTATE", '#fff', 12);
                    }

                    if (hasTrinket('cursive_script')) {
                        ball.hitCount = (ball.hitCount || 0) + 1;
                    }

                    if (stats.perkRailgun) {
                        ball.speedMod = (ball.speedMod || 0) + 0.5;
                        ball.bonusPower = (ball.bonusPower || 0) + 1;
                        addFloatingText(refs, ball.x, ball.y, "RAILGUN UP", '#fff', 12);
                    }
                    if (stats.perkMoneyBoard > 0 && Math.random() < (0.1 * stats.perkMoneyBoard)) {
                        setStats(prev => ({...prev, gold: prev.gold + 1}));
                        addFloatingText(refs, ball.x, ball.y, "+1 GOLD", COLORS.gold, 16);
                        callbacks.playSound('POWERUP');
                    }

                    let bounceCenter = refs.paddleRef.current.x + effectivePWidth / 2;
                    let bounceWidth = effectivePWidth;
                    
                    if (hitDual) {
                        bounceCenter = refs.paddleRef.current.x + effectivePWidth / 2 + 10 + (effectivePWidth * 0.5) / 2;
                        bounceWidth = effectivePWidth * 0.5;
                        ball.y = dualY - ball.radius - 1;
                    }

                    const relativeIntersect = (ball.x - bounceCenter) / (bounceWidth / 2);
                    
                    const MAX_BOUNCE_ANGLE = (60 * Math.PI) / 180; 
                    let bounceAngle = relativeIntersect * MAX_BOUNCE_ANGLE;
                    
                    const currentTilt = refs.paddleRef.current.tilt || 0;
                    const tiltInfluence = (currentTilt * 0.8) * (Math.PI / 180); 
                    
                    bounceAngle += tiltInfluence;
                    
                    const MAX_SAFE_ANGLE = (70 * Math.PI) / 180; 
                    bounceAngle = Math.max(-MAX_SAFE_ANGLE, Math.min(MAX_SAFE_ANGLE, bounceAngle));
                    
                    if (Math.abs(tiltInfluence) > 0.15) {
                        addFloatingText(refs, ball.x, ball.y - 40, "CUT!", '#38bdf8', 16);
                    }

                    let speed = Math.sqrt(ball.dx**2 + ball.dy**2);

                    const paddleVel = controlMode === 'DIRECT' 
                    ? Math.abs(refs.paddleRef.current.velocity)
                    : Math.abs(refs.paddleRef.current.velocity * 0.2);

                    if (paddleVel > 0 && paddleVel < 2) {
                        speed *= 0.8;
                        addFloatingText(refs, ball.x, ball.y - 30, "SLOW!", '#a8a29e', 14);
                    }

                    if (paddleVel > 5) { 
                        const smashBonus = Math.min(8, paddleVel * 0.4); 
                        speed += smashBonus;
                        addFloatingText(refs, ball.x, ball.y - 30, "SMASH >>", '#ef4444', 24, 'CRIT');
                        spawnParticles(refs, ball.x, ball.y, '#ef4444', 12, settings);
                        triggerShake(refs, settings, 6);
                        callbacks.playSound('EXPLOSION');
                    }

                    const paddleSpin = Math.max(-2, Math.min(2, refs.paddleRef.current.velocity * 0.05));
                    
                    ball.dx = speed * Math.sin(bounceAngle) + paddleSpin;
                    ball.dy = -speed * Math.cos(bounceAngle);
                    
                    const newSpeed = Math.sqrt(ball.dx**2 + ball.dy**2);
                    const MAX_SPEED = stats.ballSpeed * 2.5; 
                    
                    if (newSpeed > MAX_SPEED) {
                        const ratio = MAX_SPEED / newSpeed;
                        ball.dx *= ratio;
                        ball.dy *= ratio;
                    } else if (newSpeed < stats.ballSpeed * 0.5) {
                        const ratio = (stats.ballSpeed * 0.5) / newSpeed;
                        ball.dx *= ratio;
                        ball.dy *= ratio;
                    }
                    
                    enforceMinVerticalVelocity(ball);

                    spawnParticles(refs, ball.x, ball.y, COLORS.paddle, 3, settings);
                }
            }

            // --- BRICK COLLISION LOGIC ---
            if (ball.active && !ball.stuck) {
                for (const b of refs.bricksRef.current) {
                    // Ignore Dish Bricks for ball collision (balls pass through food)
                    if (b.type === 'DISH') continue;

                    if (b.x < ball.x + ball.radius &&
                        b.x + b.w > ball.x - ball.radius &&
                        b.y < ball.y + ball.radius &&
                        b.y + b.h > ball.y - ball.radius) {
                            
                        // Always reflect
                        ball.dy *= -1; 
                        
                        if (hasTrinket('elemental_mutator')) {
                            const els = [Element.FIRE, Element.ICE, Element.VOLT, Element.POISON, Element.ARCANE];
                            const rand = els[Math.floor(Math.random() * els.length)];
                            ball.element = rand;
                        }
                        
                        const lightsaberActive = stats.activeStageFlags.includes('LIGHTSABER');
                        if (lightsaberActive) {
                            b.hp = -999; 
                            addFloatingText(refs, b.x, b.y, "SLASH!", '#3b82f6', 24);
                        }

                        if (hasTrinket('cursive_script')) {
                            ball.hitCount = (ball.hitCount || 0) + 1;
                        }
                        
                        if (refs.pendingCursiveScriptBonusRef.current > 0) {
                            refs.comboRef.current += refs.pendingCursiveScriptBonusRef.current;
                            addFloatingText(refs, ball.x, ball.y, `+${refs.pendingCursiveScriptBonusRef.current} COMBO (SCRIPT)`, '#fff', 18);
                            callbacks.playSound('COMBO', refs.comboRef.current);
                            refs.pendingCursiveScriptBonusRef.current = 0;
                            setStats(s => ({ ...s, pendingComboBonus: 0 }));
                        }

                        enforceMinVerticalVelocity(ball);
                        
                        if (b.type === 'REPULSOR') {
                                const estDmg = (stats.paddlePower + stats.ballMass * 5) * (Math.sqrt(ball.dx**2 + ball.dy**2)/5);
                                if (estDmg < 30) {
                                    callbacks.playSound('HIT', false);
                                    return;
                                }
                        }
                        if (b.type === 'ACCELERATOR') {
                            ball.dx *= 1.5;
                            ball.dy *= 1.5;
                            addFloatingText(refs, ball.x, ball.y, "SPEED UP!", COLORS.brickAccelerator, 16);
                            callbacks.playSound('POWERUP');
                        }

                        const poisonPocket = hasTrinket('poison_pocket');
                        const doubleVolt = hasTrinket('omni_thunder'); 
                        const fragileCrystal = hasTrinket('fragile_crystal');
                        const eternalFire = hasTrinket('eternal_fire');

                        const elementOptions = { 
                            doublePoison: poisonPocket, 
                            doubleVolt,
                            fragileCrystal,
                            eternalFire,
                            globalBurnMult: stats.globalBurnMult,
                            globalFreezeMult: stats.globalFreezeMult,
                            globalVoltMult: stats.globalVoltMult,
                            globalPoisonMult: stats.globalPoisonMult
                        };

                        const applyBallElement = (el: Element) => {
                            if (ball.isCannonball) return;

                            if (b.type !== 'RAINBOW') {
                                if (hasTrinket('elemental_bricks_broken')) {
                                    setStats(prev => {
                                        const newVal = prev.elementalBricksBroken + 1;
                                        if (newVal >= 12) {
                                            return { ...prev, elementalBricksBroken: 0, currentFocus: prev.currentFocus + 1 };
                                        }
                                        return { ...prev, elementalBricksBroken: newVal };
                                    });
                                }

                                const applied = applyElementOnHit(b, el, hasTrinket('pyromaniac') ? 2 : 1, elementOptions, () => {
                                    if (hasTrinket('force_of_thousand')) {
                                        setStats(prev => ({ ...prev, totalVoltStacksApplied: (prev.totalVoltStacksApplied || 0) + 1 }));
                                    }
                                });
                                
                                if (applied && el === Element.VOLT && hasTrinket('superconductor') && b.freezeStacks && b.freezeStacks > 0) {
                                    processVoltReaction(
                                        refs.bricksRef.current,
                                        (x, y, c, n) => spawnParticles(refs, x, y, c, n, settings),
                                        (x, y, t, c, s, type) => addFloatingText(refs, x, y, t, c, s, type),
                                        () => triggerShake(refs, settings, 10),
                                        (x, y, c, s) => spawnLightning(refs, x, y, c, s),
                                        () => callbacks.playSound('THUNDER'),
                                        {
                                            chainLightning: hasTrinket('chain_lightning'),
                                            energyBattery: hasTrinket('energy_battery'),
                                            fireThunder: hasTrinket('fire_thunder'),
                                            ballLightning: hasTrinket('ball_lightning'),
                                        },
                                        stats.globalVoltMult,
                                        true // Keep Marks
                                    );
                                    addFloatingText(refs, b.x, b.y, "SUPERCONDUCT!", COLORS.elVolt, 16);
                                }

                                if (applied && el === Element.POISON && hasTrinket('violet')) {
                                    refs.comboRef.current += 2;
                                    addFloatingText(refs, ball.x, ball.y, "+2 COMBO", COLORS.elPoison, 12);
                                    callbacks.playSound('COMBO', refs.comboRef.current);
                                }
                            }
                        };

                        if (stats.activeFocusLevel >= 3 && hasTrinket('thunder_bullet')) {
                             applyBallElement(Element.VOLT);
                             applyBallElement(Element.FIRE);
                        }

                        if (ball.element) applyBallElement(ball.element);
                        if (ball.additionalElements) {
                            ball.additionalElements.forEach(el => applyBallElement(el));
                        }

                        const hasPoison = ball.element === Element.POISON || ball.additionalElements?.includes(Element.POISON);
                        if (hasPoison && hasTrinket('progenitor_virus')) {
                            b.virusTimer = 240; 
                        }

                        let speed = Math.sqrt(ball.dx**2 + ball.dy**2);
                        let mass = stats.ballMass + (isLoneWolf ? refs.loneWolfTempStatsRef.current.mass : 0) + (ball.massBonus || 0);
                        
                        if (hasTrinket('charge_shield') && stats.tempArmorLostThisStage) {
                            mass += (stats.tempArmorLostThisStage * 5);
                        }

                        let effectivePower = stats.paddlePower;
                        if (hasTrinket('heavy_shackles')) {
                            effectivePower *= 2; 
                        }

                        if (ball.isCannonball) {
                            mass += stats.ballMass; 
                            effectivePower += stats.paddlePower;
                        }

                        if (hasTrinket('spiked_shield')) {
                            mass += stats.tempArmor;
                        }

                        const checkMassMod = (el?: Element) => {
                            if (el === Element.FIRE) mass += stats.massModFire;
                            if (el === Element.ICE) mass += stats.massModIce;
                            if (el === Element.VOLT) mass += stats.massModVolt;
                            if (el === Element.POISON) mass += stats.massModPoison;
                            if (el === Element.ARCANE) mass += stats.massModArcane; 
                        }
                        checkMassMod(ball.element);
                        ball.additionalElements?.forEach(checkMassMod);

                        const extraPower = isLoneWolf ? refs.loneWolfTempStatsRef.current.power : 0;
                        
                        let pyroPower = 0;
                        if (hasTrinket('pyromaniac')) {
                            const burningCount = refs.bricksRef.current.filter(br => br.burnTimer && br.burnTimer > 0).length;
                            pyroPower = burningCount * 0.5;
                        }

                        let damage = (effectivePower + extraPower + pyroPower + mass * 5) * (speed / 5) + (ball.bonusPower || 0);
                        
                        if (isWokMode && ball.heat) {
                            const heatBonus = ball.heat * 5; 
                            damage += heatBonus;
                            if (ball.heat >= 6) { 
                                damage *= 2; 
                                applyElementOnHit(b, Element.FIRE, 1, { eternalFire: false });
                            }
                        }

                        if (ball.isPhantom) {
                            damage *= 0.02; 
                        }

                        if (stats.globalDamageMult && stats.globalDamageMult !== 1.0) {
                            damage *= stats.globalDamageMult;
                        }

                        if (hasTrinket('divinity')) {
                            damage *= 3;
                        }
                        
                        if (hasTrinket('ice_axe')) {
                            if (b.freezeStacks && b.freezeStacks > 0) damage *= 2;
                            else damage *= 0.5;
                        }

                        if (stats.activeAnomalies?.includes('CRIT')) damage *= 2;
                        
                        const hasFire = ball.element === Element.FIRE || ball.additionalElements?.includes(Element.FIRE);
                        if (b.type === 'ICE_BLOCK' && hasFire) {
                            damage *= 2;
                        }
                        
                        const isMissileExplosion = ball.isCannonball && ball.isMissileReady;
                        
                        if (ball.isExplosive || isMissileExplosion) {
                            damage *= 2; 
                            
                            const color = isMissileExplosion ? '#ef4444' : COLORS.brickExplosive;
                            spawnParticles(refs, ball.x, ball.y, color, 20, settings);
                            triggerShake(refs, settings, 15);
                            
                            ball.isExplosive = false;
                            if (isMissileExplosion) ball.isMissileReady = false;

                            refs.bricksRef.current.forEach(otherB => {
                                const dist = Math.sqrt((otherB.x - b.x)**2 + (otherB.y - b.y)**2);
                                if (dist < 100 && otherB !== b) {
                                    otherB.hp -= damage * 0.5;
                                    otherB.flashTimer = 5;
                                }
                            });
                        }
                        
                        if (stats.perkKinetic && Math.random() < 0.1) {
                                ball.speedMod = (ball.speedMod || 0) + 1;
                                ball.dx *= 1.1;
                                ball.dy *= 1.1;
                                addFloatingText(refs, ball.x, ball.y, "SPEED UP", COLORS.elVolt, 14);
                        }
                        
                        if (b.poisonStacks) {
                            const multiplier = hasTrinket('acupuncture') ? 0.45 : 0.30;
                            damage *= (1 + b.poisonStacks * multiplier);
                        }
                        
                        if (b.type === 'DEMON') {
                            refs.comboRef.current = Math.max(0, refs.comboRef.current - 20);
                            addFloatingText(refs, b.x, b.y, "-20 COMBO", COLORS.brickDemon, 16);
                        }

                        if (b.hasShield) {
                            damage = 0;
                            b.hasShield = false;
                            callbacks.playSound('HIT', true);
                            addFloatingText(refs, b.x, b.y, "BLOCK", COLORS.brickShield, 16);
                            spawnParticles(refs, b.x + b.w/2, b.y + b.h/2, COLORS.brickShield, 5, settings);
                        } else {
                            damage = Math.floor(damage);
                            b.hp -= damage;
                            
                            refs.statsRunDamageRef.current += damage;
                            refs.statsRunHighestHitRef.current = Math.max(refs.statsRunHighestHitRef.current, damage);
                            
                            b.flashTimer = 4;
                            callbacks.playSound('HIT', damage > 50);
                            if (damage > 50) triggerShake(refs, settings, damage / 5);
                            
                            processFireReaction(
                                refs.bricksRef.current, 
                                (x,y,c,n) => spawnParticles(refs, x,y,c,n, settings), 
                                (x,y,t,c,s) => addFloatingText(refs, x,y,t,c,s),
                                stats.globalBurnMult 
                            );

                            spawnParticles(refs, ball.x, ball.y, b.color, 3, settings);
                            
                            const now = Date.now();
                            refs.hitClustersRef.current = refs.hitClustersRef.current.filter(c => now - c.lastUpdate < 300);
                            const nearbyCluster = refs.hitClustersRef.current.find(c => Math.hypot(c.x - ball.x, c.y - ball.y) < 120);
                            
                            if (nearbyCluster) {
                                nearbyCluster.totalDamage += damage;
                                nearbyCluster.count++;
                                nearbyCluster.lastUpdate = now;
                                nearbyCluster.x = (nearbyCluster.x * 0.7) + (ball.x * 0.3);
                                nearbyCluster.y = (nearbyCluster.y * 0.7) + (ball.y * 0.3);

                                const textObj = refs.floatingTextsRef.current.find(t => t.id === nearbyCluster.id);
                                if (textObj) {
                                    textObj.text = `${nearbyCluster.totalDamage}`;
                                    textObj.x = nearbyCluster.x;
                                    textObj.y = nearbyCluster.y;
                                    textObj.life = 1.0; 
                                    const baseSize = nearbyCluster.totalDamage > 50 ? 24 : 16;
                                    const scaleBonus = Math.min(30, nearbyCluster.count * 3);
                                    textObj.size = baseSize + scaleBonus;
                                    if (nearbyCluster.totalDamage > 50) {
                                         textObj.color = '#ef4444';
                                         textObj.type = 'CRIT';
                                    }
                                }
                            } else {
                                const isCrit = damage > 50;
                                const newId = addFloatingText(refs, ball.x, ball.y, `${damage}`, isCrit ? '#ef4444' : '#fff', isCrit ? 24 : 16, isCrit ? 'CRIT' : 'NORMAL');
                                refs.hitClustersRef.current.push({
                                    id: newId,
                                    x: ball.x,
                                    y: ball.y,
                                    totalDamage: damage,
                                    lastUpdate: now,
                                    count: 1
                                });
                            }
                            
                            let comboGain = 1;
                            
                            if (hasTrinket('demon_pact')) comboGain *= 2; 
                            if (hasTrinket('divinity')) comboGain *= 3;
                            
                            if (hasTrinket('cognitive_bias')) {
                                comboGain += refs.cognitiveBiasBonusRef.current;
                            }
                            
                            if (hasTrinket('convex_lens') && stats.activeFocusLevel > 0) {
                                comboGain += (stats.activeFocusLevel / 4);
                            }
                            
                            if (ball.isPhantom) comboGain *= 0.1;

                            if (stats.bonusComboPerHit && stats.bonusComboPerHit > 0) {
                                comboGain += stats.bonusComboPerHit;
                            }

                            if (isWokMode) comboGain = 0;

                            if (refs.comboRef.current > 100 && comboGain > 0) {
                                comboGain *= 0.5;
                            }

                            if (comboGain > 0) {
                                refs.comboRef.current += comboGain;
                                refs.comboRef.current = Math.round(refs.comboRef.current * 10) / 10;
                                
                                refs.statsRunMaxComboRef.current = Math.max(refs.statsRunMaxComboRef.current, refs.comboRef.current);

                                if (hasTrinket('focus_bracelet') && Math.floor(refs.comboRef.current) % 12 === 0 && Math.floor(refs.comboRef.current) > 0) {
                                    setStats(prev => ({ ...prev, currentFocus: prev.currentFocus + 1 }));
                                }

                                callbacks.playSound('COMBO', refs.comboRef.current);
                                refs.comboTimerRef.current = 150; 
                            }
                        }
                        
                        break; 
                    }
                }
            }
    });

    const newSpawns: Brick[] = [];
    const deadBrickEvents: { 
        x: number, 
        y: number, 
        w: number,
        h: number,
        color: string, 
        score: number,
        isBurning: boolean,
        isFrozen: boolean,
        isPoisoned: boolean,
        isNote: boolean 
    }[] = [];

    refs.bricksRef.current = refs.bricksRef.current.filter(b => {
            if (b.hp <= 0 && b.burnStacks && b.burnStacks > 0 && hasTrinket('fire_scarf')) {
                const explosionDmg = (stats.paddlePower + stats.ballMass * 5); 
                const neighbors = refs.bricksRef.current.filter(other => {
                    const dist = Math.sqrt((other.x - b.x)**2 + (other.y - b.y)**2);
                    return (dist < 100 && other !== b);
                });
                
                if (neighbors.length > 0) {
                    const target = neighbors[Math.floor(Math.random() * neighbors.length)];
                    target.hp -= explosionDmg;
                    target.flashTimer = 5;
                    applyElementOnHit(target, Element.FIRE, 1, { eternalFire: hasTrinket('eternal_fire') });
                    spawnParticles(refs, target.x + target.w/2, target.y + target.h/2, COLORS.elFire, 3, settings);
                }
                
                callbacks.playSound('EXPLOSION');
            }

            if (b.type === 'JUNK' && b.y > CANVAS_HEIGHT) {
                if (stats.tempArmor > 0) {
                     setStats(prev => ({ ...prev, tempArmor: prev.tempArmor - 1 }));
                } else if (refs.armorRef.current > 0) {
                    refs.armorRef.current--;
                    callbacks.setDisplayArmor(refs.armorRef.current);
                } else {
                    refs.hpRef.current--;
                    callbacks.setDisplayHp(refs.hpRef.current);
                    if (refs.hpRef.current <= 0) {
                        // Fix: Added required sessionStats argument to onGameOver call
                        callbacks.onGameOver(gatherSessionStatsFromRefs(refs));
                    }
                }
                callbacks.playSound('EXPLOSION');
                return false;
            }
            
            if (b.type === 'DISH' && b.y > CANVAS_HEIGHT) {
                return false; 
            }

            if (b.hp <= 0) {
                if (b.type === 'DISH') {
                    return false;
                }

                refs.statsRunBricksRef.current += 1;
                
                if (stats.activeRunAnomalies?.includes('ANOMALY_VAMPIRE')) {
                    if (refs.statsRunBricksRef.current > 0 && refs.statsRunBricksRef.current % 50 === 0) {
                         setStats(prev => ({
                             ...prev,
                             maxHealth: prev.maxHealth + 1,
                             currentHealth: prev.currentHealth + 1
                         }));
                         addFloatingText(refs, b.x, b.y, "+1 MAX HP", '#be123c', 24);
                         callbacks.playSound('POWERUP');
                    }
                }

                if (b.type === 'FORTRESS' || b.type === 'RAINBOW') { 
                    refs.statsRunBossesKilledRef.current += 1;
                }
                
                if (isWokMode && b.type !== 'BARRIER' && b.type !== 'JUNK') {
                    let dishType: DishType = 'CHAOS';
                    const isBurn = b.burnStacks && b.burnStacks > 0;
                    const isFreeze = b.freezeStacks && b.freezeStacks > 0;
                    const isPoison = b.poisonStacks && b.poisonStacks > 0;
                    const isVolt = b.voltMarked;
                    const isArcane = b.evocationMarked;
                    
                    if (isArcane) dishType = 'PREMADE';
                    else if (isVolt) dishType = 'STIRFRY';
                    else if (isPoison) dishType = 'DARK';
                    else if (isFreeze) dishType = 'COLD';
                    else if (isBurn) dishType = 'BBQ';
                    
                    const dish = createBrick(
                        `DISH-${Date.now()}-${Math.random()}`,
                        b.x, b.y, 24, 24, 1, Element.PHYSICAL, 'DISH'
                    );
                    dish.dishType = dishType; 
                    newSpawns.push(dish);
                    
                    if (hasTrinket('refrigerator') && dishType === 'COLD') {
                        const dish2 = createBrick(
                            `DISH-${Date.now()}-${Math.random()}-2`,
                            b.x + 10, b.y - 10, 24, 24, 1, Element.PHYSICAL, 'DISH'
                        );
                        dish2.dishType = 'COLD';
                        newSpawns.push(dish2);
                        addFloatingText(refs, b.x, b.y, "X2", '#67e8f9', 14);
                    }
                }
                
                if (b.type === 'LOCKDOWN' && b.linkedTrinkets && b.linkedTrinkets.length > 0) {
                    setStats(prev => {
                        const newDisabled = prev.disabledTrinkets.filter(id => !b.linkedTrinkets?.includes(id));
                        return { ...prev, disabledTrinkets: newDisabled };
                    });
                    addFloatingText(refs, b.x, b.y, "TRINKETS FREED!", '#fff', 14);
                }
                
                const wasFrozen = b.freezeStacks && b.freezeStacks > 0;
                const wasPoisoned = b.poisonStacks && b.poisonStacks > 0;
                
                if (hasTrinket('ball_lightning') && b.voltMarked) {
                    const range = 70; 
                    refs.bricksRef.current.forEach(neighbor => {
                        if (neighbor !== b && Math.abs(neighbor.x - b.x) < range && Math.abs(neighbor.y - b.y) < range) {
                            applyElementOnHit(neighbor, Element.VOLT, 1, {}, () => {
                                setStats(prev => ({ ...prev, totalVoltStacksApplied: (prev.totalVoltStacksApplied || 0) + 1 }));
                            });
                        }
                    });
                }
                
                if (hasTrinket('falling_thunder') && b.voltMarked) {
                    const candidates = refs.bricksRef.current.filter(t => t !== b && t.type !== 'BARRIER');
                    if (candidates.length > 0) {
                        const target = candidates[Math.floor(Math.random() * candidates.length)];
                        applyElementOnHit(target, Element.VOLT, 1, {}, () => {
                            setStats(prev => ({ ...prev, totalVoltStacksApplied: (prev.totalVoltStacksApplied || 0) + 1 }));
                        });
                        addFloatingText(refs, target.x, target.y, "THUNDER!", COLORS.elVolt, 12);
                    }
                }
                
                if (b.noteMarked) {
                    const targets = refs.bricksRef.current.filter(t => t !== b && t.hp > 0 && t.type !== 'BARRIER' && !t.noteMarked);
                    if (targets.length > 0) {
                        const target = targets[Math.floor(Math.random() * targets.length)];
                        applyNoteMark(target, { voiceOfThunder: hasTrinket('voice_of_thunder') }); 
                        spawnParticles(refs, target.x + target.w/2, target.y + target.h/2, COLORS.elNote, 5, settings, 'NOTE');
                    }
                }
                
                if (b.evocationMarked) {
                    spawnPhantomBall(refs, stats, b.x + b.w/2, b.y + b.h/2, callbacks, hasTrinket);
                    const nearbyPhantom = refs.ballsRef.current.find(ball => 
                        ball.isPhantom && 
                        Math.abs(ball.x - (b.x + b.w/2)) < 50 && 
                        Math.abs(ball.y - (b.y + b.h/2)) < 50
                    );
                    if (nearbyPhantom) {
                        spawnPhantomBall(refs, stats, b.x + b.w/2, b.y + b.h/2, callbacks, hasTrinket);
                        addFloatingText(refs, b.x, b.y, "SPLIT!", COLORS.elPhantom, 16);
                    }
                }

                if (b.type === 'FRACTURE_PARENT') {
                    const shardW = b.w / 2;
                    const shardH = b.h / 2;
                    newSpawns.push(createBrick(`SHARD1-${Date.now()}`, b.x - 10, b.y + b.h, shardW, shardH, stageConfig.brickHpScalar, Element.PHYSICAL, 'FRACTURE_SHARD'));
                    newSpawns.push(createBrick(`SHARD2-${Date.now()}`, b.x + b.w/2 - shardW/2, b.y + b.h + 10, shardW, shardH, stageConfig.brickHpScalar, Element.PHYSICAL, 'FRACTURE_SHARD'));
                    newSpawns.push(createBrick(`SHARD3-${Date.now()}`, b.x + b.w + 10, b.y + b.h, shardW, shardH, stageConfig.brickHpScalar, Element.PHYSICAL, 'FRACTURE_SHARD'));
                }
                
                if (b.type === 'FORTRESS') {
                    const shardW = 30;
                    const shardH = 20;
                    const rowY = b.y + b.h + 10;
                    newSpawns.push(createBrick(`MINI1-${Date.now()}`, b.x, rowY, shardW, shardH, stageConfig.brickHpScalar, Element.PHYSICAL, 'NORMAL'));
                    newSpawns.push(createBrick(`MINI2-${Date.now()}`, b.x + 35, rowY, shardW, shardH, stageConfig.brickHpScalar, Element.PHYSICAL, 'NORMAL'));
                    newSpawns.push(createBrick(`MINI3-${Date.now()}`, b.x + 70, rowY, shardW, shardH, stageConfig.brickHpScalar, Element.PHYSICAL, 'NORMAL'));
                }
                
                if (b.type === 'DOOM') {
                    if (stats.tempArmor > 0) {
                        setStats(prev => ({ ...prev, tempArmor: prev.tempArmor - 1 }));
                    } else if (refs.armorRef.current > 0) {
                        refs.armorRef.current--;
                        callbacks.setDisplayArmor(refs.armorRef.current);
                    } else {
                        refs.hpRef.current--;
                        callbacks.setDisplayHp(refs.hpRef.current);
                        if (refs.hpRef.current <= 0) {
                            // Fix: Added required sessionStats argument to onGameOver call
                            callbacks.onGameOver(gatherSessionStatsFromRefs(refs));
                        }
                    }
                    addFloatingText(refs, b.x, b.y, "DOOM!", COLORS.brickDoom, 20);
                }
                
                if (b.type === 'COMBO_BONUS') {
                    refs.comboRef.current += 20;
                    addFloatingText(refs, b.x, b.y, "+20 COMBO", COLORS.brickCombo, 16);
                    callbacks.playSound('COMBO', refs.comboRef.current);
                }

                if (stats.perkSplit && Math.random() < 0.1) {
                    refs.ballsRef.current.push(createFreeBall(b.x + b.w/2, b.y + b.h/2, Element.PHYSICAL, stats.ballSpeed, stats.additionalElements));
                    addFloatingText(refs, b.x, b.y, "SPLIT!", COLORS.accent, 16);
                }
                
                if (hasTrinket('kaleidoscope') && wasPoisoned) {
                    setStats(prev => {
                        const newVal = (prev.poisonedBricksBroken || 0) + 1;
                        if (newVal >= 8) { 
                            const elements = [Element.FIRE, Element.ICE, Element.VOLT, Element.POISON];
                            const randEl = elements[Math.floor(Math.random() * elements.length)];
                            refs.ballsRef.current.push(createFreeBall(refs.paddleRef.current.x, CANVAS_HEIGHT - 60, randEl, stats.ballSpeed, stats.additionalElements));
                            addFloatingText(refs, refs.paddleRef.current.x, CANVAS_HEIGHT - 60, "SPAWN!", COLORS.elPoison, 18);
                            return { ...prev, poisonedBricksBroken: 0 };
                        }
                        return { ...prev, poisonedBricksBroken: newVal };
                    });
                }
                
                if (b.type === 'EXPLOSIVE') {
                    refs.bricksRef.current.forEach(other => {
                        const dist = Math.sqrt((other.x - b.x)**2 + (other.y - b.y)**2);
                        if (dist < 100) {
                            other.hp -= 20; 
                            other.flashTimer = 5;
                        }
                    });
                    triggerShake(refs, settings, 10);
                    callbacks.playSound('EXPLOSION');
                } else if (b.type === 'MULTIBALL') {
                    refs.ballsRef.current.push(createFreeBall(b.x, b.y, Element.PHYSICAL, stats.ballSpeed, stats.additionalElements));
                    refs.ballsRef.current.push(createFreeBall(b.x, b.y, Element.PHYSICAL, stats.ballSpeed, stats.additionalElements));
                }

                if (hasTrinket('ice_cube') && wasFrozen) {
                    for(let i=0; i<2; i++) {
                        const target = refs.bricksRef.current[Math.floor(Math.random() * refs.bricksRef.current.length)];
                        if (target && target.type !== 'BARRIER') {
                            applyElementOnHit(target, Element.ICE, 1, {fragileCrystal: hasTrinket('fragile_crystal')}); 
                        }
                    }
                }

                if (hasTrinket('ice_cola') && wasFrozen) {
                    refs.comboRef.current += 15; 
                    addFloatingText(refs, b.x, b.y, "+15 COMBO", COLORS.elIce, 16);
                    callbacks.playSound('COMBO', refs.comboRef.current);
                }
                
                const comboMult = 1 + (refs.comboRef.current * 0.1);
                let breakBonus = 20; 
                if (b.scoreValue) breakBonus = b.scoreValue;
                if (b.type === 'ZOMBIE') breakBonus = Math.floor(breakBonus * 0.5);
                
                const overkillBonus = Math.ceil(Math.abs(b.hp) * 1.7);
                const effectiveScoreMult = stats.scoreMult * (stats.nextStageScoreMult || 1.0);
                
                let finalScore = (b.maxHp + breakBonus + overkillBonus) * comboMult * effectiveScoreMult;
                if (hasTrinket('brave_game')) finalScore *= 2;
                
                if (isWokMode) finalScore = 0;

                const totalScore = Math.floor(finalScore);
                refs.scoreRef.current += totalScore;
                
                if (overkillBonus > 0 && totalScore > 0) {
                    addFloatingText(refs, b.x + b.w/2, b.y - 30, "OVERKILL", '#a855f7', 16);
                }
                
                if (refs.scoreRef.current >= stageConfig.targetScore && !refs.objectiveMetRef.current) {
                    refs.objectiveMetRef.current = true;
                    callbacks.playSound('POWERUP');
                    addFloatingText(refs, CANVAS_WIDTH/2, CANVAS_HEIGHT/2, "OBJECTIVE MET!", COLORS.gold, 40);
                }

                deadBrickEvents.push({
                    x: b.x, 
                    y: b.y, 
                    w: b.w, 
                    h: b.h, 
                    color: b.color, 
                    score: totalScore,
                    isBurning: !!(b.burnTimer && b.burnTimer > 0),
                    isFrozen: !!(b.freezeStacks && b.freezeStacks > 0),
                    isPoisoned: !!(b.poisonStacks && b.poisonStacks > 0), 
                    isNote: !!b.noteMarked
                });

                return false;
            }
            return true;
    });
    
    if (deadBrickEvents.length > 0) {
        // ... (Brick Death Rendering Code) ...
        const frozenEvents = deadBrickEvents.filter(e => e.isFrozen);
        if (frozenEvents.length > 0) {
            const frozenClusters = clusterBricksMock(frozenEvents);
            frozenClusters.forEach(cluster => {
                let sumX = 0, sumY = 0, totalScore = 0;
                cluster.forEach(e => {
                    sumX += e.x + e.w/2;
                    sumY += e.y + e.h/2;
                    totalScore += e.score;
                });
                const cx = sumX / cluster.length;
                const cy = sumY / cluster.length;
                
                spawnIceCluster(refs, cx, cy, cluster.length);
                if (callbacks.playSound) (callbacks as any).playIceShatter?.(cluster.length) ?? callbacks.playSound('BREAK');
                if (totalScore > 0) addFloatingText(refs, cx, cy, `+${totalScore}`, '#67e8f9', 24 + Math.min(24, cluster.length * 2));
            });
        }

        const burningEvents = deadBrickEvents.filter(e => e.isBurning && !e.isFrozen);
        if (burningEvents.length > 0) {
            const burningClusters = clusterBricksMock(burningEvents);
            burningClusters.forEach(cluster => {
                let sumX = 0, sumY = 0, totalScore = 0;
                cluster.forEach(e => {
                    sumX += e.x + e.w/2;
                    sumY += e.y + e.h/2;
                    totalScore += e.score;
                });
                const cx = sumX / cluster.length;
                const cy = sumY / cluster.length;
                
                spawnFireCluster(refs, cx, cy, cluster.length);
                if ((callbacks as any).playSound.name !== 'mock') {
                    (callbacks as any).playSound('BURN', cluster.length);
                } else {
                    callbacks.playSound('EXPLOSION');
                }
                if (totalScore > 0) addFloatingText(refs, cx, cy, `+${totalScore}`, '#f97316', 20 + Math.min(20, cluster.length * 2));
            });
        }

        const poisonEvents = deadBrickEvents.filter(e => e.isPoisoned && !e.isBurning && !e.isFrozen);
        if (poisonEvents.length > 0) {
            const poisonClusters = clusterBricksMock(poisonEvents);
            poisonClusters.forEach(cluster => {
                let sumX = 0, sumY = 0, totalScore = 0;
                cluster.forEach(e => {
                    sumX += e.x + e.w/2;
                    sumY += e.y + e.h/2;
                    totalScore += e.score;
                });
                const cx = sumX / cluster.length;
                const cy = sumY / cluster.length;
                
                spawnSludgeCluster(refs, cx, cy, cluster.length);
                if ((callbacks as any).playPoisonBreak) {
                    (callbacks as any).playPoisonBreak(cluster.length);
                } else {
                    callbacks.playSound('BREAK');
                }
                
                if (totalScore > 0) addFloatingText(refs, cx, cy, `+${totalScore}`, COLORS.elPoison, 22 + Math.min(20, cluster.length * 2));
            });
        }

        const normalEvents = deadBrickEvents.filter(e => !e.isBurning && !e.isFrozen && !e.isPoisoned);
        if (normalEvents.length > 10) {
            const totalScore = normalEvents.reduce((acc, e) => acc + e.score, 0);
            const avgX = normalEvents.reduce((acc, e) => acc + e.x + e.w/2, 0) / normalEvents.length;
            const avgY = normalEvents.reduce((acc, e) => acc + e.y + e.h/2, 0) / normalEvents.length;
            
            if (totalScore > 0) addFloatingText(refs, avgX, avgY, `MEGA HIT!\n+${totalScore}`, '#fbbf24', 48, 'CRIT'); 
            spawnParticles(refs, avgX, avgY, '#fbbf24', 20, settings);
            spawnParticles(refs, avgX, avgY, '#ffffff', 10, settings, 'SHOCKWAVE');
            spawnParticles(refs, avgX, avgY, '#ffffff', 20, settings);
            triggerShake(refs, settings, 20);
            if (callbacks.playSound) callbacks.playSound('MEGA_BREAK');
            
        } else {
            normalEvents.forEach(e => {
                 spawnParticles(refs, e.x + e.w/2, e.y + e.h/2, e.color, 8, settings);
                 
                 if (e.isNote) {
                     addFloatingText(refs, e.x + e.w/2, e.y - 10, "♫", COLORS.elNote, 24);
                 }

                 if (e.score > 0) {
                     let label = `+${e.score}`;
                     let color = COLORS.gold;
                     let size = 20;
                     let type: any = 'NORMAL';
                     
                     if (e.score >= 500) {
                         color = '#d946ef'; 
                         size = 32;
                         type = 'CRIT'; 
                         spawnParticles(refs, e.x + e.w/2, e.y + e.h/2, '#d946ef', 5, settings, 'SPARK');
                     } else if (e.score >= 200) {
                         color = '#facc15'; 
                         size = 24;
                     }
                     
                     addFloatingText(refs, e.x + e.w/2, e.y - 10, label, color, size, type);
                 }
                 callbacks.playSound('BREAK');
            });
        }
    }
    
    if (newSpawns.length > 0) {
        refs.bricksRef.current = [...refs.bricksRef.current, ...newSpawns];
    }
};

const clusterBricksMock = (events: any[]): any[][] => {
    const clusters: any[][] = [];
    const unvisited = new Set(events);
    
    while(unvisited.size > 0) {
        const first = unvisited.values().next().value;
        if (!first) break;
        unvisited.delete(first);
        const cluster = [first];
        const queue = [first];
        
        while(queue.length > 0) {
            const curr = queue.shift()!;
            unvisited.forEach(candidate => {
                const dx = Math.abs(curr.x - candidate.x);
                const dy = Math.abs(curr.y - candidate.y);
                if (dx < (curr.w + 30) && dy < (curr.h + 30)) {
                    unvisited.delete(candidate);
                    cluster.push(candidate);
                    queue.push(candidate);
                }
            });
        }
        clusters.push(cluster);
    }
    return clusters;
}
