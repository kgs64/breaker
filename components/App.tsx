
import React, { useState } from 'react';
import MainMenu from './components/MainMenu';
import Collection from './components/Collection';
import DemoManager from './components/DemoManager';
import SurvivorManager from './components/survivor/SurvivorManager'; // NEW
import { GameState } from './types';

const App: React.FC = () => {
  const [gameState, setGameState] = useState<GameState>(GameState.MENU);
  const [challengeModifiers, setChallengeModifiers] = useState<string[]>([]);
  const [runAnomalies, setRunAnomalies] = useState<string[]>(['ANOMALY_NONE']);
  const [customSettings, setCustomSettings] = useState<{ tier: number, stage: number, priceMult: number, hpMult: number } | null>(null);

  return (
    <div className="w-screen h-screen bg-zinc-100 flex items-center justify-center overflow-hidden pattern-grid relative">
      
      {/* Main Menu Screen */}
      {gameState === GameState.MENU && (
        <div key="menu" className="absolute inset-0 z-50 page-transition">
           <MainMenu 
             setGameState={setGameState}
             setChallengeModifiers={setChallengeModifiers}
             setRunAnomalies={setRunAnomalies}
             setCustomSettings={setCustomSettings}
           />
        </div>
      )}

      {/* Collection Screen */}
      {gameState === GameState.COLLECTION && (
        <div key="collection" className="absolute inset-0 z-50 page-transition">
           <Collection setGameState={setGameState} />
        </div>
      )}

      {/* Main Game Manager (Formerly Demo) */}
      {gameState === GameState.GAME_LOOP && (
        <div key="game" className="absolute inset-0 z-50 page-transition">
            <DemoManager 
                setGameState={setGameState} 
                initialModifiers={challengeModifiers}
                initialAnomalies={runAnomalies}
                customStartingSettings={customSettings || undefined}
            />
        </div>
      )}

      {/* Survivor Mode Manager */}
      {gameState === GameState.SURVIVOR && (
        <div key="survivor" className="absolute inset-0 z-50 page-transition">
            <SurvivorManager setGameState={setGameState} />
        </div>
      )}

    </div>
  );
};

export default App;
