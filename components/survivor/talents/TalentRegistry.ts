
import { SurvivorStats } from '../SurvivorTypes';
import { GameRefs, Brick, Ball } from '../../../types';

export interface TalentHooks {
    // Called every physics frame (global updates)
    onFrameUpdate?: (refs: GameRefs, stats: SurvivorStats, updateStats: (fn: (prev: SurvivorStats) => SurvivorStats) => void, settings: any) => void;
    
    // Called every physics frame for EACH ball
    onBallUpdate?: (ball: Ball, refs: GameRefs, stats: SurvivorStats, updateStats: (fn: (prev: SurvivorStats) => SurvivorStats) => void) => void;
    
    // Called when a ball hits a brick
    onBallHit?: (ball: Ball, brick: Brick, refs: GameRefs, stats: SurvivorStats, updateStats: (fn: (prev: SurvivorStats) => SurvivorStats) => void) => void;
    
    // Called when a ball hits the paddle
    onPaddleHit?: (ball: Ball, refs: GameRefs, stats: SurvivorStats, updateStats: (fn: (prev: SurvivorStats) => SurvivorStats) => void) => void;
    
    // Called when a ball is destroyed/lost
    onBallDestroyed?: (ball: Ball, refs: GameRefs, stats: SurvivorStats, updateStats: (fn: (prev: SurvivorStats) => SurvivorStats) => void) => void;
    
    // Called when a brick reaches 0 HP
    onBrickDestroyed?: (brick: Brick, refs: GameRefs, stats: SurvivorStats, updateStats: (fn: (prev: SurvivorStats) => SurvivorStats) => void) => void;
    
    // Called when player takes damage (breach or otherwise)
    onPlayerDamage?: (amount: number, refs: GameRefs, stats: SurvivorStats, updateStats: (fn: (prev: SurvivorStats) => SurvivorStats) => void) => void;
}

export const TALENT_REGISTRY: Record<string, TalentHooks> = {};

export const registerTalent = (id: string, hooks: TalentHooks) => {
    TALENT_REGISTRY[id] = hooks;
};

export const getActiveTalentHooks = (stats: SurvivorStats): TalentHooks[] => {
    // Get all talent IDs that have at least level 1
    return Object.keys(stats.talentLevels)
        .filter(id => stats.talentLevels[id] > 0 && TALENT_REGISTRY[id])
        .map(id => TALENT_REGISTRY[id]);
};
