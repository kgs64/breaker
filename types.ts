
import React from 'react';

export enum GameState {
  MENU = 'MENU',
  GAME_LOOP = 'GAME_LOOP', 
  COLLECTION = 'COLLECTION',
  SURVIVOR = 'SURVIVOR', 
}

export enum GameMode {
  NORMAL = 'NORMAL',
  WILD = 'WILD',
  DEMO = 'DEMO',
}

export type Difficulty = 'EASY' | 'NORMAL' | 'HARD';

export enum Element {
  PHYSICAL = 'PHYSICAL',
  FIRE = 'FIRE',
  ICE = 'ICE',
  VOLT = 'VOLT',
  POISON = 'POISON',
  ARCANE = 'ARCANE'
}

export type DishType = 'BBQ' | 'COLD' | 'DARK' | 'STIRFRY' | 'PREMADE' | 'CHAOS';

export interface Anomaly {
  id: string;
  name: string;
  description: string;
  cost: number;
  rarity: 'COMMON' | 'RARE' | 'LEGENDARY';
}

export type Rarity = 'COMMON' | 'RARE' | 'EPIC' | 'LEGENDARY' | 'HIDDEN';

export interface Trinket {
    id: string;
    name: string;
    description: string;
    icon: string;
    rarity: Rarity;
    price: number;
    tags?: string[];
    focusCost?: number;
    cookingRelated?: boolean;
}

export interface Ball {
    x: number;
    y: number;
    dx: number;
    dy: number;
    radius: number;
    baseRadius: number;
    active: boolean;
    color: string;
    stuck: boolean;
    offsetX: number;
    trail: { x: number, y: number }[];
    element: Element;
    isExplosive?: boolean;
    speedMod?: number;
    isInitial?: boolean;
    bonusPower?: number;
    additionalElements?: Element[];
    hitCount?: number;
    massBonus?: number;
    isPhantom?: boolean;
    phantomTimer?: number;
    maxPhantomTime?: number;
    isCannonball?: boolean;
    isMissileReady?: boolean;
    heat?: number;
    wokTimer?: number;
    
    flightTimer?: number;
    tempPower?: number;
}

export interface Brick {
    id: string;
    x: number;
    y: number;
    w: number;
    h: number;
    hp: number;
    maxHp: number;
    initialMaxHp: number;
    type: 'NORMAL' | 'HARD' | 'EXPLOSIVE' | 'MULTIBALL' | 'CLUSTER' | 'JUNK' | 'DISH' | 'REPULSOR' | 'HEALER_DRONE' | 'HIVE_CORE' | 'BARRIER' | 'FRACTURE_PARENT' | 'FRACTURE_SHARD' | 'COMBO_BONUS' | 'SHIELDED' | 'INSULATED' | 'ICE_BLOCK' | 'SHIFTER' | 'FACTORY' | 'ACCELERATOR' | 'IRON' | 'BLACK_HOLE' | 'PARASITE' | 'SURVIVOR_EXPLOSIVE' | 'PRISM' | 'LOCKDOWN' | 'DOOM' | 'DEMON' | 'ZOMBIE' | 'RAINBOW' | 'FORTRESS' | 'SURVIVOR_HEALER' | 'SURVIVOR_MISSILE' | 'SURVIVOR_ELITE' | 'SURVIVOR_WARSHIP' | 'SURVIVOR_HIVE_MOTHER';
    color: string;
    scale: number;
    flashTimer?: number;
    element: Element;
    scoreValue?: number;
    fallSpeed?: number;
    burnTimer?: number;
    burnStacks?: number;
    freezeStacks?: number;
    voltMarked?: boolean;
    isPermVolt?: boolean; // NEW: Volt Mjolnir specific
    poisonStacks?: number;
    virusTimer?: number;
    evocationMarked?: boolean;
    noteMarked?: boolean;
    timer?: number;
    maxDelay?: number;
    isActive?: boolean;
    hasShield?: boolean;
    dx?: number;
    linkedTrinkets?: string[];
    isHovering?: boolean;
    rotation?: number;
    dishType?: DishType;
}

export interface Particle {
    x: number;
    y: number;
    dx: number;
    dy: number;
    life: number;
    maxLife: number;
    color: string;
    size: number;
    type: 'SQUARE' | 'CIRCLE' | 'RING' | 'SHOCKWAVE' | 'RHYTHM_RIPPLE' | 'SPARK' | 'LIGHTNING' | 'FIRE' | 'ASH' | 'ICE_SHARD' | 'SNOWFLAKE' | 'SLUDGE' | 'BUBBLE' | 'NOTE';
    rotation?: number;
    rotationSpeed?: number;
    path?: { x: number, y: number }[];
}

