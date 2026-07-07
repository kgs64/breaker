
import { registerTalent } from './TalentRegistry';
import { addFloatingText, spawnParticles } from '../../../systems/ParticleSystem';
import { COLORS } from '../../../constants';
import { soundManager } from '../../../services/soundManager';

// --- INERTIAL DRIVE (ROOT) ---
registerTalent('INERTIAL_DRIVE', {
    onBallUpdate: (ball, refs, stats, updateStats) => {
        const driveLvl = stats.talentLevels['INERTIAL_DRIVE'] || 0;
        
        // Every 60 frames (1 second)
        // flightTimer is updated in Physics loop, here we check interval
        if (ball.flightTimer && ball.flightTimer % 60 === 0) {
            const gain = driveLvl === 1 ? 1 : driveLvl === 2 ? 1.5 : 2;
            ball.tempPower = (ball.tempPower || 0) + gain;
            
            // Visual feedback for power gain
            if (!ball.isPhantom) {
                spawnParticles(refs, ball.x, ball.y, '#fbbf24', 3, { enableEffects: true }, 'SPARK');
            }
        }
        
        // Visuals for High Power (Super Ball Effect)
        if ((ball.bonusPower || 0) + (ball.tempPower || 0) > 50 && !ball.isPhantom) {
             if (Math.random() < 0.2) {
                 spawnParticles(refs, ball.x, ball.y, '#f59e0b', 1, { enableEffects: true }, 'SPARK');
             }
        }
    },
    onPaddleHit: (ball, refs, stats, updateStats) => {
        // Reset on paddle hit
        if (ball.tempPower && ball.tempPower > 0) {
            ball.tempPower = 0;
        }
    }
});

// --- POWER ACCUMULATION (BRANCH A) ---
registerTalent('POWER_ACCUM', {
    onBallDestroyed: (ball, refs, stats, updateStats) => {
        const accumLvl = stats.talentLevels['POWER_ACCUM'] || 0;
        
        // Only transfer from Initial Balls (not Phantoms, not Sentry/Swarm shots)
        if (ball.isInitial && !ball.isPhantom) {
            // UPDATED RATIOS: 30%, 40%, 60%
            const ratio = accumLvl === 1 ? 0.3 : accumLvl === 2 ? 0.4 : 0.6;
            
            // "Power Value added on this ball" = tempPower (Inertial Drive) + bonusPower (Inherited)
            const powerToTransfer = ((ball.tempPower || 0) + (ball.bonusPower || 0)) * ratio;
            
            if (powerToTransfer > 0) {
                updateStats(prev => ({
                    ...prev,
                    tempPowerTransfer: prev.tempPowerTransfer + powerToTransfer
                }));
                // Feedback
                addFloatingText(refs, ball.x, ball.y, `STORED +${Math.floor(powerToTransfer)}`, '#fbbf24', 14);
            }
        }
    }
});

// --- EMPOWER STAR (BRANCH B) ---
registerTalent('EMPOWER_STAR', {
    onBallUpdate: (ball, refs, stats, updateStats) => {
        const starLvl = stats.talentLevels['EMPOWER_STAR'] || 0;
        
        // Dynamic stats update based on CURRENT total power
        const totalPower = stats.paddlePower + (ball.tempPower || 0) + (ball.bonusPower || 0);
        
        // Size Increase (Multiplicative now)
        const sizeFactor = starLvl === 1 ? 0.10 : starLvl === 2 ? 0.15 : 0.20;
        
        // We use *= because we reset to baseRadius every frame in SurvivorPhysics.
        // This allows it to stack with Survival Fittest.
        ball.radius *= (1 + totalPower * sizeFactor);
        
        // Mass Increase
        const massPerPower = starLvl; // 1, 2, 3
        ball.massBonus = totalPower * massPerPower;
    }
});

// --- FINAL SINGULARITY (ULTIMATE) ---
registerTalent('FINAL_SINGULARITY', {
    onBallHit: (ball, brick, refs, stats, updateStats) => {
        // Range Logic: 120px
        const range = 120;
        
        // Damage Logic: Added Speed Multiplier (Kinetic Formula)
        const speed = Math.sqrt(ball.dx*ball.dx + ball.dy*ball.dy);
        const mass = stats.ballMass + (ball.massBonus || 0);
        const power = stats.paddlePower + (ball.tempPower || 0) + (ball.bonusPower || 0);
        
        // 50% of Full Kinetic Damage
        const damage = Math.floor(((power + mass * 5) * (speed / 5)) * 0.5);
        
        let hitCount = 0;

        // Find neighbors
        refs.bricksRef.current.forEach(other => {
            if (other !== brick && other.hp > 0) {
                // Distance from Center to Center
                const otherCx = other.x + other.w / 2;
                const otherCy = other.y + other.h / 2;
                const dist = Math.hypot(otherCx - ball.x, otherCy - ball.y);
                
                if (dist < range) {
                    other.hp -= damage;
                    other.flashTimer = 5;
                    hitCount++;
                    // Feedback on hit bricks
                    addFloatingText(refs, otherCx, other.y, `${damage}`, '#fbbf24', 12);
                }
            }
        });
        
        // Visuals
        if (hitCount > 0) {
            spawnParticles(refs, ball.x, ball.y, '#fbbf24', 8, { enableEffects: true }, 'SHOCKWAVE');
            addFloatingText(refs, ball.x, ball.y - 30, "SINGULARITY", '#fbbf24', 10);
        }
    }
});
