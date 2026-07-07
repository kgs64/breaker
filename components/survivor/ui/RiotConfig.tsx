
import React from 'react';
import { Bomb, Weight, Activity, Zap, Sparkles, HardDrive, Bug } from 'lucide-react';
import { IS_MOBILE } from '../../../constants';
import { soundManager } from '../../../services/soundManager';

export type Allocation = {
    body: number;    
    reaction: number;
    strength: number;
    wisdom: number;  
    tech: number;    
};

interface RiotConfigProps {
    allocation: Allocation;
    setAllocation: React.Dispatch<React.SetStateAction<Allocation>>;
    onCancel: () => void;
    onStart: (isTestMode?: boolean) => void;
}

const RiotConfig: React.FC<RiotConfigProps> = ({ allocation, setAllocation, onCancel, onStart }) => {
    const MAX_POINTS = 5;
    const usedPoints = (Object.values(allocation) as number[]).reduce((a, b) => a + b, 0);
    const remainingPoints = MAX_POINTS - usedPoints;

    const updatePoint = (key: keyof Allocation, delta: number) => {
        if (delta > 0 && usedPoints >= MAX_POINTS) { soundManager.playUI('ERROR'); return; }
        if (delta < 0 && allocation[key] <= 0) return;
        setAllocation(prev => ({ ...prev, [key]: prev[key] + delta }));
        soundManager.playUI('CLICK');
    };

    return (
        <div className="absolute inset-0 bg-red-600 pattern-grid flex flex-col items-center justify-center p-2 md:p-4">
            <div className="bg-white border-[6px] md:border-[8px] border-black w-full max-w-2xl p-4 md:p-8 shadow-[8px_8px_0_0_#000] md:shadow-[12px_12px_0_0_#000] relative">
                
                {/* DEV CHEAT BUTTON */}
                <button 
                    onClick={() => onStart(true)}
                    className="absolute -top-12 right-0 bg-black text-red-500 font-mono text-[10px] font-black px-2 py-1 border-2 border-black hover:bg-red-500 hover:text-white transition-colors uppercase italic"
                >
                    [DEV_OVERRIDE] TEST_START_LV.30
                </button>

                <div className="flex justify-between mb-6 md:mb-10 border-b-[4px] md:border-b-[6px] border-black pb-4 md:pb-6">
                    <h2 className="text-2xl md:text-5xl font-black italic text-black flex items-center gap-2 md:gap-4 uppercase tracking-tighter">
                        <Bomb size={IS_MOBILE ? 28 : 48} className="text-red-600 animate-bounce" /> 暴走准备
                    </h2>
                    <div className="text-right flex flex-col items-end">
                        <div className="text-[8px] md:text-xs bg-black text-white font-black px-1 md:px-2 py-0.5 mb-1 italic uppercase tracking-tighter">MUTATION_PTS</div>
                        <div className="text-3xl md:text-6xl font-black text-black leading-none">{remainingPoints}</div>
                    </div>
                </div>
                <div className="grid grid-cols-1 gap-4 md:gap-8 mb-6 md:mb-10">
                    <div className="space-y-3 md:space-y-6">
                        <ConfigRow label="骨骼" value={allocation.body} onChange={(d) => updatePoint('body', d)} desc="质量 +0.5" icon={Weight} color="bg-zinc-200" />
                        <ConfigRow label="神经" value={allocation.reaction} onChange={(d) => updatePoint('reaction', d)} desc="速度 +1.0" icon={Activity} color="bg-cyan-400" />
                        <ConfigRow label="肌肉" value={allocation.strength} onChange={(d) => updatePoint('strength', d)} desc="力量 +3" icon={Zap} color="bg-orange-500" />
                        <ConfigRow label="本能" value={allocation.wisdom} onChange={(d) => updatePoint('wisdom', d)} desc="经验 +5%" icon={Sparkles} color="bg-purple-500" />
                        <ConfigRow label="插件" value={allocation.tech} onChange={(d) => updatePoint('tech', d)} desc="宽度 +5%" icon={HardDrive} color="bg-lime-500" />
                    </div>
                </div>
                <div className="flex gap-4 md:gap-6 pt-4 md:pt-6 border-t-[4px] md:border-t-[6px] border-black">
                    <button onClick={onCancel} className="flex-1 bg-white text-black font-black py-3 md:py-5 border-2 md:border-4 border-black text-sm md:text-xl hover:bg-zinc-100 brutal-btn uppercase italic">撤回</button>
                    <button onClick={() => onStart(false)} className={`flex-[2] font-black text-lg md:text-3xl py-3 md:py-5 border-2 md:border-4 border-black shadow-[4px_4px_0_0_#000] md:shadow-[6px_6px_0_0_#000] transition-all uppercase italic ${remainingPoints === 0 ? 'bg-yellow-400 text-black hover:bg-yellow-300' : 'bg-zinc-300 text-zinc-500 cursor-not-allowed opacity-50'}`}>开启暴走</button>
                </div>
            </div>
        </div>
    );
};

const ConfigRow = ({ label, value, onChange, desc, icon: Icon, color }: { label: string, value: number, onChange: (d: number) => void, desc: string, icon: any, color: string }) => (
    <div className={`flex items-center justify-between border-2 md:border-4 border-black p-2 md:p-4 ${color} brutal-shadow-sm rotate-${Math.random() > 0.5 ? '1' : '[-1]'}`}>
        <div className="flex items-center gap-2 md:gap-4">
            <div className="bg-black p-1 md:p-2 border md:border-2 border-white"><Icon className="text-white" size={IS_MOBILE ? 18 : 24} /></div>
            <div>
                <div className="text-black font-black text-sm md:text-lg uppercase leading-none mb-0.5 md:mb-1 italic">{label}</div>
                <div className="text-black/70 text-[8px] md:text-xs font-mono leading-none font-black uppercase tracking-tight">{desc}</div>
            </div>
        </div>
        <div className="flex items-center gap-2 md:gap-4">
            <button onClick={() => onChange(-1)} className="w-8 h-8 md:w-12 md:h-12 bg-white text-black border-2 md:border-4 border-black hover:bg-zinc-200 flex items-center justify-center font-black text-xl md:text-2xl brutal-btn">-</button>
            <div className="w-6 md:w-8 text-center font-black text-xl md:text-4xl text-black">{value}</div>
            <button onClick={() => onChange(1)} className="w-8 h-8 md:w-12 md:h-12 bg-black text-white border-2 md:border-4 border-black hover:bg-zinc-800 flex items-center justify-center font-black text-xl md:text-2xl brutal-btn">+</button>
        </div>
    </div>
);

export default RiotConfig;
