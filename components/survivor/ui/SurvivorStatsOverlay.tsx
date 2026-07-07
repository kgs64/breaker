
import React from 'react';
import { X, ChevronsUp } from 'lucide-react';
import { SurvivorStats } from '../SurvivorTypes';

interface StatsOverlayProps {
    stats: SurvivorStats;
    dynamicStats: {
        power: number;
        mass: number;
        speed: number;
        isPowerBuffed: boolean;
    };
    onClose: () => void;
}

const SurvivorStatsOverlay: React.FC<StatsOverlayProps> = ({ stats, dynamicStats, onClose }) => {
    // Calculate deltas
    const massDiff = parseFloat((dynamicStats.mass - stats.ballMass).toFixed(1));
    const speedDiff = parseFloat((dynamicStats.speed - stats.ballSpeed).toFixed(1));
    const isMassBuffed = massDiff > 0;
    const isSpeedBuffed = speedDiff > 0;

    return (
        <div className="absolute top-24 right-4 z-30 pointer-events-none animate-in slide-in-from-right duration-300">
            <div className="bg-zinc-900 text-white border-4 border-white p-4 shadow-[8px_8px_0_0_rgba(0,0,0,0.5)] w-64 font-mono pointer-events-auto">
                <div className="flex justify-between items-center mb-4 border-b-2 border-zinc-700 pb-2">
                    <span className="font-black text-lime-400 text-lg italic">LIVE_DATA</span>
                    <button onClick={onClose} className="text-white hover:text-red-500"><X size={20}/></button>
                </div>
                <div className="space-y-3 text-sm">
                    {/* POWER */}
                    <div className="flex justify-between items-center">
                        <span className="text-zinc-400 font-bold">PWR (力量)</span>
                        <div className="flex items-center gap-2">
                            {dynamicStats.isPowerBuffed && (
                                <span className="text-[10px] text-red-500 animate-pulse flex items-center">
                                    <ChevronsUp size={12}/> +{(dynamicStats.power - stats.paddlePower)}
                                </span>
                            )}
                            <span className={`font-black text-xl ${dynamicStats.isPowerBuffed ? 'text-red-500' : 'text-white'}`}>
                                {dynamicStats.power}
                            </span>
                        </div>
                    </div>

                    {/* MASS */}
                    <div className="flex justify-between items-center">
                        <span className="text-zinc-400 font-bold">MSS (质量)</span>
                        <div className="flex items-center gap-2">
                            {isMassBuffed && (
                                <span className="text-[10px] text-blue-400 animate-pulse flex items-center">
                                    <ChevronsUp size={12}/> +{massDiff}
                                </span>
                            )}
                            <span className={`font-bold text-lg ${isMassBuffed ? 'text-blue-400' : 'text-white'}`}>
                                {dynamicStats.mass}
                            </span>
                        </div>
                    </div>

                    {/* SPEED */}
                    <div className="flex justify-between items-center">
                        <span className="text-zinc-400 font-bold">SPD (速度)</span>
                        <div className="flex items-center gap-2">
                            {isSpeedBuffed && (
                                <span className="text-[10px] text-yellow-400 animate-pulse flex items-center">
                                    <ChevronsUp size={12}/> +{speedDiff}
                                </span>
                            )}
                            <span className={`font-bold text-lg ${isSpeedBuffed ? 'text-yellow-400' : 'text-white'}`}>
                                {dynamicStats.speed}
                            </span>
                        </div>
                    </div>

                    <div className="h-px bg-zinc-700 my-2"></div>
                    
                    <div className="flex justify-between items-center">
                        <span className="text-zinc-500 font-bold">WID (宽度)</span>
                        <span className="font-bold text-gray-400">{stats.paddleWidth}</span>
                    </div>
                    <div className="flex justify-between items-center">
                        <span className="text-zinc-500 font-bold">XP% (倍率)</span>
                        <span className="font-bold text-green-400">{stats.xpMultiplier.toFixed(2)}x</span>
                    </div>
                    <div className="flex justify-between items-center">
                        <span className="text-zinc-500 font-bold">ARM (护甲)</span>
                        <span className="font-bold text-cyan-400">{stats.tempArmor}/{stats.maxTempArmor}</span>
                    </div>
                </div>
                <div className="mt-4 pt-2 border-t border-zinc-800 text-[10px] text-zinc-600 font-black uppercase text-center italic">
                    System Monitoring...
                </div>
            </div>
        </div>
    );
};

export default SurvivorStatsOverlay;
