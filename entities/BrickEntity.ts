
import { Brick, Element } from '../types';
import { COLORS, CANVAS_WIDTH, CANVAS_HEIGHT } from '../constants';

export const createBrick = (
  id: string,
  x: number,
  y: number,
  w: number, 
  h: number, 
  hpScalar: number, 
  element: Element,
  type: Brick['type'] = 'NORMAL'
): Brick => {
  let color = COLORS.brickNormal;
  if (element === Element.FIRE) color = COLORS.elFire;
  if (element === Element.ICE) color = COLORS.elIce;
  if (element === Element.VOLT) color = COLORS.elVolt;
  if (element === Element.POISON) color = COLORS.elPoison;
  if (element === Element.ARCANE) color = COLORS.elArcane; 
  
  let baseHp = 45;

  if (type === 'REPULSOR') { baseHp = 50; color = COLORS.brickRepulsor; }
  else if (type === 'HEALER_DRONE') { baseHp = 55; color = COLORS.brickHealerDrone; }
  else if (type === 'HIVE_CORE') { baseHp = 140; color = COLORS.brickHive; }
  else if (type === 'BARRIER') { baseHp = 2000; color = COLORS.brickBarrier; } 
  else if (type === 'FRACTURE_PARENT') { baseHp = 35; color = COLORS.brickFracture; }
  else if (type === 'FRACTURE_SHARD') { baseHp = 70; color = COLORS.brickFracture; }
  else if (type === 'COMBO_BONUS') { baseHp = 50; color = COLORS.brickCombo; }
  else if (type === 'SHIELDED') { baseHp = 100; color = COLORS.brickShield; }
  else if (type === 'INSULATED') { baseHp = 80; color = COLORS.brickInsulated; }
  else if (type === 'ICE_BLOCK') { baseHp = 80; color = COLORS.brickIceBlock; }
  else if (type === 'SHIFTER') { baseHp = 70; color = COLORS.brickShifter; }
  else if (type === 'FACTORY') { baseHp = 120; color = COLORS.brickFactory; }
  else if (type === 'ACCELERATOR') { baseHp = 50; color = COLORS.brickAccelerator; }
  else if (type === 'IRON') { baseHp = 200; color = COLORS.brickIron; }
  else if (type === 'BLACK_HOLE') { baseHp = 500; color = COLORS.brickBlackHole; }
  else if (type === 'PARASITE') { baseHp = 150; color = COLORS.brickParasite; }
  else if (type === 'SURVIVOR_EXPLOSIVE') { baseHp = 40; color = COLORS.brickSurvivorExplosive; }
  else if (type === 'PRISM') { baseHp = 10; color = COLORS.brickPrism; }
  else if (type === 'SURVIVOR_HEALER') { baseHp = 200; color = '#10b981'; } 
  else if (type === 'SURVIVOR_MISSILE') { baseHp = 50; color = '#ef4444'; } 
  else if (type === 'SURVIVOR_ELITE') { baseHp = 2000; color = '#f59e0b'; } 
  else if (type === 'SURVIVOR_WARSHIP') { baseHp = 1000; color = '#1e40af'; } 
  else if (type === 'SURVIVOR_HIVE_MOTHER') { baseHp = 2000; color = '#701a75'; } 
  else if (type === 'LOCKDOWN') { baseHp = 170; color = COLORS.brickLockdown; }
  else if (type === 'DOOM') { baseHp = 30; color = COLORS.brickDoom; }
  else if (type === 'DEMON') { baseHp = 140; color = COLORS.brickDemon; }
  else if (type === 'ZOMBIE') { baseHp = 120; color = COLORS.brickZombie; }
  else if (type === 'RAINBOW') { baseHp = 80; color = COLORS.brickRainbow; } 
  else if (type === 'FORTRESS') { baseHp = 200; color = COLORS.brickFortress; }
  else if (type === 'HARD') { baseHp = 80; color = '#52525b'; }
  else if (type === 'EXPLOSIVE') { baseHp = 45; color = COLORS.brickExplosive; }
  else if (type === 'MULTIBALL') { baseHp = 45; color = '#3b82f6'; }
  else if (type === 'CLUSTER') { baseHp = 50; color = '#a855f7'; }
  else if (type === 'JUNK') { baseHp = 20; color = '#000000'; }
  else if (type === 'DISH') { baseHp = 1; color = '#ef4444'; }

  let hp = Math.ceil(baseHp * hpScalar);
  if (type === 'BARRIER') hp = 2000; 
  if (type === 'FRACTURE_PARENT') hp = 35; 
  if (type === 'DOOM') hp = 30; 
  if (type === 'SHIELDED') hp = Math.ceil(100 * hpScalar);
  if (type === 'DISH') hp = 1; 
  if (type === 'PRISM') hp = 1; 
  if (type === 'SURVIVOR_MISSILE') hp = Math.ceil(50 * hpScalar);
  if (type === 'SURVIVOR_HEALER') hp = Math.ceil(200 * hpScalar);
  if (type === 'SURVIVOR_ELITE') hp = Math.ceil(2000 * hpScalar);
  if (type === 'SURVIVOR_WARSHIP') hp = Math.ceil(1000 * hpScalar);
  if (type === 'SURVIVOR_HIVE_MOTHER') hp = Math.ceil(2000 * hpScalar);

  let scoreValue = 20; 
  let fallSpeed = 0;
  let hasShield = false;
  let timer = 0;
  let maxDelay = 0;
  let isActive = true;
  let dx = 0; 

  if (type === 'JUNK') { fallSpeed = 3.0; scoreValue = 500; } 
  else if (type === 'DISH') { fallSpeed = 1.0; scoreValue = 100; } 
  else if (type === 'HEALER_DRONE') { maxDelay = 300; timer = maxDelay; } 
  else if (type === 'SHIELDED') { hasShield = true; } 
  else if (type === 'ZOMBIE') { maxDelay = 600; timer = maxDelay; } 
  else if (type === 'SHIFTER') { dx = 1.0; } 
  else if (type === 'FACTORY') { maxDelay = 720; timer = maxDelay; } 
  else if (type === 'PARASITE') { maxDelay = 300; timer = maxDelay; fallSpeed = 0.15; } 
  else if (type === 'SURVIVOR_HEALER') { maxDelay = 120; timer = maxDelay; fallSpeed = 0.15; } 
  else if (type === 'SURVIVOR_MISSILE') { fallSpeed = 0.5; } 
  else if (type === 'SURVIVOR_ELITE') { fallSpeed = 0.05; } 
  else if (type === 'SURVIVOR_WARSHIP' || type === 'SURVIVOR_HIVE_MOTHER') { fallSpeed = 0.05; maxDelay = 600; timer = maxDelay; }

  if (type === 'SURVIVOR_HEALER') scoreValue = 40;
  if (type === 'SURVIVOR_MISSILE') scoreValue = 15;
  if (type === 'SURVIVOR_ELITE') scoreValue = 500;
  if (type === 'SURVIVOR_WARSHIP') scoreValue = 400; 
  if (type === 'SURVIVOR_HIVE_MOTHER') scoreValue = 600;
  if (type === 'HIVE_CORE') scoreValue = 50;
  if (type === 'BARRIER') scoreValue = 100; 
  if (type === 'FRACTURE_PARENT') scoreValue = 20;
  if (type === 'FRACTURE_SHARD') scoreValue = 5;
  if (type === 'LOCKDOWN') scoreValue = 30;
  if (type === 'DOOM') scoreValue = 5;
  if (type === 'DEMON') scoreValue = 30;
  if (type === 'ZOMBIE') scoreValue = 10;
  if (type === 'RAINBOW') scoreValue = 50;
  if (type === 'FORTRESS') scoreValue = 40;
  if (type === 'SHIFTER') scoreValue = 15;
  if (type === 'FACTORY') scoreValue = 25;
  if (type === 'ACCELERATOR') scoreValue = 10;
  if (type === 'IRON') scoreValue = 30;
  if (type === 'BLACK_HOLE') scoreValue = 100;
  if (type === 'PARASITE') scoreValue = 20;
  if (type === 'SURVIVOR_EXPLOSIVE') scoreValue = 20;
  if (type === 'PRISM') scoreValue = 50;

  return {
    id, x, y, w, h, hp, maxHp: hp, initialMaxHp: hp, 
    type, color, scale: 1, flashTimer: 0, element, scoreValue, fallSpeed,
    burnTimer: 0, burnStacks: 0, freezeStacks: 0, voltMarked: false,
    poisonStacks: 0, virusTimer: 0, evocationMarked: false, noteMarked: false,
    timer, maxDelay, isActive, hasShield, dx,
    linkedTrinkets: [], isHovering: false 
  };
};

