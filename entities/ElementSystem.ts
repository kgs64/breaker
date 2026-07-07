
import { Brick, Element } from '../types';
import { COLORS } from '../constants';

export const BURN_DURATION = 480; // ~8 seconds at 60fps

export interface ElementOptions {
    doublePoison?: boolean;
    doubleVolt?: boolean; // Used for Omni-Thunder
    fragileCrystal?: boolean; // Double Ice
    eternalFire?: boolean; // Infinite Burn
    
    // Global Multipliers
    globalBurnMult?: number;
    globalFreezeMult?: number;
    globalVoltMult?: number;
    globalPoisonMult?: number;
}

/**
 * Applies the immediate effect of an element hitting a brick.
 * durationMultiplier: Optional factor to extend duration (e.g. Pyromaniac)
 * Returns true if an effect was applied (useful for Violet trinket)
 */
export const applyElementOnHit = (
    brick: Brick, 
    element: Element, 
    durationMultiplier: number = 1.0,
    options: ElementOptions = {},
    onVoltApplied?: () => void
): boolean => {
    let applied = false;

    // Omni-Thunder doubles all applied stacks
    const stackMultiplier = options.doubleVolt ? 2 : 1;

    if (element === Element.FIRE) {
        // Refresh burn duration
        const baseDuration = options.eternalFire ? 216000 : BURN_DURATION;
        brick.burnTimer = baseDuration * durationMultiplier;
        
        // Stacking Burn Layers
        // GLOBAL MULTIPLIER: Increases stacks applied
        const globalMult = options.globalBurnMult || 1.0;
        
        brick.burnStacks = (brick.burnStacks || 0) + (1 * stackMultiplier);
        
        applied = true;

    } else if (element === Element.ICE) {
        if (brick.type === 'ICE_BLOCK') return false; // Immunity

        const stacksToAdd = (options.fragileCrystal ? 2 : 1) * stackMultiplier;
        brick.freezeStacks = (brick.freezeStacks || 0) + stacksToAdd;
        
        // Global Freeze Mult increases the HP reduction percentage
        const globalMult = options.globalFreezeMult || 1.0;
        const reductionPerStack = 0.10 * globalMult;
        
        const reductionRatio = reductionPerStack * brick.freezeStacks;
        
        // Ensure Max HP doesn't go below 1
        const newMaxHp = Math.max(1, Math.floor(brick.initialMaxHp * (1 - reductionRatio)));
        
        brick.maxHp = newMaxHp;
        // Clamp current HP
        if (brick.hp > brick.maxHp) brick.hp = brick.maxHp;
        applied = true;

    } else if (element === Element.VOLT) {
        if (brick.type === 'INSULATED') return false; // Immunity

        // Mark for detonation
        if (!brick.voltMarked) {
            brick.voltMarked = true;
            if (onVoltApplied) onVoltApplied();
            applied = true;
        }
    } else if (element === Element.POISON) {
        const stacks = (options.doublePoison ? 2 : 1) * stackMultiplier;
        brick.poisonStacks = (brick.poisonStacks || 0) + stacks;
        applied = true;
        
    } else if (element === Element.ARCANE) {
        if (!brick.evocationMarked) {
            brick.evocationMarked = true;
            applied = true;
        }
    } 
    // NOTE removed from here as it is a separate mechanic

    return applied;
};

// NEW: Separate function for applying Note Mark with optional Voice of Thunder effect
export const applyNoteMark = (brick: Brick, options: { voiceOfThunder?: boolean } = {}): boolean => {
    let applied = false;
    if (!brick.noteMarked) {
        brick.noteMarked = true;
        applied = true;
    }
    
    // Voice of Thunder: Also apply Volt
    if (options.voiceOfThunder && !brick.voltMarked && brick.type !== 'INSULATED') {
        brick.voltMarked = true;
        // We consider the note mark applied if either mark lands, but return based on primary intent
    }
    
    return applied;
};

