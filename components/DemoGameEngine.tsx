
import React, { useRef, useEffect, useState } from 'react';
import { DemoPlayerStats, DemoStageConfig, Ball, Brick, Particle, FloatingText, Element, GameRefs, GameCallbacks, HitCluster, PlayerRecords, DishType } from '../types';
import { CANVAS_WIDTH, CANVAS_HEIGHT, COLORS, IS_MOBILE, MAX_TRINKETS, PADDLE_MARGIN_BOTTOM, INITIAL_DEMO_STATS } from '../constants';
import { Settings, Briefcase, Shield, AlertTriangle, Infinity, Volume2, Monitor, Waves, Zap, BatteryCharging, Menu, AlertOctagon, Heart, Utensils } from 'lucide-react';
import { soundManager } from '../services/soundManager';
import InventoryOverlay from './InventoryOverlay';
import { loadGlobalData, saveGlobalData, flushGlobalStats } from '../services/storageService';

// Import Entities & Systems
import { PaddleState, initPaddle } from '../entities/PaddleEntity';
import { createBall, createFreeBall } from '../entities/BallEntity';
import { createBrick } from '../entities/BrickEntity';

import { useGameInput } from '../systems/InputSystem';
import { renderGame } from '../systems/RenderSystem';
import { updatePhysics } from '../systems/PhysicsSystem';
import { updateParticlesAndTexts, spawnParticles, addFloatingText, triggerShake } from '../systems/ParticleSystem';
import { applyElementOnHit, applyNoteMark, triggerSonicBoom } from '../entities/ElementSystem'; // Imported triggerSonicBoom and applyNoteMark
import { TRINKET_REGISTRY } from '../entities/TrinketEntity';
import { generateLevel } from '../generators/LevelGenerator';

interface DemoGameEngineProps {
  stageConfig: DemoStageConfig;
  stats: DemoPlayerStats;
  setStats: React.Dispatch<React.SetStateAction<DemoPlayerStats>>;
  onLevelComplete: (finalHp: number, finalArmor: number, score: number, isHarvested: boolean, sessionStats: any) => void;
  onGameOver: (sessionStats: any) => void;
  onQuit: (sessionStats: any) => void;
  onRestart: () => void;
  onAchievementUnlocked?: (ids: string[]) => void; // NEW Callback
}

