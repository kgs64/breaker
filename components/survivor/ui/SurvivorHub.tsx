
import React from 'react';
import { ArrowLeft, RefreshCw, Bomb, BookOpen } from 'lucide-react';
import { GameState } from '../../../types';

interface SurvivorHubProps {
    saveExists: boolean;
    onStart: () => void;
    onResume: () => void;
    onOpenDatabase: () => void;
    onLogout: () => void;
}

const SurvivorHub: React.FC<SurvivorHubProps> = ({ saveExists, onStart, onResume, onOpenDatabase, onLogout }) => {
    return (
        <div className="absolute inset-0 bg-white pattern-grid flex flex-col overflow-hidden">
            <div className="flex-none p-4 md:p-6 flex justify-between items-center bg-white border-b-4 border-black">
                <button onClick={onLogout} className="bg-black text-white px-4 py-2 font-black border-4 border-black hover:bg-white hover:text-black transition-all flex items-center gap-2 uppercase italic">
                    <ArrowLeft size={20} /> LOGOUT
                </button>
                <div className="text-black font-black text-xl md:text-4xl italic uppercase tracking-tighter">
                    CHAOS <span className="text-red-500">BRAIN</span>
                </div>
            </div>
            <div className="flex-1 flex items-center justify-center bg-zinc-50 pattern-cross opacity-90 p-4">
                <div className="max-w-4xl w-full grid grid-cols-1 sm:grid-cols-2 gap-8">
                    <HubButton 
                        onClick={saveExists ? onResume : onStart} 
                        color={saveExists ? "bg-orange-500" : "bg-lime-400"} 
                        icon={saveExists ? RefreshCw : Bomb} 
                        title={saveExists ? "继续暴乱" : "发起暴动"} 
                        sub={saveExists ? "RESUME" : "START"} 
                    />
                    <HubButton 
                        onClick={onOpenDatabase} 
                        color="bg-blue-400" 
                        icon={BookOpen} 
                        title="地下杂志" 
                        sub="DATABASE" 
                    />
                </div>
            </div>
        </div>
    );
};

const HubButton = ({ onClick, color, icon: Icon, title, sub, disabled }: { onClick: () => void, color: string, icon: any, title: string, sub: string, disabled?: boolean }) => (
    <button onClick={onClick} disabled={disabled} className={`group relative h-64 md:h-80 w-full transition-transform ${!disabled ? 'hover:-translate-y-3' : 'opacity-40 grayscale cursor-not-allowed'}`}>
        <div className="absolute inset-0 bg-black translate-x-4 translate-y-4"></div>
        <div className={`absolute inset-0 ${color} border-8 border-black flex flex-col justify-between p-8 rotate-${Math.random() > 0.5 ? '1' : '[-1]'}`}>
            <div className="bg-white text-black p-4 border-4 border-black w-fit group-hover:rotate-12 transition-transform shadow-[4px_4px_0_0_#000]"><Icon size={48} strokeWidth={3} /></div>
            <div className="text-left">
                <h2 className="text-3xl md:text-5xl font-black italic text-black leading-none mb-2 uppercase">{title}</h2>
                <div className="text-xs bg-black text-white px-2 py-1 font-mono italic tracking-widest uppercase">{sub}</div>
            </div>
        </div>
        {disabled && <div className="absolute -top-4 -right-4 bg-red-600 text-white font-black px-4 py-1 border-4 border-black rotate-12 text-base">LOCKED</div>}
    </button>
);

export default SurvivorHub;
