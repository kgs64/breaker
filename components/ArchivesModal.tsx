
import React, { useEffect, useState } from 'react';
import { loadGlobalData, getAchievementProgress } from '../services/storageService';
import { PlayerRecords, Achievement } from '../types';
import { X, Trophy, Activity, Skull, Coins, Zap, Target, History, Award, Star, TrendingUp, Lock, Unlock } from 'lucide-react';
import { CHARACTERS } from '../entities/CharacterEntity';
import { TRINKET_REGISTRY } from '../entities/TrinketEntity';
import { ACHIEVEMENTS, RARITY_COLORS } from '../constants';

interface ArchivesModalProps {
    onClose: () => void;
}

const StatCard = ({ label, value, icon, color }: { label: string, value: string | number, icon: any, color: string }) => (
    <div className="bg-white border-4 border-black p-3 flex items-center justify-between shadow-[4px_4px_0px_0px_rgba(0,0,0,1)]">
        <div className="flex flex-col">
            <span className="text-gray-500 font-bold text-xs uppercase">{label}</span>
            <span className="text-xl md:text-2xl font-black">{value}</span>
        </div>
        <div className={`p-2 rounded-full border-2 border-black text-white`} style={{ backgroundColor: color }}>
            {React.createElement(icon, { size: 20 })}
        </div>
    </div>
);

const AchievementCard: React.FC<{ ach: Achievement, isUnlocked: boolean, records: PlayerRecords }> = ({ ach, isUnlocked, records }) => {
    const rewardTrinket = TRINKET_REGISTRY[ach.rewardId];
    const progress = getAchievementProgress(records, ach.id);
    const percent = Math.min(100, Math.floor((progress.current / progress.target) * 100));
    
    return (
        <div className={`border-4 border-black p-4 flex flex-col gap-2 relative overflow-hidden transition-all
        ${isUnlocked ? 'bg-white' : 'bg-zinc-200 opacity-90'}`}>
            {/* Status Badge */}
            <div className={`absolute top-0 right-0 px-3 py-1 font-black text-xs border-b-2 border-l-2 border-black
            ${isUnlocked ? 'bg-lime-400 text-black' : 'bg-zinc-500 text-white'}`}>
                {isUnlocked ? 'UNLOCKED' : 'LOCKED'}
            </div>

            <div className="flex items-start gap-4">
                <div className={`p-3 border-2 border-black rounded-full shrink-0 ${isUnlocked ? 'bg-amber-400 text-black' : 'bg-zinc-400 text-zinc-600'}`}>
                    {isUnlocked ? <Trophy size={24} /> : <Lock size={24} />}
                </div>
                
                <div className="flex-1">
                    <div className="font-black text-lg uppercase mb-1">{ach.name}</div>
                    <div className="text-xs font-mono font-bold text-gray-500 mb-2 leading-tight">
                        {ach.description}
                    </div>
                    
                    {/* Progress Bar */}
                    <div className="w-full h-3 bg-black/10 border border-black mb-1 relative">
                        <div 
                            className={`h-full ${isUnlocked ? 'bg-lime-500' : 'bg-zinc-500'}`} 
                            style={{ width: `${percent}%` }}
                        ></div>
                        <div className="absolute inset-0 flex items-center justify-center text-[9px] font-black text-black">
                            {isUnlocked ? 'COMPLETE' : `${Math.floor(progress.current)} / ${progress.target} (${percent}%)`}
                        </div>
                    </div>
                    
                    <div className="text-xs font-bold bg-black text-white px-2 py-1 inline-block">
                        条件: {ach.conditionDescription}
                    </div>
                </div>
            </div>

            {/* Reward Section */}
            {rewardTrinket && (
                <div className="mt-2 pt-2 border-t-2 border-dashed border-gray-300 flex items-center justify-between">
                    <div className="text-xs font-black text-gray-500 uppercase">REWARD //</div>
                    <div className="flex items-center gap-2">
                        <span className="font-bold text-sm" style={{ color: isUnlocked ? '#000' : '#666' }}>
                            {isUnlocked ? rewardTrinket.name : '??????'}
                        </span>
                        <div className="w-3 h-3 border border-black" style={{ backgroundColor: isUnlocked ? RARITY_COLORS[rewardTrinket.rarity] : '#ccc' }}></div>
                    </div>
                </div>
            )}
        </div>
    )
};

