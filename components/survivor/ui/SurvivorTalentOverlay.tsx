import React, { useState } from 'react';
import { 
    X, Target, Shield, Bug, Bot, Heart, Flame, Snowflake, Zap, FlaskConical, 
    Network, Terminal, Info, LayoutGrid, ChevronDown
} from 'lucide-react';
import { SurvivorStats } from '../SurvivorTypes';
import { SURVIVOR_UPGRADES } from '../upgrades/SurvivorUpgradeData';
import { IS_MOBILE } from '../../../constants';

interface SurvivorTalentOverlayProps {
    stats: SurvivorStats;
    onClose: () => void;
}

const SurvivorTalentOverlay: React.FC<SurvivorTalentOverlayProps> = ({ stats, onClose }) => {
    const [activeTreeId, setActiveTreeId] = useState<string>('BALL');
    const [selectedId, setSelectedId] = useState<string | null>(null);

    const TALENT_TREES = [
        { id: 'BALL', name: '弹道工程', icon: Target, root: 'INERTIAL_DRIVE', branches: ['POWER_ACCUM', 'EMPOWER_STAR'], ult: 'FINAL_SINGULARITY', color: 'bg-orange-400', rootMax: 3 },
        { id: 'ARMOR', name: '拦截协议', icon: Shield, root: 'DYNAMIC_CACHE', branches: ['SPIKE_MODULE', 'ENERGY_RECYCLE'], ult: 'LIVING_ARMOR', color: 'bg-blue-400', rootMax: 3 },
        { id: 'SWARM', name: '虫群意识', icon: Bug, root: 'HIVE_HEART', branches: ['SWARM_HATCH', 'SWARM_DRAIN', 'SWARM_GUARD'], ult: 'SURVIVAL_FITTEST', color: 'bg-lime-400', rootMax: 1 },
        { id: 'SENTRY', name: '哨兵防御', icon: Bot, root: 'SENTRY_MODULE', branches: ['EXTENDED_MAG', 'PIERCING_LASER', 'NANO_REPAIR'], ult: 'ORBITAL_STRIKE', color: 'bg-cyan-400', rootMax: 1 },
        { id: 'FLESH', name: '血肉代价', icon: Heart, root: 'ADRENALINE', branches: ['PAIN_ECHO', 'BLOOD_THIRST'], ult: 'REAPERS_GAMBIT', color: 'bg-red-400', rootMax: 3 },
        { id: 'XP', name: '数据增殖', icon: LayoutGrid, root: 'CACHE_MODULE', branches: ['DATA_MINING', 'EXP_ACCUM'], ult: 'CRAZY_MUTATION', color: 'bg-lime-500', rootMax: 3 },
        { id: 'PYRO', name: '烈火焚天', icon: Flame, root: 'PYRO_ELEMENT', branches: ['FLASH_STRIKE', 'CORE_IMPACT', 'FIRE_BARRIER'], ult: 'SUNS_HEART', color: 'bg-orange-600', rootMax: 1 },
        { id: 'ICE', name: '寒冰纪元', icon: Snowflake, root: 'ICE_ELEMENT', branches: ['FLASH_FREEZE', 'ICE_SHATTER', 'ICE_LANCE'], ult: 'BLIZZARD', color: 'bg-sky-400', rootMax: 1 },
        { id: 'VOLT', name: '雷霆超载', icon: Zap, root: 'VOLT_ELEMENT', branches: ['CHAIN_LIGHTNING', 'KINETIC_OVERLOAD', 'TESLA_COIL'], ult: 'MJOLNIR', color: 'bg-yellow-400', rootMax: 1 },
        { id: 'POISON', name: '剧毒腐蚀', icon: FlaskConical, root: 'POISON_ELEMENT', branches: ['DEEP_ROT', 'VIRAL_OUTBREAK', 'ALCHEMY_TRANSMUTE'], ult: 'BIOHAZARD', color: 'bg-purple-400', rootMax: 1 }
    ];

    const currentTree = TALENT_TREES.find(t => t.id === activeTreeId);
    const selectedUpgrade = selectedId ? SURVIVOR_UPGRADES.find(u => u.id === selectedId) : null;

    const TalentNode = ({ id, isUlt, maxLevel }: { id: string, isUlt?: boolean, maxLevel: number }) => {
        const upgrade = SURVIVOR_UPGRADES.find(u => u.id === id);
        if (!upgrade) return null;
        
        const currentLvl = stats.talentLevels[id] || 0;
        const isSelected = selectedId === id;
        const isActive = currentLvl > 0;

        return (
            <button 
                onClick={() => setSelectedId(id)}
                className={`
                    relative flex flex-col items-center justify-center transition-all duration-200
                    ${isUlt ? 'w-20 h-20 md:w-28 md:h-28' : 'w-16 h-16 md:w-20 md:h-20'}
                    ${isSelected ? 'scale-110 z-20' : 'hover:scale-105 z-10'}
                `}
            >
                <div className={`
                    absolute inset-0 border-4 flex items-center justify-center brutal-shadow-sm
                    ${!isActive ? 'bg-zinc-200 border-zinc-400 text-zinc-400' : 
                      isSelected ? 'bg-lime-400 border-black text-black' : 
                      'bg-white border-black text-black'}
                `}>
                    <upgrade.icon size={IS_MOBILE ? 24 : 32} strokeWidth={isSelected ? 3 : 2} />
                </div>

                {/* Level Fraction Tag */}
                <div className={`
                    absolute -top-3 -right-3 px-2 py-0.5 border-2 border-black font-black text-[10px] md:text-xs italic
                    ${currentLvl >= maxLevel ? 'bg-yellow-400 text-black' : 
                      isActive ? 'bg-lime-500 text-white' : 'bg-zinc-400 text-white'}
                `}>
                    {currentLvl >= maxLevel ? 'MAX' : `${currentLvl}/${maxLevel}`}
                </div>

                {isSelected && (
                    <div className="absolute -bottom-10 whitespace-nowrap bg-black text-lime-400 text-[10px] font-black px-2 py-0.5 italic border border-lime-400">
                        TARGETING...
                    </div>
                )}
            </button>
        );
    };

    return (
        <div className="absolute inset-0 bg-white flex flex-col overflow-hidden z-[110]">
            {/* Header */}
            <div className="bg-black text-white p-4 md:p-6 flex justify-between items-center border-b-8 border-black shrink-0 relative overflow-hidden">
                <div className="absolute top-0 right-10 bottom-0 w-32 bg-lime-400/20 skew-x-12"></div>
                <div className="flex items-center gap-3 relative z-10">
                    <div className="bg-lime-400 text-black p-2 border-2 border-white rotate-2">
                        <Network size={32} />
                    </div>
                    <div>
                        <h2 className="text-2xl md:text-5xl font-black italic uppercase tracking-tighter leading-none">基因图谱 // GENE_MAP</h2>
                        <div className="text-[10px] md:text-xs font-mono text-zinc-500">REALTIME_PROGRESS_ANALYSIS</div>
                    </div>
                </div>
                <button onClick={onClose} className="bg-white text-black px-6 py-2 border-4 border-black hover:bg-red-500 hover:text-white transition-all font-black italic relative z-10 brutal-shadow-sm">
                    返回战场
                </button>
            </div>

            <div className="flex-1 flex flex-col md:flex-row min-h-0 relative">
                {/* Left Tree Selection */}
                <div className="w-full md:w-72 border-b-4 md:border-b-0 md:border-r-8 border-black bg-zinc-100 overflow-x-auto md:overflow-y-auto p-2 md:p-4 shrink-0 custom-scrollbar z-10 shadow-md md:shadow-none">
                    <div className="flex md:flex-col gap-2">
                        {TALENT_TREES.map(tree => {
                            const isActive = Object.keys(stats.talentLevels)
                                .filter(id => id === tree.root || tree.branches.includes(id) || id === tree.ult)
                                .some(id => stats.talentLevels[id] > 0);

                            return (
                                <button 
                                    key={tree.id}
                                    onClick={() => { setActiveTreeId(tree.id); setSelectedId(null); }}
                                    className={`p-3 md:p-4 border-4 transition-all text-left brutal-shadow-sm flex items-center gap-3
                                    ${activeTreeId === tree.id ? `${tree.color} border-black translate-x-1` : 
                                      isActive ? 'bg-white border-zinc-400 text-black' : 'bg-zinc-200 border-zinc-300 text-zinc-400 opacity-70'}`}
                                >
                                    <div className="bg-white p-1 border-2 border-black rounded-full shrink-0">
                                        <tree.icon size={20} />
                                    </div>
                                    <span className="font-black text-sm md:text-lg uppercase italic leading-none">{tree.name}</span>
                                </button>
                            );
                        })}
                    </div>
                </div>

                {/* Center Tree View */}
                <div className="flex-1 bg-white pattern-grid relative overflow-auto p-4 md:p-12 min-h-0 flex flex-col items-center">
                    {currentTree && (
                        <div className="relative flex flex-col items-center py-12 md:py-20 min-w-[320px]">
                            {/* Root Node */}
                            <TalentNode id={currentTree.root} maxLevel={currentTree.rootMax} />

                            {/* Root to Branches link */}
                            <div className="h-12 md:h-20 w-2 bg-black"></div>

                            {/* Branches */}
                            <div className="flex items-start justify-center gap-8 md:gap-16">
                                {currentTree.branches.map((branchId, idx) => (
                                    <div key={branchId} className="flex flex-col items-center">
                                        {currentTree.branches.length > 1 && (
                                            <div className="w-full flex">
                                                <div className={`flex-1 border-t-4 border-black ${idx === 0 ? 'invisible' : ''}`}></div>
                                                <div className={`flex-1 border-t-4 border-black ${idx === currentTree.branches.length - 1 ? 'invisible' : ''}`}></div>
                                            </div>
                                        )}
                                        <div className="w-2 h-8 bg-black"></div>
                                        <TalentNode id={branchId} maxLevel={3} />
                                        <div className="w-2 h-8 bg-black"></div>
                                        {currentTree.branches.length > 1 && (
                                            <div className="w-full flex">
                                                <div className={`flex-1 border-b-4 border-black ${idx === 0 ? 'invisible' : ''}`}></div>
                                                <div className={`flex-1 border-b-4 border-black ${idx === currentTree.branches.length - 1 ? 'invisible' : ''}`}></div>
                                            </div>
                                        )}
                                    </div>
                                ))}
                            </div>

                            {/* Branches to Ult link */}
                            <div className="h-12 md:h-20 w-2 bg-black -mt-1"></div>

                            {/* Ultimate */}
                            <TalentNode id={currentTree.ult} isUlt maxLevel={1} />

                            {/* Tree Header Text Overlay */}
                            <div className="absolute inset-0 flex items-center justify-center pointer-events-none opacity-[0.03] select-none">
                                <h3 className="text-[12rem] font-black italic rotate-[-10deg] whitespace-nowrap">{currentTree.name}</h3>
                            </div>
                        </div>
                    )}
                    {/* Padding for Mobile Detail Drawer */}
                    <div className="h-48 md:hidden shrink-0"></div>
                </div>

                {/* Right Detail Panel - Desktop or Mobile Drawer */}
                {selectedUpgrade ? (
                    <div className={`
                        z-50 shrink-0 flex flex-col gap-4 overflow-y-auto transition-all duration-300
                        ${IS_MOBILE 
                            ? 'fixed inset-x-0 bottom-0 bg-zinc-900 border-t-8 border-black text-white p-6 max-h-[45vh] shadow-[0_-10px_30px_rgba(0,0,0,0.5)] animate-in slide-in-from-bottom-full' 
                            : 'w-96 border-l-8 border-black bg-zinc-900 text-white p-6 h-full'}
                    `}>
                        <div className="flex items-center justify-between mb-4 md:mb-6">
                            <div className="flex items-center gap-3">
                                <div className="p-3 md:p-4 bg-white text-black border-4 border-lime-400 rotate-3">
                                    <selectedUpgrade.icon size={IS_MOBILE ? 32 : 48} />
                                </div>
                                <div>
                                    <div className="text-[10px] font-black bg-lime-400 text-black px-2 py-0.5 inline-block mb-1 italic">ENCODING_INFO</div>
                                    <h3 className="text-xl md:text-3xl font-black italic uppercase leading-none">{selectedUpgrade.name}</h3>
                                </div>
                            </div>
                            <button 
                                onClick={() => setSelectedId(null)}
                                className="bg-red-500 text-white p-2 border-2 border-white hover:bg-red-600 transition-colors brutal-shadow-sm"
                                aria-label="关闭详情"
                            >
                                <X size={20} strokeWidth={3} />
                            </button>
                        </div>
                        
                        <div className="bg-white/5 p-4 md:p-5 border-l-4 border-lime-400 mb-6">
                            <p className="text-base md:text-lg font-bold italic leading-tight text-zinc-300">
                                {selectedUpgrade.description}
                            </p>
                        </div>

                        <div className="grid grid-cols-2 gap-3 mb-6">
                            <div className="bg-black border-2 border-white/10 p-3">
                                <div className="text-[10px] text-zinc-500 font-black uppercase tracking-widest">Protocol</div>
                                <div className="font-black italic text-sm text-lime-400">{selectedUpgrade.category}</div>
                            </div>
                            <div className="bg-black border-2 border-white/10 p-3">
                                <div className="text-[10px] text-zinc-500 font-black uppercase tracking-widest">Growth</div>
                                <div className="font-black italic text-sm text-yellow-400">
                                    LV. {stats.talentLevels[selectedUpgrade.id] || 0}
                                </div>
                            </div>
                        </div>

                        <div className="mt-auto p-4 bg-zinc-800 border-2 border-dashed border-zinc-700 font-mono text-[10px] text-zinc-500 leading-relaxed">
                            <div className="flex items-center gap-2"><Terminal size={12}/> EXECUTION_TRACE: SUCCESS</div>
                            <div className="flex items-center gap-2"><Network size={12}/> NODE_ID: {selectedUpgrade.id}</div>
                            <div className="mt-2 text-lime-500/50">SYSTEM_STABLE // NO_MUTATION_ERRORS_DETECTED</div>
                        </div>
                        
                        {/* Mobile handle hint */}
                        {IS_MOBILE && (
                            <div className="flex justify-center mt-2 opacity-30">
                                <ChevronDown size={24} />
                            </div>
                        )}
                    </div>
                ) : !IS_MOBILE && (
                    <div className="w-96 border-l-8 border-black bg-zinc-900 text-white p-6 shrink-0 flex flex-col items-center justify-center text-zinc-700 italic font-black">
                        <Info size={64} className="mb-4 opacity-10" />
                        <div className="text-2xl text-center uppercase tracking-widest leading-tight">
                            SELECT_NODE<br/>TO_EXTRACT_DATA
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};

export default SurvivorTalentOverlay;