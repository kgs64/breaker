
import { GameRefs, DemoPlayerStats } from '../types';
import { CANVAS_WIDTH, CANVAS_HEIGHT, PADDLE_MARGIN_BOTTOM, COLORS } from '../constants';
import { drawScene } from '../entities/SceneEntity';
import { drawBrick } from '../entities/BrickEntity';
import { drawPaddle } from '../entities/PaddleEntity';
import { drawBall } from '../entities/BallEntity';

export const renderGame = (
    refs: GameRefs, 
    stats: DemoPlayerStats, 
    settings: { enableEffects: boolean }
) => {
    const ctx = refs.canvasRef.current?.getContext('2d');
    if (!ctx) return;

    const isHighLoad = refs.particlesRef.current.length > 100 || refs.ballsRef.current.length > 20;

    ctx.clearRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
    
    ctx.save();
    if (refs.shakeRef.current > 0) {
        ctx.translate((Math.random() - 0.5) * refs.shakeRef.current, (Math.random() - 0.5) * refs.shakeRef.current);
    }

    drawScene(ctx, CANVAS_WIDTH, CANVAS_HEIGHT);
    
    // --- FIRE BARRIER RENDERING ---
    if ((stats as any).talentLevels && (stats as any).talentLevels['FIRE_BARRIER'] > 0) {
        const cy = CANVAS_HEIGHT / 2; 
        const time = Date.now() / 20;
        ctx.save();
        ctx.shadowBlur = 15;
        ctx.shadowColor = '#f97316';
        ctx.strokeStyle = `rgba(249, 115, 22, ${0.3 + Math.sin(time/20)*0.1})`; 
        ctx.lineWidth = 4;
        ctx.setLineDash([20, 15]); 
        ctx.lineDashOffset = -time; 
        ctx.beginPath();
        ctx.moveTo(0, cy);
        ctx.lineTo(CANVAS_WIDTH, cy);
        ctx.stroke();
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.6)';
        ctx.lineWidth = 1;
        ctx.setLineDash([10, 10]);
        ctx.lineDashOffset = -time * 1.5; 
        ctx.beginPath();
        ctx.moveTo(0, cy);
        ctx.lineTo(CANVAS_WIDTH, cy);
        ctx.stroke();
        ctx.restore();
    }

    // --- BLIZZARD RENDERING ---
    if ((stats as any).blizzardActiveTimer && (stats as any).blizzardActiveTimer > 0) {
        const timer = (stats as any).blizzardActiveTimer; 
        const progress = 1 - (timer / 300); 
        const scanY = CANVAS_HEIGHT - (progress * CANVAS_HEIGHT);
        ctx.save();
        ctx.shadowBlur = 20;
        ctx.shadowColor = '#22d3ee';
        ctx.strokeStyle = `rgba(34, 211, 238, ${0.4 + Math.random() * 0.4})`;
        ctx.lineWidth = 6;
        ctx.setLineDash([40, 30]); 
        ctx.lineDashOffset = Date.now() / 15;
        ctx.beginPath();
        ctx.moveTo(0, scanY);
        ctx.lineTo(CANVAS_WIDTH, scanY);
        ctx.stroke();
        ctx.strokeStyle = '#fff';
        ctx.lineWidth = 2;
        ctx.setLineDash([15, 15]);
        ctx.stroke();
        ctx.fillStyle = `rgba(34, 211, 238, ${0.1 * (1 - progress)})`;
        ctx.fillRect(0, scanY, CANVAS_WIDTH, CANVAS_HEIGHT - scanY);
        ctx.restore();
    }

    // --- POISON CLOUD RENDERING ---
    if ((stats as any).poisonClouds && (stats as any).poisonClouds.length > 0) {
        (stats as any).poisonClouds.forEach((cloud: any) => {
            const pulse = (Math.sin(Date.now() / 300) + 1) / 2;
            const opacity = 0.2 + pulse * 0.1;
            ctx.save();
            const grad = ctx.createRadialGradient(cloud.x, cloud.y, 0, cloud.x, cloud.y, cloud.radius);
            grad.addColorStop(0, `rgba(147, 51, 234, ${opacity})`);
            grad.addColorStop(0.7, `rgba(147, 51, 234, ${opacity * 0.5})`);
            grad.addColorStop(1, 'rgba(147, 51, 234, 0)');
            ctx.fillStyle = grad;
            ctx.beginPath();
            ctx.arc(cloud.x, cloud.y, cloud.radius, 0, Math.PI * 2);
            ctx.fill();
            
            // Outer dashed ring
            ctx.setLineDash([10, 10]);
            ctx.strokeStyle = `rgba(168, 85, 247, ${opacity * 2})`;
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.arc(cloud.x, cloud.y, cloud.radius, 0, Math.PI * 2);
            ctx.stroke();
            ctx.restore();
        });
    }

    if (stats.hasRhythmEngine && stats.isWindowActive) {
        const pulse = (Math.sin(Date.now() / 100) + 1) * 0.5; 
        ctx.lineWidth = 4 + pulse * 4;
        ctx.strokeStyle = `rgba(167, 139, 250, ${0.5 + pulse * 0.5})`; 
        ctx.strokeRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
    }

    refs.bricksRef.current.forEach(b => {
         drawBrick(ctx, b);
    });

    const drawStats = { ...stats };
    if (stats.trinkets.includes('napkin')) drawStats.paddleWidth *= 2;
    if (stats.trinkets.includes('shaping_wand')) drawStats.paddleWidth = Math.floor(drawStats.paddleWidth * 0.7);
    
    if (stats.hasRhythmEngine && stats.isWindowActive) {
        ctx.save();
        ctx.strokeStyle = COLORS.elNote;
        ctx.lineWidth = 2;
        ctx.beginPath();
        const pX = refs.paddleRef.current.x;
        const pY = CANVAS_HEIGHT - PADDLE_MARGIN_BOTTOM;
        const pW = drawStats.paddleWidth;
        const t = Date.now() / 100;
        for (let x = 0; x <= pW; x+=5) {
            const yOffset = Math.sin(t + x * 0.1) * 5;
            if (x === 0) ctx.moveTo(pX + x, pY - 20 + yOffset);
            else ctx.lineTo(pX + x, pY - 20 + yOffset);
        }
        ctx.stroke();
        ctx.restore();
    }

    drawPaddle(ctx, refs.paddleRef.current, drawStats);

    if (stats.hasRhythmEngine) {
        ctx.save();
        const centerX = refs.paddleRef.current.x + drawStats.paddleWidth / 2;
        const startY = CANVAS_HEIGHT - PADDLE_MARGIN_BOTTOM + 25;
        const slotW = 12; const slotGap = 4;
        const totalW = (slotW * stats.beatsRequired) + (slotGap * (stats.beatsRequired - 1));
        const padding = 8; const boxW = totalW + padding * 2; const boxH = 24;
        const startX = centerX - totalW / 2;
        ctx.fillStyle = '#18181b'; ctx.fillRect(centerX - boxW/2, startY - padding, boxW, boxH);
        if (stats.isWindowActive) {
            const flash = Math.floor(Date.now() / 200) % 2 === 0;
            ctx.fillStyle = flash ? '#ef4444' : '#7f1d1d';
            ctx.beginPath(); ctx.arc(centerX - boxW/2 + 6, startY - padding + 6, 3, 0, Math.PI*2); ctx.fill();
        }
        for (let i = 0; i < stats.beatsRequired; i++) {
            const isFilled = i < stats.currentBeats;
            const x = startX + i * (slotW + slotGap); const y = startY; const h = 8;
            if (isFilled) {
                if (!isHighLoad) { ctx.shadowBlur = 10; ctx.shadowColor = COLORS.elNote; }
                ctx.fillStyle = COLORS.elNote;
                const activeH = h + Math.sin(Date.now()/100 + i) * 2;
                ctx.fillRect(x, y - (activeH - h)/2, slotW, activeH);
                ctx.shadowBlur = 0;
            } else {
                ctx.fillStyle = '#3f3f46'; ctx.fillRect(x, y, slotW, h);
            }
        }
        ctx.strokeStyle = '#52525b'; ctx.lineWidth = 2; ctx.strokeRect(centerX - boxW/2, startY - padding, boxW, boxH);
        ctx.restore();
    }

    // --- MJOLNIR AURA RENDERING ---
    const hasMjolnir = (stats as any).talentLevels?.['MJOLNIR'] > 0;
    if (hasMjolnir) {
        refs.ballsRef.current.forEach(ball => {
            if (ball.isInitial && !ball.isPhantom && ball.active) {
                ctx.save();
                ctx.beginPath();
                ctx.arc(ball.x, ball.y, 100, 0, Math.PI * 2);
                ctx.strokeStyle = `rgba(250, 204, 21, ${0.2 + Math.sin(Date.now() / 200) * 0.1})`;
                ctx.lineWidth = 3;
                ctx.setLineDash([5, 10]);
                ctx.lineDashOffset = -Date.now() / 20;
                ctx.stroke();
                
                // Outer subtle fill
                ctx.fillStyle = `rgba(250, 204, 21, 0.03)`;
                ctx.fill();
                ctx.restore();
            }
        });
    }

    refs.ballsRef.current.forEach(b => drawBall(ctx, b));

    if (refs.aimingRef.current && refs.ballsRef.current.some(b => b.stuck)) {
        const ball = refs.ballsRef.current.find(b => b.stuck);
        if (ball && refs.canvasRef.current) {
            const rect = refs.canvasRef.current.getBoundingClientRect();
            const scaleX = CANVAS_WIDTH / rect.width;
            const scaleY = CANVAS_HEIGHT / rect.height;
            const mouse = refs.mousePosRef.current;
            const mouseGameX = (mouse.x - rect.left) * scaleX;
            const mouseGameY = (mouse.y - rect.top) * scaleY;
            ctx.beginPath(); ctx.setLineDash([5, 5]); ctx.strokeStyle = '#fff'; ctx.lineWidth = 2;
            ctx.moveTo(ball.x, ball.y); ctx.lineTo(mouseGameX, mouseGameY); ctx.stroke();
            ctx.setLineDash([]);
        }
    }

    refs.particlesRef.current.forEach((p) => {
        ctx.save();
        if (!isHighLoad) { ctx.globalAlpha = Math.max(0, p.life); }
        ctx.fillStyle = p.color;
        ctx.strokeStyle = p.color;
        if (p.type === 'CIRCLE') { ctx.beginPath(); ctx.arc(p.x, p.y, p.size / 2, 0, Math.PI*2); ctx.fill(); }
        else if (p.type === 'SHOCKWAVE') { ctx.beginPath(); ctx.arc(p.x, p.y, p.size, 0, Math.PI*2); ctx.lineWidth = 10 * p.life; ctx.stroke(); }
        else if (p.type === 'RHYTHM_RIPPLE') { ctx.beginPath(); ctx.arc(p.x, p.y, p.size, 0, Math.PI*2); ctx.lineWidth = 4 * p.life; ctx.stroke(); }
        else if (p.type === 'SPARK') {
            const angle = Math.atan2(p.dy, p.dx); const len = p.size * 2;
            ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(p.x + Math.cos(angle) * len, p.y + Math.sin(angle) * len); ctx.lineWidth = 2; ctx.stroke();
        }
        else if (p.type === 'LIGHTNING' && p.path) {
            ctx.beginPath();
            ctx.moveTo(p.path[0].x, p.path[0].y);
            for(let j=1; j<p.path.length; j++) ctx.lineTo(p.path[j].x, p.path[j].y);
            ctx.strokeStyle = p.color;
            ctx.lineWidth = p.size;
            if (!isHighLoad) { ctx.shadowBlur = 10; ctx.shadowColor = p.color; }
            ctx.stroke();
        }
        else if (p.type === 'FIRE') {
            ctx.fillStyle = p.color; ctx.beginPath(); ctx.arc(p.x, p.y, p.size, 0, Math.PI*2); ctx.fill();
        }
        else if (p.type === 'ICE_SHARD') {
            ctx.translate(p.x, p.y); if (p.rotation) ctx.rotate(p.rotation);
            ctx.fillStyle = '#67e8f9'; ctx.beginPath(); ctx.moveTo(0, -p.size); ctx.lineTo(p.size * 0.5, p.size); ctx.lineTo(-p.size * 0.5, p.size); ctx.fill();
        }
        else if (p.type === 'SNOWFLAKE') {
            ctx.fillStyle = '#ffffff'; ctx.fillRect(p.x, p.y, 2, 2);
        }
        else if (p.type === 'SLUDGE') {
             ctx.fillStyle = p.color; ctx.beginPath(); ctx.arc(p.x, p.y, p.size, 0, Math.PI*2); ctx.fill();
        }
        else { ctx.fillRect(p.x, p.y, p.size, p.size); }
        ctx.restore();
    });

    refs.floatingTextsRef.current.forEach((t) => {
         ctx.save(); ctx.translate(t.x, t.y); if (t.rotation) ctx.rotate(t.rotation);
         ctx.fillStyle = '#000'; ctx.font = `900 ${t.size}px sans-serif`; ctx.fillText(t.text, 2, 2);
         ctx.fillStyle = t.color; ctx.fillText(t.text, 0, 0);
         ctx.restore();
    });

    if (refs.comboRef.current > 1) {
        ctx.fillStyle = '#fff'; ctx.font = '900 48px sans-serif'; ctx.strokeStyle = '#000'; ctx.lineWidth = 4;
        const text = `${Number(refs.comboRef.current.toFixed(1))}x`;
        ctx.strokeText(text, 20, CANVAS_HEIGHT - PADDLE_MARGIN_BOTTOM - 60);
        ctx.fillText(text, 20, CANVAS_HEIGHT - PADDLE_MARGIN_BOTTOM - 60);
    }
    ctx.restore();
};
