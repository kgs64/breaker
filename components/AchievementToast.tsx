
import React, { useEffect, useState } from 'react';
import { Achievement } from '../types';
import { Trophy } from 'lucide-react';
import { soundManager } from '../services/soundManager';

interface AchievementToastProps {
    achievement: Achievement;
    onComplete: () => void;
}

const AchievementToast: React.FC<AchievementToastProps> = ({ achievement, onComplete }) => {
    const [visible, setVisible] = useState(false);

    useEffect(() => {
        // Delay slight entry
        const t1 = setTimeout(() => {
            setVisible(true);
            soundManager.playUI('CONFIRM');
        }, 100);

        // Auto dismiss
        const t2 = setTimeout(() => {
            setVisible(false);
        }, 4000);

        // Cleanup callback
        const t3 = setTimeout(() => {
            onComplete();
        }, 4500);

        return () => {
            clearTimeout(t1);
            clearTimeout(t2);
            clearTimeout(t3);
        }
    }, []);

    return (
        <div className={`fixed top-8 left-1/2 -translate-x-1/2 z-[100] transition-all duration-500
            ${visible ? 'translate-y-0 opacity-100' : '-translate-y-20 opacity-0'}
        `}>
            <div className="bg-zinc-900 text-white border-4 border-lime-400 p-4 shadow-[0_8px_0_0_rgba(0,0,0,0.5)] flex items-center gap-4 min-w-[300px]">
                <div className="bg-lime-400 p-2 rounded-full text-black animate-pulse">
                    <Trophy size={24} />
                </div>
                <div>
                    <div className="text-lime-400 font-mono font-bold text-xs uppercase tracking-widest mb-1">Achievement Unlocked</div>
                    <div className="text-xl font-black italic leading-none">{achievement.name}</div>
                </div>
            </div>
        </div>
    );
};

export default AchievementToast;
