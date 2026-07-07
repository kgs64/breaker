
import React from 'react';
import { Network, Zap, Recycle, X } from 'lucide-react';
import { SurvivorStats, SurvivorUpgrade } from '../SurvivorTypes';

interface LevelUpProps {
    choices: SurvivorUpgrade[];
    stats: SurvivorStats;
    onSelect: (u: SurvivorUpgrade) => void;
    onRecycle?: () => void; // New Prop
    onOpenTalents: () => void;
    onClose: () => void;
}

const SurvivorLevelUp: React.FC<LevelUpProps> = ({ choices, stats, onSelect, onRecycle, onOpenTalents, onClose }) => {
    const categoryColors: any = { 
        'BALL_TALENT': 'bg-blue-500', 
        'INVASION_PROTOCOL': 'bg-purple-500', 
        'HARDWARE': 'bg-orange-500', 
        'CORE': 'bg-yellow-500', 
        'INVASION': 'bg-lime-500' 
    };

    // Calculate Recycle XP (30% of current max)
    const recycleAmount = Math.floor(stats.nextLevelXp * 0.3);

    return (
        <div className="absolute inset-0 z-50 bg-black/95 flex items-center justify-center p-4">
            <div className="w-full h-full max-w-6xl bg-white border-[8px] border-black flex flex-col overflow-hidden rotate-[-0.5deg] brutal-shadow">
                <div className="p-6 bg-black flex justify-between items-center border-b-8 border-black">
                    <h2 className="text-4xl md:text-6xl font-black italic text-yellow-400 uppercase brutal-text-stroke">基因突变</h2>
                    <div className="flex gap-2 md:gap-4">
                        {onRecycle && (
                            <button 
                                onClick={onRecycle}
                                className="bg-zinc-700 text-zinc-300 px-4 py-2 border-4 border-zinc-500 font-black text-sm md:text-base italic hover:bg-zinc-600 hover:text-white flex items-center gap-2 group transition-all"
                                title={`跳过本次选择，获得 ${recycleAmount} 经验值`}
                            >
                                <Recycle size={18} className="group-hover:rotate-180 transition-transform" /> 
                                <span className="hidden md:inline">回收 (+{recycleAmount} XP)</span>
                            </button>
                        )}
                        <button onClick={onOpenTalents} className="bg-blue-500 text-white px-4 md:px-6 py-2 md:py-3 border-4 border-white font-black text-base md:text-xl italic hover:bg-blue-400 flex items-center gap-2">
                            <Network size={20} /> <span className="hidden md:inline">基因图谱</span>
                        </button>
                        <button onClick={onClose} className="bg-red-500 text-white px-4 md:px-6 py-2 md:py-3 border-4 border-white font-black text-base md:text-xl italic hover:bg-red-400 flex items-center gap-2">
                            <X size={20} /> <span className="hidden md:inline">保留点数</span>
                        </button>
                    </div>
                </div>
                <div className="flex-1 grid grid-cols-1 md:grid-cols-2 gap-8 p-8 overflow-y-auto pattern-grid" style={{ backgroundSize: '30px 30px' }}>
                    {choices.map((choice, idx) => {
                        const currentLvl = stats.talentLevels[choice.id] || 0;
                        const isNew = currentLvl === 0;
                        
                        return (
                            <button key={idx} onClick={() => onSelect(choice)} className="bg-white border-4 border-black p-6 text-left hover:bg-yellow-50 brutal-shadow transition-all group flex flex-col gap-4">
                                <div className="flex justify-between items-center">
                                    <div className={`${categoryColors[choice.category] || 'bg-black'} text-white px-2 py-1 font-mono text-[10px] font-black uppercase italic tracking-tighter`}>{choice.category}</div>
                                    <div className={`px-2 py-1 text-xs font-black ${isNew ? 'bg-lime-500 text-black' : 'bg-red-500 text-white'}`}>
                                        {isNew ? 'GET! NEW SKILL' : `LV.${currentLvl} → LV.${currentLvl + 1}`}
                                    </div>
                                </div>
                                <div className="flex items-center gap-4">
                                    <div className="p-3 border-4 border-black bg-white group-hover:bg-yellow-400 transition-colors"><choice.icon size={40} /></div>
                                    <h3 className="text-3xl font-black italic uppercase leading-none">{choice.name}</h3>
                                </div>
                                <p className="text-xl font-bold text-zinc-600 italic leading-tight">{choice.description}</p>
                                <div className="mt-auto pt-2 border-t-2 border-black/10 text-[10px] font-black text-zinc-400 uppercase italic">Mutation DNA Code: {choice.id.slice(0,8)}</div>
                            </button>
                        );
                    })}
                </div>
            </div>
        </div>
    );
};

export default SurvivorLevelUp;