export const updateBrick = (brick: Brick) => {
    if (brick.scale > 1) brick.scale += (1 - brick.scale) * 0.1;
    if (brick.flashTimer && brick.flashTimer > 0) brick.flashTimer--;
    if (brick.burnTimer && brick.burnTimer > 0) {
        brick.burnTimer--;
        if (brick.burnTimer <= 0) brick.burnStacks = 0;
    }
    if (brick.virusTimer && brick.virusTimer > 0) brick.virusTimer--;

    if (brick.fallSpeed && brick.fallSpeed > 0) {
        if (brick.type === 'IRON' && brick.y > CANVAS_HEIGHT * 0.4) {
            brick.isHovering = true;
        } else if (brick.type === 'BLACK_HOLE') {
            const centerY = CANVAS_HEIGHT * 0.4;
            if (brick.y < centerY) brick.y += 0.5;
            brick.rotation = (brick.rotation || 0) + 0.05;
        } else {
            brick.y += brick.fallSpeed;
        }
        if (brick.type === 'DISH') brick.rotation = (brick.rotation || 0) + 0.1;
    }
    
    if (['ZOMBIE', 'SURVIVOR_HEALER', 'FACTORY', 'PARASITE', 'SURVIVOR_WARSHIP', 'SURVIVOR_HIVE_MOTHER'].includes(brick.type)) {
        if (brick.timer !== undefined && brick.timer > 0) brick.timer--;
    }
    
    if (brick.type === 'SHIFTER' && brick.dx) {
        brick.x += brick.dx;
        if (brick.x <= 10 || brick.x + brick.w >= CANVAS_WIDTH - 10) {
            brick.dx *= -1;
            brick.x += brick.dx;
        }
    }
};

