
import React, { useState } from 'react';
import { 
    BookOpen, X, Box, Zap, Cpu, Shield, Sword, Heart, 
    Target, Bot, Bug, Flame, Snowflake, FlaskConical, 
    ChevronRight, Fingerprint, ScanLine, Share2, Terminal
} from 'lucide-react';
import { SURVIVOR_BRICK_DATA, SURVIVOR_SYSTEM_DATA } from '../SurvivorCompendiumData';
import { SURVIVOR_UPGRADES } from '../upgrades/SurvivorUpgradeData';
import { IS_MOBILE } from '../../../constants';
import { SurvivorUpgrade } from '../SurvivorTypes';

type Category = 'BRICKS' | 'TALENTS' | 'MECHANICS';

interface SurvivorDatabaseProps {
    onClose: () => void;
}

const SurvivorDatabase: React.FC<SurvivorDatabaseProps> = ({ onClose }) => {
    const [activeCategory, setActiveCategory] = useState<Category>('BRICKS');
    const [selectedItem, setSelectedItem] = useState<any | null>(null);
    const [activeTreeId, setActiveTreeId] = useState<string>('BALL');

    const TALENT_TREES = [
        { id: 'BALL', name: '弹道工程', icon: Target, root: 'INERTIAL_DRIVE', branches: ['POWER_ACCUM', 'EMPOWER_STAR'], ult: 'FINAL_SINGULARITY', color: 'bg-orange-400', rootMax: 3 },
        { id: 'ARMOR', name: '拦截协议', icon: Shield, root: 'DYNAMIC_CACHE', branches: ['SPIKE_MODULE', 'ENERGY_RECYCLE'], ult: 'LIVING_ARMOR', color: 'bg-blue-400', rootMax: 3 },
        { id: 'SWARM', name: '虫群意识', icon: Bug, root: 'HIVE_HEART', branches: ['SWARM_HATCH', 'SWARM_DRAIN', 'SWARM_GUARD'], ult: 'SURVIVAL_FITTEST', color: 'bg-lime-400', rootMax: 1 },
        { id: 'SENTRY', name: '哨兵防御', icon: Bot, root: 'SENTRY_MODULE', branches: ['EXTENDED_MAG', 'PIERCING_LASER', 'NANO_REPAIR'], ult: 'ORBITAL_STRIKE', color: 'bg-cyan-400', rootMax: 1 },
        { id: 'FLESH', name: '血肉代价', icon: Heart, root: 'ADRENALINE', branches: ['PAIN_ECHO', 'BLOOD_THIRST'], ult: 'REAPERS_GAMBIT', color: 'bg-red-400', rootMax: 3 },
        { id: 'PYRO', name: '烈火焚天', icon: Flame, root: 'PYRO_ELEMENT', branches: ['FLASH_STRIKE', 'CORE_IMPACT', 'FIRE_BARRIER'], ult: 'SUNS_HEART', color: 'bg-orange-600', rootMax: 1 },
        { id: 'ICE', name: '寒冰纪元', icon: Snowflake, root: 'ICE_ELEMENT', branches: ['FLASH_FREEZE', 'ICE_SHATTER', 'ICE_LANCE'], ult: 'BLIZZARD', color: 'bg-sky-400', rootMax: 1 },
        { id: 'VOLT', name: '雷霆超载', icon: Zap, root: 'VOLT_ELEMENT', branches: ['CHAIN_LIGHTNING', 'KINETIC_OVERLOAD', 'TESLA_COIL'], ult: 'MJOLNIR', color: 'bg-yellow-400', rootMax: 1 },
        { id: 'POISON', name: '剧毒腐蚀', icon: FlaskConical, root: 'POISON_ELEMENT', branches: ['DEEP_ROT', 'VIRAL_OUTBREAK', 'ALCHEMY_TRANSMUTE'], ult: 'BIOHAZARD', color: 'bg-purple-400', rootMax: 1 }
    ];

    const currentTree = TALENT_TREES.find(t => t.id === activeTreeId);

    // Common Detail Panel Component
    const DetailPanel = ({ item, onClose, className }: { item: any, onClose: () => void, className?: string }) => (
        <div className={`bg-white border-t-[6px] md:border-[6px] border-black p-5 md:p-8 shadow-[0_-10px_40px_rgba(0,0,0,0.2)] md:shadow-none md:h-full overflow-y-auto relative ${className}`}>
            {/* Decorative Tape */}
            <div className="absolute -top-3 left-1/2 -translate-x-1/2 w-24 h-6 bg-yellow-300/80 border border-yellow-500/50 rotate-2 shadow-sm md:hidden"></div>

            <button onClick={onClose} className="absolute top-2 right-2 md:top-4 md:right-4 bg-red-500 text-white border-4 border-black p-1 hover:rotate-90 transition-transform shadow-sm md:shadow-[4px_4px_0_0_#000] z-10">
                <X size={20} strokeWidth={3}/>
            </button>
            
            <div className="flex items-center gap-4 mb-5 border-b-4 border-black pb-4 pt-4 md:pt-0">
                <div className={`p-3 border-4 border-black shadow-[4px_4px_0_0_#000] bg-white shrink-0 ${item.rarity === 'GOLD' ? 'ring-4 ring-yellow-400' : ''}`}>
                    {item.icon && <item.icon size={36} strokeWidth={2} />}
                </div>
                <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                        <span className={`text-[10px] font-black uppercase px-2 py-0.5 border-2 border-black
                            ${item.rarity === 'GOLD' ? 'bg-yellow-400 text-black' : 
                              item.rarity === 'BLUE' ? 'bg-cyan-300 text-black' : 'bg-zinc-100 text-zinc-600'}`}>
                            {item.rarity} TIER
                        </span>
                        {item.id && <span className="text-[10px] font-mono text-zinc-400 truncate hidden md:inline">ID_{item.id.substring(0,6)}</span>}
                    </div>
                    <h5 className="text-2xl md:text-3xl font-black italic uppercase leading-none break-words">{item.name}</h5>
                </div>
            </div>
            
            <div className="bg-zinc-100 p-4 border-2 border-black font-bold text-base md:text-lg leading-snug text-zinc-800 italic relative overflow-hidden mb-4">
                <div className="absolute top-0 right-0 p-1 opacity-10"><Terminal size={64}/></div>
                {item.description}
            </div>
            
            {/* Stats/Tags for Bricks/Systems */}
            {item.stats && (
                <div className="grid grid-cols-2 gap-2 mb-4">
                    {Object.entries(item.stats).map(([k, v]) => (
                        <div key={k} className="bg-white border-2 border-black p-2">
                            <div className="text-[10px] text-zinc-500 font-black uppercase">{k}</div>
                            <div className="font-black italic">{v as any}</div>
                        </div>
                    ))}
                </div>
            )}

            <div className="flex justify-between items-center text-[10px] font-black uppercase text-zinc-400 mt-auto">
                <div className="flex gap-2">
                    <span className="flex items-center gap-1"><Share2 size={12}/> NET_V2</span>
                    <span className="flex items-center gap-1"><Fingerprint size={12}/> VERIFIED</span>
                </div>
                <div className="animate-pulse text-lime-600">● ONLINE</div>
            </div>
        </div>
    );

    return (
        <div className="absolute inset-0 bg-white pattern-grid flex flex-col overflow-hidden z-[60] page-transition">
            {/* Header: Fixed Height */}
            <div className="bg-black text-white p-3 md:p-6 flex justify-between items-center border-b-[6px] md:border-b-[8px] border-black shrink-0 relative overflow-hidden">
                <div className="absolute top-0 right-20 bottom-0 w-32 bg-red-600 skew-x-12 opacity-50 pointer-events-none"></div>
                <div className="flex items-center gap-2 md:gap-4 relative z-10">
                    <div className="bg-lime-400 text-black p-1 md:p-2 border-2 border-white rotate-3">
                        <BookOpen size={IS_MOBILE ? 20 : 32} />
                    </div>
                    <div>
                        <h2 className="text-xl md:text-5xl font-black italic uppercase tracking-tighter leading-none">杂志 // ZINE</h2>
                        <div className="text-[8px] md:text-xs font-mono text-zinc-400 tracking-widest hidden md:block">UNDERGROUND_DATABASE_V.0.9</div>
                    </div>
                </div>
                <button onClick={onClose} className="bg-white text-black px-4 py-1 md:px-6 md:py-2 border-4 border-black hover:bg-red-500 hover:text-white transition-all font-black italic flex items-center gap-2 relative z-10 hover:-translate-y-1 active:translate-y-0 brutal-shadow-sm">
                    <X size={20} /> <span className="hidden md:inline uppercase">CLOSE</span>
                </button>
            </div>

            {/* Main Tabs: Scrollable on mobile */}
            <div className="flex bg-zinc-100 border-b-[4px] border-black shrink-0 overflow-x-auto scrollbar-hide">
                {[
                    { id: 'BRICKS', name: '暴徒', sub: 'HOSTILES', icon: Box, color: 'bg-red-500' },
                    { id: 'TALENTS', name: '基因', sub: 'MUTATION', icon: Zap, color: 'bg-yellow-400' },
                    { id: 'MECHANICS', name: '机制', sub: 'SYSTEM', icon: Cpu, color: 'bg-blue-500' },
                ].map(tab => (
                    <button 
                        key={tab.id}
                        onClick={() => { setActiveCategory(tab.id as Category); setSelectedItem(null); }}
                        className={`flex-1 min-w-[100px] py-3 md:py-5 font-black text-sm md:text-2xl flex flex-col md:flex-row items-center justify-center gap-1 md:gap-3 border-r-4 border-black transition-all uppercase italic relative overflow-hidden group
                        ${activeCategory === tab.id ? `${tab.color} text-black` : 'bg-white text-zinc-400 hover:bg-zinc-50'}`}
                    >
                        {activeCategory === tab.id && <div className="absolute inset-0 bg-white/10 pattern-grid opacity-20 pointer-events-none"></div>}
                        <tab.icon size={IS_MOBILE ? 20 : 28} className={activeCategory === tab.id ? 'animate-bounce' : 'grayscale group-hover:grayscale-0'} />
                        <div className="flex flex-col items-center md:items-start leading-none">
                            <span>{tab.name}</span>
                            <span className="text-[8px] md:text-[10px] font-mono opacity-60 hidden md:block">{tab.sub}</span>
                        </div>
                    </button>
                ))}
            </div>

            {/* Content Area: Crucial flex-1 min-h-0 for scroll containment */}
            <div className="flex-1 flex flex-col md:flex-row overflow-hidden min-h-0 bg-zinc-50 relative">
                
                {/* --- Category: BRICKS --- */}
                {activeCategory === 'BRICKS' && (
                    <div className="w-full h-full flex flex-col md:flex-row overflow-hidden">
                        {/* List */}
                        <div className="w-full md:w-1/3 h-[40%] md:h-full border-b-4 md:border-b-0 md:border-r-4 border-black overflow-y-auto p-2 md:p-4 bg-white custom-scrollbar">
                            <div className="bg-black text-white text-[10px] md:text-xs font-black px-2 py-1 mb-4 inline-block uppercase italic -rotate-1">CLASSIFIED_HOSTILES</div>
                            <div className="grid grid-cols-1 gap-2">
                                {SURVIVOR_BRICK_DATA.map(brick => (
                                    <button 
                                        key={brick.id}
                                        onClick={() => setSelectedItem(brick)}
                                        className={`p-3 md:p-4 border-4 border-black flex items-center gap-3 md:gap-4 transition-all text-left brutal-shadow-sm group
                                        ${selectedItem?.id === brick.id ? 'bg-red-500 text-white translate-x-1' : 'bg-zinc-100 text-black hover:bg-white'}`}
                                    >
                                        <div className="w-10 h-10 md:w-12 md:h-12 border-4 border-black shrink-0 shadow-[2px_2px_0_0_#000]" style={{ backgroundColor: brick.color }}></div>
                                        <div className="flex-1 min-w-0">
                                            <div className="font-black text-sm md:text-lg uppercase italic leading-none truncate">{brick.name.split('//')[0]}</div>
                                            <div className="text-[10px] md:text-xs font-mono opacity-60 truncate">{brick.name.split('//')[1]}</div>
                                        </div>
                                        <ChevronRight className={`opacity-30 group-hover:opacity-100 transition-opacity ${selectedItem?.id === brick.id ? 'text-white' : 'text-black'}`} size={16} />
                                    </button>
                                ))}
                            </div>
                        </div>
                        
                        {/* Detail */}
                        <div className="flex-1 h-[60%] md:h-full overflow-y-auto p-4 md:p-12 pattern-cross bg-zinc-50 relative">
                            {selectedItem ? (
                                <div className="max-w-2xl mx-auto rotate-1 animate-in slide-in-from-bottom-4 duration-300 relative brutal-shadow">
                                    <DetailPanel item={selectedItem} onClose={() => setSelectedItem(null)} />
                                </div>
                            ) : (
                                <div className="h-full flex flex-col items-center justify-center text-zinc-300 italic font-black">
                                    <Target size={64} className="mb-4 opacity-20" />
                                    <div className="text-2xl md:text-4xl text-center">SELECT TARGET<br/>DATA ENTRY</div>
                                </div>
                            )}
                        </div>
                    </div>
                )}

                {/* --- Category: TALENTS --- */}
                {activeCategory === 'TALENTS' && (
                    <div className="w-full h-full flex flex-col md:flex-row overflow-hidden bg-yellow-50">
                        {/* Tree Selector: Horizontal Scroll on Mobile */}
                        <div className="w-full md:w-64 h-auto md:h-full border-b-4 md:border-b-0 md:border-r-4 border-black bg-white overflow-x-auto md:overflow-y-auto p-2 md:p-4 shrink-0 custom-scrollbar z-20 shadow-lg">
                            <div className="hidden md:block bg-black text-white text-[10px] font-black px-2 py-1 mb-4 italic uppercase">MUTATION_MAP_v2.0</div>
                            <div className="flex md:flex-col gap-2 min-w-max md:min-w-0">
                                {TALENT_TREES.map(tree => (
                                    <button 
                                        key={tree.id}
                                        onClick={() => { setActiveTreeId(tree.id); setSelectedItem(null); }}
                                        className={`w-auto md:w-full p-2 md:p-4 flex items-center gap-2 md:gap-3 border-4 transition-all text-left brutal-shadow-sm group
                                        ${activeTreeId === tree.id ? `${tree.color} text-black border-black scale-105` : 'bg-white text-zinc-400 border-zinc-200 hover:border-black'}`}
                                    >
                                        <div className="bg-white/50 p-1 border-2 border-black rounded-full group-hover:rotate-12 transition-transform">
                                            <tree.icon size={IS_MOBILE ? 16 : 20} strokeWidth={2.5} />
                                        </div>
                                        <span className="font-black text-xs md:text-base uppercase italic whitespace-nowrap">{tree.name}</span>
                                    </button>
                                ))}
                            </div>
                        </div>

                        {/* Tree Visualization (Flexible Middle) */}
                        <div className="flex-1 overflow-auto p-4 md:p-12 relative min-h-0 pattern-grid scroll-smooth" style={{ backgroundColor: '#fef9c3', backgroundSize: '24px 24px' }}>
                            {currentTree && (
                                <div className="min-w-[320px] flex flex-col items-center gap-0 py-8 pb-[400px] md:pb-12">
                                    <h4 className="text-4xl md:text-8xl font-black italic text-white uppercase brutal-text-stroke tracking-tighter text-center select-none opacity-80 mb-8">
                                        {currentTree.name}
                                    </h4>
                                    
                                    {/* Root Node */}
                                    <div className="relative z-10 flex flex-col items-center">
                                        <TalentNode id={currentTree.root} onSelect={setSelectedItem} selected={selectedItem?.id === currentTree.root} maxLevel={currentTree.rootMax} />
                                    </div>

                                    {/* Root -> Branch Connector */}
                                    {currentTree.branches.length > 0 && (
                                        <div className="w-1 md:w-2 h-8 md:h-16 bg-black"></div>
                                    )}

                                    {/* Branch Container */}
                                    <div className="flex justify-center items-start">
                                        {currentTree.branches.map((branchId, index) => {
                                            const isFirst = index === 0;
                                            const isLast = index === currentTree.branches.length - 1;
                                            const count = currentTree.branches.length;

                                            return (
                                                <div key={branchId} className="flex flex-col items-center">
                                                    {/* Top Connector Area */}
                                                    <div className="h-8 md:h-12 w-full flex relative">
                                                        {count > 1 && (
                                                            <>
                                                                <div className={`flex-1 border-t-4 md:border-t-[6px] border-black ${isFirst ? 'invisible' : ''}`}></div>
                                                                <div className={`flex-1 border-t-4 md:border-t-[6px] border-black ${isLast ? 'invisible' : ''}`}></div>
                                                            </>
                                                        )}
                                                        <div className="absolute inset-0 flex justify-center">
                                                            <div className="w-1 md:w-2 h-full bg-black"></div>
                                                        </div>
                                                    </div>

                                                    {/* Node with increased Spacing */}
                                                    <div className="px-6 md:px-16 py-2 relative z-10">
                                                        <TalentNode id={branchId} onSelect={setSelectedItem} selected={selectedItem?.id === branchId} maxLevel={3} />
                                                    </div>

                                                    {/* Bottom Connector Area */}
                                                    <div className="h-8 md:h-12 w-full flex relative">
                                                        {count > 1 && (
                                                            <>
                                                                <div className={`flex-1 border-b-4 md:border-b-[6px] border-black ${isFirst ? 'invisible' : ''}`}></div>
                                                                <div className={`flex-1 border-b-4 md:border-b-[6px] border-black ${isLast ? 'invisible' : ''}`}></div>
                                                            </>
                                                        )}
                                                        <div className="absolute inset-0 flex justify-center">
                                                            <div className="w-1 md:w-2 h-full bg-black"></div>
                                                        </div>
                                                    </div>
                                                </div>
                                            );
                                        })}
                                    </div>

                                    {/* Branch -> Ult Connector */}
                                    <div className="w-1 md:w-2 h-8 md:h-16 bg-black -mt-1 relative z-0"></div>

                                    {/* Ultimate Node */}
                                    <div className="z-10">
                                        <TalentNode id={currentTree.ult} onSelect={setSelectedItem} selected={selectedItem?.id === currentTree.ult} isUlt maxLevel={1} />
                                    </div>
                                    
                                    {/* Background Decor */}
                                    <div className={`absolute inset-0 opacity-10 pointer-events-none ${currentTree.color} mix-blend-multiply`}></div>
                                </div>
                            )}
                        </div>

                        {/* Desktop Side Panel / Mobile Drawer */}
                        {selectedItem && (
                            <>
                                {/* Desktop: Side Column */}
                                <div className="hidden md:block w-[400px] border-l-4 border-black shrink-0 relative bg-white transition-all duration-300 ease-in-out">
                                    <DetailPanel item={selectedItem} onClose={() => setSelectedItem(null)} className="h-full" />
                                </div>

                                {/* Mobile: Overlay Drawer (Bottom Sheet) */}
                                <div className="md:hidden fixed inset-x-0 bottom-0 z-[70] animate-in slide-in-from-bottom-full duration-300">
                                    <DetailPanel item={selectedItem} onClose={() => setSelectedItem(null)} />
                                </div>
                            </>
                        )}
                    </div>
                )}

                {/* --- Category: MECHANICS --- */}
                {activeCategory === 'MECHANICS' && (
                    <div className="w-full h-full overflow-y-auto p-4 md:p-12 bg-white pattern-grid">
                        <div className="max-w-5xl mx-auto">
                            <div className="bg-blue-600 text-white text-3xl md:text-6xl font-black italic uppercase border-4 border-black p-4 md:p-6 brutal-shadow mb-8 md:mb-12 rotate-[-1deg] inline-block">
                                系统架构 // ARCHITECTURE
                            </div>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-8 pb-10">
                                {SURVIVOR_SYSTEM_DATA.map(mech => (
                                    <div key={mech.id} className="bg-white border-4 border-black p-5 md:p-6 brutal-shadow hover:-translate-y-1 transition-transform group">
                                        <div className="flex items-center gap-3 mb-4 border-b-2 border-black pb-2">
                                            <div className="bg-blue-400 text-black p-2 border-2 border-black group-hover:rotate-12 transition-transform">
                                                <Cpu size={24} />
                                            </div>
                                            <h4 className="text-xl md:text-2xl font-black uppercase italic leading-none">{mech.name}</h4>
                                        </div>
                                        <p className="text-zinc-600 font-bold italic mb-6 leading-tight text-sm md:text-base">{mech.description}</p>
                                        <div className="space-y-2 bg-zinc-50 p-2 border-2 border-zinc-200">
                                            {mech.stats && Object.entries(mech.stats).map(([k, v]) => (
                                                <div key={k} className="flex justify-between items-start text-[10px] md:text-xs font-black border-b border-dashed border-zinc-300 last:border-0 pb-1 last:pb-0">
                                                    <span className="text-zinc-400 uppercase tracking-tighter shrink-0">{k}</span>
                                                    <span className="text-blue-600 text-right font-mono">{v as any}</span>
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};

const TalentNode = ({ id, onSelect, selected, isUlt, maxLevel }: { id: string, onSelect: (u: SurvivorUpgrade) => void, selected: boolean, isUlt?: boolean, maxLevel?: number }) => {
    const upgrade = SURVIVOR_UPGRADES.find(u => u.id === id);
    if (!upgrade) return null;

    return (
        <button 
            onClick={() => onSelect(upgrade)}
            className={`
                relative flex flex-col items-center justify-center transition-all duration-200 group
                ${isUlt ? 'w-20 h-20 md:w-32 md:h-32' : 'w-14 h-14 md:w-20 md:h-20'}
                ${selected ? 'z-20 scale-110' : 'z-10 hover:scale-105'}
            `}
        >
            {/* The Box */}
            <div className={`
                absolute inset-0 border-[3px] md:border-4 flex items-center justify-center shadow-[4px_4px_0_0_rgba(0,0,0,1)]
                ${selected 
                    ? (isUlt ? 'bg-yellow-400 border-black animate-pulse' : 'bg-lime-400 border-black') 
                    : (isUlt ? 'bg-white border-yellow-500 text-yellow-600' : 'bg-white border-black text-black')}
            `}>
                <upgrade.icon size={IS_MOBILE ? (isUlt ? 28 : 20) : (isUlt ? 48 : 28)} strokeWidth={selected ? 3 : 2} />
            </div>

            {/* Max Level Indicator (Left Side) */}
            {maxLevel && maxLevel > 0 && (
                <div className={`
                    absolute -left-2 top-1/2 -translate-y-1/2 -translate-x-full px-1.5 py-0.5 
                    bg-black text-white border-2 border-white font-mono text-[9px] md:text-[10px] font-bold 
                    shadow-[2px_2px_0_0_rgba(0,0,0,0.5)] rotate-[-6deg]
                `}>
                    MAX {maxLevel}
                </div>
            )}

            {/* Label (Always Visible when Selected, otherwise hover) */}
            <div className={`
                absolute -bottom-10 left-1/2 -translate-x-1/2 whitespace-nowrap px-2 py-1 
                border-2 border-black text-[9px] md:text-[10px] font-black uppercase italic bg-white transition-all z-50
                ${selected ? 'opacity-100 scale-110 shadow-[2px_2px_0_0_#000]' : 'opacity-0 group-hover:opacity-100 translate-y-1 group-hover:translate-y-0'}
            `}>
                {upgrade.name}
            </div>

            {/* Ult Badge */}
            {isUlt && (
                <div className="absolute -top-2 -left-2 bg-red-600 text-white px-1.5 py-0.5 font-mono text-[8px] md:text-[10px] border-2 border-black -rotate-6 font-black shadow-sm">
                    ULT
                </div>
            )}
        </button>
    );
}

export default SurvivorDatabase;
