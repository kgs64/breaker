
import React, { useState, useEffect } from 'react';
import { GameState, DemoPlayerStats, DemoStageConfig, Element, Achievement } from '../types';
import { INITIAL_DEMO_STATS, ECONOMY, COLORS, IS_MOBILE, ACHIEVEMENTS } from '../constants';
import { isModifierActive } from '../entities/ChallengeModifiers';
import DemoGameEngine from './DemoGameEngine';
import DemoShop from './DemoShop';
import DemoRest from './DemoRest';
import AchievementToast from './AchievementToast';
import { CHARACTERS, initializeCharacter } from '../entities/CharacterEntity';
import { loadGame, saveGame, clearSave, hasSave, addCrystals, updateGlobalRecords } from '../services/storageService';
import { generateStageConfig } from '../entities/StageDef';
import { Trophy, Star, Shield, Zap, ArrowLeft, AlertTriangle, Gem, Infinity, Home } from 'lucide-react';

interface DemoManagerProps {
  setGameState: (state: GameState) => void;
  initialModifiers: string[];
  initialAnomalies: string[];
  customStartingSettings?: {
      tier: number;
      stage: number;
      priceMult: number;
      hpMult: number;
  };
}

type DemoPhase = 'CHAR_SELECT' | 'INTRO' | 'PLAYING' | 'VICTORY' | 'SHOP' | 'REST' | 'RUN_COMPLETE' | 'RUN_OVER' | 'GAME_CLEAR';

const FullScreenContainer = ({ children, className = "" }: { children?: React.ReactNode, className?: string }) => (
  <div className={`absolute inset-0 z-50 overflow-hidden ${className}`}>
      {children}
  </div>
);

