import React from 'react';
import { X, Volume2, Activity, Waves, FastForward, Save, Network } from 'lucide-react';

interface PauseMenuProps {
    settings: {
        bgmVolume: number;
        sfxVolume: number;
        shakeIntensity: number;
        gameSpeed: number;
    };
    onUpdateSettings: (newSettings: any) => void;
    onResume: () => void;
    onSaveAndExit: () => void;
    onExitHub: () => void;
    onOpenTalents: () => void;
}

const SurvivorPauseMenu: React.FC<PauseMenuProps> = ({ settings, onUpdateSettings, onResume, onSaveAndExit, onExitHub, onOpenTalents }) => {
    return (
        <div className="absolute inset-0 z-40 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
            <div className="bg-white border-8 border-black p-6 md:p-8 w-full max-w-lg brutal-shadow flex flex-col gap-6 rotate-1 max-h-[90vh] overflow-y-auto custom-scrollbar">
                <div className="flex justify-between items-center border-b-4 border-black pb-4">
                    <h2 className="text-4xl font-black italic uppercase brutal-text-stroke leading-none">中止协议</h2>
                    <button onClick={onResume} className="hover:text-red-500"><X size={32}/></button>
                </div>
                
                <div className="space-y-4 bg-zinc-100 p-4 border-4 border-black">
                    <h3 className="font-black text-lg bg-black text-white inline-block px-2 transform -rotate-1 mb-2">系统覆写</h3>
                    
                    {/* Volume */}
                    <div>
                        <div className="flex justify-between text-xs font-bold mb-1">
                            <span className="flex items-center gap-1"><Volume2 size={14}/> BGM</span>
                            <span>{settings.bgmVolume}%</span>
                        </div>
                        <input type="range" min="0" max="100" value={settings.bgmVolume} onChange={(e) => onUpdateSettings({bgmVolume: parseInt(e.target.value)})} className="w-full h-2 bg-zinc-300 rounded-none appearance-none cursor-pointer accent-black border border-black"/>
                    </div>
                    <div>
                        <div className="flex justify-between text-xs font-bold mb-1">
                            <span className="flex items-center gap-1"><Activity size={14}/> SFX</span>
                            <span>{settings.sfxVolume}%</span>
                        </div>
                        <input type="range" min="0" max="100" value={settings.sfxVolume} onChange={(e) => onUpdateSettings({sfxVolume: parseInt(e.target.value)})} className="w-full h-2 bg-zinc-300 rounded-none appearance-none cursor-pointer accent-black border border-black"/>
                    </div>

                    {/* Shake */}
                    <div>
                        <div className="flex justify-between text-xs font-bold mb-1">
                            <span className="flex items-center gap-1"><Waves size={14}/> SHAKE</span>
                            <span>{settings.shakeIntensity}%</span>
                        </div>
                        <input type="range" min="0" max="200" value={settings.shakeIntensity} onChange={(e) => onUpdateSettings({shakeIntensity: parseInt(e.target.value)})} className="w-full h-2 bg-zinc-300 rounded-none appearance-none cursor-pointer accent-black border border-black"/>
                    </div>

                    {/* Game Speed */}
                    <div>
                        <div className="flex justify-between text-xs font-bold mb-2">
                            <span className="flex items-center gap-1"><FastForward size={14}/> OVERCLOCK</span>
                        </div>
                        <div className="flex gap-2">
                            {[1, 2, 3].map(speed => (
                                <button 
                                    key={speed} 
                                    onClick={() => onUpdateSettings({gameSpeed: speed})}
                                    className={`flex-1 py-1 font-black border-2 border-black transition-all ${settings.gameSpeed === speed ? 'bg-black text-white' : 'bg-white text-black hover:bg-zinc-200'}`}
                                >
                                    {speed}x
                                </button>
                            ))}
                        </div>
                    </div>
                </div>

                <div className="flex flex-col gap-3">
                    <button onClick={onOpenTalents} className="bg-blue-500 text-white py-3 font-black border-4 border-black brutal-shadow flex items-center justify-center gap-2 text-lg uppercase italic hover:bg-blue-400 transition-colors"><Network size={24} /> 查看基因图谱</button>
                    <button onClick={onSaveAndExit} className="bg-orange-500 text-white py-4 font-black border-4 border-black brutal-shadow flex items-center justify-center gap-2 text-xl uppercase italic hover:bg-orange-400 transition-colors"><Save size={24} /> 存档并撤离</button>
                    <button onClick={onResume} className="bg-lime-400 text-black py-4 font-black text-3xl border-4 border-black brutal-shadow uppercase italic animate-pulse hover:bg-lime-300 transition-colors">继续暴动</button>
                    <button onClick={onExitHub} className="bg-red-500 text-white py-3 font-black border-4 border-black brutal-shadow text-lg uppercase italic hover:bg-red-400 transition-colors">直接退出</button>
                </div>
            </div>
        </div>
    );
};

export default SurvivorPauseMenu;