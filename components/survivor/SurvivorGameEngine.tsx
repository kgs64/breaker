
import React, { useRef, useEffect, useState } from 'react';
import { SurvivorStats } from './SurvivorTypes';
import { GameRefs, Element } from '../../types';
import { updateSurvivorPhysics } from './SurvivorPhysics';
import { renderGame } from '../../systems/RenderSystem';
import { updateParticlesAndTexts } from '../../systems/ParticleSystem'; 
import { initPaddle } from '../../entities/PaddleEntity';
import { createBall } from '../../entities/BallEntity';
import { useGameInput } from '../../systems/InputSystem';
import { CANVAS_WIDTH, CANVAS_HEIGHT, PADDLE_MARGIN_BOTTOM } from '../../constants';
import { soundManager } from '../../services/soundManager';

interface SurvivorGameEngineProps {
    stats: SurvivorStats;
    setStats: React.Dispatch<React.SetStateAction<SurvivorStats>>;
    onLevelUp: () => void;
    onGameOver: () => void;
    onVictory: () => void; 
    paused: boolean;
    settings: { enableEffects: boolean, shakeIntensity: number, gameSpeed: number }; 
}

const SurvivorGameEngine: React.FC<SurvivorGameEngineProps> = ({ stats, setStats, onLevelUp, onGameOver, onVictory, paused, settings }) => {
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const statsRef = useRef(stats);
    const pausedRef = useRef(paused);
    const settingsRef = useRef(settings);

    // CRITICAL FIX: Unified Dispatcher
    // This ensures that when the physics engine changes a stat, the Ref used for the NEXT 
    // calculation step is updated INSTANTLY, while the React State updates for the UI.
    const updateStatsDispatcher = (updateFn: (prev: SurvivorStats) => SurvivorStats) => {
        setStats(prev => {
            const next = updateFn(prev);
            statsRef.current = next; // Immediate sync for physics engine
            hpRef.current = next.currentHealth;
            armorRef.current = next.tempArmor;
            return next;
        });
    };

    useEffect(() => { statsRef.current = stats; }, [stats]);
    useEffect(() => { pausedRef.current = paused; }, [paused]);
    useEffect(() => { settingsRef.current = settings; }, [settings]);

    const paddleRef = useRef(initPaddle(stats.paddleWidth));
    const ballsRef = useRef([createBall(0, 1, Element.PHYSICAL)]); 
    const bricksRef = useRef([]);
    const particlesRef = useRef([]);
    const floatingTextsRef = useRef([]);
    const hitClustersRef = useRef([]); 
    const shakeRef = useRef(0);
    const comboRef = useRef(0);
    const comboTimerRef = useRef(0);
    const scoreRef = useRef(0);
    const hpRef = useRef(stats.currentHealth);
    const armorRef = useRef(stats.tempArmor);
    
    const launchCountRef = useRef(0);
    const loneWolfTempStatsRef = useRef({ power: 0, mass: 0 });
    const nextTurnComboBonusRef = useRef(0);
    const cognitiveBiasBonusRef = useRef(0);
    const pendingCursiveScriptBonusRef = useRef(0);
    const objectiveMetRef = useRef(false);
    const objectiveMetTimeRef = useRef(0);
    const isHarvestingRef = useRef(false);
    const harvestLivesRef = useRef(0);
    const garbageModeRef = useRef(false);
    const garbageSpawnTimerRef = useRef(0);
    const missileChargeRef = useRef(0);
    const scoreWallHitsRef = useRef(0);
    const paddleStationaryFramesRef = useRef(0);
    const lastPaddleXRef = useRef(0);
    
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
    const statsRunElementStormsRef = useRef(0);
    
    const lastPowerTransferFrame = useRef(0); // FIX: Init ref

    const aimingRef = useRef(false);
    const mousePosRef = useRef({ x: 0, y: 0 });
    const targetXRef = useRef(CANVAS_WIDTH/2);
    const dragStartXRef = useRef(0);
    const dragStartPaddleXRef = useRef(0);
    const isDraggingRef = useRef(false);
    
    const frameCountRef = useRef(0);
    const logicTimerRef = useRef(0);
    const endlessSpawnTimerRef = useRef(0);

    const gameRefs: GameRefs = {
        canvasRef, paddleRef, ballsRef, bricksRef, particlesRef, floatingTextsRef, hitClustersRef, shakeRef,
        comboRef, comboTimerRef, scoreRef, hpRef, armorRef,
        launchCountRef, loneWolfTempStatsRef, nextTurnComboBonusRef, cognitiveBiasBonusRef, pendingCursiveScriptBonusRef,
        objectiveMetRef, objectiveMetTimeRef, isHarvestingRef, harvestLivesRef, garbageModeRef, garbageSpawnTimerRef,
        missileChargeRef, scoreWallHitsRef, paddleStationaryFramesRef, lastPaddleXRef,
        statsRunDamageRef, statsRunBricksRef, statsRunHighestHitRef, statsRunMaxComboRef, statsRunFocusUsesRef,
        statsRunShopPurchasesRef, statsRunRerollsRef, statsRunBallsLaunchedRef, statsRunBossesKilledRef, statsTrinketsBoughtRef,
        statsRunElementStormsRef, endlessSpawnTimerRef,
        lastPowerTransferFrame, // Include in refs
        aimingRef, mousePosRef, targetXRef, dragStartXRef, dragStartPaddleXRef, isDraggingRef,
        pausedRef, frameCountRef, logicTimerRef
    };

    useGameInput(gameRefs, statsRef.current, 'FOLLOW', () => { soundManager.playPaddle(); });

    useEffect(() => {
        let animationFrameId: number;
        const loop = () => {
            if (!pausedRef.current) {
                const iterations = settingsRef.current.gameSpeed || 1;
                for (let i = 0; i < iterations; i++) {
                    if (pausedRef.current) break;
                    frameCountRef.current++;
                    logicTimerRef.current++;
                    
                    if (frameCountRef.current % 60 === 0) { 
                        updateStatsDispatcher(prev => ({ ...prev, timeAlive: prev.timeAlive + 1 }));
                    }

                    updateSurvivorPhysics(
                        gameRefs, 
                        statsRef.current, 
                        updateStatsDispatcher, 
                        settingsRef.current, 
                        onLevelUp, onGameOver, onVictory 
                    );
                    updateParticlesAndTexts(gameRefs, settingsRef.current);
                }
            }
            renderGame(gameRefs, statsRef.current, settingsRef.current); 
            
            const ctx = canvasRef.current?.getContext('2d');
            if (ctx) {
                const deadlineY = CANVAS_HEIGHT - PADDLE_MARGIN_BOTTOM - 60;
                ctx.save();
                ctx.strokeStyle = '#ef4444'; ctx.lineWidth = 2; ctx.setLineDash([10, 10]);
                ctx.beginPath(); ctx.moveTo(0, deadlineY); ctx.lineTo(CANVAS_WIDTH, deadlineY); ctx.stroke();
                ctx.fillStyle = 'rgba(239, 68, 68, 0.5)'; ctx.font = '900 12px monospace';
                ctx.fillText("DEADLINE // 接触即死", 10, deadlineY - 5);
                ctx.restore();
            }
            animationFrameId = requestAnimationFrame(loop);
        };
        animationFrameId = requestAnimationFrame(loop);
        return () => cancelAnimationFrame(animationFrameId);
    }, [onLevelUp, onGameOver, onVictory]);

    return (
        <canvas 
            ref={canvasRef} 
            width={CANVAS_WIDTH} 
            height={CANVAS_HEIGHT} 
            className="w-full h-full object-contain bg-white shadow-2xl"
            style={{ imageRendering: 'pixelated', cursor: aimingRef.current ? 'crosshair' : 'none' }}
        />
    );
};

export default SurvivorGameEngine;
