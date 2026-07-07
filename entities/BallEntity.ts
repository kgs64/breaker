
import { Ball, Element } from '../types';
import { CANVAS_WIDTH, CANVAS_HEIGHT, COLORS, PADDLE_MARGIN_BOTTOM } from '../constants';
import { PaddleState } from './PaddleEntity';

export const createBall = (index: number, totalCount: number, element: Element, extraElements: Element[] = [], isCannonball: boolean = false): Ball => {
  const offsetX = (index - (totalCount - 1) / 2) * 20;
  const paddleSurfaceY = CANVAS_HEIGHT - PADDLE_MARGIN_BOTTOM - 10;
  
  const finalElement = isCannonball ? Element.PHYSICAL : element;
  const finalExtra = isCannonball ? [] : extraElements;
  const baseRad = isCannonball ? 12 : 8; 

  return {
    x: CANVAS_WIDTH / 2 + offsetX,
    y: paddleSurfaceY - baseRad, 
    dx: 0,
    dy: 0,
    radius: baseRad,
    baseRadius: baseRad,
    active: true,
    color: isCannonball ? '#27272a' : getElementColor(finalElement),
    stuck: true,
    offsetX: offsetX,
    trail: [],
    element: finalElement,
    isExplosive: false,
    speedMod: 0,
    isInitial: true,
    bonusPower: 0,
    additionalElements: finalExtra,
    hitCount: 0,
    massBonus: 0,
    isPhantom: false,
    isCannonball,
    isMissileReady: false,
    heat: 0,
    wokTimer: 0
  };
};

export const createFreeBall = (x: number, y: number, element: Element, speed: number, extraElements: Element[] = []): Ball => {
    return {
        x,
        y,
        dx: (Math.random() - 0.5) * speed * 1.5,
        dy: -speed * (0.5 + Math.random() * 0.5), 
        radius: 8,
        baseRadius: 8,
        active: true,
        color: getElementColor(element),
        stuck: false,
        offsetX: 0,
        trail: [],
        element: element,
        speedMod: 0,
        isInitial: false,
        bonusPower: 0,
        additionalElements: extraElements,
        hitCount: 0,
        massBonus: 0,
        isPhantom: false,
        isCannonball: false,
        heat: 0,
        wokTimer: 0
    };
};

const getElementColor = (el?: Element) => {
    switch(el) {
        case Element.FIRE: return COLORS.elFire;
        case Element.ICE: return COLORS.elIce;
        case Element.VOLT: return COLORS.elVolt;
        case Element.POISON: return COLORS.elPoison;
        case Element.ARCANE: return COLORS.elArcane;
        default: return COLORS.elPhysical;
    }
};

export const enforceMinVerticalVelocity = (ball: Ball) => {
    const speed = Math.sqrt(ball.dx*ball.dx + ball.dy*ball.dy);
    if (speed < 0.1) return; 
    const minDy = speed * 0.25; 
    if (Math.abs(ball.dy) < minDy) {
        const dySign = ball.dy !== 0 ? Math.sign(ball.dy) : -1;
        ball.dy = dySign * minDy;
        const newDxSq = speed*speed - ball.dy*ball.dy;
        const dxSign = ball.dx >= 0 ? 1 : -1;
        ball.dx = dxSign * Math.sqrt(Math.max(0, newDxSq));
    }
}

