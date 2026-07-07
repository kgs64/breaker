
import React, { useState } from 'react';
import { GameState } from '../../types';
import SurvivorGameEngine from './SurvivorGameEngine';
import RiotConfig, { Allocation } from './ui/RiotConfig';
import SurvivorDatabase from './ui/SurvivorDatabase';
import SurvivorTalentOverlay from './ui/SurvivorTalentOverlay';
import SurvivorHub from './ui/SurvivorHub';
import SurvivorHUD from './ui/SurvivorHUD';
import SurvivorStatsOverlay from './ui/SurvivorStatsOverlay';
import SurvivorLevelUp from './ui/SurvivorLevelUp';
import SurvivorPauseMenu from './ui/SurvivorPauseMenu';
import SurvivorGameOver from './ui/SurvivorGameOver';
import { useSurvivorGame } from './hooks/useSurvivorGame';
import { Zap } from 'lucide-react';

const SurvivorManager: React.FC<{ setGameState: (s: GameState) => void }> = ({ setGameState }) => {
    const { state, actions } = useSurvivorGame();
    const [allocation, setAllocation] = useState<Allocation>({ body: 0, reaction: 0, strength: 0, wisdom: 0, tech: 0 });

    // --- HUB PHASE ---
    if (state.phase === 'HUB') {
        return (
            <SurvivorHub 
                saveExists={state.saveExists}
                onStart={() => actions.setPhase('CONFIG')}
                onResume={actions.resumeGame}
                onOpenDatabase={() => actions.openDatabase('HUB')}
                onLogout={() => setGameState(GameState.MENU)}
            />
        );
    }

    // --- CONFIG PHASE ---
    if (state.phase === 'CONFIG') {
        return (
            <RiotConfig 
                allocation={allocation} 
                setAllocation={setAllocation} 
                onCancel={() => actions.setPhase('HUB')} 
                onStart={(isTest) => actions.launchGame(allocation, isTest)} 
            />
        );
    }

    // --- FULLSCREEN DATABASE (Only from HUB) ---
    if (state.phase === 'DATABASE' && state.previousPhase === 'HUB') {
        return <SurvivorDatabase onClose={actions.closeDatabase} />;
    }

    // --- MAIN GAME VIEW (PLAYING / LEVEL_UP / PAUSED / GAME_OVER) ---
    return (
        <div className="absolute inset-0 bg-white flex flex-col items-center justify-center overflow-hidden">
            
            {/* 1. LAYER: Database Overlay (During Combat) */}
            {state.phase === 'DATABASE' && state.previousPhase !== 'HUB' && (
                <div className="absolute inset-0 z-[100] animate-in fade-in duration-200">
                    <SurvivorDatabase onClose={actions.closeDatabase} />
                </div>
            )}

            {/* 1.5 LAYER: Dedicated Talent View Overlay */}
            {state.phase === 'TALENT_VIEW' && (
                <div className="absolute inset-0 z-[110] animate-in fade-in zoom-in-95 duration-200">
                    <SurvivorTalentOverlay stats={state.stats} onClose={actions.closeTalentView} />
                </div>
            )}

            {/* 2. LAYER: Game Engine (Execution Layer) */}
            <SurvivorGameEngine 
                stats={state.stats} 
                setStats={actions.setStats} 
                onLevelUp={actions.handleLevelUpTrigger} 
                onGameOver={() => actions.setPhase('GAME_OVER')} 
                onVictory={() => actions.setPhase('VICTORY')} 
                paused={state.phase !== 'PLAYING' || state.isPaused} 
                settings={state.settings} 
            />

            {/* 3. LAYER: HUD (Always Visible unless Game Over) */}
            {state.phase !== 'GAME_OVER' && (
                <SurvivorHUD 
                    stats={state.stats}
                    isPaused={state.isPaused}
                    onTogglePause={actions.togglePause}
                    onToggleStats={() => actions.setShowStatsOverlay(!state.showStatsOverlay)}
                />
            )}

            {/* 4. LAYER: Mutation Ready Button */}
            {state.pendingMutations > 0 && state.phase === 'PLAYING' && (
                <button onClick={actions.openMutationMenu} className="absolute bottom-6 left-6 z-30 pointer-events-auto group animate-bounce">
                    <div className="bg-yellow-400 border-4 border-black px-6 py-4 flex items-center gap-3 brutal-shadow">
                        <Zap className="text-black" size={32} /> 
                        <span className="font-black text-xl italic uppercase">基因突变就绪 ({state.pendingMutations})</span>
                    </div>
                </button>
            )}

            {/* 5. LAYER: Overlays (Stats, LevelUp, Pause, etc.) */}
            {state.showStatsOverlay && (
                <SurvivorStatsOverlay 
                    stats={state.stats}
                    dynamicStats={state.dynamicStats}
                    onClose={() => actions.setShowStatsOverlay(false)}
                />
            )}

            {state.phase === 'LEVEL_UP' && (
                <SurvivorLevelUp 
                    choices={state.upgradeChoices}
                    stats={state.stats}
                    onSelect={actions.selectUpgrade}
                    onRecycle={actions.recycleUpgrade} 
                    onOpenTalents={() => actions.openTalentView('LEVEL_UP')}
                    onClose={() => actions.setPhase('PLAYING')}
                />
            )}

            {state.isPaused && state.phase === 'PLAYING' && (
                <SurvivorPauseMenu 
                    settings={state.settings}
                    onUpdateSettings={(update) => actions.setSettings(s => ({...s, ...update}))}
                    onResume={() => actions.setIsPaused(false)}
                    onSaveAndExit={actions.saveAndExit}
                    onExitHub={() => actions.setPhase('HUB')}
                    onOpenTalents={() => actions.openTalentView('PLAYING')}
                />
            )}

            {state.phase === 'GAME_OVER' && (
                <SurvivorGameOver onReturn={() => actions.setPhase('HUB')} />
            )}

        </div>
    );
};

export default SurvivorManager;
