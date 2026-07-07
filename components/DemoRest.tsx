
import React, { useState } from 'react';
import { DemoPlayerStats, Trinket } from '../types';
import { Shield, Dumbbell, Lock, RefreshCw, ArrowRight, X, Zap, ArrowLeftRight, Check } from 'lucide-react';
import { soundManager } from '../services/soundManager';
import { TRINKET_REGISTRY } from '../entities/TrinketEntity';
import { RARITY_COLORS, TAG_TRANSLATIONS } from '../constants';

interface DemoRestProps {
  stats: DemoPlayerStats;
  setStats: React.Dispatch<React.SetStateAction<DemoPlayerStats>>;
  onExit: (action?: 'ARMOR' | 'TRAIN', statsOverride?: DemoPlayerStats) => void;
}

const RARITY_VALUE: Record<string, number> = {
    'COMMON': 1,
    'RARE': 2,
    'EPIC': 3,
    'LEGENDARY': 4,
    'HIDDEN': 0
};

const RECYCLE_COST = 5;

const DemoRest: React.FC<DemoRestProps> = ({ stats, setStats, onExit }) => {
  const [view, setView] = useState<'MENU' | 'RECYCLER'>('MENU');
  
  // Recycler State
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [options, setOptions] = useState<Trinket[]>([]);
  const [confirmingOptionId, setConfirmingOptionId] = useState<string | null>(null);

  const handleRest = (action: 'ARMOR' | 'TRAIN') => {
      soundManager.playUI('CONFIRM');
      onExit(action);
  };

  const handleOpenRecycler = () => {
      soundManager.playUI('CLICK');
      setView('RECYCLER');
      setSelectedId(null);
      setOptions([]);
      setConfirmingOptionId(null);
  };

  const handleSelectInput = (id: string) => {
      if (selectedId === id) return;
      
      soundManager.playUI('CLICK');
      setSelectedId(id);
      setConfirmingOptionId(null); // Reset confirmation

      // Generate Options
      const input = TRINKET_REGISTRY[id];
      if (!input) return;
      
      const inputRank = RARITY_VALUE[input.rarity];
      const inputTags = input.tags || [];
      
      const pool = Object.values(TRINKET_REGISTRY).filter(t => {
          if (t.id === id) return false;
          if (stats.trinkets.includes(t.id)) return false; // No duplicates
          if (t.rarity === 'HIDDEN') return false;
          
          const rank = RARITY_VALUE[t.rarity];
          if (rank > inputRank) return false; // Must be lower or equal rarity
          
          const hasTag = t.tags?.some(tag => inputTags.includes(tag));
          return hasTag;
      });
      
      // Shuffle and pick 2
      const shuffled = pool.sort(() => 0.5 - Math.random());
      setOptions(shuffled.slice(0, 2));
  };

  const handleSelectOption = (t: Trinket) => {
      if (confirmingOptionId === t.id) {
          // Check Cost
          if (stats.gold < RECYCLE_COST) {
              soundManager.playUI('ERROR');
              alert("金币不足！需要 $5");
              return;
          }

          // Perform Swap
          soundManager.playPowerup();
          
          // Construct updated stats locally to avoid race condition with advanceLevel
          const newStats = {
              ...stats,
              gold: stats.gold - RECYCLE_COST,
              trinkets: stats.trinkets.map(existing => existing === selectedId ? t.id : existing)
          };
          
          onExit(undefined, newStats); // Pass override to next stage logic
      } else {
          soundManager.playUI('CLICK');
          setConfirmingOptionId(t.id);
      }
  };

  const TrinketCard = ({ trinket, isSelected, onClick, isConfirming, compact = false }: { trinket: Trinket, isSelected?: boolean, onClick: () => void, isConfirming?: boolean, compact?: boolean }) => (
      <button 
          onClick={onClick}
          className={`border-4 p-2 md:p-3 relative flex flex-col gap-1 md:gap-2 transition-all text-left w-full h-full
          ${isSelected ? 'bg-black text-white border-lime-400 scale-105 z-10 shadow-lg' : 'bg-white text-black border-black hover:bg-gray-50'}`}
      >
          <div className="flex justify-between items-start w-full">
              <div className={`font-black uppercase leading-tight line-clamp-1 ${compact ? 'text-xs' : 'text-sm md:text-base'}`}>{trinket.name}</div>
              <div className="w-2 h-2 md:w-3 md:h-3 border border-current shrink-0" style={{ backgroundColor: RARITY_COLORS[trinket.rarity] }}></div>
          </div>
          <div className={`font-mono font-medium leading-tight line-clamp-2 ${compact ? 'text-[10px]' : 'text-xs'} ${isSelected ? 'text-gray-300' : 'text-gray-600'}`}>
              {trinket.description}
          </div>
          {!compact && (
              <div className="mt-auto flex flex-wrap gap-1">
                  {trinket.tags?.slice(0, 3).map(tag => (
                      <span key={tag} className={`text-[9px] px-1 font-black border ${isSelected ? 'border-white/30 text-lime-400' : 'border-black/10 text-gray-500'}`}>
                          {TAG_TRANSLATIONS[tag] || tag}
                      </span>
                  ))}
              </div>
          )}
          {isConfirming && (
              <div className={`absolute inset-0 flex flex-col items-center justify-center font-black text-sm md:text-lg animate-pulse backdrop-blur-sm p-1 text-center leading-tight
                  ${stats.gold >= RECYCLE_COST ? 'bg-lime-400/95 text-black' : 'bg-red-500/95 text-white'}`}>
                  {stats.gold >= RECYCLE_COST ? (
                      <>
                        <span>支付 ${RECYCLE_COST}</span>
                        <span className="text-xs">确认置换</span>
                      </>
                  ) : (
                      <span>金币不足</span>
                  )}
              </div>
          )}
      </button>
  );

  return (
    <div className="absolute inset-0 bg-purple-600 pattern-cross flex flex-col items-center justify-center text-white p-2 md:p-8">
        
        {view === 'MENU' ? (
            <div className="w-full max-w-4xl flex flex-col items-center">
                <h2 className="text-3xl md:text-6xl font-black mb-6 md:mb-8 brutal-text-stroke bg-white text-black px-4 md:px-6 py-2 transform -rotate-2 shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] md:shadow-[8px_8px_0px_0px_rgba(0,0,0,1)]">
                    安全屋 // SAFE ZONE
                </h2>
                
                <div className="grid grid-cols-2 gap-3 md:gap-6 w-full">
                    {/* Armor Option */}
                    <button 
                        onClick={() => handleRest('ARMOR')}
                        className="bg-white text-black border-4 border-black brutal-shadow flex flex-col items-center justify-center p-4 md:p-8 hover:bg-cyan-300 transition-all hover:-translate-y-2 group h-[160px] md:h-[250px]"
                    >
                        <div className="transform group-hover:scale-110 transition-transform bg-black text-white p-3 md:p-4 rounded-full mb-2 md:mb-4">
                            <Shield className="w-6 h-6 md:w-12 md:h-12" />
                        </div>
                        <h3 className="text-lg md:text-2xl font-black uppercase mb-1">装甲维护</h3>
                        <div className="text-xs md:text-sm font-mono font-bold text-gray-600 mb-2">+3 永久护甲</div>
                        <div className="bg-black text-white px-2 py-1 font-mono font-bold text-[10px] md:text-xs">当前: {stats.armor}</div>
                    </button>

                    {/* Train Option */}
                    <button 
                        onClick={() => handleRest('TRAIN')}
                        className="bg-white text-black border-4 border-black brutal-shadow flex flex-col items-center justify-center p-4 md:p-8 hover:bg-orange-300 transition-all hover:-translate-y-2 group h-[160px] md:h-[250px]"
                    >
                        <div className="transform group-hover:scale-110 transition-transform bg-black text-white p-3 md:p-4 rounded-full mb-2 md:mb-4">
                            <Dumbbell className="w-6 h-6 md:w-12 md:h-12" />
                        </div>
                        <h3 className="text-lg md:text-2xl font-black uppercase mb-1">力量特训</h3>
                        <div className="text-xs md:text-sm font-mono font-bold text-gray-600 mb-2">+10 永久力量</div>
                        <div className="bg-black text-white px-2 py-1 font-mono font-bold text-[10px] md:text-xs">当前: {stats.paddlePower}</div>
                    </button>

                    {/* Trinket Recycler */}
                    <button 
                        onClick={handleOpenRecycler}
                        className="bg-white text-black border-4 border-black brutal-shadow flex flex-col items-center justify-center p-4 md:p-8 hover:bg-lime-300 transition-all hover:-translate-y-2 group h-[120px] md:h-[200px]"
                    >
                        <div className="transform group-hover:scale-110 transition-transform bg-black text-white p-2 md:p-4 rounded-full mb-2">
                            <RefreshCw className="w-5 h-5 md:w-8 md:h-8" />
                        </div>
                        <h3 className="text-base md:text-xl font-black uppercase mb-1">饰品替换器</h3>
                        <div className="text-[10px] md:text-xs font-mono font-bold text-gray-600 text-center px-2 md:px-4">
                            置换同类饰品<br/>
                            <span className="opacity-75">费用: $5 / 次</span>
                        </div>
                    </button>

                    {/* Locked Slot 2 */}
                    <div className="bg-zinc-800 border-4 border-black/50 flex flex-col items-center justify-center p-4 h-[120px] md:h-[200px] opacity-60">
                        <Lock size={24} className="text-gray-500 mb-2 md:mb-2 md:w-8 md:h-8"/>
                        <span className="font-black text-gray-500 uppercase text-sm md:text-base">未解锁设施</span>
                        <span className="text-[10px] md:text-xs font-mono text-gray-600">施工中</span>
                    </div>
                </div>

                <div className="mt-6 md:mt-8 text-center opacity-70 font-mono font-bold bg-black/20 px-4 py-2 rounded text-xs md:text-base">
                    &gt;&gt;&gt; 选择一项行动以继续 &gt;&gt;&gt;
                </div>
            </div>
        ) : (
            <div className="w-full max-w-5xl h-full flex flex-col bg-zinc-900 border-4 border-white p-2 md:p-4 overflow-hidden">
                {/* RECYCLER UI HEADER */}
                <div className="flex justify-between items-center mb-2 md:mb-6 border-b-2 border-white/20 pb-2 md:pb-4 shrink-0">
                    <h2 className="text-xl md:text-4xl font-black italic flex items-center gap-2 md:gap-3 text-white">
                        <RefreshCw className="text-lime-400 w-5 h-5 md:w-8 md:h-8" />
                        饰品置换协议 <span className="text-sm md:text-lg text-amber-400 not-italic ml-4 font-mono">持有金币: ${stats.gold}</span>
                    </h2>
                    <button onClick={() => setView('MENU')} className="bg-white text-black px-3 py-1 md:px-4 font-black hover:bg-gray-200 flex items-center gap-1 md:gap-2 text-xs md:text-base">
                        <X size={14} className="md:w-4 md:h-4"/> 取消
                    </button>
                </div>

                <div className="flex-1 flex flex-col md:flex-row gap-2 md:gap-8 overflow-hidden">
                    
                    {/* LEFT: INVENTORY */}
                    <div className="flex-1 flex flex-col min-h-0 bg-black/20 p-1 md:p-0">
                        <h3 className="text-lime-400 font-bold font-mono mb-2 uppercase tracking-widest text-xs md:text-sm pl-1">Input // 投入物品</h3>
                        <div className="flex-1 overflow-y-auto border-2 border-white/20 p-2 custom-scrollbar bg-black/40">
                            <div className="grid grid-cols-2 gap-2">
                                {stats.trinkets.map(tid => {
                                    const t = TRINKET_REGISTRY[tid];
                                    if (!t) return null;
                                    return (
                                        <div key={t.id} className="h-20 md:h-28">
                                            <TrinketCard 
                                                trinket={t} 
                                                isSelected={selectedId === t.id} 
                                                onClick={() => handleSelectInput(t.id)}
                                                compact={window.innerWidth < 768}
                                            />
                                        </div>
                                    );
                                })}
                                {stats.trinkets.length === 0 && (
                                    <div className="col-span-2 text-center text-gray-500 py-10 font-bold text-sm">背包为空</div>
                                )}
                            </div>
                        </div>
                    </div>

                    {/* CENTER: ARROW */}
                    <div className="flex items-center justify-center py-1 md:py-0 shrink-0">
                        <div className="bg-white text-black p-1 md:p-2 rounded-full animate-pulse shadow-[0_0_10px_rgba(255,255,255,0.5)]">
                            <ArrowLeftRight className="md:rotate-0 rotate-90 w-4 h-4 md:w-6 md:h-6" />
                        </div>
                    </div>

                    {/* RIGHT: OUTPUT */}
                    <div className="flex-1 flex flex-col min-h-0 bg-black/20 p-1 md:p-0">
                        <h3 className="text-lime-400 font-bold font-mono mb-2 uppercase tracking-widest text-xs md:text-sm pl-1">Output // 检索结果 ($5)</h3>
                        <div className="flex-1 bg-black/50 border-2 border-white/20 p-2 md:p-4 flex flex-col items-center justify-center gap-2 md:gap-4 relative overflow-y-auto">
                            {!selectedId ? (
                                <div className="text-gray-500 font-mono text-xs md:text-sm text-center">
                                    <div className="mb-2 opacity-50"><Zap size={32} className="mx-auto md:w-12 md:h-12"/></div>
                                    等待输入...<br/>请选择左侧饰品
                                </div>
                            ) : options.length > 0 ? (
                                <div className="w-full flex flex-col gap-2 md:gap-4">
                                    <div className="text-[10px] md:text-xs text-lime-400 font-mono text-center mb-1">检测到匹配关键词协议</div>
                                    {options.map(t => (
                                        <div key={t.id} className="flex-1 min-h-[80px] md:min-h-[120px]">
                                            <TrinketCard 
                                                trinket={t} 
                                                onClick={() => handleSelectOption(t)} 
                                                isConfirming={confirmingOptionId === t.id}
                                                compact={window.innerWidth < 768}
                                            />
                                        </div>
                                    ))}
                                </div>
                            ) : (
                                <div className="text-red-500 font-mono text-center font-bold">
                                    <div className="mb-2 opacity-80"><X size={32} className="mx-auto md:w-12 md:h-12"/></div>
                                    无匹配结果<br/>
                                    <span className="text-[10px] md:text-xs text-gray-400">未找到符合条件的同类低阶饰品</span>
                                </div>
                            )}
                        </div>
                    </div>

                </div>
            </div>
        )}
    </div>
  );
};

export default DemoRest;