// Helper: Cluster adjacent bricks using BFS
// Exported for use in PhysicsSystem for death clusters
export const clusterBricks = (bricks: Brick[]): Brick[][] => {
    const clusters: Brick[][] = [];
    const unvisited = new Set(bricks);

    while(unvisited.size > 0) {
        const first = unvisited.values().next().value;
        if (!first) break;
        
        unvisited.delete(first);
        const cluster = [first];
        const queue = [first];

        while(queue.length > 0) {
            const curr = queue.shift()!;
            // Find neighbors in unvisited
            // Simple iteration is efficient enough for typical brick counts
            const neighbors: Brick[] = [];
            unvisited.forEach(candidate => {
                const dx = Math.abs(curr.x - candidate.x);
                const dy = Math.abs(curr.y - candidate.y);
                // Check adjacency (standard brick size is roughly 80x24, allow some buffer)
                if (dx < (curr.w + 30) && dy < (curr.h + 30)) {
                    neighbors.push(candidate);
                }
            });

            neighbors.forEach(n => {
                unvisited.delete(n);
                cluster.push(n);
                queue.push(n);
            });
        }
        clusters.push(cluster);
    }
    return clusters;
};

// --- SONIC BOOM TRIGGER ---
export const triggerSonicBoom = (
    bricks: Brick[],
    paddlePower: number,
    ballMass: number,
    spawnParticles: (x: number, y: number, color: string, count: number) => void,
    addText: (x: number, y: number, text: string, color: string, size?: number, type?: 'NORMAL' | 'CRIT' | 'COMBO') => void,
    shake: () => void,
    playSound: () => void
) => {
    const markedBricks = bricks.filter(b => b.noteMarked);
    if (markedBricks.length === 0) return;

    let totalDamage = 0;
    const boomDamage = Math.floor((paddlePower + ballMass * 5) * 2); // Base Boom Damage

    markedBricks.forEach(origin => {
        // Find neighbors in 3x3 range (approx 100px radius)
        const range = 100;
        const targets = bricks.filter(t => Math.abs(t.x - origin.x) < range && Math.abs(t.y - origin.y) < range);
        
        targets.forEach(target => {
            target.hp -= boomDamage;
            target.flashTimer = 5;
            totalDamage += boomDamage;
        });

        // Visuals at origin
        spawnParticles(origin.x + origin.w/2, origin.y + origin.h/2, COLORS.elNote, 10);
        origin.noteMarked = false; // Consume mark
    });

    if (totalDamage > 0) {
        shake();
        playSound();
        // Show one big text for total damage or per cluster? Let's show aggregate at center
        const cx = markedBricks.reduce((acc, b) => acc + b.x, 0) / markedBricks.length;
        const cy = markedBricks.reduce((acc, b) => acc + b.y, 0) / markedBricks.length;
        addText(cx, cy, `SONIC BOOM!\n-${totalDamage}`, COLORS.elNote, 32, 'CRIT');
    }
};

/**
 * Triggered whenever ANY hit occurs.
 * Iterates through all bricks and deals damage to those that are burning.
 */
export const processFireReaction = (
    bricks: Brick[],
    createParticles: (x: number, y: number, color: string, count: number) => void,
    addFloatingText: (x: number, y: number, text: string, color: string, size?: number) => void,
    globalBurnMult: number = 1.0 // Added Global Mult
) => {
    const burningBricks = bricks.filter(b => b.burnTimer && b.burnTimer > 0);
    if (burningBricks.length === 0) return;

    // Cluster burning bricks for aggregated damage display
    const clusters = clusterBricks(burningBricks);

    clusters.forEach(cluster => {
        let totalDamage = 0;
        let sumX = 0;
        let sumY = 0;

        cluster.forEach(b => {
            const stacks = b.burnStacks || 1;
            // Base 5% * Global Mult
            const damagePct = 0.05 * globalBurnMult;
            
            const burnDamagePerStack = Math.max(1, Math.floor(b.initialMaxHp * damagePct));
            const dmg = burnDamagePerStack * stacks;
            
            b.hp -= dmg;
            b.flashTimer = 2; 
            totalDamage += dmg;
            
            sumX += b.x + b.w/2;
            sumY += b.y + b.h/2;
        });

        // Chance to show visual feedback
        if (Math.random() > 0.7 && totalDamage > 0) {
            const cx = sumX / cluster.length;
            const cy = sumY / cluster.length;
            
            createParticles(cx, cy, COLORS.elFire, 2 + Math.min(5, cluster.length));
            addFloatingText(cx, cy, `${totalDamage}`, COLORS.elFire, 10 + Math.min(10, cluster.length * 2));
        }
    });
};

