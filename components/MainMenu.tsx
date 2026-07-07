
import React, { useEffect, useState } from 'react';
import { Play, Star, Disc, Zap, Hexagon, FastForward, Database, Settings2, CheckSquare, Square, Menu, Skull, Gem, Activity, Volume2, Monitor, ArrowLeft, RefreshCw, Lock, History, Weight, Flame, Snowflake, FlaskConical, Box, Coins, Shield, Heart, Move, ShoppingBag, Globe, Biohazard, Minimize, Dices, TrendingUp, Circle, Sliders, Map, DollarSign, HelpCircle, Target, Rocket, Layers, X } from 'lucide-react';
import { GameState, GlobalSaveData } from '../types';
import { hasSave, clearSave, loadGlobalData, saveGlobalData, resetGlobalUpgrades, fullReset } from '../services/storageService';
import { soundManager } from '../services/soundManager';
import { CHALLENGE_MODIFIERS } from '../entities/ChallengeModifiers';
import { GLOBAL_UPGRADES_DATA } from '../constants';
import { RUN_ANOMALIES, RunAnomaly } from '../entities/RunAnomalies';
import ArchivesModal from './ArchivesModal';

interface MainMenuProps {
  setGameState: (state: GameState) => void;
  setChallengeModifiers: (mods: string[]) => void;
  setRunAnomalies: (ids: string[]) => void;
  // New props for custom game
  setCustomSettings?: (settings: { tier: number, stage: number, priceMult: number, hpMult: number }) => void;
}