const DemoManager: React.FC<DemoManagerProps> = ({ setGameState, initialModifiers, initialAnomalies, customStartingSettings }) => {
  const [phase, setPhase] = useState<DemoPhase>('CHAR_SELECT');
  
  const [tier, setTier] = useState(customStartingSettings?.tier || 1);
  const [stageIndex, setStageIndex] = useState(customStartingSettings?.stage || 1);

  const [stats, setStats] = useState<DemoPlayerStats>(() => {
      const initial = JSON.parse(JSON.stringify(INITIAL_DEMO_STATS));
      initial.challengeModifiers = initialModifiers;
      initial.activeRunAnomalies = initialAnomalies;
      if (customStartingSettings) {
          initial.tier = customStartingSettings.tier;
          initial.customPriceMult = customStartingSettings.priceMult;
          initial.customHpMult = customStartingSettings.hpMult;
      }
      return initial;
  });
  
  const [currentStage, setCurrentStage] = useState<DemoStageConfig>(() => generateStageConfig(tier, stageIndex, stats));

  const [lastRunResults, setLastRunResults] = useState<{
      interest: number;
      harvestBonus: number;
      clearBonus: number;
      totalGold: number;
      crystals: number;
      hpBonus: number;
  } | null>(null);

  const [unlockedToasts, setUnlockedToasts] = useState<Achievement[]>([]);

  useEffect(() => {
    if (hasSave()) {
        const savedData = loadGame();
        if (savedData) {
            setStats(savedData.stats);
            setTier(savedData.tier);
            setStageIndex(savedData.stageIndex);
            setCurrentStage(generateStageConfig(savedData.tier, savedData.stageIndex, savedData.stats));
            setPhase('INTRO');
        }
    }
  }, []);

  const autoSave = (currentStats: DemoPlayerStats, t: number, s: number) => {
      saveGame(currentStats, t, s);
  };

  const processUnlockIds = (ids: string[]) => {
      if (ids.length > 0) {
          const newAchievements = ids.map(id => ACHIEVEMENTS.find(a => a.id === id)).filter(Boolean) as Achievement[];
          setUnlockedToasts(prev => [...prev, ...newAchievements]);
      }
  };

  const handleCharSelect = (charId: string) => {
      const initialStats = initializeCharacter(charId, initialModifiers, initialAnomalies);
      
      // Inject Custom Settings if applicable
      if (customStartingSettings) {
          initialStats.tier = customStartingSettings.tier;
          initialStats.customPriceMult = customStartingSettings.priceMult;
          initialStats.customHpMult = customStartingSettings.hpMult;
      }

      setStats(initialStats);
      setCurrentStage(generateStageConfig(tier, stageIndex, initialStats));
      autoSave(initialStats, tier, stageIndex);
      setPhase('INTRO');
  };

  const handleRestart = () => {
      clearSave();
      const freshStats = initializeCharacter(stats.characterId, stats.challengeModifiers, stats.activeRunAnomalies);
      
      if (customStartingSettings) {
          freshStats.tier = customStartingSettings.tier;
          freshStats.customPriceMult = customStartingSettings.priceMult;
          freshStats.customHpMult = customStartingSettings.hpMult;
      }

      setStats(freshStats);
      setTier(customStartingSettings?.tier || 1);
      setStageIndex(customStartingSettings?.stage || 1);
      setCurrentStage(generateStageConfig(customStartingSettings?.tier || 1, customStartingSettings?.stage || 1, freshStats));
      setPhase('CHAR_SELECT');
  };

  const handleLevelComplete = (finalHealth: number, finalArmor: number, levelScore: number, isHarvested: boolean, sessionStats: any) => {
    let clearBonus = ECONOMY.BASE_CLEAR_REWARD + (stats.baseGoldPerStage || 0);
    if (stats.trinkets.includes('gold_digger')) {
        clearBonus += 5;
    }
    
    let interest = Math.min(ECONOMY.INTEREST_CAP, Math.floor(stats.gold / ECONOMY.INTEREST_THRESHOLD));
    if (stats.trinkets.includes('banker')) {
        interest *= 2;
    }
    
    let harvestBonus = 0;
    let hpBonus = 0;

    if (!isHarvested) {
        hpBonus = finalHealth * 2;
    } else {
        if (levelScore > currentStage.targetScore) {
            const overflow = levelScore - currentStage.targetScore;
            const ratio = overflow / currentStage.targetScore;
            harvestBonus = Math.floor(ratio * clearBonus);
            harvestBonus = Math.min(clearBonus, harvestBonus);
        }
    }
    
    if (stats.activeAnomalies?.includes('GREED') || stats.characterId === 'MISER') {
        clearBonus *= 2;
        harvestBonus *= 2;
        hpBonus *= 2;
    }

    let totalIncome = clearBonus + interest + harvestBonus + hpBonus;
    
    if (stats.trinkets.includes('demon_pact')) {
        totalIncome = Math.floor(totalIncome / 2);
    }
    
    if (stats.activeRunAnomalies?.includes('ANOMALY_RICH')) {
        const baseIncome = clearBonus + harvestBonus + hpBonus;
        interest = 0;
        totalIncome = baseIncome * 2;
        if (stats.trinkets.includes('demon_pact')) totalIncome = Math.floor(totalIncome / 2);
    }

    if (stats.activeRunAnomalies?.includes('ANOMALY_INFLATION')) {
        totalIncome *= 3;
    }

    if (stats.activeRunAnomalies?.includes('ANOMALY_VAMPIRE')) {
        interest = 0;
        clearBonus = 0;
        totalIncome = harvestBonus + hpBonus;
        if (stats.trinkets.includes('demon_pact')) totalIncome = Math.floor(totalIncome / 2);
    }
    
    let newStockTimer = stats.stockTimer || 0;
    if (stats.trinkets.includes('a_share')) {
        if (newStockTimer > 0) {
            totalIncome *= 2;
            newStockTimer--;
        } else {
            interest = 0;
            harvestBonus = 0;
            hpBonus = 0;
            totalIncome = clearBonus;
        }
    }
    
    const crystalsEarned = (stageIndex === 3) ? (tier + 1) : 0;
    if (crystalsEarned > 0) addCrystals(crystalsEarned);

    setLastRunResults({
        interest, harvestBonus, clearBonus, totalGold: totalIncome, crystals: crystalsEarned, hpBonus
    });

    const shouldShopBeLocked = stats.characterId === 'MISER' && tier === 1;

    const newStats = {
        ...stats,
        currentHealth: finalHealth,
        armor: finalArmor,
        gold: stats.gold + totalIncome,
        totalScore: stats.totalScore + levelScore,
        activeAnomalies: [],
        isShopLocked: shouldShopBeLocked,
        stockTimer: newStockTimer,
        pendingComboBonus: 0,
        crystalsGained: (stats.crystalsGained || 0) + crystalsEarned
    };

    setStats(newStats);

    if (tier === 5 && stageIndex === 3 && !stats.isEndless) {
        clearSave();
        const unlocks = updateGlobalRecords(newStats, 'WIN', sessionStats);
        processUnlockIds(unlocks);
        setPhase('GAME_CLEAR');
    } else {
        autoSave(newStats, tier, stageIndex);
        setPhase('VICTORY'); 
    }
  };

  const handleGameOver = (sessionStats: any) => {
    clearSave();
    const unlocks = updateGlobalRecords(stats, 'LOSS', sessionStats);
    processUnlockIds(unlocks);
    setPhase('RUN_OVER');
  };

  const handleQuit = (sessionStats: any) => {
      const unlocks = updateGlobalRecords(stats, 'LOSS', sessionStats);
      processUnlockIds(unlocks);
      setGameState(GameState.MENU);
  };

  const advanceLevel = (restAction?: 'ARMOR' | 'TRAIN', statsOverride?: DemoPlayerStats) => {
    let nextStage = stageIndex;
    let nextTier = tier;

    if (stageIndex < 3) {
        nextStage = stageIndex + 1;
    } else {
        nextStage = 1;
        nextTier = tier + 1;
    }
    
    setStageIndex(nextStage);
    setTier(nextTier);
    
    const updatedStats = statsOverride ? { ...statsOverride } : { ...stats };
    
    if (restAction === 'ARMOR') updatedStats.armor += 3;
    else if (restAction === 'TRAIN') {
        const bonus = stats.characterId === 'WARRIOR' ? 3 : 0;
        updatedStats.paddlePower += 10 + bonus;
    }

    let resetHp = updatedStats.maxHealth;
    if (updatedStats.activeRunAnomalies?.includes('ANOMALY_GLASS')) resetHp = 1;

    const newStats = {
        ...updatedStats,
        currentHealth: resetHp,
        rerollCost: ECONOMY.REROLL_BASE,
        rhythmLevel: 2,
        currentBeats: 0,
        beatsRequired: 2,
        isWindowActive: false,
        nextWindowTime: 0
    };
    
    setStats(newStats);
    const newStageConfig = generateStageConfig(nextTier, nextStage, newStats);
    setCurrentStage(newStageConfig);
    autoSave(newStats, nextTier, nextStage);
    setPhase('INTRO');
  };

  const handleShopExit = () => {
      autoSave(stats, tier, stageIndex);
      setPhase('REST');
  }
  
  const handleEnterEndless = () => {
      const endlessStats = { ...stats, isEndless: true };
      setStats(endlessStats);
      const nextTier = 6;
      const nextStage = 1;
      setTier(nextTier);
      setStageIndex(nextStage);
      
      const newStats = {
          ...endlessStats,
          currentHealth: endlessStats.maxHealth,
          rerollCost: ECONOMY.REROLL_BASE,
          rhythmLevel: 2,
          currentBeats: 0,
          beatsRequired: 2,
          isWindowActive: false,
          nextWindowTime: 0
      };
      setStats(newStats);
      const newStageConfig = generateStageConfig(nextTier, nextStage, newStats);
      setCurrentStage(newStageConfig);
      autoSave(newStats, nextTier, nextStage);
      setPhase('INTRO');
  }

  const getElementColor = (el?: Element) => {
      switch(el) {
          case Element.FIRE: return COLORS.elFire;
          case Element.ICE: return COLORS.elIce;
          case Element.VOLT: return COLORS.elVolt;
          case Element.POISON: return COLORS.elPoison;
          default: return '#000';
      }
  }

  return (
      <>
        {unlockedToasts.length > 0 && (
            <div className="absolute top-0 left-0 w-full z-[100] pointer-events-none">
                {unlockedToasts.map((ach) => (
                    <AchievementToast 
                        key={ach.id} 
                        achievement={ach} 
                        onComplete={() => setUnlockedToasts(prev => prev.filter(p => p.id !== ach.id))} 
                    />
                ))}
            </div>
        )}

        {phase === 'CHAR_SELECT' && (
            <FullScreenContainer className="bg-zinc-900 flex flex-col items-center justify-center p-4 overflow-y-auto">
                <div className="w-full max-w-5xl flex justify-between items-center mb-4">
                    <h1 className="text-3xl md:text-5xl font-black text-white italic shrink-0">选择操作员</h1>
                    <button 
                        onClick={() => setGameState(GameState.MENU)}
                        className="bg-white text-black px-4 py-2 font-black border-2 border-white hover:bg-gray-200 flex items-center gap-2"
                    >
                        <ArrowLeft size={20} /> 返回主菜单
                    </button>
                </div>

                {stats.challengeModifiers && stats.challengeModifiers.length > 0 && (
                    <div className="mb-2 font-mono text-sm bg-red-600 text-white px-2 py-1 border border-white animate-pulse">
                        警告：安保协议已激活 ({stats.challengeModifiers.length})
                    </div>
                )}
                {stats.customHpMult && stats.customHpMult !== 1.0 && (
                    <div className="mb-2 font-mono text-sm bg-orange-600 text-white px-2 py-1 border border-white">
                        自定义强度: {stats.customHpMult}x
                    </div>
                )}
                
                <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 gap-2 md:gap-4 w-full max-w-5xl pb-8">
                    {CHARACTERS.map(char => {
                        const borderColor = char.initStats.paddleElement ? getElementColor(char.initStats.paddleElement) : '#000';
                        const isDefault = borderColor === '#000';
                        return (
                            <button key={char.id} onClick={() => handleCharSelect(char.id)} className="aspect-[4/5] md:aspect-square bg-white border-2 md:border-4 relative overflow-hidden group hover:-translate-y-1 transition-transform brutal-shadow" style={{ borderColor: isDefault ? '#000' : borderColor }}>
                                <div className="absolute inset-0 opacity-10 pattern-grid pointer-events-none"></div>
                                <div className="absolute top-0 left-0 bg-black text-white px-1 md:px-2 py-0.5 text-[10px] md:text-xs font-black z-10">HP {char.initStats.maxHealth}</div>
                                <div className="h-full flex flex-col items-center justify-center p-1 pt-4 md:p-2 md:pt-6">
                                    <div className={`p-2 md:p-3 rounded-full border-2 border-black mb-1 md:mb-2 shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] md:shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] transition-transform group-hover:scale-110`} style={{ backgroundColor: isDefault ? '#fff' : borderColor }}>
                                        <char.icon size={IS_MOBILE ? 20 : 32} className={isDefault ? 'text-black' : 'text-white'} strokeWidth={2.5} />
                                    </div>
                                    <div className="font-black text-[10px] md:text-base uppercase text-center leading-tight px-1 line-clamp-1">{char.name}</div>
                                </div>
                                <div className="absolute inset-0 bg-black/95 p-2 flex flex-col items-center justify-center text-center translate-y-full group-hover:translate-y-0 transition-transform duration-200 z-20">
                                    <div className="text-lime-400 font-black text-[10px] md:text-sm mb-1 uppercase">{char.name}</div>
                                    <div className="text-white text-[9px] md:text-xs font-mono font-medium leading-tight">{char.description}</div>
                                </div>
                            </button>
                        );
                    })}
                </div>
            </FullScreenContainer>
        )}

        {phase === 'INTRO' && (
            <FullScreenContainer className="bg-black flex flex-col items-center justify-center text-white">
                <div className="text-xl font-mono text-gray-400 mb-2">TIER {currentStage.tier} - STAGE {currentStage.stage}/3</div>
                <h1 className="text-4xl md:text-6xl font-black italic mb-4 text-lime-400 text-center px-4">{currentStage.name}</h1>
                <div className="flex gap-4 md:gap-8 font-mono text-xl border-4 border-white p-6 mb-8 bg-black">
                    <div className="text-center">
                        <div className="text-sm text-gray-400">目标分数</div>
                        <div className="text-3xl md:text-4xl font-black">{currentStage.targetScore}</div>
                    </div>
                    <div className="w-1 bg-white"></div>
                    <div className="text-center">
                        <div className="text-sm text-gray-400">强度倍率</div>
                        <div className="text-3xl md:text-4xl font-black text-red-500">{currentStage.brickHpScalar.toFixed(1)}x</div>
                    </div>
                </div>
                <button onClick={() => setPhase('PLAYING')} className="bg-white text-black px-12 py-3 font-black text-2xl hover:bg-lime-400 border-4 border-transparent hover:border-white transition-colors brutal-shadow">开始任务</button>
                <button onClick={() => setGameState(GameState.MENU)} className="bg-black text-white px-12 py-3 font-black text-2xl hover:bg-gray-800 border-4 border-white transition-colors brutal-shadow mt-4">返回主菜单</button>
            </FullScreenContainer>
        )}

        {phase === 'PLAYING' && (
            <FullScreenContainer>
                <DemoGameEngine stageConfig={currentStage} stats={stats} setStats={setStats} onLevelComplete={handleLevelComplete} onGameOver={handleGameOver} onQuit={handleQuit} onRestart={handleRestart} onAchievementUnlocked={processUnlockIds} />
            </FullScreenContainer>
        )}

        {phase === 'VICTORY' && (
            <FullScreenContainer className="bg-lime-400 pattern-cross flex flex-col items-center justify-center">
                <h2 className="text-6xl md:text-8xl font-black text-black mb-4 text-center">区域肃清</h2>
                <div className="bg-white border-4 border-black p-8 mb-8 w-full max-w-md">
                    <h3 className="text-2xl font-black mb-4 underline">收益报告</h3>
                    <div className="flex justify-between font-mono text-xl mb-2"><span>基础通关</span><span>+${lastRunResults?.clearBonus}</span></div>
                    {lastRunResults?.hpBonus ? (<div className="flex justify-between font-mono text-xl mb-2 border-b-2 border-black pb-2"><span className="text-blue-600">撤离奖励</span><span>+{lastRunResults.hpBonus}</span></div>) : null}
                    <div className="flex justify-between font-mono text-xl mb-4 border-b-2 border-black pb-4"><span>利息</span><span>+${lastRunResults?.interest}</span></div>
                    <div className="flex justify-between font-black text-3xl"><span>总计</span><span>+${lastRunResults?.totalGold}</span></div>
                    <div className="mt-4 pt-4 border-t-2 border-black flex justify-between font-black text-2xl text-purple-600 animate-pulse"><span className="flex items-center gap-2"><Gem /> 水晶获取</span><span>+{lastRunResults?.crystals}</span></div>
                </div>
                <div className="flex flex-col md:flex-row gap-4">
                    <button onClick={() => setPhase('SHOP')} className="bg-black text-white px-8 py-4 font-black text-2xl border-4 border-white hover:bg-gray-800 brutal-shadow">前往商店</button>
                    <button onClick={() => setGameState(GameState.MENU)} className="bg-white text-black px-8 py-4 font-black text-2xl border-4 border-black hover:bg-gray-200 brutal-shadow flex items-center justify-center gap-2"><Home size={24} /> 返回主菜单</button>
                </div>
            </FullScreenContainer>
        )}

        {phase === 'SHOP' && (<FullScreenContainer><DemoShop stats={stats} setStats={setStats} onExit={handleShopExit} /></FullScreenContainer>)}
        {phase === 'REST' && (<FullScreenContainer><DemoRest stats={stats} setStats={setStats} onExit={advanceLevel} /></FullScreenContainer>)}
        {phase === 'RUN_OVER' && (
            <FullScreenContainer className="bg-red-600 pattern-cross flex flex-col items-center justify-center">
                <h2 className="text-6xl md:text-8xl font-black text-white mb-4 text-center">任务失败</h2>
                <div className="text-2xl font-bold bg-black text-white px-4 py-2 mb-8">REACHED TIER {tier} - STAGE {stageIndex}</div>
                <button onClick={() => setGameState(GameState.MENU)} className="bg-black text-white px-12 py-4 font-black text-2xl border-4 border-white hover:bg-white hover:text-black brutal-shadow">返回主菜单</button>
            </FullScreenContainer>
        )}
        
        {phase === 'GAME_CLEAR' && (
            <FullScreenContainer className="bg-yellow-400 pattern-grid flex flex-col items-center justify-center p-4">
                <div className="relative z-10 flex flex-col items-center w-full max-w-2xl text-center">
                    <Trophy size={IS_MOBILE ? 80 : 120} className="text-black mb-6 drop-shadow-[4px_4px_0_rgba(255,255,255,1)]" />
                    <h1 className="text-5xl md:text-9xl font-black italic tracking-tighter text-white brutal-text-stroke mb-4">GAME CLEAR</h1>
                    <div className="bg-black text-white p-4 md:p-8 border-4 border-white brutal-shadow w-full mb-8">
                        <h2 className="text-xl md:text-3xl font-black mb-6 text-lime-400 uppercase">任务完成</h2>
                        <div className="grid grid-cols-2 gap-2 md:gap-4 font-mono text-sm md:text-lg text-left">
                            <div className="flex items-center gap-2"><Star className="text-yellow-400" size={16} /> 总分:</div><div className="text-right font-black">{stats.totalScore.toLocaleString()}</div>
                        </div>
                    </div>
                    <div className="flex flex-col gap-4 w-full">
                        <button onClick={handleEnterEndless} className="bg-purple-600 text-white px-8 md:px-12 py-3 md:py-4 font-black text-lg md:text-2xl border-4 border-black hover:bg-purple-500 transition-all brutal-shadow flex items-center justify-center gap-3"><Infinity size={24} /> 进入无尽模式</button>
                        <button onClick={() => setGameState(GameState.MENU)} className="bg-white text-black px-8 md:px-12 py-3 md:py-4 font-black text-lg md:text-xl border-4 border-black hover:bg-black hover:text-white transition-all brutal-shadow">返回主菜单</button>
                    </div>
                </div>
            </FullScreenContainer>
        )}
      </>
  );
};

export default DemoManager;
