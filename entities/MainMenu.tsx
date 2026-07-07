

import React, { useEffect, useState } from 'react';
import { Play, Flame, Library, Star, Disc, Zap, Hexagon, Skull, TestTube } from 'lucide-react';
import { GameState, GameMode, Difficulty } from '../types';
import { DIFFICULTY_SETTINGS } from '../constants';

interface MainMenuProps {
  setGameState: (state: GameState) => void;
  setGameMode: (mode: GameMode) => void;
  setDifficulty: (diff: Difficulty) => void;
  currentDifficulty: Difficulty;
}

const MainMenu: React.FC<MainMenuProps> = ({ setGameState, setGameMode, setDifficulty, currentDifficulty }) => {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const handleStart = (mode: GameMode) => {
    setGameMode(mode);
    if (mode === GameMode.DEMO) {
        setGameState(GameState.GAME_LOOP);
    } else {
        setGameState(GameState.GAME_LOOP);
    }
  };

  const MarqueeBar = ({ text, className, rotate }: { text: string, className: string, rotate: string }) => (
    <div className={`absolute left-0 w-[120vw] -ml-[10vw] overflow-hidden whitespace-nowrap border-y-4 border-black py-2 z-0 ${className} ${rotate}`}>
      <div className="inline-block animate-marquee font-black font-mono text-xl uppercase tracking-widest">
        <span className="mx-4">{text}</span>
        <span className="mx-4">{text}</span>
        <span className="mx-4">{text}</span>
        <span className="mx-4">{text}</span>
        <span className="mx-4">{text}</span>
        <span className="mx-4">{text}</span>
        <span className="mx-4">{text}</span>
        <span className="mx-4">{text}</span>
      </div>
    </div>
  );

  return (
    <div className="absolute inset-0 flex flex-col items-center justify-center bg-yellow-400 pattern-grid z-50 overflow-hidden">
      
      {/* --- Dynamic Background Elements --- */}
      
      {/* Scrolling Text 1 */}
      <MarqueeBar 
        text="BREAK THE SYSTEM // REBUILD // DESTROY // NEO-POP // 破坏 //" 
        className="top-[10%] bg-lime-400 text-black" 
        rotate="-rotate-3"
      />
      
      {/* Scrolling Text 2 */}
      <MarqueeBar 
        text="WARNING: HIGH CONTRAST // AI GENERATED LORE // 警告 // 警告 //" 
        className="bottom-[15%] bg-pink-500 text-white" 
        rotate="rotate-2"
      />

      {/* Floating Shapes */}
      <div className="absolute top-20 left-[10%] animate-spin-slow opacity-80 z-0">
        <Star size={120} fill="#000" strokeWidth={0} className="text-black" />
        <Star size={120} fill="#a3e635" strokeWidth={2} className="text-black absolute top-1 left-1" />
      </div>

      <div className="absolute bottom-40 right-[15%] animate-float-reverse z-0">
        <div className="w-24 h-24 bg-cyan-400 border-4 border-black rounded-full"></div>
        <div className="w-24 h-24 bg-black border-4 border-black rounded-full absolute -top-2 -left-2 -z-10"></div>
      </div>
      
      <div className="absolute top-40 right-[10%] animate-float z-0">
         <Hexagon size={80} className="text-black fill-purple-500" strokeWidth={3} />
      </div>

      <div className="absolute bottom-10 left-[20%] z-0">
         <Zap size={140} className="text-black fill-orange-500 rotate-12" strokeWidth={3} />
      </div>


      {/* --- Main Content --- */}
      <div className={`relative z-10 flex flex-col items-center transition-all duration-700 ${mounted ? 'translate-y-0 opacity-100' : 'translate-y-10 opacity-0'}`}>
        
        {/* Title Card */}
        <div className="bg-white p-8 border-4 border-black brutal-shadow mb-8 transform -rotate-2 hover:rotate-0 transition-transform duration-300">
          <div className="absolute -top-6 -right-6 bg-red-600 text-white font-black px-3 py-1 border-4 border-black rotate-12 animate-pulse">
            BETA V3.1
          </div>
          <h1 className="text-8xl font-black italic tracking-tighter text-black leading-none select-none">
            新波普<br/>破坏者
          </h1>
          <div className="flex justify-between mt-4 border-t-4 border-black pt-2">
             <span className="font-mono text-xs font-bold bg-black text-white px-1">SYS_READY</span>
             <span className="font-mono text-xs font-bold text-black">INSERT COIN [FREE]</span>
          </div>
        </div>

        {/* Difficulty Selector */}
        <div className="flex gap-4 mb-8 w-80">
          {(Object.keys(DIFFICULTY_SETTINGS) as Difficulty[]).map((diff) => {
            const config = DIFFICULTY_SETTINGS[diff];
            const isActive = currentDifficulty === diff;
            return (
              <button
                key={diff}
                onClick={() => setDifficulty(diff)}
                className={`flex-1 py-2 font-black text-sm border-4 border-black transition-all brutal-btn
                  ${isActive ? 'bg-black text-white translate-y-1' : 'bg-white text-black hover:bg-gray-200'}`}
                style={{ backgroundColor: isActive ? config.color : 'white', color: isActive ? 'black' : 'black' }}
              >
                {config.label.split(' // ')[0]}
              </button>
            )
          })}
        </div>

        {/* Menu Buttons */}
        <div className="flex flex-col gap-4 w-80">
          
          <button
            onClick={() => handleStart(GameMode.NORMAL)}
            className="group relative h-16 w-full outline-none"
          >
            {/* Shadow Layer */}
            <div className="absolute inset-0 bg-black translate-x-2 translate-y-2 group-active:translate-x-0 group-active:translate-y-0 transition-transform"></div>
            {/* Button Face */}
            <div className="absolute inset-0 bg-white border-4 border-black flex items-center justify-between px-6 group-hover:bg-lime-300 group-active:translate-x-2 group-active:translate-y-2 transition-all duration-100">
              <span className="font-black text-2xl tracking-wide uppercase italic">普通模式</span>
              <Play className="w-8 h-8 fill-black group-hover:scale-110 transition-transform" />
            </div>
          </button>

          <button
            onClick={() => handleStart(GameMode.WILD)}
            className="group relative h-16 w-full outline-none"
          >
             <div className="absolute inset-0 bg-black translate-x-2 translate-y-2 group-active:translate-x-0 group-active:translate-y-0 transition-transform"></div>
             <div className="absolute inset-0 bg-pink-500 border-4 border-black flex items-center justify-between px-6 group-hover:bg-pink-400 group-active:translate-x-2 group-active:translate-y-2 transition-all duration-100">
              <span className="font-black text-2xl tracking-wide uppercase italic text-white">狂野模式</span>
              <Skull className="w-8 h-8 fill-white animate-pulse" />
            </div>
          </button>
          
           <button
            onClick={() => handleStart(GameMode.DEMO)}
            className="group relative h-16 w-full outline-none"
          >
             <div className="absolute inset-0 bg-black translate-x-2 translate-y-2 group-active:translate-x-0 group-active:translate-y-0 transition-transform"></div>
             <div className="absolute inset-0 bg-white border-4 border-dashed border-black flex items-center justify-between px-6 group-hover:bg-gray-200 group-active:translate-x-2 group-active:translate-y-2 transition-all duration-100">
              <span className="font-black text-xl tracking-wide uppercase italic text-black font-mono">LAB // 实验场</span>
              <TestTube className="w-8 h-8 text-black" />
            </div>
             <div className="absolute -top-3 -right-2 bg-black text-white text-xs font-black px-2 py-0.5 rotate-3">
              NEW PHYSICS
            </div>
          </button>

          <button
            onClick={() => setGameState(GameState.COLLECTION)}
            className="group relative h-16 w-full outline-none"
          >
            <div className="absolute inset-0 bg-black translate-x-2 translate-y-2 group-active:translate-x-0 group-active:translate-y-0 transition-transform"></div>
            <div className="absolute inset-0 bg-cyan-400 border-4 border-black flex items-center justify-between px-6 group-hover:bg-cyan-300 group-active:translate-x-2 group-active:translate-y-2 transition-all duration-100">
              <span className="font-black text-2xl tracking-wide uppercase italic">藏品档案</span>
              <Library className="w-8 h-8 text-black" />
            </div>
          </button>

        </div>
        
        <div className="mt-8 bg-black text-white px-4 py-2 font-mono text-sm rotate-1 flex items-center gap-2">
          <Disc className="w-4 h-4 animate-spin" />
          系统状态：正常 // 破坏欲望：高
        </div>

      </div>
    </div>
  );
};

export default MainMenu;