/**
 * Triggered when a ball is lost (breaks) or by Superconductor.
 * Detonates all Volt-marked bricks.
 */
export const processVoltReaction = (
    bricks: Brick[],
    createParticles: (x: number, y: number, color: string, count: number) => void,
    addFloatingText: (x: number, y: number, text: string, color: string, size?: number, type?: 'NORMAL'|'CRIT'|'COMBO') => void,
    triggerShake: () => void,
    spawnLightning: (x: number, y: number, color: string, size: number) => void,
    playThunder: () => void,
    trinketFlags: {
        chainLightning?: boolean;
        energyBattery?: boolean;
        fireThunder?: boolean;
        ballLightning?: boolean;
        elementalStormAOE?: number; 
    } = {},
    globalVoltMult: number = 1.0,
    keepFrozenMarks: boolean = false // NEW: For Superconductor
): boolean => {
    const markedBricks = bricks.filter(b => b.voltMarked);
    const totalMarkedCount = markedBricks.length;
    
    if (totalMarkedCount === 0) return false;

    // Energy Battery Mod
    const baseDmg = 20 + (trinketFlags.energyBattery ? 10 : 0);
    const stackDmg = 10 + (trinketFlags.energyBattery ? 5 : 0);

    // Damage calculated based on TOTAL count of marks on screen
    let damagePerBrick = baseDmg + (stackDmg * totalMarkedCount);
    
    // Apply Global Mult
    damagePerBrick = Math.floor(damagePerBrick * globalVoltMult);

    const trigger = () => {
        // Group bricks into clusters for visual aggregation
        const clusters = clusterBricks(markedBricks);

        clusters.forEach(cluster => {
            const clusterSize = cluster.length;
            const totalClusterDamage = damagePerBrick * clusterSize;
            
            // Calculate Centroid
            let sumX = 0, sumY = 0;
            cluster.forEach(b => {
                sumX += b.x + b.w / 2;
                sumY += b.y + b.h / 2;
            });
            const cx = sumX / clusterSize;
            const cy = sumY / clusterSize;

            // Spawn Aggregated Visuals
            const lightningSize = 3 + Math.min(12, clusterSize * 1.5);
            spawnLightning(cx, cy, COLORS.elVolt, lightningSize);
            playThunder(); // Sound effect
            
            // Single aggregated damage number
            addFloatingText(cx, cy, `-${totalClusterDamage}`, '#fff', 24 + Math.min(24, clusterSize * 2), 'CRIT');
            
            // Apply effects to individual bricks
            cluster.forEach(b => {
                b.hp -= damagePerBrick;
                
                // Fire Thunder AOE (Burn)
                if (trinketFlags.fireThunder) {
                    bricks.forEach(other => {
                        const dist = Math.sqrt((other.x - b.x)**2 + (other.y - b.y)**2);
                        if (dist < 100 && other !== b) {
                             applyElementOnHit(other, Element.FIRE);
                        }
                    });
                }
                
                // MARK CONSUMPTION LOGIC
                // If keepFrozenMarks is true AND this brick is frozen, do not clear.
                const shouldKeep = keepFrozenMarks && (b.freezeStacks && b.freezeStacks > 0);
                if (!shouldKeep) {
                    b.voltMarked = false; // Mark consumed
                }
                
                b.flashTimer = 10;
                createParticles(b.x + b.w/2, b.y + b.h/2, COLORS.elVolt, 5);
            });
        });
    };

    trigger();
    
    // Chain Lightning: Trigger again (Simulated)
    if (trinketFlags.chainLightning) {
        setTimeout(() => {
             // Logic simplified as recursive trigger is complex with cleared marks
        }, 150);
    }
    
    if (totalMarkedCount > 0) {
        triggerShake();
    }
    return true;
};

// Poison Damage Amp Calculation Helper
export const calculatePoisonAmp = (stacks: number, acupuncture: boolean, globalPoisonMult: number = 1.0): number => {
    // Base 30% per stack
    const baseAmp = 0.30;
    const perkAmp = acupuncture ? 0.45 : baseAmp;
    
    // Apply global multiplier to the effectiveness
    const effectiveAmp = perkAmp * globalPoisonMult;
    
    return 1 + (stacks * effectiveAmp);
}