export const drawBrick = (ctx: CanvasRenderingContext2D, b: Brick) => {
    const cx = b.x + b.w / 2;
    const cy = b.y + b.h / 2;

    ctx.save();
    ctx.translate(cx, cy);
    ctx.scale(b.scale, b.scale);
    if (b.rotation) ctx.rotate(b.rotation);
    
    if (b.type === 'DISH') {
        ctx.font = '24px sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        let icon = '🍲';
        if (b.dishType === 'BBQ') icon = '🍖';
        else if (b.dishType === 'COLD') icon = '🍧';
        else if (b.dishType === 'DARK') icon = '☠️';
        else if (b.dishType === 'STIRFRY') icon = '🍤';
        else if (b.dishType === 'PREMADE') icon = '🥫';
        ctx.fillText(icon, 0, 0);
        ctx.restore();
        return;
    }

    if (b.type === 'BLACK_HOLE') {
        ctx.fillStyle = '#000';
        ctx.beginPath();
        ctx.arc(0, 0, b.w / 2, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#8b5cf6'; 
        ctx.lineWidth = 2;
        const time = Date.now() / 200;
        ctx.beginPath(); ctx.ellipse(0, 0, b.w / 1.5, b.w / 4, time, 0, Math.PI * 2); ctx.stroke();
        ctx.beginPath(); ctx.ellipse(0, 0, b.w / 1.5, b.w / 4, time + Math.PI/2, 0, Math.PI * 2); ctx.stroke();
        ctx.restore();
        return;
    }

    if (b.type === 'PRISM') {
        ctx.fillStyle = b.color;
        ctx.beginPath();
        ctx.moveTo(0, -b.h/2); ctx.lineTo(b.w/2, b.h/2); ctx.lineTo(-b.w/2, b.h/2); ctx.closePath();
        ctx.fill();
        ctx.strokeStyle = 'rgba(255,255,255,0.8)'; ctx.lineWidth = 2; ctx.stroke();
        ctx.restore();
        return;
    }

    if (b.type === 'SURVIVOR_MISSILE') {
        ctx.fillStyle = 'rgba(0,0,0,0.3)';
        ctx.beginPath();
        ctx.moveTo(4, -b.h/2+4); ctx.lineTo(b.w/2+4, b.h/2+4); ctx.lineTo(-b.w/2+4, b.h/2+4); ctx.closePath();
        ctx.fill();
        const fireOffset = Math.sin(Date.now() / 50) * 5;
        ctx.fillStyle = '#f97316';
        ctx.beginPath();
        ctx.moveTo(-b.w/4, -b.h/2); ctx.lineTo(0, -b.h/2 - 10 - fireOffset); ctx.lineTo(b.w/4, -b.h/2);
        ctx.fill();
        ctx.fillStyle = b.color;
        ctx.beginPath();
        ctx.moveTo(0, b.h/2); 
        ctx.lineTo(b.w/2, -b.h/2);
        ctx.lineTo(-b.w/2, -b.h/2);
        ctx.closePath();
        ctx.fill();
        ctx.strokeStyle = '#000'; ctx.lineWidth = 2; ctx.stroke();
        ctx.restore();
        return;
    }

    ctx.fillStyle = 'black';
    ctx.fillRect(-b.w/2 + 4, -b.h/2 + 4, b.w, b.h);

    if (b.flashTimer && b.flashTimer > 0) {
        ctx.fillStyle = '#ffffff';
    } else {
        if (b.type === 'JUNK') {
            ctx.fillStyle = Math.random() > 0.5 ? '#000000' : '#ffffff';
        } else if (b.type === 'BARRIER') {
            const pattern = ctx.createPattern(getHazardCanvas(), 'repeat');
            ctx.fillStyle = pattern || b.color;
        } else if (b.type === 'RAINBOW') {
             const gradient = ctx.createLinearGradient(-b.w/2, -b.h/2, b.w/2, b.h/2);
             gradient.addColorStop(0, "red"); gradient.addColorStop(0.4, "yellow"); gradient.addColorStop(1, "violet");
             ctx.fillStyle = gradient;
        } else if (b.type === 'SURVIVOR_ELITE') {
             const pulse = (Math.sin(Date.now() / 150) + 1) / 2;
             ctx.fillStyle = b.color;
             ctx.fillRect(-b.w/2, -b.h/2, b.w, b.h);
             ctx.fillStyle = `rgba(255, 255, 255, ${0.1 + pulse * 0.2})`;
             ctx.fillRect(-b.w/2, -b.h/2, b.w, b.h);
             ctx.strokeStyle = '#000'; ctx.lineWidth = 6; ctx.strokeRect(-b.w/2, -b.h/2, b.w, b.h);
             ctx.strokeStyle = '#fff'; ctx.lineWidth = 2; ctx.strokeRect(-b.w/2 + 4, -b.h/2 + 4, b.w - 8, b.h - 8);
             ctx.restore();
             return;
        } else if (b.type === 'SURVIVOR_WARSHIP') {
             ctx.fillStyle = b.color;
             ctx.fillRect(-b.w/2, -b.h/2, b.w, b.h);
             ctx.fillStyle = '#f97316';
             ctx.fillRect(-10, b.h/2 - 8, 20, 4);
             ctx.strokeStyle = '#000'; ctx.lineWidth = 4; ctx.strokeRect(-b.w/2, -b.h/2, b.w, b.h);
             ctx.restore();
             return;
        } else if (b.type === 'SURVIVOR_HIVE_MOTHER') {
             const pulse = (Math.sin(Date.now() / 300) + 1) / 2;
             ctx.fillStyle = b.color;
             ctx.fillRect(-b.w/2, -b.h/2, b.w, b.h);
             ctx.fillStyle = `rgba(255, 255, 255, ${0.2 + pulse * 0.3})`;
             ctx.beginPath(); ctx.arc(0,0, b.w/4, 0, Math.PI*2); ctx.fill();
             ctx.strokeStyle = '#000'; ctx.lineWidth = 4; ctx.strokeRect(-b.w/2, -b.h/2, b.w, b.h);
             ctx.restore();
             return;
        } else {
            if ((b as any).isParasitized) {
                ctx.fillStyle = '#fb7185'; 
            } else {
                ctx.fillStyle = b.color;
            }
        }
    }
    
    ctx.fillRect(-b.w/2, -b.h/2, b.w, b.h);

    if ((b as any).isParasitized && (!b.flashTimer || b.flashTimer <= 0)) {
        ctx.strokeStyle = '#be123c'; 
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(-b.w/2, -b.h/2);
        ctx.quadraticCurveTo(0, 0, b.w/2, b.h/2);
        ctx.stroke();
    }

    if (b.freezeStacks && b.freezeStacks > 0) {
        ctx.fillStyle = 'rgba(103, 232, 249, 0.5)'; 
        ctx.fillRect(-b.w/2, -b.h/2, b.w, b.h);
        ctx.strokeStyle = '#fff';
        ctx.lineWidth = 1;
        ctx.strokeRect(-b.w/2 + 2, -b.h/2 + 2, b.w - 4, b.h - 4);
    }
    
    if (b.burnTimer && b.burnTimer > 0) {
        const flicker = (Math.sin(Date.now() / 50) + 1) / 2;
        ctx.fillStyle = `rgba(249, 115, 22, ${0.3 + flicker * 0.3})`; 
        ctx.fillRect(-b.w/2, -b.h/2, b.w, b.h);
    }
    
    if (b.poisonStacks && b.poisonStacks > 0) {
        ctx.fillStyle = 'rgba(168, 85, 247, 0.4)'; 
        ctx.fillRect(-b.w/2, -b.h/2, b.w, b.h);
        
        // CORROSION VISUALS: Bubble particles and stack count
        if ((Math.floor(Date.now() / 200) + parseInt(b.id.split('-').pop() || '0')) % 2 === 0) {
             ctx.fillStyle = '#e9d5ff';
             ctx.beginPath();
             ctx.arc(Math.sin(Date.now()/500) * b.w/3, -b.h/4, 2 + Math.sin(Date.now()/200), 0, Math.PI*2);
             ctx.fill();
        }
        
        // Stack Counter
        ctx.font = 'bold 10px monospace';
        ctx.textAlign = 'right';
        ctx.fillStyle = '#d8b4fe';
        ctx.fillText(`${b.poisonStacks}`, b.w/2 - 2, -b.h/2 + 10);
    }
    
    if (b.voltMarked) {
        const jitter = () => (Math.random() - 0.5) * 3;
        ctx.strokeStyle = '#facc15'; 
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(-b.w/2 + jitter(), -b.h/2 + jitter());
        ctx.lineTo(b.w/2 + jitter(), -b.h/2 + jitter());
        ctx.lineTo(b.w/2 + jitter(), b.h/2 + jitter());
        ctx.lineTo(-b.w/2 + jitter(), b.h/2 + jitter());
        ctx.closePath();
        ctx.stroke();

        ctx.fillStyle = '#facc15';
        ctx.beginPath();
        ctx.moveTo(2, -8); ctx.lineTo(-4, 0); ctx.lineTo(-1, 0); ctx.lineTo(-3, 8); ctx.lineTo(3, 0); ctx.lineTo(0, 0); ctx.closePath();
        ctx.fill();
        ctx.strokeStyle = '#000'; ctx.lineWidth = 0.5; ctx.stroke();
    }

    if (b.type === 'SURVIVOR_HEALER' && (!b.flashTimer || b.flashTimer <= 0)) {
        const pulse = (Math.sin(Date.now() / 200) + 1) / 2;
        ctx.fillStyle = `rgba(255,255,255,${0.3 + pulse * 0.7})`;
        ctx.fillRect(-2, -b.h/3, 4, b.h*0.66);
        ctx.fillRect(-b.w/4, -2, b.w*0.5, 4);
    }

    ctx.strokeStyle = '#000';
    ctx.lineWidth = 2;
    ctx.strokeRect(-b.w/2, -b.h/2, b.w, b.h);

    if (b.hasShield) {
        ctx.lineWidth = 4; ctx.strokeStyle = '#3b82f6'; ctx.strokeRect(-b.w/2, -b.h/2, b.w, b.h);
    }

    const typeIcons: Record<string, string> = {
        'ZOMBIE': '🧟', 'LOCKDOWN': '🔒', 'DOOM': '💀', 'DEMON': '👹', 'FORTRESS': '🏰',
        'FACTORY': '🏭', 'HEALER_DRONE': '🛸', 'HIVE_CORE': '🍄', 'ACCELERATOR': '🚀',
        'MULTIBALL': '⚽', 'EXPLOSIVE': '💣', 'IRON': '⛓️'
    };

    if (typeIcons[b.type] && (!b.flashTimer || b.flashTimer <= 0)) {
        ctx.font = '14px sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillStyle = '#000'; 
        ctx.fillText(typeIcons[b.type], 1, 1);
        ctx.fillStyle = '#fff';
        ctx.fillText(typeIcons[b.type], 0, 0);
        if (b.type === 'LOCKDOWN' && b.linkedTrinkets) {
            ctx.font = 'bold 9px monospace';
            ctx.fillStyle = '#ff0000';
            ctx.fillText(b.linkedTrinkets.length.toString(), 0, 10);
        }
    }
    
    if ((!b.flashTimer || b.flashTimer <= 0) && b.type !== 'JUNK') {
        const hpPct = Math.max(0, b.hp / b.initialMaxHp); 
        const barW = b.w - 10; const barH = 4; const barY = b.h/2 - 6;
        ctx.fillStyle = 'rgba(0,0,0,0.4)'; ctx.fillRect(-barW/2, barY, barW, barH);
        ctx.fillStyle = '#fff'; ctx.fillRect(-barW/2, barY, barW * hpPct, barH);
    }

    ctx.restore();
};

let hazardCanvas: HTMLCanvasElement | null = null;
const getHazardCanvas = () => {
    if (hazardCanvas) return hazardCanvas;
    const c = document.createElement('canvas'); c.width = 20; c.height = 20;
    const ctx = c.getContext('2d');
    if(ctx) {
        ctx.fillStyle = '#facc15'; ctx.fillRect(0,0,20,20);
        ctx.fillStyle = '#000'; ctx.beginPath(); ctx.moveTo(0,0); ctx.lineTo(10,0); ctx.lineTo(0,10); ctx.fill();
        ctx.beginPath(); ctx.moveTo(10,20); ctx.lineTo(20,20); ctx.lineTo(20,10); ctx.fill();
        ctx.beginPath(); ctx.moveTo(20,0); ctx.lineTo(20,10); ctx.lineTo(0,20); ctx.lineTo(0,10); ctx.fill();
    }
    hazardCanvas = c;
    return c;
};
