import { registerTalent } from './TalentRegistry';
import { addFloatingText, triggerShake, spawnParticles } from '../../../systems/ParticleSystem';
import { createFreeBall } from '../../../entities/BallEntity';
import { Element } from '../../../types';
// Fix: Added CANVAS_WIDTH to imports
import { CANVAS_WIDTH, CANVAS_HEIGHT, PADDLE_MARGIN_BOTTOM, COLORS } from '../../../constants';
import { soundManager } from '../../../services/soundManager';

// --- DATA CACHE (XP TREE) ---

registerTalent('CACHE_MODULE', {
    onFrameUpdate: (refs, stats, updateStats) => {
        const frame = refs.logicTimerRef.current;
        if (frame % 60 === 0) {
            const cacheLvl = stats.talentLevels['CACHE_MODULE'] || 0;
            const ratio = cacheLvl === 1 ? 0.01 : cacheLvl === 2 ? 0.015 : 0.02;
            const xpGain = Math.ceil(stats.nextLevelXp * ratio);
            
            updateStats(prev => ({ ...prev, xp: prev.xp + xpGain }));
            if (Math.random() < 0.2) {
                addFloatingText(refs, refs.paddleRef.current.x + stats.paddleWidth/2, CANVAS_HEIGHT - 100, `HACK +${xpGain}XP`, '#a855f7', 12);
            }
        }
    }
});

registerTalent('DATA_MINING', {
    onBrickDestroyed: (brick, refs, stats, updateStats) => {
        const miningLvl = stats.talentLevels['DATA_MINING'] || 0;
        const ratio = miningLvl === 1 ? 0.005 : miningLvl === 2 ? 0.01 : 0.015;
        const bonusXp = Math.ceil(stats.nextLevelXp * ratio);
        updateStats(prev => ({ ...prev, xp: prev.xp + bonusXp }));
    }
});

registerTalent('EXP_ACCUM', {
    // Handled in useSurvivorGame.ts dynamicStats calculation
});

registerTalent('CRAZY_MUTATION', {
    // Handled in useSurvivorGame.ts selectUpgrade hook
});

// --- FLESH PAYMENT (HP TREE) ---

registerTalent('ADRENALINE', {
    // Handled in SurvivorPhysics.ts damage calculation
});

registerTalent('PAIN_ECHO', {
    onPlayerDamage: (amt, refs, stats, updateStats) => {
        const echoLvl = stats.talentLevels['PAIN_ECHO'] || 0;
        const baseDmg = echoLvl === 1 ? 100 : echoLvl === 2 ? 200 : 400;
        const deadlineY = CANVAS_HEIGHT - PADDLE_MARGIN_BOTTOM - 60;

        // Visual Shockwave
        // Fix: CANVAS_WIDTH is now imported correctly
        spawnParticles(refs, CANVAS_WIDTH / 2, deadlineY, '#ef4444', 20, { enableEffects: true }, 'SHOCKWAVE');
        triggerShake(refs, { shakeIntensity: 150 }, 15);
        soundManager.playMegaBreak();

        refs.bricksRef.current.forEach(b => {
            if (b.hp > 0) {
                // Closer to deadline = More damage
                const distToBottom = deadlineY - (b.y + b.h);
                if (distToBottom < 200) {
                    const factor = 1 - (distToBottom / 200);
                    const finalDmg = Math.floor(baseDmg * (0.5 + factor * 0.5));
                    b.hp -= finalDmg;
                    b.flashTimer = 10;
                    // Push back slightly
                    b.y -= 10 * factor; 
                }
            }
        });
        addFloatingText(refs, refs.paddleRef.current.x, deadlineY - 40, "PAIN ECHO!", '#ef4444', 32, 'CRIT');
    }
});

registerTalent('BLOOD_THIRST', {
    onBrickDestroyed: (brick, refs, stats, updateStats) => {
        const thirstLvl = stats.talentLevels['BLOOD_THIRST'] || 0;
        const chance = thirstLvl === 1 ? 0.005 : thirstLvl === 2 ? 0.01 : 0.02;
        
        if (Math.random() < chance) {
            updateStats(prev => ({
                ...prev,
                currentHealth: Math.min(prev.maxHealth, prev.currentHealth + 1),
                tempArmor: Math.min(prev.maxTempArmor, prev.tempArmor + 1)
            }));
            addFloatingText(refs, brick.x, brick.y, "LIFE LEECH!", '#ef4444', 20);
            soundManager.playPowerup();
        }
    }
});

// --- REAPER'S GAMBIT ---
registerTalent('REAPERS_GAMBIT', {
    onFrameUpdate: (refs, stats, updateStats) => {
        // Enforce 1HP and Max Armor 10
        if (stats.maxHealth !== 1 || stats.maxTempArmor !== 10) {
            updateStats(prev => ({ 
                ...prev, 
                maxHealth: 1, 
                currentHealth: 1, 
                maxTempArmor: 10,
                xpMultiplier: prev.xpMultiplier + 0.5 // Extra bonus for reaper
            }));
        }
    },
    onBrickDestroyed: (brick, refs, stats, updateStats) => {
        updateStats(prev => {
            const nextKills = (prev.killsForReaper || 0) + 1;
            if (nextKills >= 50) {
                addFloatingText(refs, refs.paddleRef.current.x, CANVAS_HEIGHT - 120, "SOUL REFILL", '#ef4444', 30, 'CRIT');
                soundManager.playPowerup();
                return { ...prev, killsForReaper: 0, tempArmor: 10 };
            }
            return { ...prev, killsForReaper: nextKills };
        });
    }
});
