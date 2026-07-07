
import { GameRefs, Particle, FloatingText } from '../types';
import { CANVAS_HEIGHT } from '../constants';

// Performance Caps
const MAX_PARTICLES = 150;
const MAX_FLOATING_TEXTS = 20;

export const spawnParticles = (
    refs: GameRefs, 
    x: number, 
    y: number, 
    color: string, 
    count: number,
    settings: { enableEffects: boolean },
    type: Particle['type'] = 'SQUARE'
) => {
    // Aggressively cull if over limit
    if (refs.particlesRef.current.length > MAX_PARTICLES) { 
        refs.particlesRef.current.splice(0, count + 20); // Make room
    }
    
    // Better effects logic
    for(let i=0; i<count; i++) {
        const speed = Math.random() * 4 + 1;
        const angle = Math.random() * Math.PI * 2;
        
        let pType = type;
        if (type === 'SQUARE') {
            if (Math.random() < 0.3) pType = 'SPARK';
            if (Math.random() < 0.1) pType = 'CIRCLE';
        }

        refs.particlesRef.current.push({
            x, y,
            dx: Math.cos(angle) * speed,
            dy: Math.sin(angle) * speed,
            life: 1.0,
            maxLife: 1.0,
            color,
            size: Math.random() * 6 + 2,
            type: pType,
            // Init rotation for NOTE type
            rotation: type === 'NOTE' ? (Math.random() - 0.5) * 0.5 : 0,
            rotationSpeed: type === 'NOTE' ? (Math.random() - 0.5) * 0.1 : 0
        });
    }

    // Add a Ring effect on impact if basic
    if (settings.enableEffects && count > 5 && type === 'SQUARE') {
        refs.particlesRef.current.push({
            x, y,
            dx: 0, dy: 0,
            life: 0.5,
            maxLife: 0.5,
            color: color,
            size: 10, // Start size
            type: 'RING'
        });
    }
};

export const spawnBallBreak = (
    refs: GameRefs,
    x: number,
    y: number,
    color: string,
    settings: { enableEffects: boolean }
) => {
    // Clamp Y to ensure visibility above bottom edge
    const spawnY = Math.min(y, CANVAS_HEIGHT - 5);

    // 1. Shards
    const count = 12;
    for(let i=0; i<count; i++) {
        const speed = Math.random() * 5 + 2;
        const angle = -Math.PI/2 + (Math.random() - 0.5) * 2.5; // Upward explosion
        refs.particlesRef.current.push({
            x, y: spawnY,
            dx: Math.cos(angle) * speed,
            dy: Math.sin(angle) * speed,
            life: 1.0,
            maxLife: 1.0,
            color: color,
            size: Math.random() * 4 + 2,
            type: 'SQUARE', 
            rotation: Math.random() * Math.PI,
            rotationSpeed: (Math.random() - 0.5) * 0.5
        });
    }
    
    // 2. Dust/Smoke
    if (settings.enableEffects) {
        for(let i=0; i<6; i++) {
             refs.particlesRef.current.push({
                x, y: spawnY,
                dx: (Math.random() - 0.5) * 2,
                dy: (Math.random() - 0.5) * 2 - 1,
                life: 0.8,
                maxLife: 0.8,
                color: '#71717a', // Zinc 500
                size: Math.random() * 6 + 4,
                type: 'ASH' 
            });
        }
        
        // Shockwave
        refs.particlesRef.current.push({
            x, y: spawnY,
            dx: 0, dy: 0,
            life: 0.4,
            maxLife: 0.4,
            color: color,
            size: 10,
            type: 'SHOCKWAVE'
        });
    }
}