const ArchivesModal: React.FC<ArchivesModalProps> = ({ onClose }) => {
    const [records, setRecords] = useState<PlayerRecords | null>(null);
    const [unlockedIds, setUnlockedIds] = useState<string[]>([]);
    const [tab, setTab] = useState<'STATS' | 'ACHIEVEMENTS'>('STATS');

    useEffect(() => {
        const data = loadGlobalData();
        setRecords(data.records);
        setUnlockedIds(data.unlockedAchievements || []);
    }, []);

    if (!records) return null;

    // Helper to find most bought trinket
    const getMostBoughtTrinket = () => {
        let max = 0;
        let id = "无";
        Object.entries(records.trinketPurchaseCounts as Record<string, number>).forEach(([tid, count]) => {
            if (count > max) {
                max = count;
                id = tid;
            }
        });
        const t = TRINKET_REGISTRY[id];
        return t ? `${t.name} (${max})` : "无";
    };

    return (
        <div className="absolute inset-0 z-50 bg-black/90 backdrop-blur-md flex items-center justify-center p-4">
            <div className="w-full max-w-5xl h-full max-h-[90vh] bg-zinc-100 border-4 border-white flex flex-col overflow-hidden">
                
                {/* Header */}
                <div className="bg-black text-white p-4 flex justify-between items-center border-b-4 border-white shrink-0">
                    <h2 className="text-3xl font-black italic flex items-center gap-2">
                        <History className="text-lime-400" />
                        档案库 // ARCHIVES
                    </h2>
                    <button onClick={onClose} className="hover:text-red-500 transition-colors">
                        <X size={32} />
                    </button>
                </div>

                {/* Tabs */}
                <div className="flex bg-zinc-800 border-b-4 border-black shrink-0">
                    <button 
                        onClick={() => setTab('STATS')}
                        className={`flex-1 py-3 font-black text-lg uppercase transition-all
                        ${tab === 'STATS' ? 'bg-white text-black' : 'text-zinc-500 hover:text-white hover:bg-zinc-700'}`}
                    >
                        数据统计
                    </button>
                    <button 
                        onClick={() => setTab('ACHIEVEMENTS')}
                        className={`flex-1 py-3 font-black text-lg uppercase transition-all
                        ${tab === 'ACHIEVEMENTS' ? 'bg-white text-black' : 'text-zinc-500 hover:text-white hover:bg-zinc-700'}`}
                    >
                        成就系统 ({unlockedIds.length}/{ACHIEVEMENTS.length})
                    </button>
                </div>

                <div className="flex-1 overflow-y-auto p-4 md:p-8 custom-scrollbar">
                    
                    {tab === 'STATS' && (
                        <>
                            {/* Summary Section */}
                            <div className="mb-8">
                                <h3 className="text-2xl font-black mb-4 uppercase flex items-center gap-2">
                                    <Activity className="text-blue-500" /> 综合数据
                                </h3>
                                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                                    <StatCard label="总场次" value={records.totalGamesPlayed} icon={Target} color="#3b82f6" />
                                    <StatCard label="总胜利" value={records.totalWins} icon={Trophy} color="#eab308" />
                                    <StatCard label="胜率" value={records.totalGamesPlayed > 0 ? `${((records.totalWins / records.totalGamesPlayed) * 100).toFixed(1)}%` : '0%'} icon={TrendingUp} color="#10b981" />
                                    <StatCard label="最高得分" value={records.highestScore.toLocaleString()} icon={Star} color="#f97316" />
                                </div>
                            </div>

                            {/* Combat & Economy */}
                            <div className="mb-8">
                                <h3 className="text-2xl font-black mb-4 uppercase flex items-center gap-2">
                                    <Zap className="text-purple-500" /> 战斗 & 经济
                                </h3>
                                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                                    <StatCard label="总伤害" value={(records.totalDamageDealt / 1000).toFixed(1) + 'k'} icon={Skull} color="#ef4444" />
                                    <StatCard label="最高单次伤害" value={records.highestSingleHit} icon={Zap} color="#ef4444" />
                                    <StatCard label="击碎砖块" value={records.totalBricksBroken} icon={Target} color="#6366f1" />
                                    <StatCard label="最大连击" value={records.maxComboAchieved.toFixed(1)} icon={Activity} color="#ec4899" />
                                    
                                    <StatCard label="累计金币" value={records.totalGoldEarned} icon={Coins} color="#fbbf24" />
                                    <StatCard label="商店消费次数" value={records.totalShopPurchases} icon={Coins} color="#fbbf24" />
                                    <StatCard label="最爱饰品" value={getMostBoughtTrinket()} icon={Star} color="#8b5cf6" />
                                    <StatCard label="聚能激活" value={records.totalFocusActivated} icon={Zap} color="#f59e0b" />
                                </div>
                            </div>

                            {/* History */}
                            <div>
                                <h3 className="text-2xl font-black mb-4 uppercase flex items-center gap-2">
                                    <History className="text-gray-500" /> 近期记录 (Last 5)
                                </h3>
                                <div className="flex flex-col gap-3">
                                    {records.recentRuns.length === 0 ? (
                                        <div className="text-gray-400 italic font-mono p-4 border-2 border-dashed border-gray-400 text-center">暂无记录</div>
                                    ) : (
                                        records.recentRuns.map((run, idx) => {
                                            const char = CHARACTERS.find(c => c.id === run.characterId);
                                            const date = new Date(run.timestamp).toLocaleDateString();
                                            return (
                                                <div key={idx} className={`border-4 border-black p-4 flex flex-col md:flex-row items-center justify-between gap-4 ${run.result === 'WIN' ? 'bg-lime-100' : 'bg-white'}`}>
                                                    <div className="flex items-center gap-4 w-full md:w-auto">
                                                        <div className={`p-3 border-2 border-black bg-white rounded-full`}>
                                                            {char && <char.icon size={24} />}
                                                        </div>
                                                        <div>
                                                            <div className="font-black text-xl uppercase flex items-center gap-2">
                                                                {char?.name || 'UNKNOWN'}
                                                                <span className={`text-xs px-2 py-0.5 text-white font-mono ${run.result === 'WIN' ? 'bg-lime-600' : 'bg-red-600'}`}>
                                                                    {run.result}
                                                                </span>
                                                            </div>
                                                            <div className="text-gray-600 font-mono text-xs font-bold">{date}</div>
                                                        </div>
                                                    </div>
                                                    
                                                    <div className="flex gap-8 text-center w-full md:w-auto justify-around md:justify-end">
                                                        <div>
                                                            <div className="text-[10px] text-gray-500 font-black uppercase">Score</div>
                                                            <div className="text-xl font-black">{run.totalScore.toLocaleString()}</div>
                                                        </div>
                                                        <div>
                                                            <div className="text-[10px] text-gray-500 font-black uppercase">Reached</div>
                                                            <div className="text-xl font-black">TIER {run.tier}</div>
                                                        </div>
                                                        <div>
                                                            <div className="text-[10px] text-gray-500 font-black uppercase">Trinkets</div>
                                                            <div className="text-xl font-black">{run.trinkets.length}</div>
                                                        </div>
                                                    </div>
                                                </div>
                                            )
                                        })
                                    )}
                                </div>
                            </div>
                        </>
                    )}

                    {tab === 'ACHIEVEMENTS' && (
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            {ACHIEVEMENTS.map(ach => (
                                <AchievementCard 
                                    key={ach.id} 
                                    ach={ach} 
                                    isUnlocked={unlockedIds.includes(ach.id)} 
                                    records={records}
                                />
                            ))}
                        </div>
                    )}

                </div>
            </div>
        </div>
    );
};

export default ArchivesModal;