export interface FloatingText {
    id: number;
    x: number;
    y: number;
    text: string;
    life: number;
    color: string;
    dy: number;
    size: number;
    type?: 'NORMAL' | 'CRIT' | 'COMBO';
    rotation?: number;
}

export interface HitCluster {
    id: number;
    x: number;
    y: number;
    totalDamage: number;
    lastUpdate: number;
    count: number;
}

export interface DemoStageConfig {
    id: number;
    tier: number;
    stage: number;
    type: 'NORMAL' | 'ELITE' | 'BOSS';
    targetScore: number;
    brickHpScalar: number;
    rows: number;
    hazardMod: number;
    name: string;
    bossModifiers?: string[];
}

export interface Character {
    id: string;
    name: string;
    description: string;
    initStats: Partial<DemoPlayerStats>;
    icon: any;
}

export interface PlayerRecords {
    totalGamesPlayed: number;
    totalWins: number;
    totalLosses: number;
    totalScore: number;
    highestScore: number;
    
    totalBricksBroken: number;
    totalDamageDealt: number;
    highestSingleHit: number;
    
    totalGoldEarned: number;
    mostGoldHeld: number;
    
    totalShopPurchases: number;
    totalRerolls: number;
    trinketPurchaseCounts: Record<string, number>;
    
    totalBallsLaunched: number;
    maxComboAchieved: number;
    totalFocusActivated: number;
    totalRhythmBeats: number;
    
    bossesDefeated: number;
    crystalsEarned: number;
    anomaliesEncountered: number;
    highestTierReached: number;
    
    maxBallsCount: number;
    totalElementStormsTriggered: number;
    
    recentRuns: RunRecord[];
}

export interface GlobalSaveData {
    crystals: number;
    upgrades: Record<string, number>;
    records: PlayerRecords;
    unlockedAchievements: string[];
    settings?: {
        bgmVolume: number;
        sfxVolume: number;
        shakeIntensity: number;
        enableEffects: boolean;
        targetFPS: number;
    };
}

export interface DemoPlayerStats {
  characterId: string;
  challengeModifiers: string[];
  activeRunAnomalies: string[]; 

  paddlePower: number;
  paddleWidth: number;
  paddleElement: Element;
  
  ballMass: number;
  ballSpeed: number;
  ballCount: number;
  
  perkKinetic: boolean;
  perkSplit: boolean;
  buffBlastLaunch: boolean;
  perkRevivalCombo: number;
  perkGoldIngot: number;
  hasCannonball?: boolean;
  hasMissileUpgrade?: boolean;
  
  perkRailgun: boolean;
  perkMoneyBoard: number;
  hasDualPaddle: boolean;
  hasElementalAdaptation: boolean;
  additionalElements: Element[];

  massModFire: number;
  massModIce: number;
  massModVolt: number;
  massModPoison: number;
  massModArcane: number;

  perkFermentation: number;
  perkMasteryBBQ: number;
  perkMasteryCold: number;
  perkMasteryDark: number;
  perkMasteryStirfry: number;
  perkMasteryPremade: number;
  perkMasteryChaos: number;

  scoreMult: number;
  maxHealth: number;
  currentHealth: number;
  armor: number;
  gold: number;
  totalScore: number;
  tier: number;
  rerollCost: number;
  
  trinkets: string[];
  disabledTrinkets: string[];
  permaLockedTrinkets?: string[];
  activeAnomalies: string[];
  unlockedTrinketSlots: number;

  isShopLocked?: boolean;
  harvestLives?: number;
  totalVoltStacksApplied?: number;
  stockTimer?: number;
  poisonedBricksBroken?: number;
  phantomBallsLost?: number;
  crystalsGained?: number;
  isEndless?: boolean;
  
  tempArmor: number;
  maxTempArmor: number;
  currentFocus: number;
  activeFocusLevel: number;
  activeStageFlags: string[];
  unbeatableShieldCharges: number;
  elementalBricksBroken: number;
  tempArmorLostThisStage?: number;
  
  hasRhythmEngine?: boolean;
  rhythmLevel: number;
  currentBeats: number;
  beatsRequired: number;
  nextWindowTime: number;
  isWindowActive: boolean;
  
  bonusComboPerHit?: number;
  nextTurnMassBonus?: number;
  nextTurnOmniElement?: boolean;
  
  dishCounts: Record<DishType, number>;
  totalDishesCollected: number;
  upgradeCounts: Record<string, number>;

  permaBaseCombo?: number;
  globalDamageMult?: number;
  nextStageBaseCombo?: number;
  nextStageScoreMult?: number;
  
