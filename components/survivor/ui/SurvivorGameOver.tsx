
import React from 'react';
import { Skull } from 'lucide-react';

interface GameOverProps {
    onReturn: () => void;
}

const SurvivorGameOver: React.FC<GameOverProps> = ({ onReturn }) => {
    return (
        <div className="absolute inset-0 z-50 bg-red-600 flex flex-col items-center justify-center p-8 pattern-cross">
            <Skull size={120} className="text-white mb-8 animate-ping" />
            <h2 className="text-6xl md:text-9xl font-black italic text-white mb-8 brutal-text-stroke uppercase leading-none">暴走终止</h2>
            <button onClick={onReturn} className="bg-white text-black px-16 py-6 font-black text-4xl border-8 border-black brutal-shadow uppercase italic">返回</button>
        </div>
    );
};

export default SurvivorGameOver;