export const spawnLightning = (
    refs: GameRefs, 
    x: number, 
    y: number, 
    color: string,
    size: number = 3
) => {
    // Start from top of screen, roughly above target
    const startX = x + (Math.random() - 0.5) * 200; // Wide spread origin
    const startY = -50; 
    
    const segments = 6;
    const path = [{x: startX, y: startY}];
    
    let curX = startX;
    let curY = startY;
    
    const distX = (x - startX) / segments;
    const distY = (y - startY) / segments;
    
    for(let i=1; i<segments; i++) {
        curX += distX;
        curY += distY;
        const jitter = (Math.random() - 0.5) * 80; // Heavy jitter
        path.push({x: curX + jitter, y: curY});
    }
    path.push({x, y}); // End at target
    
    refs.particlesRef.current.push({
        x, y,
        dx: 0, dy: 0,
        life: 1.0,
        maxLife: 1.0,
        color: color,
        size: size,
        type: 'LIGHTNING',
        path: path
    });

    // Add impact sparks
    for(let i=0; i<5; i++) {
        const speed = Math.random() * 3 + 1;
        const angle = Math.random() * Math.PI * 2;
        refs.particlesRef.current.push({
            x, y,
            dx: Math.cos(angle) * speed,
            dy: Math.sin(angle) * speed,
            life: 0.6,
            maxLife: 0.6,
            color: '#ffffff',
            size: 2,
            type: 'SPARK'
        });
    }
};

export const spawnLightningArc = (
    refs: GameRefs,
    x1: number, y1: number,
    x2: number, y2: number,
    color: string,
    size: number = 2
) => {
    const segments = 5;
    const path = [{x: x1, y: y1}];
    let curX = x1;
    let curY = y1;
    const distX = (x2 - x1) / segments;
    const distY = (y2 - y1) / segments;

    for(let i=1; i<segments; i++) {
        curX += distX;
        curY += distY;
        const jitterX = (Math.random() - 0.5) * 30; 
        const jitterY = (Math.random() - 0.5) * 30;
        path.push({x: curX + jitterX, y: curY + jitterY});
    }
    path.push({x: x2, y: y2});

    refs.particlesRef.current.push({
        x: x2, y: y2, // Anchor primarily at end for rendering checks
        dx: 0, dy: 0,
        life: 0.3, // Short life for arcs
        maxLife: 0.3,
        color: color,
        size: size,
        type: 'LIGHTNING',
        path: path
    });
    
    // Sparks at destination
    spawnParticles(refs, x2, y2, color, 3, { enableEffects: true }, 'SPARK');
};

export const spawnFireCluster = (
    refs: GameRefs,
    x: number,
    y: number,
    size: number = 1
) => {
    // Spawn core fire particles (More intense)
    const fireCount = 15 + size * 6;
    for(let i=0; i<fireCount; i++) {
        const speed = Math.random() * 3 + 1;
        const angle = -Math.PI/2 + (Math.random() - 0.5) * 2; // Upward cone
        refs.particlesRef.current.push({
            x: x + (Math.random() - 0.5) * 20 * size,
            y: y + (Math.random() - 0.5) * 20,
            dx: Math.cos(angle) * speed,
            dy: Math.sin(angle) * speed,
            life: 1.5 + Math.random() * 1.0, // Extended life
            maxLife: 2.5,
            color: '#f97316', // Start orange
            size: Math.random() * 10 + 5,
            type: 'FIRE'
        });
    }
    
    // Spawn Ash particles
    const ashCount = 5 + size * 3; 
    for(let i=0; i<ashCount; i++) {
        refs.particlesRef.current.push({
            x: x + (Math.random() - 0.5) * 40 * size,
            y: y + (Math.random() - 0.5) * 20,
            dx: (Math.random() - 0.5) * 2,
            dy: (Math.random() - 0.5) * 2 - 1, // Faster upward drift
            life: 1.0 + Math.random() * 0.5,
            maxLife: 1.5,
            color: '#525252',
            size: Math.random() * 4 + 2,
            type: 'ASH'
        });
    }
};