const DemoGameEngine: React.FC<DemoGameEngineProps> = ({ 
  stageConfig, stats, setStats, onLevelComplete, onGameOver, onQuit, onRestart, onAchievementUnlocked
}) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  
  // Game Loop Refs
  const requestRef = useRef<number>(0);
  const lastFrameTimeRef = useRef<number>(0);
  
  // Settings
  const [settings, setSettings] = useState(() => {
      const global = loadGlobalData();
      return global.settings || { bgmVolume: 40, sfxVolume: 50, shakeIntensity: 80, enableEffects: true, targetFPS: 60 };
  });
  const [targetFPS, setTargetFPS] = useState<30 | 60 | 90>((settings.targetFPS as 30|60|90) || 60);

  // Apply sounds
  useEffect(() => {
      soundManager.setVolumes(settings.bgmVolume / 100, settings.sfxVolume / 100);
  }, [settings.bgmVolume, settings.sfxVolume]);

  const updateGlobalSettings = (newSettings: typeof settings) => {
      setSettings(newSettings);
      const global = loadGlobalData();
      saveGlobalData({ ...global, settings: { ...global.settings, ...newSettings } });
  };
  
  const updateGlobalFPS = (fps: 30 | 60 | 90) => {
      setTargetFPS(fps);
      const newSettings = { ...settings, targetFPS: fps };
      updateGlobalSettings(newSettings);
  };

  // --- STATE REFS ---
  const paddleRef = useRef<PaddleState>(initPaddle(stats.paddleWidth));
  const ballsRef = useRef<Ball[]>([]);
  const bricksRef = useRef<Brick[]>([]);
  const particlesRef = useRef<Particle[]>([]);
  const floatingTextsRef = useRef<FloatingText[]>([]);
  const hitClustersRef = useRef<HitCluster[]>([]);
  const shakeRef = useRef(0);
  const initializedStageRef = useRef<string | null>(null);

  // Logic Refs
  const comboRef = useRef(0);
  const comboTimerRef = useRef(0);
  const scoreRef = useRef(0);
  const hpRef = useRef(stats.currentHealth);
  const armorRef = useRef(stats.armor);
  
  const launchCountRef = useRef(0);
  const stageBaseComboRef = useRef(0); // Stores the temp base combo for this stage (from Moon Bracelet etc)
  const loneWolfTempStatsRef = useRef({ power: 0, mass: 0 });
  const nextTurnComboBonusRef = useRef(0);
  const cognitiveBiasBonusRef = useRef(6);
  const pendingCursiveScriptBonusRef = useRef(stats.pendingComboBonus || 0);

  const objectiveMetRef = useRef(false);
  const objectiveMetTimeRef = useRef(0); // For stuck ball detection
  const isHarvestingRef = useRef(false);
  const harvestLivesRef = useRef(0);
  const garbageModeRef = useRef(false);
  const garbageSpawnTimerRef = useRef(0);
  
  // New Logic Refs V3.5
  const missileChargeRef = useRef(0);
  const scoreWallHitsRef = useRef(0);
  
  // V4.2 Improvisation Refs
  const paddleStationaryFramesRef = useRef(0);
  const lastPaddleXRef = useRef(0);
  
  // STATS REFS (Accumulators for current run)
  const statsRunDamageRef = useRef(0);
  const statsRunBricksRef = useRef(0);
  const statsRunHighestHitRef = useRef(0);
  const statsRunMaxComboRef = useRef(0);
  const statsRunFocusUsesRef = useRef(0);
  const statsRunShopPurchasesRef = useRef(0);
  const statsRunRerollsRef = useRef(0);
  const statsRunBallsLaunchedRef = useRef(0);
  const statsRunBossesKilledRef = useRef(0);
  const statsTrinketsBoughtRef = useRef<string[]>([]);
  const statsRunElementStormsRef = useRef(0); // NEW
  
  // FLUSHED STATS REFS (To calculate deltas)
  const flushedStatsRef = useRef({
      damage: 0,
      bricks: 0,
      focus: 0,
      balls: 0,
      bosses: 0,
      shop: 0,
      rerolls: 0,
      elementStorms: 0 // NEW
  });
  
  const pausedRef = useRef(false);
  const frameCountRef = useRef(0);
  const logicTimerRef = useRef(0);
  const endlessSpawnTimerRef = useRef(0); // NEW

  // Input Refs
  const aimingRef = useRef(false);
  const mousePosRef = useRef({ x: 0, y: 0 });
  const targetXRef = useRef(CANVAS_WIDTH/2 - stats.paddleWidth/2);
  const dragStartXRef = useRef(0);
  const dragStartPaddleXRef = useRef(0);
  const isDraggingRef = useRef(false);

  // --- REACT STATE SYNC ---
  const [currentScore, setCurrentScore] = useState(0);
  const [displayHp, setDisplayHp] = useState(stats.currentHealth);
  const [displayArmor, setDisplayArmor] = useState(stats.armor);
  const [displayHarvestLives, setDisplayHarvestLives] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [showObjectiveChoice, setShowObjectiveChoice] = useState(false);
  const [isHarvestMode, setIsHarvestMode] = useState(false);
  const [showInventory, setShowInventory] = useState(false);
  const [controlMode, setControlMode] = useState<'FOLLOW' | 'DIRECT'>('FOLLOW');
  
  // New: Respawn Choice
  const [showRespawnChoice, setShowRespawnChoice] = useState(false);
  
  // New: Stuck Ball Force End
  const [showForceEnd, setShowForceEnd] = useState(false);

  // NEW MECHANICS STATE SYNC
  const [displayFocus, setDisplayFocus] = useState(0);
  const [displayTempArmor, setDisplayTempArmor] = useState(0);
  const [isWaitingForLaunch, setIsWaitingForLaunch] = useState(false);

  // Bundle refs for passing to systems
  const gameRefs: GameRefs = {
      canvasRef, paddleRef, ballsRef, bricksRef, particlesRef, floatingTextsRef, hitClustersRef, shakeRef,
      comboRef, comboTimerRef, scoreRef, hpRef, armorRef,
      launchCountRef, loneWolfTempStatsRef, nextTurnComboBonusRef, cognitiveBiasBonusRef, pendingCursiveScriptBonusRef,
      objectiveMetRef, objectiveMetTimeRef, isHarvestingRef, harvestLivesRef, garbageModeRef, garbageSpawnTimerRef,
      missileChargeRef, scoreWallHitsRef, // V3.5
      paddleStationaryFramesRef, lastPaddleXRef, // V4.2
      statsRunDamageRef, statsRunBricksRef, statsRunHighestHitRef, statsRunMaxComboRef, statsRunFocusUsesRef, 
      statsRunShopPurchasesRef, statsRunRerollsRef, statsRunBallsLaunchedRef, statsRunBossesKilledRef, statsTrinketsBoughtRef,
      statsRunElementStormsRef, // NEW
      endlessSpawnTimerRef, // NEW
      aimingRef, mousePosRef, targetXRef, dragStartXRef, dragStartPaddleXRef, isDraggingRef,
      pausedRef, frameCountRef, logicTimerRef
  };
  
  const gatherSessionStats = () => {
      return {
          damageDealt: statsRunDamageRef.current,
          bricksBroken: statsRunBricksRef.current,
          highestHit: statsRunHighestHitRef.current,
          maxCombo: statsRunMaxComboRef.current,
          focusUses: statsRunFocusUsesRef.current,
          shopPurchases: statsRunShopPurchasesRef.current,
          rerolls: statsRunRerollsRef.current,
          ballsLaunched: statsRunBallsLaunchedRef.current,
          bossesKilled: statsRunBossesKilledRef.current,
          trinketsBought: statsTrinketsBoughtRef.current,
          elementStorms: statsRunElementStormsRef.current // NEW
      };
  };

  // Helper helper to check trinkets (since they might be disabled)
  // Note: Inside GameEngine init, we use raw stats.trinkets because disabledTrinkets is reset on stage start logic
  const hasTrinket = (id: string) => stats.trinkets.includes(id) && !stats.disabledTrinkets.includes(id);

  // --- NEW: LAUNCH HANDLER ---
  const onLaunchHandler = () => {
      // 1. Increment Launch Count & Stats
      const currentLaunchIndex = launchCountRef.current;
      launchCountRef.current += 1;
      statsRunBallsLaunchedRef.current += stats.ballCount;

      // 2. Combo Calculation (Applied ON LAUNCH to prevent expiration while aiming)
      let addedCombo = 0;
      
      // Base Combo (First Launch or Cheater)
      // Cheater: Base combo applies to ALL launches
      // Standard: Base combo applies only to 1st launch (Index 0)
      if (currentLaunchIndex === 0 || hasTrinket('cheater')) {
           let base = (stats.permaBaseCombo || 0) + stageBaseComboRef.current;
           if (hasTrinket('big_mac_banana')) base += 15;
           if (hasTrinket('force_of_thousand')) base += (stats.totalVoltStacksApplied || 0);
           if (hasTrinket('coin_blast')) base += Math.floor(stats.gold / 2);
           if (hasTrinket('multiplier_poker')) base *= 2;
           
           addedCombo += base;
      }

      // Next Turn Bonus (Score Wall, Revival, etc)
      // This accumulates during the previous turn
      addedCombo += nextTurnComboBonusRef.current;
      
      // Last Stand (Conditional)
      if (hasTrinket('last_stand') && hpRef.current === 1) {
          addedCombo += 40;
          addFloatingText(gameRefs, CANVAS_WIDTH/2, CANVAS_HEIGHT/2, "LAST STAND: +40 COMBO", '#fff', 24);
      }
      
      // --- BBQ STAND LOGIC ---
      if (hasTrinket('bbq_stand')) {
          if (stats.dishCounts && stats.dishCounts.BBQ >= 10) {
              // Deduct and Add Combo
              setStats(prev => ({
                  ...prev,
                  dishCounts: { ...prev.dishCounts, BBQ: prev.dishCounts.BBQ - 10 }
              }));
              addedCombo += 40;
              addFloatingText(gameRefs, CANVAS_WIDTH/2, CANVAS_HEIGHT/2 + 20, "BBQ STAND: +40 COMBO", '#f97316', 20);
              soundManager.playPowerup();
          }
      }

      // Apply Combo
      if (addedCombo > 0) {
          comboRef.current += addedCombo;
          
          // Visual Feedback
          if (nextTurnComboBonusRef.current > 0) {
              addFloatingText(gameRefs, CANVAS_WIDTH/2, CANVAS_HEIGHT - 150, `+${nextTurnComboBonusRef.current} BONUS`, '#fbbf24', 24);
          }
          
          // Consume the buffer
          nextTurnComboBonusRef.current = 0;
      }
      
      // --- GOLDEN SPATULA LOGIC ---
      if (hasTrinket('golden_spatula')) {
          const counts = stats.dishCounts;
          if (counts) {
              const types: DishType[] = ['BBQ', 'COLD', 'DARK', 'STIRFRY', 'PREMADE', 'CHAOS'];
              const canAfford = types.every(t => (counts[t] || 0) >= 5);
              
              if (canAfford) {
                  // Deduct
                  setStats(prev => {
                      const newCounts = { ...prev.dishCounts };
                      types.forEach(t => newCounts[t] = (newCounts[t] || 0) - 5);
                      return { ...prev, dishCounts: newCounts };
                  });
                  
                  // Trigger Storm
                  const elements = [Element.FIRE, Element.ICE, Element.VOLT, Element.POISON];
                  bricksRef.current.forEach(b => {
                      if (b.type !== 'BARRIER' && b.type !== 'RAINBOW') {
                          const rand = elements[Math.floor(Math.random() * elements.length)];
                          applyElementOnHit(b, rand, 1, {}, () => {});
                          spawnParticles(gameRefs, b.x+b.w/2, b.y+b.h/2, '#fbbf24', 2, settings);
                      }
                  });
                  addFloatingText(gameRefs, CANVAS_WIDTH/2, 200, "GOLDEN FEAST!", '#fbbf24', 40);
                  soundManager.playPowerup();
                  triggerShake(gameRefs, settings, 20);
              }
          }
      }

      // 3. Cognitive Bias Decay (Applied once per launch)
      if (hasTrinket('cognitive_bias')) {
           cognitiveBiasBonusRef.current = Math.max(0, cognitiveBiasBonusRef.current - 2);
      }
      
      // 4. Reset Combo Timer (Grace Period)
      // Give player 4 seconds to hit something before combo drops
      comboTimerRef.current = 240; 
      
      // 5. Update UI
      setIsWaitingForLaunch(false);
      
      // 6. Sound
      soundManager.playPaddle();
  };

  const handleSonicBoom = () => {
      if (hasTrinket('sonic_boom')) {
          triggerSonicBoom(
              bricksRef.current,
              stats.paddlePower,
              stats.ballMass,
              (x, y, c, n) => spawnParticles(gameRefs, x, y, c, n, settings),
              (x, y, t, c, s, type) => addFloatingText(gameRefs, x, y, t, c, s, type),
              () => triggerShake(gameRefs, settings, 15),
              () => soundManager.playExplosion()
          );
      }
  };

  // Helper functions used in callbacks
  const resetTurn = () => {
        aimingRef.current = false; 
        
        loneWolfTempStatsRef.current = { power: 0, mass: 0 }; 

        const hasInfiniteBattery = hasTrinket('infinite_battery');
        
        let extraArmorGain = 0;
        
        // FIX: "Initial Ball" upgrades should only apply to the FIRST round of the stage.
        // Respawns (resetTurn) default to 1 ball unless specific trinkets interact.
        // If we used stats.ballCount here, Multiball would give extra balls every death.
        let effectiveBallCount = 1; 
        
        // Note: Coward Shield converts EXTRA balls. If we respawn with 1, there are no extras.
        // This is consistent with "Initial Balls Only".
        if (hasTrinket('coward_shield') && stats.ballCount > 1 && launchCountRef.current === 0) {
             // Only apply Coward Shield logic on actual first launch if we were simulating it here,
             // but resetTurn is for RESPAWNS. So usually Coward Shield doesn't trigger on respawn.
        }

        setStats(prev => ({
            ...prev,
            currentFocus: prev.currentFocus + (hasInfiniteBattery ? 2 : 0), 
            tempArmor: prev.tempArmor + extraArmorGain,
            activeFocusLevel: 0 
        }));
        
        if (extraArmorGain > 0) {
            addFloatingText(gameRefs, CANVAS_WIDTH/2, CANVAS_HEIGHT/2, `+${extraArmorGain} SHIELD`, '#3b82f6', 24);
        }

        const isLoneWolf = hasTrinket('lone_wolf');
        if (isLoneWolf && stats.ballCount > 1) {
             // Lone Wolf only absorbs initial balls? Or does it absorb "potential" balls?
             // If we force 1 ball on respawn, Lone Wolf doesn't need to suppress anything.
             // But if we want it to retain stats? The stats reset above.
        }
        
        let extraElements = [...stats.additionalElements];
        if (hasTrinket('omni_thunder') || stats.nextTurnOmniElement) {
             extraElements = [Element.FIRE, Element.ICE, Element.VOLT, Element.POISON];
        }
        
        // Consume Next Turn Omni
        if (stats.nextTurnOmniElement) {
            setStats(prev => ({ ...prev, nextTurnOmniElement: false }));
        }

        // FIX: FORCE NON-CANNONBALL ON RESPAWN
        const ball = createBall(0, 1, stats.paddleElement, extraElements, false);
        ball.isInitial = false; 

        if (stats.activeAnomalies?.includes('GIANT') || hasTrinket('big_marble')) {
            const mult = hasTrinket('big_marble') ? 1.5 : 2;
            ball.radius *= mult; 
            ball.baseRadius *= mult;
        }
        if (hasTrinket('acupuncture')) {
            ball.radius *= 0.7;
            ball.baseRadius *= 0.7;
        }
        if (stats.characterId === 'MARBLEMAN') {
            ball.radius *= 1.5;
            ball.baseRadius *= 1.5;
        }
        
        const massBonus = stats.nextTurnMassBonus || 0;
        // Consume Mass Bonus
        if (stats.nextTurnMassBonus && stats.nextTurnMassBonus > 0) {
             setStats(prev => ({ ...prev, nextTurnMassBonus: 0 }));
        }

        const effectiveMass = stats.ballMass + (isLoneWolf ? loneWolfTempStatsRef.current.mass : 0) + massBonus;
        
        // Apply Mass Bonus directly to ball radius logic if Gravity Core
        if (hasTrinket('gravity_core')) {
             ball.radius = ball.baseRadius * (1 + 0.2 * effectiveMass);
        }
        
        // Store mass bonus on ball for damage calc
        ball.massBonus = massBonus;
        
        const balls = [ball];
        // effectiveBallCount is 1, so loop doesn't run for respawns.
        if (effectiveBallCount > 1) {
            for(let i=1; i<effectiveBallCount; i++) {
                const b = createBall(i, effectiveBallCount, stats.paddleElement, extraElements, false);
                b.isInitial = false;
                if (stats.activeAnomalies?.includes('GIANT') || hasTrinket('big_marble')) {
                    const mult = hasTrinket('big_marble') ? 1.5 : 2;
                    b.radius *= mult; b.baseRadius *= mult;
                }
                if (hasTrinket('acupuncture')) { b.radius *= 0.7; b.baseRadius *= 0.7; }
                if (stats.characterId === 'MARBLEMAN') { b.radius *= 1.5; b.baseRadius *= 1.5; }
                if (hasTrinket('gravity_core')) { b.radius = b.baseRadius * (1 + 0.2 * effectiveMass); }
                b.massBonus = massBonus; // Propagate mass bonus
                balls.push(b);
            }
        }
        
        ballsRef.current = balls;
        
        // SCORE WALL LOGIC (Accumulate for NEXT launch)
        if (scoreWallHitsRef.current > 0) {
            const bonus = scoreWallHitsRef.current * 3;
            nextTurnComboBonusRef.current += bonus;
            addFloatingText(gameRefs, CANVAS_WIDTH/2, CANVAS_HEIGHT/2 + 40, `SCORE WALL: +${bonus} NEXT`, '#fff', 20);
            scoreWallHitsRef.current = 0;
        }
        
        setIsWaitingForLaunch(true);
  };

  const callbacks: GameCallbacks = {
      onLevelComplete: (fh, fa, s, h) => onLevelComplete(fh, fa, s, h, gatherSessionStats()),
      onGameOver: () => onGameOver(gatherSessionStats()),
      playSound: (type, val) => {
          if (type === 'COMBO') soundManager.playCombo(val);
          else if (type === 'HIT') soundManager.playHit(val);
          else if (type === 'EXPLOSION') soundManager.playExplosion();
          else if (type === 'VOLT') soundManager.playVolt();
          else if (type === 'POWERUP') soundManager.playPowerup();
          else if (type === 'ALERT') soundManager.playAlert();
          else if (type === 'BREAK') soundManager.playBreak();
          else if (type === 'MEGA_BREAK') soundManager.playMegaBreak();
          else if (type === 'PADDLE') soundManager.playPaddle();
          else if (type === 'THUNDER') soundManager.playThunder();
          else if (type === 'BALL_LOST') soundManager.playBallLost();
          else if (type === 'RHYTHM_HIT') soundManager.playRhythmHit(); // NEW
      },
      triggerShake: (intensity) => triggerShake(gameRefs, settings, intensity),
      setShowObjectiveChoice,
      setDisplayHp,
      setDisplayArmor,
      setDisplayHarvestLives,
      setIsGarbageMode: (val) => {}, // Deprecated
      resetTurn
  };

  // --- INIT LOGIC ---
  useEffect(() => {
    const stageKey = `${stageConfig.tier}-${stageConfig.stage}`;
    if (initializedStageRef.current === stageKey) return;
    initializedStageRef.current = stageKey;

    soundManager.resume();
    soundManager.playBGM(stageConfig.type === 'BOSS' ? 'BOSS' : 'NORMAL');
    
    scoreRef.current = stats.activeAnomalies?.includes('LUCKY') ? 777 : 0;
    setCurrentScore(scoreRef.current);
    objectiveMetRef.current = false;
    objectiveMetTimeRef.current = 0; // Reset
    setShowForceEnd(false);
    setShowRespawnChoice(false);

    isHarvestingRef.current = false;
    harvestLivesRef.current = 0;
    setShowObjectiveChoice(false);
    aimingRef.current = false;
    nextTurnComboBonusRef.current = 0;
    cognitiveBiasBonusRef.current = 6;
    pendingCursiveScriptBonusRef.current = stats.pendingComboBonus || 0;
    launchCountRef.current = 0;
    loneWolfTempStatsRef.current = { power: 0, mass: 0 };
    missileChargeRef.current = 0;
    scoreWallHitsRef.current = 0;
    paddleStationaryFramesRef.current = 0; // Reset
    endlessSpawnTimerRef.current = 0; // Reset
    
    // Reset session stats
    statsRunDamageRef.current = 0;
    statsRunBricksRef.current = 0;
    statsRunHighestHitRef.current = 0;
    statsRunMaxComboRef.current = 0;
    statsRunFocusUsesRef.current = 0;
    statsRunBallsLaunchedRef.current = 0;
    statsRunBossesKilledRef.current = 0;
    statsRunElementStormsRef.current = 0; // Reset new stat
    
    // Reset Flushed Stats
    flushedStatsRef.current = {
        damage: 0,
        bricks: 0,
        focus: 0,
        balls: 0,
        bosses: 0,
        shop: 0,
        rerolls: 0,
        elementStorms: 0 // Reset
    };
    
    hitClustersRef.current = [];

    let startHp = stats.currentHealth;
    if (stats.trinkets.includes('divinity')) {
        startHp = 1;
        setStats(prev => ({ ...prev, maxHealth: 1, armor: 0 }));
    } else if (stats.trinkets.includes('demon_pact')) {
        startHp = Math.max(1, Math.floor(startHp / 2));
        setStats(prev => ({ ...prev, maxHealth: Math.max(1, Math.floor(prev.maxHealth / 2)) }));
    }
    if (stats.activeAnomalies?.includes('GLASS')) startHp = 1;
    
    hpRef.current = startHp;
    armorRef.current = stats.trinkets.includes('divinity') ? 0 : stats.armor;
    setDisplayHp(hpRef.current);
    setDisplayArmor(armorRef.current);
    
    const hasInfiniteBattery = stats.trinkets.includes('infinite_battery');
    const hasSturdyBastion = stats.trinkets.includes('sturdy_bastion');
    const hasIceCream = stats.trinkets.includes('ice_cream');

    let initFocus = hasInfiniteBattery ? 2 : 0;
    if (hasIceCream) {
        initFocus = stats.currentFocus + (hasInfiniteBattery ? 2 : 0);
    }

    const initTempArmor = hasSturdyBastion ? 1 : 0;
    
    setStats(prev => ({
        ...prev,
        tempArmor: initTempArmor,
        currentFocus: initFocus,
        activeFocusLevel: 0,
        activeStageFlags: [], 
        unbeatableShieldCharges: prev.unbeatableShieldCharges ?? 3, 
        disabledTrinkets: [], // RESET DISABLED TRINKETS ON STAGE START
        tempArmorLostThisStage: 0,
        // Reset Rhythm Round Stats
        bonusComboPerHit: 0,
        nextTurnMassBonus: 0,
        nextTurnOmniElement: false
    }));
    setDisplayFocus(initFocus);
    setDisplayTempArmor(initTempArmor);
    setIsWaitingForLaunch(true);

    // STORE TEMP COMBO IN REF
    stageBaseComboRef.current = stats.nextStageBaseCombo || 0;
    
    // Clear the one-time stat so it doesn't persist to next stage
    if (stats.nextStageBaseCombo || stats.nextStageScoreMult !== 1) {
        setStats(prev => ({ ...prev, nextStageBaseCombo: 0, nextStageScoreMult: 1.0 }));
    }

    // Initial Combo is 0 on UI until first launch triggers onLaunchHandler
    comboRef.current = 0;
    comboTimerRef.current = 0;
    
    setIsHarvestMode(false);
    setShowInventory(false);
    garbageModeRef.current = false;
    garbageSpawnTimerRef.current = 0;

    let pWidth = stats.paddleWidth;
    if (stats.trinkets.includes('napkin')) pWidth *= 2;
    if (stats.trinkets.includes('shaping_wand')) pWidth = Math.floor(pWidth * 0.7);

    paddleRef.current = initPaddle(pWidth);
    lastPaddleXRef.current = paddleRef.current.x; // Init last X
    targetXRef.current = CANVAS_WIDTH / 2 - pWidth / 2;
    
    pausedRef.current = false;
    setIsPaused(false);

    // Init Balls
    const newBalls: Ball[] = [];
    const isLoneWolf = stats.trinkets.includes('lone_wolf');
    
    let effectiveBallCount = isLoneWolf ? 1 : stats.ballCount;
    if (stats.trinkets.includes('coward_shield') && stats.ballCount > 1) {
        // Apply immediate armor gain for first launch
        const gain = stats.ballCount - 1;
        setStats(prev => ({ ...prev, tempArmor: prev.tempArmor + gain })); 
        effectiveBallCount = 1;
    }

    if (isLoneWolf && stats.ballCount > 1) {
        loneWolfTempStatsRef.current.power += (stats.ballCount - 1);
    }
    
    for(let i=0; i<effectiveBallCount; i++) {
        let extraElements = [...stats.additionalElements];
        if (stats.trinkets.includes('omni_thunder')) extraElements = [Element.FIRE, Element.ICE, Element.VOLT, Element.POISON];

        // START OF LEVEL: Use actual Cannonball stat
        const ball = createBall(i, effectiveBallCount, stats.paddleElement, extraElements, stats.hasCannonball);
        if (stats.activeAnomalies?.includes('GIANT') || stats.trinkets.includes('big_marble')) {
            const mult = stats.trinkets.includes('big_marble') ? 1.5 : 2;
            ball.radius *= mult; 
            ball.baseRadius *= mult;
        }
        if (stats.trinkets.includes('acupuncture')) {
            ball.radius *= 0.7;
            ball.baseRadius *= 0.7;
        }
        if (stats.characterId === 'MARBLEMAN') {
            ball.radius *= 1.5;
            ball.baseRadius *= 1.5;
        }
        
        const effectiveMass = stats.ballMass + (isLoneWolf ? loneWolfTempStatsRef.current.mass : 0);
        if (stats.trinkets.includes('gravity_core')) {
             ball.radius = ball.baseRadius * (1 + 0.2 * effectiveMass);
        }

        if (stats.buffBlastLaunch) ball.isExplosive = true;
        newBalls.push(ball);
    }
    ballsRef.current = newBalls;
    
    if (stats.buffBlastLaunch) setStats(prev => ({ ...prev, buffBlastLaunch: false }));

    // --- BRICK GENERATION LOGIC (Replaced with Generator) ---
    const newBricks = generateLevel(stageConfig, stats);
    
    // Extract disabled trinkets from generated bricks (Tech Lockdown etc)
    // NOTE: This happens AFTER state initialization, so we need to update state if any disabled
    const newDisabled = newBricks.flatMap(b => b.linkedTrinkets || []);
    
    if (newDisabled.length > 0 || stats.disabledTrinkets.length > 0) {
         const isDifferent = newDisabled.some(id => !stats.disabledTrinkets.includes(id)) || stats.disabledTrinkets.length !== newDisabled.length;
         if (isDifferent) {
             setStats(prev => ({ ...prev, disabledTrinkets: newDisabled }));
         }
    }

    bricksRef.current = newBricks;

  }, [stageConfig, stats.characterId]); 

  // --- RHYTHM MUSIC SYNC ---
  useEffect(() => {
      if (stats.hasRhythmEngine) {
          if (stats.isWindowActive) {
              soundManager.playBGM('RHYTHM');
          } else {
              // Revert to Normal/Boss music
              soundManager.playBGM(stageConfig.type === 'BOSS' ? 'BOSS' : 'NORMAL');
          }
      }
  }, [stats.isWindowActive]);

  // --- INPUT SYSTEM ---
  // Updated: Pass onLaunchHandler and handleSonicBoom
  useGameInput(
      gameRefs, 
      stats, 
      controlMode, 
      onLaunchHandler,
      handleSonicBoom // Pass Double Tap Handler for Sonic Boom
  );

  const activateFocus = () => {
      if (stats.currentFocus <= 0) {
          soundManager.playUI('ERROR');
          return;
      }
      soundManager.playPowerup();
      addFloatingText(gameRefs, gameRefs.paddleRef.current.x + stats.paddleWidth/2, CANVAS_HEIGHT - 100, "FOCUS ACTIVATE!", '#fbbf24', 24);
      statsRunFocusUsesRef.current += 1;
      spawnParticles(gameRefs, CANVAS_WIDTH - 60, CANVAS_HEIGHT - 140, '#fbbf24', 15 + stats.currentFocus * 2, settings);
      triggerShake(gameRefs, settings, 5 + stats.currentFocus);
      const level = stats.currentFocus;
      const newStageFlags = [...stats.activeStageFlags];
      if (level >= 6 && hasTrinket('lightsaber')) {
           if (!newStageFlags.includes('LIGHTSABER')) newStageFlags.push('LIGHTSABER');
           addFloatingText(gameRefs, CANVAS_WIDTH/2, 200, "LIGHTSABER!", '#3b82f6', 32);
      }
      if (level >= 12 && hasTrinket('element_storm')) {
           if (!newStageFlags.includes('ELEMENT_STORM')) newStageFlags.push('ELEMENT_STORM');
           // Immediate Trigger on Activation as well
           const elements = [Element.FIRE, Element.ICE, Element.VOLT, Element.POISON];
           gameRefs.bricksRef.current.forEach(b => {
               if (b.type !== 'BARRIER' && b.type !== 'RAINBOW') {
                   const rand = elements[Math.floor(Math.random() * elements.length)];
                   applyElementOnHit(b, rand, 1, {}, () => {});
                   spawnParticles(gameRefs, b.x+b.w/2, b.y+b.h/2, '#fbbf24', 2, settings);
               }
           });
           addFloatingText(gameRefs, CANVAS_WIDTH/2, 200, "ELEMENT STORM!", '#fbbf24', 32);
           statsRunElementStormsRef.current++; // Track trigger
      }
      // NEW: Fortissimo
      if (level >= 6 && hasTrinket('fortissimo')) {
           const targets = gameRefs.bricksRef.current.filter(b => b.type !== 'BARRIER' && !b.noteMarked);
           const shuffled = targets.sort(() => 0.5 - Math.random()).slice(0, 2);
           shuffled.forEach(b => {
               applyNoteMark(b, { voiceOfThunder: hasTrinket('voice_of_thunder') });
               spawnParticles(gameRefs, b.x+b.w/2, b.y+b.h/2, COLORS.elNote, 5, settings, 'NOTE');
           });
           addFloatingText(gameRefs, gameRefs.paddleRef.current.x, CANVAS_HEIGHT - 120, "FORTISSIMO!", COLORS.elNote, 24);
      }

      setStats(prev => ({
          ...prev,
          currentFocus: 0,
          activeFocusLevel: level,
          activeStageFlags: newStageFlags
      }));
      if (level >= 4 && hasTrinket('explosive_fireball')) {
          setStats(prev => ({ ...prev, buffBlastLaunch: true }));
          gameRefs.ballsRef.current.forEach(b => {
              if (b.stuck) b.isExplosive = true;
          });
          addFloatingText(gameRefs, gameRefs.paddleRef.current.x, CANVAS_HEIGHT - 120, "EXPLOSIVE!", '#f97316', 24);
      }
      if (level >= 6 && hasTrinket('split_primal_light')) {
          const els = [Element.FIRE, Element.ICE, Element.VOLT]; 
          els.forEach(el => {
              const ball = createFreeBall(gameRefs.paddleRef.current.x + stats.paddleWidth/2, CANVAS_HEIGHT - 60, el, stats.ballSpeed, stats.additionalElements);
              gameRefs.ballsRef.current.push(ball);
          });
          addFloatingText(gameRefs, gameRefs.paddleRef.current.x, CANVAS_HEIGHT - 120, "PRIMAL LIGHT!", '#c084fc', 24);
      }
  };

  const handleForceEnd = () => {
      soundManager.playUI('CONFIRM');
      onLevelComplete(hpRef.current, armorRef.current, scoreRef.current, false, gatherSessionStats());
  };

  const handleRespawn = () => {
      if (hpRef.current <= 1) {
          handleForceEnd();
          return;
      }
      soundManager.playUI('CONFIRM');
      hpRef.current -= 1;
      setDisplayHp(hpRef.current);
      const cols = IS_MOBILE ? 7 : 10;
      const padding = 8;
      const availableWidth = CANVAS_WIDTH - 40; 
      const brickW = (availableWidth - (cols - 1) * padding) / cols;
      const hpScalar = stageConfig.brickHpScalar;
      const newBricks: Brick[] = [];
      for(let r=0; r<2; r++) {
          for(let c=0; c<cols; c++) {
              let type: Brick['type'] = 'NORMAL';
              let element = Element.PHYSICAL;
              if (Math.random() < 0.2) element = [Element.FIRE, Element.ICE, Element.VOLT, Element.POISON][Math.floor(Math.random()*4)];
              const x = 20 + c * (brickW + padding);
              const y = 80 + r * (24 + padding);
              newBricks.push(createBrick(`RESP-${r}-${c}-${Date.now()}`, x, y, brickW, 24, hpScalar, element, type));
          }
      }
      bricksRef.current = [...bricksRef.current, ...newBricks];
      setShowRespawnChoice(false);
      pausedRef.current = false;
      resetTurn();
  };

  useEffect(() => {
    const loop = (timestamp: number) => {
        requestRef.current = requestAnimationFrame(loop);
        const fpsInterval = 1000 / targetFPS;
        const elapsed = timestamp - lastFrameTimeRef.current;
        if (elapsed > fpsInterval) {
             lastFrameTimeRef.current = timestamp - (elapsed % fpsInterval);
             if (pausedRef.current) return;
             frameCountRef.current++;
             logicTimerRef.current++;
             if (comboTimerRef.current > 0) {
                 comboTimerRef.current--;
                 if (comboTimerRef.current <= 0) comboRef.current = 0;
             }
             if (objectiveMetRef.current) {
                 const activeBalls = ballsRef.current.filter(b => b.active && !b.stuck).length;
                 if (activeBalls > 0) {
                     objectiveMetTimeRef.current += elapsed;
                     if (objectiveMetTimeRef.current > 5000) { 
                         setShowForceEnd(true);
                     }
                 } else {
                     setShowForceEnd(false); 
                 }
             }
             const destructibleBricks = bricksRef.current.filter(b => b.type !== 'JUNK');
             if (destructibleBricks.length === 0 && scoreRef.current < stageConfig.targetScore && !objectiveMetRef.current && !showRespawnChoice) {
                 pausedRef.current = true;
                 setShowRespawnChoice(true);
             }
             updatePhysics(gameRefs, stats, setStats, stageConfig, settings, callbacks, controlMode);
             updateParticlesAndTexts(gameRefs, settings);
             if (frameCountRef.current % 10 === 0) {
                 if (currentScore !== scoreRef.current) setCurrentScore(scoreRef.current);
                 if (displayFocus !== stats.currentFocus) setDisplayFocus(stats.currentFocus);
                 if (displayTempArmor !== stats.tempArmor) setDisplayTempArmor(stats.tempArmor);
                 const anyStuck = ballsRef.current.some(b => b.stuck);
                 if (anyStuck !== isWaitingForLaunch) {
                     setIsWaitingForLaunch(anyStuck);
                 }
             }
             
             // --- REALTIME ACHIEVEMENT CHECK + INCREMENTAL FLUSH (Every ~1s) ---
             if (frameCountRef.current % 60 === 0) {
                 const currentSession = gatherSessionStats();
                 const flushed = flushedStatsRef.current;
                 
                 // Calculate Deltas since last flush
                 const delta: Partial<PlayerRecords> = {
                     totalDamageDealt: currentSession.damageDealt - flushed.damage,
                     totalBricksBroken: currentSession.bricksBroken - flushed.bricks,
                     totalFocusActivated: currentSession.focusUses - flushed.focus,
                     totalBallsLaunched: currentSession.ballsLaunched - flushed.balls,
                     bossesDefeated: currentSession.bossesKilled - flushed.bosses,
                     totalShopPurchases: currentSession.shopPurchases - flushed.shop,
                     totalRerolls: currentSession.rerolls - flushed.rerolls,
                     highestSingleHit: currentSession.highestHit, // Just update max, handled in service
                     totalElementStormsTriggered: currentSession.elementStorms - flushed.elementStorms // NEW
                 };
                 
                 // Absolutes
                 const absolutes = {
                     highestScore: scoreRef.current,
                     mostGoldHeld: stats.gold,
                     highestTierReached: stats.tier,
                     maxComboAchieved: statsRunMaxComboRef.current,
                     maxBallsCount: stats.ballCount // NEW: Pass current max balls
                 };

                 const unlocked = flushGlobalStats(delta, absolutes);
                 
                 // Update Flushed State
                 flushedStatsRef.current = {
                     damage: currentSession.damageDealt,
                     bricks: currentSession.bricksBroken,
                     focus: currentSession.focusUses,
                     balls: currentSession.ballsLaunched,
                     bosses: currentSession.bossesKilled,
                     shop: currentSession.shopPurchases,
                     rerolls: currentSession.rerolls,
                     elementStorms: currentSession.elementStorms
                 };

                 if (unlocked.length > 0 && onAchievementUnlocked) {
                     onAchievementUnlocked(unlocked);
                 }
             }

             renderGame(gameRefs, stats, settings);
        }
    };
    requestRef.current = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(requestRef.current);
  }, [stageConfig, stats, settings, targetFPS, controlMode, showRespawnChoice]);

  const togglePause = () => {
    if (showObjectiveChoice || showInventory || showRespawnChoice) return;
    const nextState = !pausedRef.current;
    pausedRef.current = nextState;
    setIsPaused(nextState);
    soundManager.playUI('CLICK');
  };

  const toggleInventory = () => {
      if (showObjectiveChoice || showRespawnChoice) return;
      if (showInventory) {
          setShowInventory(false);
          pausedRef.current = false;
      } else {
          setShowInventory(true);
          pausedRef.current = true;
          soundManager.playUI('CLICK');
      }
  };

  const handleChoice = (choice: 'EVACUATE' | 'HARVEST') => {
      setShowObjectiveChoice(false);
      pausedRef.current = false;
      
      if (choice === 'EVACUATE') {
          soundManager.playUI('CONFIRM');
          onLevelComplete(hpRef.current, armorRef.current, scoreRef.current, false, gatherSessionStats());
      } else {
          soundManager.playUI('CONFIRM');
          isHarvestingRef.current = true;
          const lives = Math.max(1, Math.floor(hpRef.current / 2));
          harvestLivesRef.current = lives;
          setDisplayHarvestLives(lives);
          setIsHarvestMode(true);
          addFloatingText(gameRefs, CANVAS_WIDTH/2, CANVAS_HEIGHT/2, "HARVEST START!", '#a855f7', 40);
          
          // FIX: Explicitly call resetTurn to spawn balls immediately.
          // Without this, the physics loop detects 0 balls next frame and deducts a life immediately,
          // often causing the level to end instantly if lives are low.
          resetTurn();
      }
  };

  return (
    <div className="w-full h-full relative bg-zinc-900 flex flex-col overflow-hidden" ref={containerRef}>
        {/* ... (HUD UI Code) ... */}
        <div className="absolute top-0 left-0 w-full p-2 pt-2 md:p-4 z-20 pointer-events-none flex justify-between items-start font-mono font-bold text-white text-xs md:text-sm">
             <div className="flex flex-col gap-1 pointer-events-auto items-start max-w-[40%]">
                 <div className="flex gap-2">
                    <button onClick={togglePause} className="bg-white text-black p-2 border-2 border-black hover:bg-gray-200 shadow-[2px_2px_0px_0px_#000]">
                        <Menu size={20} />
                    </button>
                    <button onClick={toggleInventory} className="bg-white text-black p-2 border-2 border-black hover:bg-cyan-200 flex items-center gap-1 shadow-[2px_2px_0px_0px_#000]">
                        <Briefcase size={20} /> <span className="hidden md:inline">{stats.trinkets.length}/{stats.unlockedTrinketSlots}</span>
                    </button>
                 </div>
                 <div className="bg-black/80 p-2 border-2 border-white flex flex-col mt-1">
                    <div className="text-lime-400 text-[10px]">SCORE</div>
                    <div className="text-xl md:text-2xl leading-none">{currentScore}</div>
                    <div className="text-gray-400 text-[10px]">/ {stageConfig.targetScore}</div>
                 </div>
                 {objectiveMetRef.current && <div className="bg-lime-400 text-black px-2 py-1 animate-pulse border-2 border-black font-black mt-1 text-[10px]">GOAL MET</div>}
                 {isHarvestMode && <div className="bg-purple-500 text-white px-2 py-1 border-2 border-white font-black animate-pulse mt-1 text-[10px]">HARVEST</div>}
             </div>
             
             <div className="flex flex-col items-end gap-1 pointer-events-auto max-w-[40%]">
                 <div className="bg-black/80 p-2 border-2 border-white flex flex-col items-end gap-1">
                     <div className="flex items-center gap-1 text-red-500 mb-1">
                         {Array.from({length: Math.min(5, displayHp)}).map((_, i) => <div key={i} className="w-3 h-3 md:w-4 md:h-4 bg-red-500 border border-black transform rotate-45"></div>)}
                         {displayHp > 5 && <span className="ml-1 text-lg">+{displayHp - 5}</span>}
                     </div>
                     <div className="flex gap-2 justify-end">
                        {displayArmor > 0 && <div className="flex items-center gap-1 text-cyan-400 text-xs border border-cyan-400 px-1"><Shield size={12} /> {displayArmor}</div>}
                        {displayTempArmor > 0 && <div className="flex items-center gap-1 text-yellow-400 text-xs border border-yellow-400 px-1 animate-pulse"><Shield size={12} /> {displayTempArmor}</div>}
                     </div>
                 </div>
                 
                 {/* KITCHEN STATS (Optimized for Mobile) */}
                 {hasTrinket('iron_wok') && stats.dishCounts && (
                     <div className="mt-1 pointer-events-none">
                         <div className="bg-black/60 backdrop-blur-sm p-1.5 border-l-4 border-orange-500 flex flex-col gap-1 shadow-sm transition-all">
                             <div className="flex justify-between items-center text-[9px] text-orange-300 font-black border-b border-white/10 pb-0.5 mb-0.5 gap-4">
                                 <span>KITCHEN</span>
                                 <Utensils size={10} />
                             </div>
                             <div className="grid grid-cols-3 gap-x-3 gap-y-0.5 text-[10px] font-mono text-white leading-none">
                                 <span className="text-red-400 flex justify-between gap-1"><span>BBQ</span> <span>{stats.dishCounts.BBQ}</span></span>
                                 <span className="text-cyan-400 flex justify-between gap-1"><span>COLD</span> <span>{stats.dishCounts.COLD}</span></span>
                                 <span className="text-purple-400 flex justify-between gap-1"><span>DARK</span> <span>{stats.dishCounts.DARK}</span></span>
                                 <span className="text-yellow-400 flex justify-between gap-1"><span>WOK</span> <span>{stats.dishCounts.STIRFRY}</span></span>
                                 <span className="text-pink-400 flex justify-between gap-1"><span>PRE</span> <span>{stats.dishCounts.PREMADE}</span></span>
                                 <span className="text-gray-400 flex justify-between gap-1"><span>MIX</span> <span>{stats.dishCounts.CHAOS}</span></span>
                             </div>
                         </div>
                     </div>
                 )}
             </div>
        </div>
        {isWaitingForLaunch && stats.currentFocus > 0 && !pausedRef.current && (
             <button 
                onClick={activateFocus}
                onMouseDown={(e) => e.stopPropagation()} 
                onTouchStart={(e) => e.stopPropagation()} 
                className={`absolute bottom-36 right-4 md:bottom-32 md:right-8 z-20 pointer-events-auto bg-amber-400 text-black rounded-full border-4 border-black brutal-shadow font-black flex flex-col items-center justify-center animate-bounce hover:bg-amber-300 transition-transform active:scale-95 group overflow-hidden
                ${stats.currentFocus >= 5 ? 'w-20 h-20 md:w-24 md:h-24' : 'w-14 h-14 md:w-16 md:h-16'}`}
             >
                 <div className="absolute inset-0 border-4 border-white rounded-full opacity-50 animate-ping"></div>
                 {stats.currentFocus >= 5 && <div className="absolute inset-0 bg-white opacity-20 animate-pulse"></div>}
                 <Zap fill={stats.currentFocus >= 3 ? "white" : "black"} size={stats.currentFocus >= 5 ? 32 : 20} className="relative z-10" />
                 <span className="text-[9px] md:text-[10px] leading-none relative z-10">ACTIVATE</span>
                 <span className="text-xs md:text-sm font-bold leading-none relative z-10">{stats.currentFocus}</span>
             </button>
        )}
        {showForceEnd && !pausedRef.current && (
            <button
                onClick={handleForceEnd}
                className="absolute bottom-4 left-4 z-50 bg-red-600 text-white px-4 py-2 border-4 border-white shadow-[4px_4px_0_0_#000] font-black text-xs md:text-sm flex items-center gap-2 animate-bounce pointer-events-auto"
            >
                <AlertOctagon size={16} /> 强制结算关卡
            </button>
        )}
        {showInventory && <InventoryOverlay stats={stats} setStats={setStats} onClose={() => { setShowInventory(false); pausedRef.current = false; }} />}
        <canvas ref={canvasRef} width={CANVAS_WIDTH} height={CANVAS_HEIGHT} className="w-full h-full object-contain mx-auto bg-zinc-100 shadow-2xl" style={{ imageRendering: 'pixelated', cursor: aimingRef.current ? 'crosshair' : 'default' }} />
        {isPaused && !showObjectiveChoice && !showInventory && !showRespawnChoice && (
             <div className="absolute inset-0 z-30 bg-black/80 backdrop-blur-sm flex items-center justify-center">
                 <div className="bg-white p-6 md:p-8 border-4 border-black brutal-shadow flex flex-col gap-4 min-w-[320px] max-w-sm max-h-[80vh] overflow-y-auto custom-scrollbar">
                     <h2 className="text-4xl font-black text-center mb-2 italic">系统设置</h2>
                     <div className="flex flex-col gap-3">
                         <div className="flex items-center justify-between gap-4 font-bold border-2 border-black p-2">
                             <span>操控模式</span>
                             <button onClick={() => setControlMode(prev => prev === 'FOLLOW' ? 'DIRECT' : 'FOLLOW')} className="bg-black text-white px-4 py-1 w-24 text-sm">{controlMode === 'FOLLOW' ? '相对' : '绝对'}</button>
                         </div>
                         <div className="flex items-center justify-between gap-4 font-bold border-2 border-black p-2">
                             <span>目标帧率</span>
                             <div className="flex gap-1">{[30, 60, 90].map(fps => <button key={fps} onClick={() => updateGlobalFPS(fps as 30|60|90)} className={`px-2 py-1 text-xs font-black ${targetFPS === fps ? 'bg-black text-white' : 'bg-gray-200 text-gray-500'}`}>{fps}</button>)}</div>
                         </div>
                         <div className="border-2 border-black p-2 bg-gray-50">
                             <div className="flex items-center gap-2 font-bold mb-2"><Volume2 size={16} /> 音频控制</div>
                             <div className="mb-2"><div className="flex justify-between text-xs font-bold mb-1"><span>音乐 (BGM)</span><span>{settings.bgmVolume}%</span></div><input type="range" min="0" max="100" value={settings.bgmVolume} onChange={(e) => updateGlobalSettings({...settings, bgmVolume: parseInt(e.target.value)})} className="w-full h-2 bg-gray-300 rounded-lg appearance-none cursor-pointer accent-black"/></div>
                             <div><div className="flex justify-between text-xs font-bold mb-1"><span>音效 (SFX)</span><span>{settings.sfxVolume}%</span></div><input type="range" min="0" max="100" value={settings.sfxVolume} onChange={(e) => updateGlobalSettings({...settings, sfxVolume: parseInt(e.target.value)})} className="w-full h-2 bg-gray-300 rounded-lg appearance-none cursor-pointer accent-black"/></div>
                         </div>
                         <div className="border-2 border-black p-2 bg-gray-50">
                             <div className="flex items-center gap-2 font-bold mb-2"><Monitor size={16} /> 视觉效果</div>
                             <div className="mb-2 flex items-center justify-between"><span className="text-xs font-bold">高画质特效</span><button onClick={() => updateGlobalSettings({...settings, enableEffects: !settings.enableEffects})} className={`w-12 h-6 flex items-center p-1 border-2 border-black transition-colors ${settings.enableEffects ? 'bg-lime-400 justify-end' : 'bg-gray-300 justify-start'}`}><div className="w-3 h-3 bg-black"></div></button></div>
                             <div><div className="flex justify-between text-xs font-bold mb-1"><span className="flex items-center gap-1"><Waves size={12}/> 震动强度</span><span>{settings.shakeIntensity}%</span></div><input type="range" min="0" max="200" value={settings.shakeIntensity} onChange={(e) => updateGlobalSettings({...settings, shakeIntensity: parseInt(e.target.value)})} className="w-full h-2 bg-gray-300 rounded-lg appearance-none cursor-pointer accent-black"/></div>
                         </div>
                     </div>
                     <div className="h-2"></div>
                     <button onClick={togglePause} className="bg-lime-400 text-black px-6 py-3 font-black text-xl border-4 border-black hover:translate-x-1 hover:translate-y-1 hover:shadow-none brutal-shadow">继续游戏</button>
                     <button onClick={() => { soundManager.playUI('CONFIRM'); onRestart(); }} className="bg-orange-500 text-white px-6 py-3 font-black text-xl border-4 border-black hover:translate-x-1 hover:translate-y-1 hover:shadow-none brutal-shadow">重新开始本局</button>
                     {/* Update Quit Handler to pass stats */}
                     <button onClick={() => onQuit(gatherSessionStats())} className="bg-red-500 text-white px-6 py-3 font-black text-xl border-4 border-black hover:translate-x-1 hover:translate-y-1 hover:shadow-none brutal-shadow">退出至主菜单</button>
                 </div>
             </div>
        )}
        {/* ... Rest of UI ... */}
        {showObjectiveChoice && (
            <div className="absolute inset-0 z-40 bg-lime-400/90 flex flex-col items-center justify-center p-4">
                {/* ... */}
                <div className="flex flex-col md:flex-row gap-6 w-full max-w-2xl">
                    <button onClick={() => handleChoice('EVACUATE')} className="flex-1 bg-white border-4 border-black p-6 brutal-shadow hover:-translate-y-2 transition-transform group">
                        <div className="text-3xl font-black mb-2 group-hover:text-blue-600">撤离 // EVACUATE</div>
                        <p className="font-mono text-gray-600 font-bold">立即结束关卡。<br/>将剩余生命值 ({displayHp})转化为金币。</p>
                    </button>
                    <button onClick={() => handleChoice('HARVEST')} className="flex-1 bg-black text-white border-4 border-white p-6 brutal-shadow hover:-translate-y-2 transition-transform group">
                        <div className="text-3xl font-black mb-2 text-red-500 group-hover:text-red-400 flex items-center gap-2"><Infinity /> 收割 // HARVEST</div>
                        <p className="font-mono text-gray-400 font-bold">继续游戏以获取更多分数(金币)。<br/>获得 {Math.max(1, Math.floor(hpRef.current / 2))} 次尝试机会。</p>
                    </button>
                </div>
            </div>
        )}
        {showRespawnChoice && (
            <div className="absolute inset-0 z-40 bg-zinc-900/90 flex flex-col items-center justify-center p-4">
                {/* ... */}
                <div className="flex flex-col md:flex-row gap-6 w-full max-w-2xl">
                    <button onClick={() => { soundManager.playUI('CLICK'); onGameOver(gatherSessionStats()); }} className="flex-1 bg-white border-4 border-black p-6 brutal-shadow hover:-translate-y-2 transition-transform group">
                        <div className="text-2xl font-black mb-2 uppercase">结束游戏 // GAME OVER</div>
                        <p className="font-mono text-gray-600 font-bold">任务失败。结算当前收益。<br/>结束本次行动。</p>
                    </button>
                    <button 
                        onClick={handleRespawn} 
                        disabled={hpRef.current <= 1}
                        className={`flex-1 border-4 p-6 brutal-shadow transition-transform group
                        ${hpRef.current <= 1 ? 'bg-gray-500 border-gray-700 cursor-not-allowed text-gray-300' : 'bg-red-600 border-white text-white hover:-translate-y-2'}`}
                    >
                        <div className="text-2xl font-black mb-2 flex items-center gap-2"><Heart className="fill-white"/> 鲜血仪式 // Blood Rite</div>
                        <p className="font-mono font-bold opacity-90">消耗 1 点生命值。<br/>重置两排新的砖块以继续获取分数。</p>
                        {hpRef.current <= 1 && <div className="mt-2 bg-black text-red-500 px-2 font-black text-sm uppercase">生命值不足</div>}
                    </button>
                </div>
            </div>
        )}
    </div>
  );
};

export default DemoGameEngine;