export const updateBall = (ball: Ball, paddle: PaddleState, paddleWidth: number, onMiss: () => void) => {
    if (!ball.active) return;
    if (ball.isPhantom && ball.phantomTimer !== undefined) {
        ball.phantomTimer--;
        if (ball.phantomTimer <= 0) {
            ball.active = false;
            onMiss(); 
            return;
        }
    }
    if (isNaN(ball.x) || isNaN(ball.y) || isNaN(ball.dx) || isNaN(ball.dy)) {
        console.warn("Ball physics glitch detected (NaN). Removing ball.");
        ball.active = false;
        return;
    }
    if (ball.stuck) {
        const paddleSurfaceY = CANVAS_HEIGHT - PADDLE_MARGIN_BOTTOM - 10;
        ball.x = paddle.x + paddleWidth / 2 + ball.offsetX;
        ball.y = paddleSurfaceY - ball.radius;
        ball.trail = []; 
        if (ball.wokTimer && ball.wokTimer > 0) {
             ball.x += (Math.random() - 0.5) * 4;
             ball.y += (Math.random() - 0.5) * 2 + 5; 
        }
    } else {
        ball.trail.push({x: ball.x, y: ball.y});
        if (ball.trail.length > 8) ball.trail.shift();
        ball.x += ball.dx;
        ball.y += ball.dy;
        const wallThickness = 10;
        if (ball.x + ball.radius > CANVAS_WIDTH - wallThickness) {
            ball.dx = -Math.abs(ball.dx); 
            ball.x = CANVAS_WIDTH - wallThickness - ball.radius;
            enforceMinVerticalVelocity(ball);
        } else if (ball.x - ball.radius < wallThickness) {
            ball.dx = Math.abs(ball.dx); 
            ball.x = wallThickness + ball.radius;
            enforceMinVerticalVelocity(ball);
        }
        if (ball.y - ball.radius < 0) {
            ball.dy *= -1;
            ball.y = ball.radius;
            enforceMinVerticalVelocity(ball);
        }
        if (ball.y - ball.radius > CANVAS_HEIGHT) {
            ball.active = false;
            onMiss();
        }
    }
};