export const spawnIceCluster = (
    refs: GameRefs,
    x: number,
    y: number,
    size: number = 1
) => {
    // 1. Ice Shards (Falling) - Increased Count & Life
    const shardCount = 12 + size * 5;
    for(let i=0; i<shardCount; i++) {
        const speed = Math.random() * 4 + 2;
        const angle = (Math.random() - 0.5) * Math.PI; // Explode outwards and downwards slightly
        refs.particlesRef.current.push({
            x: x + (Math.random() - 0.5) * 30 * size,
            y: y + (Math.random() - 0.5) * 20,
            dx: Math.cos(angle) * speed,
            dy: Math.random() * -4, // Higher initial pop
            life: 1.5 + Math.random() * 0.5,
            maxLife: 2.0,
            color: '#67e8f9', // Cyan
            size: Math.random() * 5 + 2,
            type: 'ICE_SHARD',
            rotation: Math.random() * Math.PI,
            rotationSpeed: (Math.random() - 0.5) * 0.4
        });
    }

    // 2. Snowflakes (Drifting)
    const flakeCount = 4 + Math.floor(size * 2);
    for(let i=0; i<flakeCount; i++) {
        refs.particlesRef.current.push({
            x: x + (Math.random() - 0.5) * 40 * size,
            y: y + (Math.random() - 0.5) * 40,
            dx: (Math.random() - 0.5) * 1,
            dy: 0.5 + Math.random() * 1, // Slow fall
            life: 2.0 + Math.random(),
            maxLife: 3.0,
            color: '#ffffff',
            size: (Math.random() * 12 + 6) * (1 + size * 0.2), // Scale with cluster size
            type: 'SNOWFLAKE',
            rotation: Math.random() * Math.PI,
            rotationSpeed: (Math.random() - 0.5) * 0.05
        });
    }
}

export const spawnSludgeCluster = (
    refs: GameRefs,
    x: number,
    y: number,
    size: number = 1
) => {
    // 1. Sludge Blobs (Melting/Shrinking Downwards)
    const blobCount = 12 + size * 5;
    for(let i=0; i<blobCount; i++) {
        refs.particlesRef.current.push({
            x: x + (Math.random() - 0.5) * 30 * size,
            y: y + (Math.random() - 0.5) * 20,
            dx: (Math.random() - 0.5) * 0.5,
            dy: 1 + Math.random() * 2, // Downward drip
            life: 1.5 + Math.random() * 0.8,
            maxLife: 2.5,
            color: Math.random() > 0.5 ? '#581c87' : '#000000', // Dark purple / Black
            size: Math.random() * 8 + 4,
            type: 'SLUDGE'
        });
    }

    // 2. Poison Bubbles (Floating Up)
    const bubbleCount = 6 + size * 3;
    for(let i=0; i<bubbleCount; i++) {
        refs.particlesRef.current.push({
            x: x + (Math.random() - 0.5) * 40 * size,
            y: y + (Math.random() - 0.5) * 20,
            dx: (Math.random() - 0.5) * 1,
            dy: -1 - Math.random() * 1, // Float up
            life: 1.0 + Math.random() * 0.5,
            maxLife: 1.5,
            color: '#d8b4fe', // Light purple
            size: Math.random() * 5 + 2,
            type: 'BUBBLE'
        });
    }
}

export const addFloatingText = (
    refs: GameRefs,
    x: number, 
    y: number, 
    text: string, 
    color: string, 
    size: number = 20, 
    type: FloatingText['type'] = 'NORMAL'
): number => {
    // Performance Throttling: Cap floating texts
    if (refs.floatingTextsRef.current.length >= MAX_FLOATING_TEXTS) {
        // If critical (e.g. combo break or huge hit), remove oldest to make room
        // If minor (small damage), skip entirely
        if (type === 'NORMAL' && parseInt(text) < 100) {
            return -1; // Skip low impact text under heavy load
        }
        refs.floatingTextsRef.current.shift(); // Remove oldest
    }

    let finalSize = size;
    if (!isNaN(Number(text))) {
        const val = Number(text);
        if (val < 10) finalSize = size * 0.8;
        else if (val > 100) finalSize = size * 1.5;
    }

    // Simple Clustering for close texts
    const existing = refs.floatingTextsRef.current.find(t => 
        Math.abs(t.x - x) < 20 && Math.abs(t.y - y) < 20 && t.color === color
    );
    
    if (existing && !isNaN(Number(text)) && !isNaN(Number(existing.text))) {
        // Merge numbers
        const newVal = Number(existing.text) + Number(text);
        existing.text = `${newVal}`;
        existing.life = 1.0; // Refresh life
        existing.y = y; // Update pos
        existing.size = Math.min(40, existing.size + 2); // Grow slightly
        return existing.id;
    }

    const id = Date.now() + Math.random();

    refs.floatingTextsRef.current.push({
        id,
        x, y,
        text,
        life: 1.0,
        color,
        dy: -1.5,
        size: finalSize,
        type,
        rotation: (Math.random() - 0.5) * 0.2
    });

    return id;
};

