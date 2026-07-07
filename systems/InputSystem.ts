
import { useEffect, useRef } from 'react';
import { GameRefs, DemoPlayerStats } from '../types';
import { CANVAS_WIDTH, CANVAS_HEIGHT } from '../constants';

export const useGameInput = (
    refs: GameRefs, 
    stats: DemoPlayerStats, 
    controlMode: 'FOLLOW' | 'DIRECT',
    onLaunch: () => void,
    onDoubleTap?: () => void // New Callback
) => {
    // Refs for Double Tap Detection
    const lastClickTimeRef = useRef(0);

    useEffect(() => {
        const getClientX = (e: MouseEvent | TouchEvent): number | null => {
            if ('touches' in e) {
                return e.touches[0] ? e.touches[0].clientX : null;
            }
            return (e as MouseEvent).clientX;
        };
        
        const getClientPos = (e: MouseEvent | TouchEvent) => {
            if ('touches' in e) {
                return { x: e.touches[0].clientX, y: e.touches[0].clientY };
            }
            return { x: (e as MouseEvent).clientX, y: (e as MouseEvent).clientY };
        };
    
        const handleStart = (e: MouseEvent | TouchEvent) => {
            // FIX: Ignore clicks on Buttons to prevent game input firing through UI
            const target = e.target as HTMLElement;
            if (target.tagName === 'BUTTON' || target.closest('button')) {
                return;
            }

            const now = Date.now();
            const timeSinceLastClick = now - lastClickTimeRef.current;
            lastClickTimeRef.current = now;

            // Double Tap Logic (< 300ms)
            if (timeSinceLastClick < 300 && onDoubleTap) {
                onDoubleTap();
                // Prevent drag start on double tap to avoid jitter (Optional, but often cleaner)
                // return; 
            }

            const x = getClientX(e);
            if (x === null) return;
            
            // Check for stuck balls to initiate Aim/Launch
            const anyStuck = refs.ballsRef.current.some(b => b.stuck);
            
            if (anyStuck && !refs.pausedRef.current) {
                if (!refs.aimingRef.current) {
                    // Click 1: Start Aiming
                    refs.aimingRef.current = true;
                } else {
                    // Click 2: Launch Logic
                    refs.aimingRef.current = false;
                    let launched = false;
                    
                    const rect = refs.canvasRef.current?.getBoundingClientRect();
                    if (!rect) return;
                    
                    const ball = refs.ballsRef.current.find(b => b.stuck);
                    if (ball) {
                        const scaleX = CANVAS_WIDTH / rect.width;
                        const scaleY = CANVAS_HEIGHT / rect.height;
                        const mouse = getClientPos(e);
                        const mouseGameX = (mouse.x - rect.left) * scaleX;
                        const mouseGameY = (mouse.y - rect.top) * scaleY;
                        
                        let dx = mouseGameX - ball.x;
                        let dy = mouseGameY - ball.y;
                        
                        // Normalize
                        const mag = Math.sqrt(dx*dx + dy*dy);
                        if (mag > 0) {
                            dx /= mag;
                            dy /= mag;
                        } else {
                            dx = 0; dy = -1;
                        }
                        
                        // Prevent shooting downwards or too flat
                        if (dy > -0.2) dy = -0.2;
                        
                        // Renormalize after clamping
                        const mag2 = Math.sqrt(dx*dx + dy*dy);
                        dx /= mag2;
                        dy /= mag2;
    
                        const speedMult = stats.trinkets.includes('slingshot') ? 1.5 : 1.0;
                        const baseSpeed = stats.ballSpeed * speedMult;
    
                        refs.ballsRef.current.forEach(b => {
                            if (b.stuck) {
                                b.stuck = false;
                                b.dx = dx * baseSpeed;
                                b.dy = dy * baseSpeed;
                                launched = true;
                            }
                        });
                    }
                    
                    if (launched) {
                        onLaunch();
                    }
                }
                return; // Don't process drag start if interacting with launch
            }
    
            refs.isDraggingRef.current = true;
            refs.dragStartXRef.current = x;
            refs.dragStartPaddleXRef.current = refs.paddleRef.current.x;
        };
    
        const handleMove = (e: MouseEvent | TouchEvent) => {
            const mouse = getClientPos(e);
            refs.mousePosRef.current = mouse;
    
            if (!refs.isDraggingRef.current || refs.pausedRef.current) return;
            
            const clientX = mouse.x;
            if (!refs.canvasRef.current) return;
    
            let pWidth = stats.paddleWidth;
            if (stats.trinkets.includes('napkin')) pWidth *= 2; 
            if (stats.trinkets.includes('shaping_wand')) pWidth = Math.floor(pWidth * 0.7);
    
            if (controlMode === 'FOLLOW') {
                const rect = refs.canvasRef.current.getBoundingClientRect();
                const scale = CANVAS_WIDTH / rect.width;
                const deltaPixels = clientX - refs.dragStartXRef.current;
                const deltaGame = deltaPixels * scale;
                let newX = refs.dragStartPaddleXRef.current + deltaGame;
                if (newX < 0) newX = 0;
                if (newX > CANVAS_WIDTH - pWidth) newX = CANVAS_WIDTH - pWidth;
                refs.targetXRef.current = newX;
            } else {
                const rect = refs.canvasRef.current.getBoundingClientRect();
                const scale = CANVAS_WIDTH / rect.width;
                let newX = (clientX - rect.left) * scale - pWidth / 2;
                 if (newX < 0) newX = 0;
                if (newX > CANVAS_WIDTH - pWidth) newX = CANVAS_WIDTH - pWidth;
                refs.targetXRef.current = newX;
            }
        };
    
        const handleEnd = () => {
            refs.isDraggingRef.current = false;
        };
    
        window.addEventListener('mousedown', handleStart);
        window.addEventListener('mousemove', handleMove);
        window.addEventListener('mouseup', handleEnd);
        window.addEventListener('touchstart', handleStart, { passive: false });
        window.addEventListener('touchmove', handleMove, { passive: false });
        window.addEventListener('touchend', handleEnd);
    
        return () => {
            window.removeEventListener('mousedown', handleStart);
            window.removeEventListener('mousemove', handleMove);
            window.removeEventListener('mouseup', handleEnd);
            window.removeEventListener('touchstart', handleStart);
            window.removeEventListener('touchmove', handleMove);
            window.removeEventListener('touchend', handleEnd);
        };
      }, [controlMode, stats.paddleWidth, stats.ballSpeed, stats.trinkets]);
};