  globalBurnMult?: number;
  globalFreezeMult?: number;
  globalVoltMult?: number;
  globalPoisonMult?: number;
  globalBrickHpMult?: number;
  baseGoldPerStage?: number;
  globalPaddleSpeedMod?: number;
  globalShopSlotBonus?: number;
  globalSpecialBrickBonus?: number;
  hasGlobalRevive?: boolean;

  pendingComboBonus?: number;

  customPriceMult?: number;
  customHpMult?: number;
}

export interface RunRecord {
    timestamp: number;
    characterId: string;
    tier: number;
    stage: number;
    totalScore: number;
    result: 'WIN' | 'LOSS';
    trinkets: string[];
    finalBuildName?: string;
}

export interface GameRefs {
   canvasRef: React.RefObject<HTMLCanvasElement | null>;
   paddleRef: React.MutableRefObject<any>;
   ballsRef: React.MutableRefObject<any[]>;
   bricksRef: React.MutableRefObject<any[]>;
   particlesRef: React.MutableRefObject<any[]>;
   floatingTextsRef: React.MutableRefObject<any[]>;
   hitClustersRef: React.MutableRefObject<any[]>;
   shakeRef: React.MutableRefObject<number>;
   comboRef: React.MutableRefObject<number>;
   comboTimerRef: React.MutableRefObject<number>;
   scoreRef: React.MutableRefObject<number>;
   hpRef: React.MutableRefObject<number>;
   armorRef: React.MutableRefObject<number>;
   
   launchCountRef: React.MutableRefObject<number>;
   loneWolfTempStatsRef: React.MutableRefObject<{power: number, mass: number}>;
   nextTurnComboBonusRef: React.MutableRefObject<number>;
   cognitiveBiasBonusRef: React.MutableRefObject<number>;
   pendingCursiveScriptBonusRef: React.MutableRefObject<number>;
   objectiveMetRef: React.MutableRefObject<boolean>;
   objectiveMetTimeRef: React.MutableRefObject<number>;
   isHarvestingRef: React.MutableRefObject<boolean>;
   harvestLivesRef: React.MutableRefObject<number>;
   garbageModeRef: React.MutableRefObject<boolean>;
   garbageSpawnTimerRef: React.MutableRefObject<number>;
   
   missileChargeRef: React.MutableRefObject<number>;
   scoreWallHitsRef: React.MutableRefObject<number>;
   paddleStationaryFramesRef: React.MutableRefObject<number>;
   lastPaddleXRef: React.MutableRefObject<number>;
   
   statsRunDamageRef: React.MutableRefObject<number>;
   statsRunBricksRef: React.MutableRefObject<number>;
   statsRunHighestHitRef: React.MutableRefObject<number>;
   statsRunMaxComboRef: React.MutableRefObject<number>;
   statsRunFocusUsesRef: React.MutableRefObject<number>;
   statsRunShopPurchasesRef: React.MutableRefObject<number>;
   statsRunRerollsRef: React.MutableRefObject<number>;
   statsRunBallsLaunchedRef: React.MutableRefObject<number>;
   statsRunBossesKilledRef: React.MutableRefObject<number>;
   statsTrinketsBoughtRef: React.MutableRefObject<string[]>;
   statsRunElementStormsRef: React.MutableRefObject<number>;
   endlessSpawnTimerRef: React.MutableRefObject<number>;
   
   lastPowerTransferFrame?: React.MutableRefObject<number>;

   aimingRef: React.MutableRefObject<boolean>;
   mousePosRef: React.MutableRefObject<{x: number, y: number}>;
   targetXRef: React.MutableRefObject<number>;
   dragStartXRef: React.MutableRefObject<number>;
   dragStartPaddleXRef: React.MutableRefObject<number>;
   isDraggingRef: React.MutableRefObject<boolean>;
   
   pausedRef: React.MutableRefObject<boolean>;
   frameCountRef: React.MutableRefObject<number>;
   logicTimerRef: React.MutableRefObject<number>;
}

export interface GameCallbacks {
    onLevelComplete: (finalHp: number, finalArmor: number, score: number, isHarvested: boolean, sessionStats: any) => void;
    onGameOver: (sessionStats: any) => void;
    playSound: (type: string, val?: any) => void;
    triggerShake: (intensity: number) => void;
    setShowObjectiveChoice: (val: boolean) => void;
    setDisplayHp: (val: number) => void;
    setDisplayArmor: (val: number) => void;
    setDisplayHarvestLives: (val: number) => void;
    setIsGarbageMode: (val: boolean) => void;
    resetTurn: () => void;
}

export interface Achievement {
    id: string;
    name: string;
    description: string;
    conditionDescription: string;
    rewardType: 'TRINKET';
    rewardId: string;
    statKey?: keyof PlayerRecords;
    targetValue?: number;
}