export const triggerShake = (
    refs: GameRefs, 
    settings: { shakeIntensity: number }, 
    intensity: number = 10
) => {
    const multiplier = settings.shakeIntensity / 100;
    if (multiplier <= 0) return;
    refs.shakeRef.current = Math.min(intensity, 15) * multiplier;
};

export const updateParticlesAndTexts = (refs: GameRefs, settings: { enableEffects: boolean }) => {
    // FIX: Use reverse loop to safely splice
    for (let i = refs.particlesRef.current.length - 1; i >= 0; i--) {
        const p = refs.particlesRef.current[i];
        
        if (p.type === 'SHOCKWAVE') {
            p.size += 5; // Expand rapidly
            p.life -= 0.05;
        } else if (p.type === 'RHYTHM_RIPPLE') {
            p.size += 8; // Expand very rapidly
            p.life -= 0.05; // Short life
        } else if (p.type === 'LIGHTNING') {
            p.life -= 0.1; // Fast decay
        } else if (p.type === 'FIRE') {
            p.y += p.dy;
            p.x += p.dx + (Math.random() - 0.5) * 2; // Jitter
            p.life -= 0.015; // Slower decay
            p.size *= 0.96;
        } else if (p.type === 'ASH') {
            p.y += p.dy;
            p.x += p.dx + Math.sin(Date.now() / 100) * 0.5; // Faster wobble
            p.life -= 0.02; // Slower decay
        } else if (p.type === 'ICE_SHARD') {
            p.dy += 0.2; // Gravity
            p.x += p.dx;
            p.y += p.dy;
            p.life -= 0.01; // Slower decay
            if (p.rotation !== undefined && p.rotationSpeed !== undefined) {
                p.rotation += p.rotationSpeed;
            }
        } else if (p.type === 'SNOWFLAKE') {
            p.x += p.dx + Math.sin(Date.now() / 500) * 0.5; // Gentle sway
            p.y += p.dy;
            p.life -= 0.005; // Very slow decay
            if (p.rotation !== undefined && p.rotationSpeed !== undefined) {
                p.rotation += p.rotationSpeed;
            }
        } else if (p.type === 'SLUDGE') {
            p.y += p.dy;
            p.dy *= 1.05; // Accelerate down
            p.size *= 0.95; // Corrode/Shrink
            p.life -= 0.01; // Slower decay
        } else if (p.type === 'BUBBLE') {
            p.y += p.dy;
            p.x += Math.sin(Date.now() / 200) * 0.5; // Wobble
            p.life -= 0.015;
            if (p.life < 0.2) p.size *= 1.2; // Pop at end
        } else if (p.type === 'NOTE') {
            p.x += p.dx;
            p.y += p.dy;
            p.life -= 0.015;
            p.dy *= 0.98; // Dampen
            if (p.rotation !== undefined && p.rotationSpeed !== undefined) {
                p.rotation += p.rotationSpeed;
            }
        } else {
            p.x += p.dx;
            p.y += p.dy;
            p.life -= 0.02;
            p.dx *= 0.95; 
            p.dy *= 0.95;
        }
        
        if (p.life <= 0) {
            refs.particlesRef.current.splice(i, 1);
        }
    }

    // Fix Floating Texts residue as well
    for (let i = refs.floatingTextsRef.current.length - 1; i >= 0; i--) {
        const t = refs.floatingTextsRef.current[i];
        t.y += t.dy;
        t.life -= 0.015;
        if (t.life <= 0) {
            refs.floatingTextsRef.current.splice(i, 1);
        }
    }
    
    // Decay Shake
    if (refs.shakeRef.current > 0) {
        refs.shakeRef.current = Math.max(0, refs.shakeRef.current - 0.5);
    }
};
