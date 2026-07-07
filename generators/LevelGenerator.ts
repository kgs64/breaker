
import { Brick, DemoStageConfig, DemoPlayerStats, Element } from '../types';
import { createBrick } from '../entities/BrickEntity';
import { CANVAS_WIDTH, IS_MOBILE, COLORS } from '../constants';

const TETROMINOS = [
    [[1, 1, 1, 1]], // I
    [[1, 1], [1, 1]], // O
    [[0, 1, 0], [1, 1, 1]], // T
    [[1, 0], [1, 0], [1, 1]], // L
    [[0, 1], [0, 1], [1, 1]], // J
    [[0, 1, 1], [1, 1, 0]], // S
    [[1, 1, 0], [0, 1, 1]]  // Z
];

export const generateLevel = (stageConfig: DemoStageConfig, stats: DemoPlayerStats): Brick[] => {
    const newBricks: Brick[] = [];
    const cols = IS_MOBILE ? 7 : 10;
    const padding = 8;
    const availableWidth = CANVAS_WIDTH - 40;
    
    // ANOMALY: COMPACT (Width 70%)
    const isCompact = stats.activeRunAnomalies?.includes('ANOMALY_COMPACT');
    const widthMultiplier = isCompact ? 0.7 : 1.0;
    
    // Calculate width normally first to maintain grid
    const baseBrickW = (availableWidth - (cols - 1) * padding) / cols;
    const brickW = Math.floor(baseBrickW * widthMultiplier);
    // Center offset for compact mode
    const compactOffset = isCompact ? (baseBrickW - brickW) / 2 : 0;

    const brickH = 24;

    let hpScalar = stageConfig.brickHpScalar;
    // Brave Game check
    if (stats.trinkets.includes('brave_game')) {
        hpScalar *= 2;
    }
    // Anomaly: Compact (HP x2)
    if (isCompact) {
        hpScalar *= 2;
    }

    const mods = stageConfig.bossModifiers || [];

    // --- Layout Strategy Selection ---
    let layoutPattern: 'STANDARD' | 'HOURGLASS' | 'HELIX' | 'TETRIS' = 'STANDARD';
    const hasBossLayout = mods.some(m => ['RAINBOW_WALL', 'FORTRESS_WALL', 'BOSS_SHIFTING', 'BOSS_FACTORY'].includes(m));
    
    // Only apply special layouts if no boss layout is active and it's not a boss stage type
    if (!hasBossLayout && stageConfig.type !== 'BOSS') {
        const rand = Math.random();
        if (rand < 0.15) layoutPattern = 'HOURGLASS';
        else if (rand < 0.30) layoutPattern = 'HELIX';
        else if (rand < 0.45) layoutPattern = 'TETRIS';
    }

    // Grid Occupancy Map (To prevent overlapping when using multi-cell bricks)
    const gridTaken: boolean[][] = Array(stageConfig.rows).fill(null).map(() => Array(cols).fill(false));

    // --- Pre-calculations for Tetris Layout ---
    const tetrisGrid: { occupied: boolean, element: Element }[][] = [];
    if (layoutPattern === 'TETRIS') {
        for(let r=0; r<stageConfig.rows; r++) {
            tetrisGrid[r] = [];
            for(let c=0; c<cols; c++) {
                tetrisGrid[r][c] = { occupied: false, element: Element.PHYSICAL };
            }
        }
        
        const attempts = 50; 
        for(let i=0; i<attempts; i++) {
            const shape = TETROMINOS[Math.floor(Math.random() * TETROMINOS.length)];
            const el = [Element.FIRE, Element.ICE, Element.VOLT, Element.POISON][Math.floor(Math.random() * 4)];
            
            const shapeH = shape.length;
            const shapeW = shape[0].length;
            
            // Random Pos
            const rPos = Math.floor(Math.random() * (stageConfig.rows - shapeH + 1));
            const cPos = Math.floor(Math.random() * (cols - shapeW + 1));
            
            // Check Collision
            let canPlace = true;
            if (rPos < 0 || cPos < 0) canPlace = false;
            else {
                for(let sr=0; sr<shapeH; sr++) {
                    for(let sc=0; sc<shapeW; sc++) {
                        if (shape[sr][sc] && tetrisGrid[rPos+sr][cPos+sc].occupied) {
                            canPlace = false;
                        }
                    }
                }
            }
            
            if (canPlace) {
                for(let sr=0; sr<shapeH; sr++) {
                    for(let sc=0; sc<shapeW; sc++) {
                        if (shape[sr][sc]) {
                            tetrisGrid[rPos+sr][cPos+sc] = { occupied: true, element: el };
                        }
                    }
                }
            }
        }
    }

    // Helper for standard randomization - Defined outside loop to avoid recreation
    const getRandomTypeAndElement = (baseT: Brick['type'], baseE: Element): { t: Brick['type'], e: Element } => {
        let t = baseT;
        let e = baseE;

        // ANOMALY: ZOMBIE OVERRIDE
        if (stats.activeRunAnomalies?.includes('ANOMALY_ZOMBIE')) {
            // High chance to be Zombie if not special
            if (Math.random() < 0.8) {
                return { t: 'ZOMBIE', e: Element.PHYSICAL };
            }
        }

        // ANOMALY: CHAOS (Pure Random Elements)
        if (stats.activeRunAnomalies?.includes('ANOMALY_CHAOS')) {
            const els = [Element.FIRE, Element.ICE, Element.VOLT, Element.POISON, Element.ARCANE];
            e = els[Math.floor(Math.random() * els.length)];
        } else {
            // Standard Element Logic
            if (Math.random() < elementChance) e = Element.FIRE;
            else if (Math.random() < elementChance * 2) e = Element.ICE;
            else if (Math.random() < elementChance * 3) e = Element.VOLT;
            else if (Math.random() < elementChance * 3.3) e = Element.POISON;
        }

        if (Math.random() < hazardChance) t = 'HARD';
        if (Math.random() < 0.02) t = 'BARRIER';
        if (Math.random() < 0.01) t = 'ACCELERATOR';
        
        return { t, e };
    };

    // --- 1. Base Layout Generation ---
    const isRainbowWall = mods.includes('RAINBOW_WALL');
    const isFortressWall = mods.includes('FORTRESS_WALL');
    const isShiftingSands = mods.includes('BOSS_SHIFTING');
    const isIndustrial = mods.includes('BOSS_FACTORY');

    const specialBonus = stats.globalSpecialBrickBonus || 0;
    const elementChance = 0.15 + (specialBonus * 0.05);
    const hazardChance = stageConfig.hazardMod + (specialBonus * 0.05);

    // Helper: Check if a position is reserved for a Boss Brick
    const isBossPosition = (r: number, c: number) => {
        if (isRainbowWall || isFortressWall) {
            if (r === 0 || r === stageConfig.rows - 1 || c === 0 || c === cols - 1) return true;
        }
        if (isShiftingSands) {
            if (r % 2 === 0 && (c % 3 === 0)) return true;
            if (r === Math.floor(stageConfig.rows / 2) && c === Math.floor(cols / 2)) return true;
        }
        if (isIndustrial) {
            if ((r === 0 && (c === 0 || c === cols - 1)) || (r === stageConfig.rows - 1 && (c === 0 || c === cols - 1))) return true;
            if (r === Math.floor(stageConfig.rows / 2) && c === Math.floor(cols / 2)) return true;
        }
        return false;
    };

    for (let r = 0; r < stageConfig.rows; r++) {
        for (let c = 0; c < cols; c++) {
            if (gridTaken[r][c]) continue;

            // Boss Patterns (Overrides Layouts)
            let isBossBrick = false;
            let bossType: Brick['type'] = 'NORMAL';

            if (isRainbowWall || isFortressWall) {
                if (r === 0 || r === stageConfig.rows - 1 || c === 0 || c === cols - 1) {
                    isBossBrick = true;
                    bossType = isRainbowWall ? 'RAINBOW' : 'FORTRESS';
                }
            }

            if (isShiftingSands) {
                if (r % 2 === 0 && (c % 3 === 0)) {
                    isBossBrick = true;
                    bossType = 'SHIFTER';
                }
                if (r === Math.floor(stageConfig.rows / 2) && c === Math.floor(cols / 2)) {
                    isBossBrick = true;
                    bossType = 'HEALER_DRONE';
                }
            }

            if (isIndustrial) {
                if ((r === 0 && (c === 0 || c === cols - 1)) || (r === stageConfig.rows - 1 && (c === 0 || c === cols - 1))) {
                    isBossBrick = true;
                    bossType = 'FACTORY';
                }
                if (r === Math.floor(stageConfig.rows / 2) && c === Math.floor(cols / 2)) {
                    isBossBrick = true;
                    bossType = 'FORTRESS';
                }
            }

            if (isBossBrick) {
                const x = 20 + c * (baseBrickW + padding) + compactOffset; // Use base width for positioning grid
                const y = 80 + r * (24 + padding);
                newBricks.push(createBrick(`${r}-${c}`, x, y, brickW, brickH, hpScalar, Element.PHYSICAL, bossType));
                gridTaken[r][c] = true;
                continue;
            }

            // --- Apply Selected Layout ---
            let shouldSpawn = true;
            let type: Brick['type'] = 'NORMAL';
            let element = Element.PHYSICAL;

            if (layoutPattern === 'STANDARD') {
                const res = getRandomTypeAndElement(type, element);
                type = res.t;
                element = res.e;
            } 
            else if (layoutPattern === 'HOURGLASS') {
                const centerCol = (cols - 1) / 2;
                const midRow = (stageConfig.rows - 1) / 2;
                const distY = Math.abs(r - midRow) / midRow;
                const maxHalfWidth = Math.max(0.5, distY * (cols / 2));
                const distC = Math.abs(c - centerCol);

                if (distC <= maxHalfWidth) {
                    if (Math.abs(r - midRow) < 1 && distC < 1) {
                        type = 'ACCELERATOR';
                        element = Element.PHYSICAL;
                    } else if (distC > maxHalfWidth - 1) {
                        type = Math.random() > 0.5 ? 'HARD' : 'INSULATED';
                        element = Element.PHYSICAL;
                    } else {
                        type = 'NORMAL';
                        if (Math.random() < 0.2) {
                            const res = getRandomTypeAndElement(type, element);
                            type = res.t;
                            element = res.e;
                        }
                    }
                } else {
                    type = 'NORMAL';
                    element = Element.PHYSICAL;
                }
            }
            else if (layoutPattern === 'HELIX') {
                const centerCol = (cols - 1) / 2;
                const amplitude = (cols - 3) / 2; 
                const frequency = (Math.PI * 3) / stageConfig.rows; 
                
                const x1 = centerCol + Math.sin(r * frequency) * amplitude;
                const x2 = centerCol + Math.sin(r * frequency + Math.PI) * amplitude;
                
                if (Math.abs(c - x1) < 1.2 || Math.abs(c - x2) < 1.2) {
                    const sinVal = Math.sin(r * frequency);
                    if (Math.abs(sinVal) > 0.9) {
                        const els = [Element.FIRE, Element.ICE, Element.VOLT, Element.POISON];
                        element = els[Math.floor(Math.random() * els.length)];
                        type = 'HARD'; 
                    } else {
                        type = 'NORMAL';
                    }
                } else {
                    type = 'NORMAL';
                    element = Element.PHYSICAL;
                }
            }
            else if (layoutPattern === 'TETRIS') {
                if (tetrisGrid[r] && tetrisGrid[r][c].occupied) {
                    element = tetrisGrid[r][c].element;
                    type = 'NORMAL';
                    if (Math.random() < 0.1) type = 'HARD';
                } else {
                    type = 'NORMAL';
                    element = Element.PHYSICAL;
                }
            }

            if (shouldSpawn) {
                // --- Size Variation Logic (Anomaly Masonry) ---
                // Disable size variations in COMPACT anomaly mode to keep things clean
                const allowSizeVar = !isCompact && (layoutPattern === 'STANDARD' || (layoutPattern === 'TETRIS' && !tetrisGrid[r][c].occupied)) 
                                     && type !== 'BARRIER' && type !== 'ACCELERATOR';

                if (allowSizeVar) {
                    const sizeRoll = Math.random();
                    let spawnedIrregular = false;
                    
                    // 1. Titan (2x2) - 5% chance
                    if (sizeRoll < 0.05) {
                        if (r + 1 < stageConfig.rows && c + 1 < cols &&
                            !gridTaken[r+1][c] && !gridTaken[r][c+1] && !gridTaken[r+1][c+1] &&
                            !isBossPosition(r+1, c) && !isBossPosition(r, c+1) && !isBossPosition(r+1, c+1)
                        ) {
                            const finalW = brickW * 2 + padding;
                            const finalH = brickH * 2 + padding;
                            const finalHPScale = hpScalar * 3.0; 
                            
                            const b = createBrick(`${r}-${c}`, 20 + c * (brickW + padding), 80 + r * (brickH + padding), finalW, finalH, finalHPScale, element, type);
                            if (b.scoreValue) b.scoreValue *= 4;
                            
                            newBricks.push(b);
                            
                            gridTaken[r][c] = true;
                            gridTaken[r+1][c] = true;
                            gridTaken[r][c+1] = true;
                            gridTaken[r+1][c+1] = true;
                            spawnedIrregular = true;
                        }
                    }
                    // 2. Wide (2x1) - 10% chance
                    else if (sizeRoll < 0.15 && !spawnedIrregular) {
                        if (c + 1 < cols && !gridTaken[r][c+1] && !isBossPosition(r, c+1)) {
                            const finalW = brickW * 2 + padding;
                            const finalHPScale = hpScalar * 1.5;
                            
                            const b = createBrick(`${r}-${c}`, 20 + c * (brickW + padding), 80 + r * (brickH + padding), finalW, brickH, finalHPScale, element, type);
                            if (b.scoreValue) b.scoreValue *= 2;
                            
                            newBricks.push(b);
                            
                            gridTaken[r][c] = true;
                            gridTaken[r][c+1] = true;
                            spawnedIrregular = true;
                        }
                    }
                    // 3. Tall (1x2) - 10% chance
                    else if (sizeRoll < 0.25 && !spawnedIrregular) {
                        if (r + 1 < stageConfig.rows && !gridTaken[r+1][c] && !isBossPosition(r+1, c)) {
                            const finalH = brickH * 2 + padding;
                            const finalHPScale = hpScalar * 1.5;
                            
                            const b = createBrick(`${r}-${c}`, 20 + c * (brickW + padding), 80 + r * (brickH + padding), brickW, finalH, finalHPScale, element, type);
                            if (b.scoreValue) b.scoreValue *= 2;
                            
                            newBricks.push(b);
                            
                            gridTaken[r][c] = true;
                            gridTaken[r+1][c] = true;
                            spawnedIrregular = true;
                        }
                    }
                    // 4. Mini Split (2x 0.5 width) - 10% chance
                    else if (sizeRoll < 0.35 && !spawnedIrregular) {
                        const finalHPScale = hpScalar * 0.6; // Weaker individual bricks
                        const miniW = (brickW - padding) / 2;
                        
                        const b1 = createBrick(`${r}-${c}-a`, 20 + c * (brickW + padding), 80 + r * (brickH + padding), miniW, brickH, finalHPScale, element, type);
                        const b2 = createBrick(`${r}-${c}-b`, 20 + c * (brickW + padding) + miniW + padding, 80 + r * (brickH + padding), miniW, brickH, finalHPScale, element, type);
                        
                        if (b1.scoreValue) b1.scoreValue = Math.ceil(b1.scoreValue * 0.5);
                        if (b2.scoreValue) b2.scoreValue = Math.ceil(b2.scoreValue * 0.5);

                        newBricks.push(b1);
                        newBricks.push(b2);
                        
                        gridTaken[r][c] = true;
                        spawnedIrregular = true;
                    }

                    if (spawnedIrregular) continue;
                }

                // Standard Spawn if no irregular spawned
                // Use baseBrickW for positioning calculation (the grid slot) + offset to center the shrunk brick
                const x = 20 + c * (baseBrickW + padding) + compactOffset; 
                newBricks.push(createBrick(`${r}-${c}`, x, 80 + r * (brickH + padding), brickW, brickH, hpScalar, element, type));
                gridTaken[r][c] = true;
            }
        }
    }

    // --- 2. Post-Generation Modifiers (Spawn Bosses & Trinket Effects) ---

    // ZOMBIE_DAY
    if (mods.includes('ZOMBIE_DAY')) {
        const candidates = newBricks.filter(b => b.type !== 'FORTRESS' && b.type !== 'RAINBOW');
        if (candidates.length > 0) {
            const zombieTarget = candidates[Math.floor(Math.random() * candidates.length)];
            zombieTarget.type = 'ZOMBIE';
            zombieTarget.color = COLORS.brickZombie;
            zombieTarget.timer = 600;
            zombieTarget.maxDelay = 600;

            const neighbors = newBricks.filter(b =>
                b !== zombieTarget &&
                Math.abs(b.x - zombieTarget.x) <= (brickW + padding + 5) &&
                Math.abs(b.y - zombieTarget.y) <= (24 + padding + 5)
            );
            const barriers = neighbors.sort(() => 0.5 - Math.random()).slice(0, 3);
            barriers.forEach(b => {
                b.type = 'BARRIER';
                b.color = COLORS.brickBarrier;
                b.hp = 2000;
                b.maxHp = 2000;
            });
        }
    }

    // DEMON_HORD
    if (mods.includes('DEMON_HORD')) {
        const candidates = newBricks.filter(b => b.type !== 'FORTRESS' && b.type !== 'RAINBOW' && b.type !== 'ZOMBIE');
        const chosen = candidates.sort(() => 0.5 - Math.random()).slice(0, 10);
        chosen.forEach(b => {
            b.type = 'DEMON';
            b.color = COLORS.brickDemon;
        });
    }

    // DOOM_DAY
    if (mods.includes('DOOM_DAY')) {
        const candidates = newBricks.filter(b => b.type !== 'FORTRESS' && b.type !== 'RAINBOW' && b.type !== 'ZOMBIE' && b.type !== 'DEMON');
        const chosen = candidates.sort(() => 0.5 - Math.random()).slice(0, 2);
        chosen.forEach(b => {
            b.type = 'DOOM';
            b.color = COLORS.brickDoom;
            b.hp = 30;
        });
    }

    // TECH_LOCKDOWN
    if (mods.includes('TECH_LOCKDOWN')) {
        const cx = CANVAS_WIDTH / 2;
        const cy = 200;
        const candidates = newBricks.filter(b => b.type !== 'FORTRESS' && b.type !== 'RAINBOW' && b.type !== 'ZOMBIE');
        candidates.sort((a, b) => {
            const da = Math.abs(a.x + a.w / 2 - cx) + Math.abs(a.y + a.h / 2 - cy);
            const db = Math.abs(b.x + b.w / 2 - cx) + Math.abs(b.y + b.h / 2 - cy);
            return da - db;
        });

        const chosen = candidates.slice(0, 2);
        const availableTrinkets = [...stats.trinkets].sort(() => 0.5 - Math.random());
        
        chosen.forEach(b => {
            b.type = 'LOCKDOWN';
            b.color = COLORS.brickLockdown;
            const targets = availableTrinkets.splice(0, 2);
            if (targets.length > 0) {
                b.linkedTrinkets = targets;
            }
        });
    }

    // Liquid Nitrogen Trinket
    if (stats.trinkets.includes('liquid_nitrogen')) {
        newBricks.forEach(b => {
            const parts = b.id.split('-');
            if (parts.length >= 2 && b.type !== 'BARRIER') {
                const row = parseInt(parts[0]);
                if (row === 0 || row === stageConfig.rows - 1) {
                    b.freezeStacks = 6;
                    const reductionRatio = 0.60;
                    b.maxHp = Math.max(1, Math.floor(b.initialMaxHp * (1 - reductionRatio)));
                    if (b.hp > b.maxHp) b.hp = b.maxHp;
                }
            }
        });
    }

    return newBricks;
};