export const drawBall = (ctx: CanvasRenderingContext2D, ball: Ball) => {
    if (!ball.active) return;

    let heatColor = ball.color;
    if (ball.heat !== undefined && ball.heat > 0) {
        if (ball.heat < 3) heatColor = '#facc15'; 
        else if (ball.heat < 6) heatColor = '#f97316'; 
        else if (ball.heat < 9) heatColor = '#ef4444'; 
        else heatColor = '#3b82f6'; 
    }

    ball.trail.forEach((pos, i) => {
        const size = ball.radius * (i / ball.trail.length);
        ctx.fillStyle = heatColor; 
        ctx.globalAlpha = i / ball.trail.length * 0.4;
        ctx.beginPath();
        ctx.arc(pos.x, pos.y, size, 0, Math.PI * 2);
        ctx.fill();
    });
    ctx.globalAlpha = 1.0;

    if (ball.isPhantom) {
        ctx.globalAlpha = 0.6;
    }

    // --- VOLT FLICKER EFFECT ---
    const isVoltBall = ball.element === Element.VOLT || (ball.additionalElements && ball.additionalElements.includes(Element.VOLT)) || ball.color === COLORS.elVolt;
    if (isVoltBall) {
        const flicker = Math.random() > 0.8;
        if (flicker) {
            ctx.shadowBlur = 15;
            ctx.shadowColor = COLORS.elVolt;
        }
    }

    ctx.beginPath();
    ctx.arc(ball.x, ball.y, ball.radius, 0, Math.PI * 2);
    ctx.fillStyle = heatColor;

    if (ball.isCannonball) {
        const gradient = ctx.createRadialGradient(ball.x - ball.radius*0.3, ball.y - ball.radius*0.3, ball.radius * 0.1, ball.x, ball.y, ball.radius);
        gradient.addColorStop(0, '#71717a'); 
        gradient.addColorStop(1, '#09090b'); 
        ctx.fillStyle = gradient;
        if (ball.isMissileReady) {
             ctx.fillStyle = '#b91c1c'; 
        }
    } 
    else if (ball.heat && ball.heat >= 9) {
        ctx.fillStyle = '#3b82f6';
        ctx.shadowBlur = 10;
        ctx.shadowColor = '#60a5fa';
    }
    else if (ball.element === Element.FIRE) {
        const gradient = ctx.createRadialGradient(ball.x, ball.y, ball.radius * 0.2, ball.x, ball.y, ball.radius);
        gradient.addColorStop(0, '#fef08a'); 
        gradient.addColorStop(0.6, '#ef4444'); 
        gradient.addColorStop(1, '#b91c1c'); 
        ctx.fillStyle = gradient;
    } 
    else if (ball.element === Element.ICE) {
        const gradient = ctx.createRadialGradient(ball.x, ball.y, ball.radius * 0.1, ball.x, ball.y, ball.radius);
        gradient.addColorStop(0, '#ffffff');
        gradient.addColorStop(0.5, '#67e8f9'); 
        gradient.addColorStop(1, '#0891b2'); 
        ctx.fillStyle = gradient;
    }
    else if (ball.element === Element.VOLT) {
        ctx.fillStyle = '#facc15'; 
    }
    else if (ball.element === Element.POISON) {
        ctx.fillStyle = '#9333ea'; 
    }
    
    if (ball.isPhantom) {
        ctx.fillStyle = COLORS.elPhantom;
    }
    
    ctx.fill();
    ctx.shadowBlur = 0; 

    if (ball.isMissileReady) {
        const pulse = (Math.sin(Date.now() / 100) + 1) * 2;
        ctx.lineWidth = 2 + pulse;
        ctx.strokeStyle = '#ef4444'; 
        ctx.stroke();
        ctx.fillStyle = '#ef4444';
        ctx.beginPath();
        ctx.arc(ball.x, ball.y, 4, 0, Math.PI*2);
        ctx.fill();
    }
    else if (ball.element === Element.ICE) {
        ctx.fillStyle = 'rgba(255,255,255,0.8)';
        ctx.beginPath();
        ctx.arc(ball.x - ball.radius*0.3, ball.y - ball.radius*0.3, ball.radius*0.25, 0, Math.PI*2);
        ctx.fill();
    }
    else if (ball.element === Element.VOLT) {
        if (Math.random() < 0.4) {
            ctx.strokeStyle = '#fff';
            ctx.lineWidth = 1;
            ctx.beginPath();
            const angle = Math.random() * Math.PI * 2;
            const dist = ball.radius + 2;
            const len = 4;
            const sx = ball.x + Math.cos(angle) * dist;
            const sy = ball.y + Math.sin(angle) * dist;
            ctx.moveTo(sx, sy);
            ctx.lineTo(sx + Math.cos(angle)*len, sy + Math.sin(angle)*len);
            ctx.stroke();
        }
    }
    else if (ball.element === Element.POISON) {
         ctx.fillStyle = 'rgba(255,255,255,0.3)';
         ctx.beginPath();
         ctx.ellipse(ball.x, ball.y - ball.radius*0.4, ball.radius*0.6, ball.radius*0.3, 0, 0, Math.PI*2);
         ctx.fill();
    }
    
    if (ball.additionalElements && ball.additionalElements.length > 0) {
        ball.additionalElements.forEach((el, i) => {
            ctx.beginPath();
            const angle = (Date.now() / 200) + (i * (Math.PI*2 / ball.additionalElements!.length));
            const bx = ball.x + Math.cos(angle) * (ball.radius + 3);
            const by = ball.y + Math.sin(angle) * (ball.radius + 3);
            ctx.arc(bx, by, 2.5, 0, Math.PI * 2);
            ctx.fillStyle = getElementColor(el);
            ctx.fill();
            ctx.strokeStyle = '#000';
            ctx.lineWidth = 0.5;
            ctx.stroke();
        });
    }
    
    if (ball.isExplosive) {
        const pulse = (Math.sin(Date.now() / 100) + 1) * 2;
        ctx.lineWidth = 2 + pulse;
        ctx.strokeStyle = '#f97316'; 
        ctx.stroke();
    } else if (!ball.isMissileReady) {
        ctx.strokeStyle = '#000';
        ctx.lineWidth = 2;
        ctx.stroke();
    }

    if (ball.element !== Element.ICE && !ball.isPhantom && !ball.isCannonball && (!ball.heat || ball.heat < 9)) {
        ctx.fillStyle = 'rgba(255,255,255,0.8)';
        ctx.beginPath();
        ctx.arc(ball.x - ball.radius*0.3, ball.y - ball.radius*0.3, 2, 0, Math.PI * 2);
        ctx.fill();
    }
    
    ctx.globalAlpha = 1.0;
};
