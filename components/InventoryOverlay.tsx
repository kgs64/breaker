
import React, { useState, useEffect } from 'react';
import { DemoPlayerStats } from '../types';
import { TRINKET_REGISTRY } from '../entities/TrinketEntity';
import { ANOMALIES } from '../entities/AnomalyEntity';
import { MAX_TRINKETS, RARITY_COLORS } from '../constants';
import { X, Gift, Zap, Activity, Trash2, Lock, Info, Coins, AlertCircle, Ban } from 'lucide-react';
import { soundManager } from '../services/soundManager';

interface InventoryOverlayProps {
    stats: DemoPlayerStats;
    setStats: React.Dispatch<React.SetStateAction<DemoPlayerStats>>;
    onClose: () => void;
}

const InventoryOverlay: React.FC<InventoryOverlayProps> = ({ stats, setStats, onClose }) => {
    const [selectedTrinketId, setSelectedTrinketId] = useState<string | null>(null);
    const [isConfirmingSell, setIsConfirmingSell] = useState(false);

    // Reset confirmation state when selection changes
    useEffect(() => {
        setIsConfirmingSell(false);
    }, [selectedTrinketId]);

    const handleSellClick = (e: React.MouseEvent) => {
        e.preventDefault();
        e.stopPropagation();
        
        if (!selectedTrinketId) return;

        if (!isConfirmingSell) {
            setIsConfirmingSell(true);
            soundManager.playUI('CLICK');
        } else {
            performSell();
        }
    };

    const performSell = () => {
        const trinket = TRINKET_REGISTRY[selectedTrinketId!];
        if (!trinket) return;

        const sellPrice = Math.floor(trinket.price / 2);
        
        soundManager.playUI('CONFIRM');
        
        // --- SELL EFFECTS ---
        let slotPenalty = 0;
        let extraGold = 0;
        let extraMass = 0;
        let extraNextBaseCombo = 0;
        let extraNextScoreMult = 0;
        let extraPermaBaseCombo = 0;
        let extraDamageMult = 0;
        let ballPenalty = 0;

        // Revert Joker Card
        if (selectedTrinketId === 'joker_card') {
            slotPenalty = 3;
        }
        
        // Revert Garage Band (Slots only, items kept)
        if (selectedTrinketId === 'garage_band') {
            slotPenalty = 3;
        }

        // Revert Gravity Core
        if (selectedTrinketId === 'gravity_core') {
            extraMass = -1;
        }
        
        // Revert Crystal Tower
        if (selectedTrinketId === 'crystal_tower') {
            ballPenalty = 2;
        }

        // Bracelets
        if (selectedTrinketId === 'silver_bracelet') {
            extraGold = 6;
        } else if (selectedTrinketId === 'gold_bracelet') {
            extraGold = 10;
        } else if (selectedTrinketId === 'moon_bracelet') {
            extraNextBaseCombo = 40;
        } else if (selectedTrinketId === 'sun_bracelet') {
            // "Next turn total score doubles"
            // Set stats multiplier for next stage
            extraNextScoreMult = 2; // Assuming direct set to 2x for next stage, or additive? Logic in Engine will handle usage.
        } else if (selectedTrinketId === 'galaxy_bracelet') {
            extraGold = 500;
            extraPermaBaseCombo = 50;
            extraDamageMult = 0.5; // +50%
        }

        // Remove from stats -> Implicitly returns to shop pool (since shop filters by !owned)
        setStats(prev => ({
            ...prev,
            trinkets: prev.trinkets.filter(t => t !== selectedTrinketId),
            gold: prev.gold + sellPrice + extraGold,
            unlockedTrinketSlots: Math.max(0, prev.unlockedTrinketSlots - slotPenalty),
            ballMass: Math.max(0.1, prev.ballMass + extraMass),
            ballCount: Math.max(1, prev.ballCount - ballPenalty),
            nextStageBaseCombo: (prev.nextStageBaseCombo || 0) + extraNextBaseCombo,
            nextStageScoreMult: (prev.nextStageScoreMult || 1) + (extraNextScoreMult > 0 ? 1 : 0), // Additive 100% bonus or set
            permaBaseCombo: (prev.permaBaseCombo || 0) + extraPermaBaseCombo,
            globalDamageMult: (prev.globalDamageMult || 1.0) + extraDamageMult
        }));
        
        setSelectedTrinketId(null);
        setIsConfirmingSell(false);
    };

    const activeAnomaliesData = ANOMALIES.filter(a => stats.activeAnomalies?.includes(a.id));
    const selectedTrinket = selectedTrinketId ? TRINKET_REGISTRY[selectedTrinketId] : null;
    const isSelectedDisabled = selectedTrinketId ? stats.disabledTrinkets?.includes(selectedTrinketId) : false;
    
    // ANOMALY CHECK: Is this trinket perma-locked?
    const isPermaLocked = selectedTrinketId ? stats.permaLockedTrinkets?.includes(selectedTrinketId) : false;

    return (
        <div className="absolute inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-2 md:p-4" onClick={(e) => e.stopPropagation()}>
            <div className="w-full max-w-5xl bg-white border-4 border-black brutal-shadow flex flex-col max-h-[95vh] overflow-hidden">
                
                {/* Header */}
                <div className="bg-black text-white p-3 md:p-4 flex justify-between items-center shrink-0">
                    <h2 className="text-xl md:text-2xl font-black italic flex items-center gap-2">
                        <Activity className="text-lime-400" />
                        战术背包 // INVENTORY
                    </h2>
                    <button onClick={() => { soundManager.playUI('CLICK'); onClose(); }} className="hover:text-red-500 transition-colors">
                        <X size={28} />
                    </button>
                </div>

                <div className="p-4 md:p-6 overflow-y-auto custom-scrollbar bg-gray-50 flex-1 flex flex-col md:flex-row gap-6">
                    
                    {/* LEFT COLUMN: STATS & PERKS */}
                    <div className="flex flex-col gap-6 flex-1 min-w-[300px]">
                        {/* Stats Grid */}
                        <div className="bg-white border-4 border-black p-4">
                            <h3 className="font-black text-lg mb-4 bg-black text-white inline-block px-2">基础参数</h3>
                            <div className="grid grid-cols-2 gap-x-4 gap-y-2 font-mono text-sm">
                                <div className="flex justify-between border-b-2 border-gray-200">
                                    <span>HP</span>
                                    <span className="font-bold text-red-500">{stats.currentHealth}/{stats.maxHealth}</span>
                                </div>
                                <div className="flex justify-between border-b-2 border-gray-200">
                                    <span>GOLD</span>
                                    <span className="font-bold text-amber-500">${stats.gold}</span>
                                </div>
                                <div className="flex justify-between border-b-2 border-gray-200">
                                    <span>POWER</span>
                                    <span className="font-bold">{stats.paddlePower}</span>
                                </div>
                                <div className="flex justify-between border-b-2 border-gray-200">
                                    <span>MASS</span>
                                    <span className="font-bold">{stats.ballMass.toFixed(1)}</span>
                                </div>
                                <div className="flex justify-between border-b-2 border-gray-200">
                                    <span>SPEED</span>
                                    <span className="font-bold">{stats.ballSpeed.toFixed(1)}</span>
                                </div>
                                <div className="flex justify-between border-b-2 border-gray-200">
                                    <span>BALLS</span>
                                    <span className="font-bold">{stats.ballCount}</span>
                                </div>
                                {stats.activeFocusLevel > 0 && (
                                    <div className="flex justify-between border-b-2 border-gray-200 bg-amber-100 px-1 animate-pulse">
                                        <span>FOCUS LV</span>
                                        <span className="font-bold text-amber-600">{stats.activeFocusLevel}</span>
                                    </div>
                                )}
                            </div>
                        </div>

                        {/* Active Perks */}
                        <div className="bg-white border-4 border-black p-4">
                            <h3 className="font-black text-lg mb-4 bg-black text-white inline-block px-2">激活强化</h3>
                            <div className="flex flex-wrap gap-2">
                                {stats.perkKinetic && <span className="px-2 py-1 bg-cyan-100 border-2 border-black font-bold text-xs">动能弹珠</span>}
                                {stats.perkSplit && <span className="px-2 py-1 bg-blue-100 border-2 border-black font-bold text-xs">分裂弹珠</span>}
                                {stats.buffBlastLaunch && <span className="px-2 py-1 bg-orange-100 border-2 border-black font-bold text-xs">爆破装填</span>}
                                
                                {stats.massModFire > 0 && <span className="px-2 py-1 bg-red-100 border-2 border-black font-bold text-xs">炎核 LV{stats.massModFire}</span>}
                                {stats.massModIce > 0 && <span className="px-2 py-1 bg-cyan-100 border-2 border-black font-bold text-xs">冰核 LV{stats.massModIce}</span>}
                                {stats.massModVolt > 0 && <span className="px-2 py-1 bg-yellow-100 border-2 border-black font-bold text-xs">雷核 LV{stats.massModVolt}</span>}
                                {stats.massModPoison > 0 && <span className="px-2 py-1 bg-purple-100 border-2 border-black font-bold text-xs">毒核 LV{stats.massModPoison}</span>}
                                {stats.massModArcane > 0 && <span className="px-2 py-1 bg-fuchsia-100 border-2 border-black font-bold text-xs">奥核 LV{stats.massModArcane}</span>}

                                {!stats.perkKinetic && !stats.perkSplit && !stats.buffBlastLaunch && stats.massModFire === 0 && <span className="text-gray-400 italic text-sm">无</span>}
                            </div>
                        </div>

                         {/* Anomalies */}
                         <div className="bg-white border-4 border-black p-4">
                            <h3 className="font-black text-lg mb-4 bg-black text-white inline-block px-2">临时畸变</h3>
                            <div className="flex flex-col gap-2">
                                {activeAnomaliesData.map(a => (
                                    <div key={a.id} className="flex justify-between items-center text-sm border-b border-dashed border-gray-300 pb-1">
                                        <span className="font-bold flex items-center gap-1"><Zap size={12} className="text-purple-500"/> {a.name}</span>
                                        <span className="text-gray-500 text-xs truncate max-w-[150px]">{a.description}</span>
                                    </div>
                                ))}
                                {activeAnomaliesData.length === 0 && <span className="text-gray-400 italic text-sm">无异常反应</span>}
                            </div>
                        </div>
                    </div>

                    {/* RIGHT COLUMN: TRINKETS GRID & ACTION */}
                    <div className="flex flex-col flex-[1.5] h-full gap-4">
                        
                        {/* Grid Area */}
                        <div className="bg-white border-4 border-black p-4 flex-1 min-h-[300px]">
                            <div className="flex justify-between items-center mb-4">
                                <h3 className="font-black text-lg bg-black text-white inline-block px-2">
                                    饰品槽位 ({stats.trinkets.length}/{stats.unlockedTrinketSlots})
                                </h3>
                                <span className="text-xs font-mono text-gray-500">点击选中以操作</span>
                            </div>
                            
                            {/* 4x4 Grid for 16 slots */}
                            <div className="grid grid-cols-4 gap-2 md:gap-3">
                                {Array.from({ length: MAX_TRINKETS }).map((_, index) => {
                                    const isLocked = index >= stats.unlockedTrinketSlots;
                                    const trinketId = stats.trinkets[index];
                                    const trinket = trinketId ? TRINKET_REGISTRY[trinketId] : null;
                                    const isSelected = trinketId === selectedTrinketId;
                                    const isDisabled = trinketId ? stats.disabledTrinkets?.includes(trinketId) : false;
                                    const isPerma = trinketId ? stats.permaLockedTrinkets?.includes(trinketId) : false;
                                    
                                    // Focus Activation Logic
                                    const isFocusActive = !isDisabled && trinket && trinket.focusCost !== undefined && stats.activeFocusLevel >= (trinket.focusCost || 0) && stats.activeFocusLevel > 0;

                                    if (isLocked) {
                                        return (
                                            <div key={index} className="aspect-[4/3] border-4 border-gray-200 bg-gray-100 flex items-center justify-center shadow-inner">
                                                <Lock className="text-gray-300" size={16} />
                                            </div>
                                        );
                                    }

                                    return (
                                        <button 
                                            key={index}
                                            onClick={(e) => {
                                                e.stopPropagation();
                                                if (trinket) {
                                                    soundManager.playUI('CLICK');
                                                    setSelectedTrinketId(trinket.id);
                                                }
                                            }}
                                            className={`aspect-[4/3] border-4 relative flex flex-col items-center justify-center p-1 text-center transition-all overflow-hidden
                                            ${trinket ? 'bg-white cursor-pointer hover:-translate-y-1' : 'bg-gray-100 border-dashed border-gray-300 cursor-default'}
                                            ${isSelected ? 'border-lime-500 ring-2 ring-lime-400 ring-offset-2 z-10' : 'border-black'}
                                            ${!trinket ? '' : 'brutal-shadow-sm'}
                                            ${isFocusActive ? 'animate-pulse ring-2 ring-amber-400 border-amber-500' : ''}
                                            ${isDisabled ? 'opacity-70 bg-gray-200 border-red-500' : ''}
                                            `}
                                            style={{ borderColor: isSelected ? undefined : (isFocusActive ? '#fbbf24' : (isDisabled ? '#ef4444' : (trinket ? RARITY_COLORS[trinket.rarity] : undefined))) }}
                                        >
                                            {trinket ? (
                                                <>
                                                    <Gift className={`mb-1 w-5 h-5 md:w-8 md:h-8 ${isFocusActive ? 'text-amber-500' : (isDisabled ? 'text-gray-400' : '')}`} />
                                                    <div className={`font-black text-[9px] md:text-xs uppercase leading-tight line-clamp-1 w-full ${isDisabled ? 'text-gray-500 line-through decoration-2 decoration-red-500' : ''}`}>
                                                        {trinket.name}
                                                    </div>
                                                    
                                                    {/* Rarity Tag */}
                                                    <div className="absolute top-0 right-0 w-3 h-3 border-b-2 border-l-2 border-black" style={{ backgroundColor: isDisabled ? '#52525b' : RARITY_COLORS[trinket.rarity] }}></div>
                                                    
                                                    {/* Perma Lock Badge */}
                                                    {isPerma && (
                                                        <div className="absolute bottom-0 left-0 bg-purple-500 text-white p-0.5">
                                                            <Lock size={8} />
                                                        </div>
                                                    )}
                                                    
                                                    {/* Focus Active Badge */}
                                                    {isFocusActive && (
                                                        <div className="absolute top-0 left-0 bg-amber-400 text-black text-[8px] font-black px-1 leading-none">ACTIVE</div>
                                                    )}
                                                    
                                                    {/* Disabled Badge */}
                                                    {isDisabled && (
                                                        <div className="absolute inset-0 flex items-center justify-center bg-black/10">
                                                            <Ban className="text-red-600 opacity-80" size={32} />
                                                        </div>
                                                    )}
                                                </>
                                            ) : (
                                                <span className="text-gray-400 font-mono text-[10px]">EMPTY</span>
                                            )}
                                        </button>
                                    );
                                })}
                            </div>
                        </div>

                        {/* Detail / Action Panel */}
                        <div className="bg-zinc-800 text-white border-4 border-black p-4 h-[160px] flex gap-4 shrink-0 shadow-[4px_4px_0px_0px_rgba(0,0,0,1)]">
                             {selectedTrinket ? (
                                 <>
                                     <div className="flex-1 flex flex-col justify-center">
                                         <div className="flex items-center gap-2 mb-1">
                                             <div className="w-3 h-3 border border-white" style={{ backgroundColor: RARITY_COLORS[selectedTrinket.rarity] }}></div>
                                             <span className="text-lime-400 font-mono text-xs">{selectedTrinket.rarity}</span>
                                             {selectedTrinket.focusCost !== undefined && (
                                                 <span className="text-amber-400 font-mono text-xs border border-amber-400 px-1">FOCUS {selectedTrinket.focusCost === 0 ? 'X' : selectedTrinket.focusCost}</span>
                                             )}
                                             {isSelectedDisabled && (
                                                 <span className="text-red-500 font-black text-xs bg-black px-1 border border-red-500 animate-pulse">DISABLED</span>
                                             )}
                                             {isPermaLocked && (
                                                 <span className="text-purple-400 font-black text-xs bg-purple-900 px-1 border border-purple-500">LOCKED</span>
                                             )}
                                         </div>
                                         <h3 className={`text-2xl font-black italic uppercase leading-none mb-2 ${isSelectedDisabled ? 'text-gray-500 line-through' : ''}`}>{selectedTrinket.name}</h3>
                                         <p className="text-sm text-gray-300 font-medium leading-tight">{selectedTrinket.description}</p>
                                     </div>
                                     
                                     <div className="flex flex-col justify-center gap-2 w-36 md:w-44 shrink-0 border-l-2 border-white/20 pl-4">
                                         <div className="text-center">
                                             <div className="text-xs text-gray-500 uppercase font-black">回收价格</div>
                                             <div className="text-2xl font-black text-amber-400 flex items-center justify-center gap-1">
                                                 <Coins size={20}/> {Math.floor(selectedTrinket.price / 2)}
                                             </div>
                                         </div>
                                         
                                         {isPermaLocked ? (
                                             <div className="bg-gray-700 text-gray-400 font-black text-sm py-2 px-4 border-2 border-gray-600 flex items-center justify-center gap-1 cursor-not-allowed">
                                                 <Lock size={16} /> 不可出售
                                             </div>
                                         ) : isConfirmingSell ? (
                                             <button 
                                                onClick={handleSellClick}
                                                className="bg-amber-400 text-black font-black text-sm py-2 px-4 border-2 border-white hover:bg-amber-300 animate-pulse flex items-center justify-center gap-1"
                                             >
                                                 <AlertCircle size={16} /> 确认?
                                             </button>
                                         ) : (
                                             <button 
                                                onClick={handleSellClick}
                                                className="bg-red-500 text-white font-black text-sm py-2 px-4 border-2 border-white hover:bg-red-400 active:translate-y-1 transition-all flex items-center justify-center gap-2"
                                             >
                                                 <Trash2 size={16} /> 出售
                                             </button>
                                         )}
                                     </div>
                                 </>
                             ) : (
                                 <div className="w-full h-full flex flex-col items-center justify-center text-gray-500">
                                     <Info size={32} className="mb-2 opacity-50"/>
                                     <p className="font-mono text-sm font-bold">选择上方饰品以查看详情或出售</p>
                                 </div>
                             )}
                        </div>

                    </div>

                </div>
            </div>
        </div>
    );
};

export default InventoryOverlay;
