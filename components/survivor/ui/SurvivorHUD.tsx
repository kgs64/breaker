
import React from 'react';
import { Shield, Pause, Play, ShieldAlert } from 'lucide-react';
import { SurvivorStats } from '../SurvivorTypes';

interface SurvivorHUDProps {
    stats: SurvivorStats;
    isPaused: boolean;
    onTogglePause: () => void;
    onToggleStats: () => void;
}

const SurvivorHUD: React.FC<SurvivorHUDProps> = ({ stats, isPaused, onTogglePause, onToggleStats }) => {
    return (
        <div className="absolute top-0 left-0 w-full p-2 md:p-4 z-20 flex justify-between items-start pointer-events-none">
            <div className="flex flex-col gap-2 items-start pointer-events-auto">
                <button onClick={onTogglePause} className="bg-white text-black p-2 border-4 border-black shadow-[4px_4px_0_0_#000] hover:bg-yellow-400 transition-colors">
                    {isPaused ? <Play size={24} /> : <Pause size={24} />}
                </button>
                <div className="bg-black border-4 border-black px-4 py-2 text-white font-mono shadow-[4px_4px_0_0_#000] rotate-1">
                    <div className="text-[10px] text-zinc-400 font-black leading-none mb-1 uppercase tracking-tighter">RIOT_TIME</div>
                    <div className="text-xl md:text-3xl font-black leading-none italic">{Math.floor(stats.timeAlive / 60)}:{(stats.timeAlive % 60).toString().padStart(2, '0')}</div>
                </div>
            </div>
            <div className="flex flex-col items-end gap-3 pointer-events-auto">
                <div className="flex items-center gap-3">
                    {/* TEMPORARY ARMOR COUNTER (Linked to Barrier Tree) */}
                    <div className={`px-3 py-2 font-black border-4 border-black flex items-center gap-2 shadow-[4px_4px_0_0_#000] transition-all rotate-[1deg]
                        ${stats.tempArmor > 0 ? 'bg-blue-500 text-white animate-pulse' : 'bg-zinc-200 text-zinc-400 opacity-50'}`}>
                        <ShieldAlert size={18} />
                        <span className="text-lg md:text-xl font-mono">ARMOR: {stats.tempArmor}/5</span>
                    </div>

                    <div className="bg-red-500 text-white px-4 py-2 font-black border-4 border-black flex items-center gap-2 shadow-[4px_4px_0_0_#000] text-xl rotate-[-2deg]">
                        <Shield size={20} /> {stats.currentHealth}
                    </div>
                </div>
                
                {/* XP / Level Bar - Click to Toggle Stats */}
                <button onClick={onToggleStats} className="bg-white border-4 border-black p-2 shadow-[4px_4px_0_0_#000] w-48 md:w-64 rotate-1 cursor-pointer hover:scale-105 transition-transform">
                    <div className="flex justify-between items-center mb-1 uppercase tracking-tighter leading-none">
                        <span className="text-xs font-black italic">LV.{stats.level}</span>
                        <span className="text-[10px] font-mono opacity-50">{stats.xp}/{stats.nextLevelXp}</span>
                    </div>
                    <div className="w-full h-4 bg-zinc-200 border-2 border-black overflow-hidden">
                        <div className="h-full bg-lime-400" style={{ width: `${Math.min(100, (stats.xp / stats.nextLevelXp) * 100)}%` }}></div>
                    </div>
                </button>
            </div>
        </div>
    );
};

export default SurvivorHUD;