const MainMenu: React.FC<MainMenuProps> = ({ setGameState, setChallengeModifiers, setRunAnomalies, setCustomSettings }) => {
  const [mounted, setMounted] = useState(false);
  const [saveExists, setSaveExists] = useState(false);
  
  const [activeModal, setActiveModal] = useState<'NONE' | 'CHALLENGE' | 'SETTINGS' | 'UPGRADES' | 'SURVIVOR' | 'ARCHIVES' | 'RULES'>('NONE');
  const [isCustomMode, setIsCustomMode] = useState(false);
  
  const [selectedModifiers, setSelectedModifiers] = useState<string[]>([]);
  const [selectedAnomalyIds, setSelectedAnomalyIds] = useState<string[]>(['ANOMALY_NONE']);
  
  // Custom Settings State
  const [customTier, setCustomTier] = useState(1);
  const [customStage, setCustomStage] = useState(1);
  const [customPriceMult, setCustomPriceMult] = useState(1.0);
  const [customHpMult, setCustomHpMult] = useState(1.0);

  const [globalData, setGlobalData] = useState<GlobalSaveData>(loadGlobalData());

  useEffect(() => {
    setMounted(true);
    setSaveExists(hasSave());
    
    if (globalData.settings) {
        soundManager.setVolumes(globalData.settings.bgmVolume / 100, globalData.settings.sfxVolume / 100);
    }
  }, []);

  const refreshGlobalData = () => {
      setGlobalData(loadGlobalData());
  }

  const handleToggleModifier = (id: string) => {
      setSelectedModifiers(prev => {
          if (prev.includes(id)) return prev.filter(m => m !== id);
          return [...prev, id];
      });
      soundManager.playUI('CLICK');
  };

  const handleToggleAnomaly = (id: string) => {
      soundManager.playUI('CLICK');
      
      setSelectedAnomalyIds(prev => {
          if (id === 'ANOMALY_NONE') return ['ANOMALY_NONE'];
          let newSelection = prev.filter(a => a !== 'ANOMALY_NONE');
          if (newSelection.includes(id)) {
              newSelection = newSelection.filter(a => a !== id);
          } else {
              if (newSelection.length >= 3) return prev;
              newSelection.push(id);
          }
          if (newSelection.length === 0) return ['ANOMALY_NONE'];
          return newSelection;
      });
  };

  const handleRandomAnomalies = () => {
      soundManager.playUI('CONFIRM');
      const pool = RUN_ANOMALIES.filter(a => a.id !== 'ANOMALY_NONE');
      const count = Math.floor(Math.random() * 3) + 1;
      const shuffled = [...pool].sort(() => 0.5 - Math.random());
      const picked = shuffled.slice(0, count).map(a => a.id);
      setSelectedAnomalyIds(picked);
  };

  const handleStartWithConfig = () => {
      setChallengeModifiers(selectedModifiers);
      setRunAnomalies(selectedAnomalyIds);
      if (isCustomMode && setCustomSettings) {
          setCustomSettings({
              tier: customTier,
              stage: customStage,
              priceMult: customPriceMult,
              hpMult: customHpMult
          });
      }
      soundManager.playUI('CONFIRM');
      setGameState(GameState.GAME_LOOP);
  };

  const handleResume = () => {
    soundManager.init();
    soundManager.resume();
    soundManager.playUI('CONFIRM');
    setGameState(GameState.GAME_LOOP);
  };

  const handleRestart = () => {
      soundManager.playUI('CLICK');
      if(window.confirm('确定要覆盖当前存档重新开始吗？')) {
           soundManager.playUI('CONFIRM');
           clearSave();
           setSaveExists(false);
           setSelectedAnomalyIds(['ANOMALY_NONE']);
           setSelectedModifiers([]);
           setActiveModal('CHALLENGE');
       }
  };
  
  const openNewGameConfig = () => {
      soundManager.init();
      soundManager.resume();
      soundManager.playUI('CLICK');
      setSelectedAnomalyIds(['ANOMALY_NONE']);
      setSelectedModifiers([]);
      setIsCustomMode(false); // Reset to standard initially
      setActiveModal('CHALLENGE');
  };

  const handleNav = (state: GameState) => {
      soundManager.init();
      soundManager.resume();
      soundManager.playUI('CLICK');
      setGameState(state);
  }

  const handleStartSurvivor = () => {
      soundManager.init();
      soundManager.resume();
      soundManager.playUI('CONFIRM');
      setGameState(GameState.SURVIVOR);
  }

  const buyGlobalUpgrade = (id: string) => {
      const upgrade = GLOBAL_UPGRADES_DATA.find(u => u.id === id);
      if (!upgrade) return;
      const currentLevel = globalData.upgrades[id] || 0;
      if (currentLevel >= upgrade.maxLevel) return;
      const cost = upgrade.costs[currentLevel];
      if (globalData.crystals >= cost) {
          const newData = { ...globalData };
          newData.crystals -= cost;
          newData.upgrades[id] = currentLevel + 1;
          saveGlobalData(newData);
          setGlobalData(newData);
          soundManager.playPowerup();
      } else {
          soundManager.playUI('ERROR');
      }
  };

  const handleResetUpgrades = () => {
      if (window.confirm("确定重置所有强化？水晶将全部返还。")) {
          let refund = 0;
          Object.entries(globalData.upgrades).forEach(([id, level]) => {
              const def = GLOBAL_UPGRADES_DATA.find(u => u.id === id);
              if (def) {
                  for (let i = 0; i < (level as number); i++) {
                      refund += def.costs[i];
                  }
              }
          });
          const newData = { ...globalData, crystals: globalData.crystals + refund, upgrades: {} };
          saveGlobalData(newData);
          setGlobalData(newData);
          soundManager.playUI('CONFIRM');
      }
  }

  const handleFullReset = () => {
      if (window.confirm("警告：这将删除所有存档、成就和强化进度，且无法恢复。\n确定要完全重置游戏吗？")) {
          soundManager.playUI('CONFIRM');
          fullReset();
          window.location.reload();
      }
  };

  const updateSetting = (key: keyof typeof globalData.settings, value: any) => {
      const currentSettings = globalData.settings || { bgmVolume: 40, sfxVolume: 50, shakeIntensity: 80, enableEffects: true, targetFPS: 60 };
      const newSettings = { ...currentSettings, [key]: value };
      const newData = { ...globalData, settings: newSettings };
      saveGlobalData(newData);
      setGlobalData(newData);
      if (key === 'bgmVolume' || key === 'sfxVolume') {
          soundManager.setVolumes(newSettings.bgmVolume / 100, newSettings.sfxVolume / 100);
      }
  };

  const getUpgradeIcon = (iconName: string, className: string = "") => {
      switch(iconName) {
          case 'Weight': return <Weight className={className} />;
          case 'FastForward': return <FastForward className={className} />;
          case 'Activity': return <Activity className={className} />;
          case 'Flame': return <Flame className={className} />;
          case 'Snowflake': return <Snowflake className={className} />;
          case 'Zap': return <Zap className={className} />;
          case 'FlaskConical': return <FlaskConical className={className} />;
          case 'Box': return <Box className={className} />;
          case 'Coins': return <Coins className={className} />;
          case 'Shield': return <Shield className={className} />;
          case 'Heart': return <Heart className={className} />;
          case 'Move': return <Move className={className} />;
          case 'ShoppingBag': return <ShoppingBag className={className} />;
          default: return <Star className={className} />;
      }
  };
  
  const getAnomalyIcon = (iconName: string, size: number = 24) => {
      switch(iconName) {
          case 'Coins': return <Coins size={size} />;
          case 'Biohazard': return <Biohazard size={size} />;
          case 'ShoppingBag': return <ShoppingBag size={size} />;
          case 'Minimize': return <Minimize size={size} />;
          case 'Dices': return <Dices size={size} />;
          case 'Skull': return <Skull size={size} />;
          case 'TrendingUp': return <TrendingUp size={size} />;
          case 'Heart': return <Heart size={size} />;
          case 'Circle': return <Circle size={size} />;
          default: return <Globe size={size} />;
      }
  }

  const MarqueeBar = ({ text, className, rotate }: { text: string, className: string, rotate: string }) => (
    <div className={`absolute left-0 w-[120vw] -ml-[10vw] overflow-hidden whitespace-nowrap border-y-4 border-black py-2 z-0 ${className} ${rotate}`}>
      <div className="inline-block animate-marquee font-black font-mono text-xl uppercase tracking-widest">
        <span className="mx-4">{text}</span>
        <span className="mx-4">{text}</span>
        <span className="mx-4">{text}</span>
        <span className="mx-4">{text}</span>
      </div>
    </div>
  );

  return (
    <div className="absolute inset-0 flex flex-col items-center justify-center bg-yellow-400 pattern-grid z-50 overflow-hidden">
      <MarqueeBar text="BREAK THE SYSTEM // REBUILD // DESTROY // NEO-POP // 破坏 //" className="top-[10%] bg-lime-400 text-black" rotate="-rotate-3" />
      <MarqueeBar text="WARNING: HIGH CONTRAST // ROGUELIKE ACTION // 警告 // 警告 //" className="bottom-[15%] bg-pink-500 text-white" rotate="rotate-2" />

      <div className="absolute top-20 left-[10%] animate-spin-slow opacity-80 z-0">
        <Star size={120} fill="#000" strokeWidth={0} className="text-black" />
        <Star size={120} fill="#a3e635" strokeWidth={2} className="text-black absolute top-1 left-1" />
      </div>

      <div className="absolute bottom-40 right-[15%] animate-float-reverse z-0">
        <div className="w-24 h-24 bg-cyan-400 border-4 border-black rounded-full"></div>
        <div className="w-24 h-24 bg-black border-4 border-black rounded-full absolute -top-2 -left-2 -z-10"></div>
      </div>
      
      <div className="absolute top-40 right-[10%] animate-float z-0">
         <Hexagon size={80} className="text-black fill-purple-500" strokeWidth={3} />
      </div>

      <div className="absolute bottom-10 left-[20%] z-0">
         <Zap size={140} className="text-black fill-orange-500 rotate-12" strokeWidth={3} />
      </div>

      <div className={`relative z-10 flex flex-col items-center transition-all duration-700 ${mounted ? 'translate-y-0 opacity-100' : 'translate-y-10 opacity-0'}`}>
        <div className="bg-white p-6 md:p-8 border-4 border-black brutal-shadow mb-6 md:mb-8 transform -rotate-2 hover:rotate-0 transition-transform duration-300 max-w-[90vw]">
          <div className="absolute -top-4 -right-4 md:-top-6 md:-right-6 bg-red-600 text-white font-black px-2 py-1 md:px-3 border-4 border-black rotate-12 animate-pulse text-xs md:text-base">OFFICIAL 1.2</div>
          <h1 className="text-5xl md:text-8xl font-black italic tracking-tighter text-black leading-none select-none text-center">弹珠<br/>强袭</h1>
          <div className="flex justify-between mt-4 border-t-4 border-black pt-2">
             <span className="font-mono text-[10px] md:text-xs font-bold bg-black text-white px-1">SYS_READY</span>
             <span className="font-mono text-[10px] md:text-xs font-bold text-black">INSERT COIN [FREE]</span>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3 md:gap-4 w-80 md:w-96">
          <div className="col-span-2">
              {saveExists ? (
                   <button onClick={handleResume} className="group relative h-14 md:h-16 w-full outline-none animate-bounce">
                     <div className="absolute inset-0 bg-black translate-x-2 translate-y-2 group-active:translate-x-0 group-active:translate-y-0 transition-transform"></div>
                     <div className="absolute inset-0 bg-lime-400 border-4 border-dashed border-black flex items-center justify-between px-6 group-hover:bg-lime-300 group-active:translate-x-2 group-active:translate-y-2 transition-all duration-100">
                      <span className="font-black text-lg md:text-xl tracking-wide uppercase italic text-black font-mono">继续行动</span>
                      <FastForward className="w-6 h-6 md:w-8 md:h-8 text-black" />
                    </div>
                  </button>
              ) : (
                 <button onClick={openNewGameConfig} className="group relative h-14 md:h-16 w-full outline-none">
                    <div className="absolute inset-0 bg-black translate-x-2 translate-y-2 group-active:translate-x-0 group-active:translate-y-0 transition-transform"></div>
                    <div className="absolute inset-0 bg-white border-4 border-black flex items-center justify-between px-6 group-hover:bg-lime-300 group-active:translate-x-2 group-active:translate-y-2 transition-all duration-100">
                      <span className="font-black text-xl md:text-2xl tracking-wide uppercase italic">开始行动</span>
                      <Play className="w-6 h-6 md:w-8 md:h-8 fill-black group-hover:scale-110 transition-transform" />
                    </div>
                  </button>
              )}
          </div>
          <button onClick={() => setActiveModal('SETTINGS')} className="bg-white border-4 border-black h-14 font-black text-sm flex items-center justify-center gap-2 hover:bg-gray-100 brutal-btn"><Settings2 size={18} /> 设置</button>
          <button onClick={() => { refreshGlobalData(); setActiveModal('UPGRADES'); }} className="bg-white border-4 border-black h-14 font-black text-sm flex items-center justify-center gap-2 hover:bg-purple-100 brutal-btn"><Zap size={18} className="text-purple-600"/> 全局强化</button>
          <button onClick={() => setActiveModal('ARCHIVES')} className="bg-white border-4 border-black h-14 font-black text-sm flex items-center justify-center gap-2 hover:bg-blue-100 brutal-btn"><History size={18} /> 档案库</button>
          <button onClick={() => handleNav(GameState.COLLECTION)} className="bg-cyan-400 border-4 border-black h-14 font-black text-sm flex items-center justify-center gap-2 hover:bg-cyan-300 brutal-btn"><Database size={18} /> 数据库</button>
          <button onClick={handleStartSurvivor} className="col-span-2 bg-black text-white border-4 border-white h-14 font-black text-sm flex items-center justify-center gap-2 hover:bg-gray-800 brutal-btn"><Skull size={18} /> 幸存者模式 // DATA DEFENSE</button>
          <button onClick={() => { soundManager.playUI('CLICK'); setActiveModal('RULES'); }} className="col-span-2 bg-white text-black border-4 border-black h-12 font-black text-sm flex items-center justify-center gap-2 hover:bg-yellow-200 brutal-btn"><HelpCircle size={18} /> 游戏规则</button>
          {saveExists && (
              <button onClick={handleRestart} className="col-span-2 bg-red-500 text-white border-4 border-black h-12 font-black text-sm flex items-center justify-center gap-2 hover:bg-red-400 brutal-btn"><RefreshCw size={16} /> 重新开始</button>
          )}
        </div>
      </div>

      {/* --- MODALS --- */}
      {activeModal === 'RULES' && (
          <div className="absolute inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4 modal-transition">
              <div className="bg-white border-4 border-black w-full max-w-2xl max-h-[85vh] flex flex-col shadow-2xl overflow-hidden brutal-shadow">
                  <div className="bg-black text-white p-4 flex justify-between items-center shrink-0">
                      <h2 className="text-3xl font-black italic flex items-center gap-2 tracking-tighter uppercase"><HelpCircle className="text-lime-400" size={32} /> 游戏规则 // RULES</h2>
                      <button onClick={() => setActiveModal('NONE')} className="hover:text-red-500 transition-colors"><X size={32} /></button>
                  </div>
                  
                  <div className="flex-1 overflow-y-auto p-6 md:p-8 space-y-8 bg-zinc-50 custom-scrollbar">
                      {/* Section 1: Controls */}
                      <section className="space-y-3">
                          <h3 className="text-xl font-black bg-lime-400 text-black inline-block px-3 py-1 border-2 border-black rotate-1">1. 基础操控 // CONTROLS</h3>
                          <p className="font-bold text-gray-700 leading-relaxed pl-2 border-l-4 border-black">
                              拖动挡板来反弹弹珠。弹珠落在挡板上时，会进入“准备”状态，此时点击屏幕可进行<span className="text-red-600">手动瞄准</span>发射。
                              注意：如果持有特定饰品，快速<span className="text-blue-600">双击屏幕</span>可以释放特殊能力（如音爆）。
                          </p>
                          <div className="flex gap-4 justify-center py-2">
                             <div className="bg-white p-3 border-4 border-black flex flex-col items-center"><Move size={32}/><span className="text-[10px] font-black mt-1">移动</span></div>
                             <div className="bg-white p-3 border-4 border-black flex flex-col items-center"><Target size={32}/><span className="text-[10px] font-black mt-1">瞄准</span></div>
                             <div className="bg-white p-3 border-4 border-black flex flex-col items-center"><Rocket size={32}/><span className="text-[10px] font-black mt-1">发射</span></div>
                          </div>
                      </section>

                      {/* Section 2: Brick Breaking */}
                      <section className="space-y-3">
                          <h3 className="text-xl font-black bg-cyan-400 text-black inline-block px-3 py-1 border-2 border-black -rotate-1">2. 砖块破坏 // DESTRUCTION</h3>
                          <p className="font-bold text-gray-700 leading-relaxed pl-2 border-l-4 border-black">
                              击碎砖块以获取分数。如果你的伤害远超砖块剩余血量，<span className="text-purple-600">溢出伤害 (Overkill)</span> 将转化为高额的额外得分。
                              利用<span className="text-orange-500">元素弹珠</span>（火、冰、雷、毒、奥术）可以引发强大的连锁反应，快速清理屏幕。
                          </p>
                      </section>

                      {/* Section 3: Progression */}
                      <section className="space-y-3">
                          <h3 className="text-xl font-black bg-pink-500 text-white inline-block px-3 py-1 border-2 border-black rotate-2">3. 关卡晋级 // PROGRESSION</h3>
                          <p className="font-bold text-gray-700 leading-relaxed pl-2 border-l-4 border-black">
                              一场完整的入侵包含 <span className="font-black">5 层 (Tier)</span>，每层有 <span className="font-black">3 个阶段 (Stage)</span>。
                              第 3 关通常会出现带有特殊词缀的<span className="text-red-600">首领 (Boss)</span>。每关达到目标分数后可选择撤离或开启“收割模式”获取额外奖励。
                          </p>
                      </section>

                      {/* Section 4: Roguelike */}
                      <section className="space-y-3">
                          <h3 className="text-xl font-black bg-yellow-400 text-black inline-block px-3 py-1 border-2 border-black -rotate-2">4. 随机饰品 // ROGUELIKE</h3>
                          <p className="font-bold text-gray-700 leading-relaxed pl-2 border-l-4 border-black">
                              在关卡间的<span className="text-emerald-600">补给站 (Shop)</span> 消费金币。饰品是你的核心战力，合理的<span className="text-amber-600">构筑 (Build)</span> 能让弹珠变得极其致命。
                              在安全屋你可以进行特训、维护或置换不理想的饰品。
                          </p>
                          <div className="bg-black text-white p-4 border-4 border-dashed border-gray-400 text-xs font-mono font-bold">
                             HINT: 某些饰品组合会产生意想不到的“化学反应”，尝试寻找它们。
                          </div>
                      </section>
                  </div>

                  <div className="p-4 bg-white border-t-4 border-black flex justify-center shrink-0">
                      <button onClick={() => setActiveModal('NONE')} className="bg-black text-white px-12 py-3 font-black text-xl border-4 border-black hover:bg-lime-400 hover:text-black transition-all brutal-btn uppercase italic">
                          明白了 // GOT IT
                      </button>
                  </div>
              </div>
          </div>
      )}

      {activeModal === 'CHALLENGE' && (
          <div className="absolute inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4 modal-transition">
              <div className="bg-zinc-100 border-4 border-black w-full max-w-4xl max-h-[90vh] flex flex-col shadow-2xl overflow-hidden">
                  <div className="bg-black text-white p-4 flex justify-between items-center shrink-0">
                      <h2 className="text-2xl font-black italic flex items-center gap-2"><Settings2 className="text-lime-400" /> 入侵配置 // CONFIG</h2>
                      <div className="flex gap-2">
                        <button 
                            onClick={() => { setIsCustomMode(!isCustomMode); soundManager.playUI('CONFIRM'); }}
                            className={`px-4 py-1 font-black border-2 border-white text-xs transition-all ${isCustomMode ? 'bg-orange-500 text-white' : 'bg-zinc-800 text-gray-300'}`}
                        >
                            {isCustomMode ? '>>> 自定义模式 ON' : '自定义模式 OFF'}
                        </button>
                        <button onClick={() => setActiveModal('NONE')} className="hover:text-red-500 font-mono font-bold">[ESC]</button>
                      </div>
                  </div>
                  
                  <div className="flex-1 flex flex-col md:flex-row overflow-hidden relative">
                      {!isCustomMode ? (
                          <>
                            <div className="flex-1 p-4 md:p-6 overflow-y-auto bg-gray-100 border-r-0 md:border-r-4 border-black">
                                <div className="flex justify-between items-center mb-4">
                                    <h3 className="font-black text-lg flex items-center gap-2"><Globe size={20} className="text-purple-600"/> 世界畸变 ({selectedAnomalyIds.filter(a => a !== 'ANOMALY_NONE').length}/3)</h3>
                                    <button onClick={handleRandomAnomalies} className="bg-purple-600 text-white px-2 py-1 font-black text-xs border-2 border-black hover:bg-purple-500 flex items-center gap-1"><Dices size={12} /> 随机</button>
                                </div>
                                <div className="grid grid-cols-1 gap-3">
                                    {RUN_ANOMALIES.map(anomaly => {
                                        const isSelected = selectedAnomalyIds.includes(anomaly.id);
                                        const isFull = selectedAnomalyIds.length >= 3 && !selectedAnomalyIds.includes('ANOMALY_NONE');
                                        const isDisabled = isFull && !isSelected && anomaly.id !== 'ANOMALY_NONE';
                                        return (
                                            <button key={anomaly.id} disabled={isDisabled} onClick={() => handleToggleAnomaly(anomaly.id)} className={`p-3 border-4 text-left transition-all relative overflow-hidden group flex flex-col gap-1 ${isSelected ? 'bg-white border-black shadow-[4px_4px_0_0_#000] z-10' : isDisabled ? 'bg-gray-300 border-transparent opacity-50 cursor-not-allowed' : 'bg-zinc-200 border-transparent opacity-80 hover:opacity-100 hover:bg-zinc-300'}`}>
                                                {isSelected && (<div className="absolute top-0 right-0 bg-black text-white px-2 py-0.5 text-[10px] font-black">ACTIVE</div>)}
                                                <div className="flex items-center gap-3">
                                                    <div className="p-1.5 rounded-full border-2 border-black bg-white" style={{ color: anomaly.color }}>{getAnomalyIcon(anomaly.icon, 16)}</div>
                                                    <div className="font-black text-base uppercase">{anomaly.name}</div>
                                                </div>
                                                <div className="text-xs text-gray-700 font-mono font-bold leading-tight pl-9">{anomaly.description}</div>
                                            </button>
                                        )
                                    })}
                                </div>
                            </div>
                            <div className="flex-1 p-4 md:p-6 overflow-y-auto bg-gray-50">
                                <h3 className="font-black text-lg mb-4 flex items-center gap-2"><Lock size={20} className="text-red-600"/> 安保协议 (Difficulty)</h3>
                                <div className="grid grid-cols-1 gap-2">
                                    {CHALLENGE_MODIFIERS.map(mod => {
                                        if (mod.id === 'CHALLENGE_BASELINE') return null; 
                                        const isActive = selectedModifiers.includes(mod.id);
                                        return (
                                            <button key={mod.id} onClick={() => handleToggleModifier(mod.id)} className={`flex items-start gap-3 p-3 border-2 transition-all text-left group ${isActive ? 'bg-white border-black shadow-[2px_2px_0px_0px_#000]' : 'bg-gray-200 border-transparent opacity-70 hover:opacity-100'}`}>
                                                <div className={`mt-0.5 shrink-0 ${isActive ? 'text-black' : 'text-gray-400'}`}>{isActive ? <CheckSquare size={18} strokeWidth={3} /> : <Square size={18} />}</div>
                                                <div>
                                                    <div className="font-black text-sm uppercase flex items-center gap-2">{mod.name} <span className="text-[10px] font-mono px-1 border border-black leading-none" style={{backgroundColor: mod.color}}>LV.{mod.tier}</span></div>
                                                    <div className="font-mono text-xs leading-tight text-gray-600 font-bold mt-1">{mod.description}</div>
                                                </div>
                                            </button>
                                        )
                                    })}
                                </div>
                            </div>
                          </>
                      ) : (
                          /* CUSTOM INTERFACE */
                          <div className="flex-1 p-6 md:p-12 overflow-y-auto bg-zinc-900 text-white animate-in slide-in-from-right duration-300">
                               <div className="max-w-2xl mx-auto space-y-12">
                                   <div className="flex items-center gap-4 border-b-4 border-orange-500 pb-2">
                                       <Sliders className="text-orange-500" size={32} />
                                       <h3 className="text-3xl font-black italic">参数自定义 // CUSTOM_OVERRIDE</h3>
                                   </div>

                                   {/* Level Jump */}
                                   <div className="space-y-4">
                                       <div className="flex items-center gap-2 text-xl font-black text-orange-400"><Map size={24}/> 关卡跳转</div>
                                       <div className="grid grid-cols-2 gap-8">
                                            <div className="space-y-2">
                                                <div className="flex justify-between font-mono text-sm"><span>层级 (TIER)</span><span className="text-orange-500">{customTier}</span></div>
                                                <input type="range" min="1" max="5" value={customTier} onChange={(e) => setCustomTier(parseInt(e.target.value))} className="w-full h-3 bg-zinc-700 rounded-lg appearance-none cursor-pointer accent-orange-500"/>
                                            </div>
                                            <div className="space-y-2">
                                                <div className="flex justify-between font-mono text-sm"><span>回合 (STAGE)</span><span className="text-orange-500">{customStage}</span></div>
                                                <input type="range" min="1" max="3" value={customStage} onChange={(e) => setCustomStage(parseInt(e.target.value))} className="w-full h-3 bg-zinc-700 rounded-lg appearance-none cursor-pointer accent-orange-500"/>
                                            </div>
                                       </div>
                                   </div>

                                   {/* Prices */}
                                   <div className="space-y-4">
                                       <div className="flex items-center gap-2 text-xl font-black text-cyan-400"><DollarSign size={24}/> 饰品价格调整</div>
                                       <div className="space-y-2">
                                            <div className="flex justify-between font-mono text-sm"><span>倍率 (PRICE_MULT)</span><span className="text-cyan-500">{Math.round(customPriceMult * 100)}%</span></div>
                                            <input type="range" min="0.5" max="3.0" step="0.1" value={customPriceMult} onChange={(e) => setCustomPriceMult(parseFloat(e.target.value))} className="w-full h-3 bg-zinc-700 rounded-lg appearance-none cursor-pointer accent-cyan-500"/>
                                            <div className="text-[10px] text-gray-500 italic">影响商店中所有物品的基础价格</div>
                                       </div>
                                   </div>

                                   {/* Difficulty */}
                                   <div className="space-y-4">
                                       <div className="flex items-center gap-2 text-xl font-black text-red-400"><Activity size={24}/> 关卡强度调整</div>
                                       <div className="space-y-2">
                                            <div className="flex justify-between font-mono text-sm"><span>生命倍率 (HP_MULT)</span><span className="text-red-500">{customHpMult.toFixed(1)}x</span></div>
                                            <input type="range" min="0.5" max="5.0" step="0.1" value={customHpMult} onChange={(e) => setCustomHpMult(parseFloat(e.target.value))} className="w-full h-3 bg-zinc-700 rounded-lg appearance-none cursor-pointer accent-red-500"/>
                                            <div className="text-[10px] text-gray-500 italic">影响所有砖块的初始生命值计算</div>
                                       </div>
                                   </div>
                               </div>
                          </div>
                      )}
                  </div>

                  <div className="p-4 bg-white border-t-4 border-black flex flex-col md:flex-row gap-4 shrink-0 items-center justify-between">
                      <div className="font-mono font-bold text-xs text-gray-500 hidden md:block">CONFIG_CHECKSUM: {isCustomMode ? 'CUSTOM_SET' : selectedModifiers.length + (selectedAnomalyIds.length > 0 && selectedAnomalyIds[0] !== 'ANOMALY_NONE' ? selectedAnomalyIds.length : 0)}</div>
                      <button onClick={handleStartWithConfig} className="w-full md:w-auto bg-lime-400 text-black px-12 py-3 font-black text-xl border-4 border-black hover:bg-lime-300 transition-all flex items-center justify-center gap-2 brutal-btn">确认并开始 <Play fill="black" size={20}/></button>
                  </div>
              </div>
          </div>
      )}

      {activeModal === 'SETTINGS' && (
          <div className="absolute inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4 modal-transition">
               <div className="bg-white border-4 border-black w-full max-w-md p-6 brutal-shadow flex flex-col gap-6">
                   <h2 className="text-3xl font-black italic">系统设置</h2>
                   <div className="space-y-4">
                       <div><div className="flex justify-between font-bold mb-1"><span className="flex items-center gap-2"><Volume2 size={16}/> 音乐 (BGM)</span><span>{globalData.settings?.bgmVolume}%</span></div><input type="range" min="0" max="100" value={globalData.settings?.bgmVolume || 40} onChange={(e) => updateSetting('bgmVolume', parseInt(e.target.value))} className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-black"/></div>
                       <div><div className="flex justify-between font-bold mb-1"><span className="flex items-center gap-2"><Activity size={16}/> 音效 (SFX)</span><span>{globalData.settings?.sfxVolume}%</span></div><input type="range" min="0" max="100" value={globalData.settings?.sfxVolume || 50} onChange={(e) => updateSetting('sfxVolume', parseInt(e.target.value))} className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-black"/></div>
                       <div><div className="flex justify-between font-bold mb-1"><span className="flex items-center gap-2"><Monitor size={16}/> 震动强度</span><span>{globalData.settings?.shakeIntensity}%</span></div><input type="range" min="0" max="200" value={globalData.settings?.shakeIntensity || 80} onChange={(e) => updateSetting('shakeIntensity', parseInt(e.target.value))} className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-black"/></div>
                       <div><div className="flex justify-between font-bold mb-1"><span className="flex items-center gap-2"><Monitor size={16}/> 目标帧率 (FPS)</span><span>{globalData.settings?.targetFPS || 60}</span></div><div className="flex gap-2">{[30, 60, 90].map(fps => (<button key={fps} onClick={() => updateSetting('targetFPS', fps)} className={`flex-1 py-2 font-black border-2 border-black ${globalData.settings?.targetFPS === fps ? 'bg-black text-white' : 'bg-gray-200 text-gray-500'}`}>{fps}</button>))}</div></div>
                   </div>
                   <button onClick={() => setActiveModal('NONE')} className="bg-black text-white h-12 font-black border-4 border-black hover:bg-white hover:text-black brutal-btn">保存并返回</button>
                   <div className="pt-4 border-t-2 border-gray-200"><button onClick={handleFullReset} className="w-full bg-red-600 text-white h-12 font-black border-4 border-black hover:bg-red-500 brutal-btn flex items-center justify-center gap-2"><Skull size={18} /> 重置所有数据</button><div className="text-center text-[10px] text-gray-500 mt-2 font-mono font-bold">WARNING: IRREVERSIBLE ACTION</div></div>
               </div>
          </div>
      )}

      {activeModal === 'UPGRADES' && (
          <div className="absolute inset-0 bg-black/90 z-50 flex flex-col items-center justify-center p-2 md:p-8 modal-transition">
              <div className="w-full max-w-6xl h-full flex flex-col bg-zinc-900 border-4 border-white overflow-hidden">
                  <div className="bg-black text-white p-4 border-b-4 border-white flex justify-between items-center">
                      <div className="flex items-center gap-4">
                          <h2 className="text-2xl md:text-3xl font-black italic text-purple-400 flex items-center gap-2"><Zap /> 全局强化</h2>
                          <div className="bg-purple-900 px-3 py-1 border border-purple-400 flex items-center gap-2 font-mono font-bold"><Gem size={16} /> {globalData.crystals} 水晶</div>
                      </div>
                      <button onClick={() => setActiveModal('NONE')} className="bg-white text-black px-4 py-1 font-black hover:bg-red-500 hover:text-white transition-colors">关闭</button>
                  </div>
                  <div className="flex-1 overflow-y-auto p-4 md:p-8 grid grid-cols-2 md:grid-cols-3 gap-2 md:gap-4">
                      {GLOBAL_UPGRADES_DATA.map(upgrade => {
                          const currentLevel = globalData.upgrades[upgrade.id] || 0;
                          const isMaxed = currentLevel >= upgrade.maxLevel;
                          const nextCost = isMaxed ? 0 : upgrade.costs[currentLevel];
                          const canAfford = globalData.crystals >= nextCost;
                          return (
                              <div key={upgrade.id} className="bg-zinc-800 border-2 md:border-4 border-black p-2 md:p-4 flex flex-col gap-2 md:gap-3 relative shadow-[2px_2px_0px_0px_#000] md:shadow-[4px_4px_0px_0px_#000]">
                                  <div className="flex flex-col md:flex-row justify-between items-start gap-1">
                                      <div className="text-white font-black text-xs md:text-lg leading-tight flex items-center gap-1">{getUpgradeIcon(upgrade.icon, "w-3 h-3 md:w-5 md:h-5 text-lime-400")}{upgrade.name}</div>
                                      <div className="flex gap-0.5 md:gap-1">{Array.from({length: upgrade.maxLevel}).map((_, i) => (<div key={i} className={`w-1.5 h-3 md:w-2 md:h-4 border border-black ${i < currentLevel ? 'bg-lime-400' : 'bg-gray-600'}`}></div>))}</div>
                                  </div>
                                  <div className="text-gray-400 text-[10px] md:text-sm font-bold min-h-[30px] md:min-h-[40px] leading-tight">{upgrade.description}</div>
                                  <button disabled={isMaxed || !canAfford} onClick={() => buyGlobalUpgrade(upgrade.id)} className={`mt-auto py-1 md:py-2 px-2 md:px-4 font-black border-2 border-black flex justify-between items-center transition-all text-xs md:text-base ${isMaxed ? 'bg-gray-500 text-gray-300 cursor-default' : canAfford ? 'bg-white hover:bg-lime-400 cursor-pointer brutal-btn' : 'bg-red-900 text-red-300 opacity-60 cursor-not-allowed'}`}>
                                      <span>{isMaxed ? '已满' : '升级'}</span>
                                      {!isMaxed && <span className="flex items-center gap-1 text-[10px] md:text-sm"><Gem size={10} className="md:w-3 md:h-3"/> {nextCost}</span>}
                                  </button>
                              </div>
                          )
                      })}
                  </div>
                  <div className="bg-black p-4 border-t-4 border-white flex justify-end"><button onClick={handleResetUpgrades} className="bg-red-600 text-white px-4 py-2 font-black border-2 border-white hover:bg-red-500 flex items-center gap-2"><RefreshCw size={16}/> 重置所有强化</button></div>
              </div>
          </div>
      )}
      {activeModal === 'ARCHIVES' && ( <ArchivesModal onClose={() => setActiveModal('NONE')} /> )}
    </div>
  );
};

export default MainMenu;
