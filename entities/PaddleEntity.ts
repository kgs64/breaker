
import { DemoPlayerStats } from '../types';
import { CANVAS_HEIGHT, CANVAS_WIDTH, COLORS, PADDLE_MARGIN_BOTTOM } from '../constants';

export interface PaddleState {
  x: number;
  velocity: number;
  tilt: number;
  targetX: number;
}

export const initPaddle = (width: number): PaddleState => ({
  x: CANVAS_WIDTH / 2 - width / 2,
  velocity: 0,
  tilt: 0,
  targetX: CANVAS_WIDTH / 2 - width / 2
});

export const updatePaddle = (
    paddle: PaddleState, 
    targetX: number,
    controlMode: 'FOLLOW' | 'DIRECT' = 'FOLLOW',
    speedMod: number = 0, // Level 0-5
    moveMultiplier: number = 1.0 // NEW: Multiplier for trinkets like Heavy Shackles
) => {
  paddle.targetX = targetX;

  // Physics
  const dx = paddle.targetX - paddle.x;
  
  if (controlMode === 'DIRECT') {
      paddle.velocity = dx; 
      paddle.x = paddle.targetX;
  } else {
      // Smooth Follow (Inertia)
      // Base: 0.2
      // Each Level: +0.05
      let lerp = Math.min(0.5, 0.2 + (speedMod * 0.05));
      
      // Apply Multiplier
      lerp *= moveMultiplier;
      
      paddle.velocity = dx; 
      paddle.x += dx * lerp; 
      
      // Snap if close
      if (Math.abs(dx) < 0.5) paddle.x = paddle.targetX;
  }

  // Tilt Physics
  // Tilt target is based on velocity
  const tiltTarget = paddle.velocity * 1.5;
  // Smoothly interpolate current tilt towards target tilt
  paddle.tilt += (tiltTarget - paddle.tilt) * 0.2;
};

export const drawPaddle = (ctx: CanvasRenderingContext2D, paddle: PaddleState, stats: DemoPlayerStats) => {
  ctx.save();
  const paddleCx = paddle.x + stats.paddleWidth / 2;
  const paddleCy = CANVAS_HEIGHT - PADDLE_MARGIN_BOTTOM;
  
  ctx.translate(paddleCx, paddleCy);
  
  // Limit rotation visual
  const rotation = Math.max(-0.2, Math.min(0.2, paddle.tilt * 0.01));
  ctx.rotate(rotation);
  
  const isWok = stats.trinkets.includes('iron_wok');

  if (isWok) {
      // Draw Wok (Concave)
      // Dark Iron look
      const wokRadius = stats.paddleWidth / 1.8;
      
      // Shadow
      ctx.beginPath();
      ctx.arc(4, 4, wokRadius, 0, Math.PI, false);
      ctx.fillStyle = 'rgba(0,0,0,0.3)';
      ctx.fill();

      // Main Bowl
      ctx.beginPath();
      ctx.arc(0, 0, wokRadius, 0, Math.PI, false); // Bottom half circle
      const grad = ctx.createLinearGradient(-wokRadius, 0, wokRadius, 0);
      grad.addColorStop(0, '#27272a');
      grad.addColorStop(0.5, '#52525b');
      grad.addColorStop(1, '#27272a');
      ctx.fillStyle = grad;
      ctx.fill();
      
      // Rim
      ctx.strokeStyle = '#a1a1aa';
      ctx.lineWidth = 3;
      ctx.stroke();
      
      // Handle (Visual only)
      ctx.fillStyle = '#713f12';
      ctx.fillRect(wokRadius - 5, -5, 20, 8); 

  } else {
      // Standard Flat Paddle
      // Shadow
      ctx.fillStyle = 'rgba(0,0,0,0.3)';
      ctx.fillRect(-stats.paddleWidth / 2 + 6, -10 + 6, stats.paddleWidth, 20);

      // Main Body
      ctx.fillStyle = COLORS.paddle; // Black usually
      ctx.fillRect(-stats.paddleWidth / 2, -10, stats.paddleWidth, 20);
      
      // Center Stripe if Elemental
      if (stats.paddleElement !== 'PHYSICAL') {
          let detailColor = '#666';
          if (stats.paddleElement === 'FIRE') detailColor = COLORS.elFire;
          if (stats.paddleElement === 'ICE') detailColor = COLORS.elIce;
          if (stats.paddleElement === 'VOLT') detailColor = COLORS.elVolt;
          if (stats.paddleElement === 'POISON') detailColor = COLORS.elPoison;
          if (stats.paddleElement === 'ARCANE') detailColor = COLORS.elArcane;
          ctx.fillStyle = detailColor;
          ctx.fillRect(-10, -10, 20, 20);
      }
  }
  
  // Helper to draw indicator dots
  const drawElementDot = (el: string, xOff: number, yOff: number = 0) => {
      let detailColor = '#666';
      if (el === 'FIRE') detailColor = COLORS.elFire;
      if (el === 'ICE') detailColor = COLORS.elIce;
      if (el === 'VOLT') detailColor = COLORS.elVolt;
      if (el === 'POISON') detailColor = COLORS.elPoison;
      if (el === 'ARCANE') detailColor = COLORS.elArcane;
      ctx.fillStyle = detailColor;
      ctx.beginPath();
      ctx.arc(xOff, yOff, 4, 0, Math.PI * 2);
      ctx.fill();
  };

  // Primary Element Indicators
  const yDot = isWok ? 10 : 0;
  drawElementDot(stats.paddleElement, -stats.paddleWidth / 2 + 10, yDot);
  drawElementDot(stats.paddleElement, stats.paddleWidth / 2 - 10, yDot);
  
  // Additional Elements (Adaptation)
  if (stats.additionalElements && stats.additionalElements.length > 0) {
      // Distribute dots along the paddle
      const step = stats.paddleWidth / (stats.additionalElements.length + 1);
      stats.additionalElements.forEach((el, i) => {
          drawElementDot(el, -stats.paddleWidth/2 + (i + 1) * step, yDot);
      });
  }

  // Dual Paddle Visual
  if (stats.hasDualPaddle) {
      const dualW = stats.paddleWidth * 0.5;
      const dualH = 15;
      const offsetX = stats.paddleWidth / 2 + 10;
      const offsetY = -25; // Up

      ctx.fillStyle = '#333';
      ctx.fillRect(offsetX, offsetY, dualW, dualH);
      // Border
      ctx.strokeStyle = '#000';
      ctx.strokeRect(offsetX, offsetY, dualW, dualH);
      
      // Connector
      ctx.beginPath();
      ctx.moveTo(stats.paddleWidth/2, 0);
      ctx.lineTo(offsetX, offsetY + dualH/2);
      ctx.lineWidth = 4;
      ctx.stroke();
  }

  ctx.restore();
};
