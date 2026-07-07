
import React, { useState } from 'react';
import { GameState } from '../types';
import { 
    ArrowLeft, User, Box, Zap, Ghost, Cpu, Database, Info,
    Circle, MoveUp, Snowflake, Scroll, CloudLightning, FlagTriangleRight, 
    Flame, Gift, Wind, CupSoda, Syringe, Minimize, Spade, Smile, Banana, 
    Dices, BatteryCharging, Sword, Gem, WrapText, Rocket, Axe, FlaskRound, 
    ShoppingBag, Dna, Repeat, FlameKindling, Atom, Biohazard, Weight, Orbit, Skull,
    Coins, Landmark, TrendingUp, Sparkles, Banknote, Target, Activity, Shield, Copy, Layers, Anchor, Divide, RefreshCw, Bomb,
    Map, Utensils, Lock, IceCream, Castle
} from 'lucide-react';

// Data Sources
import { CHARACTERS } from '../entities/CharacterEntity';
import { ANOMALIES } from '../entities/AnomalyEntity';
import { TRINKET_REGISTRY } from '../entities/TrinketEntity';
import { BRICK_DATA, MECHANIC_DATA } from '../entities/CompendiumData';
import { BALL_UPGRADES, PADDLE_UPGRADES } from '../entities/UpgradeData';
import { COLORS, RARITY_COLORS, INITIAL_DEMO_STATS, TAG_TRANSLATIONS, ACHIEVEMENTS } from '../constants';
import { generateStageConfig } from '../entities/StageDef';
import { loadGlobalData } from '../services/storageService';

interface CollectionProps {
  setGameState: (state: GameState) => void;
}

type Category = 'OPERATORS' | 'HOSTILES' | 'ANOMALIES' | 'TRINKETS' | 'MECHANICS' | 'UPGRADES' | 'STAGES';

const Collection: React.FC<CollectionProps> = ({ setGameState }) => {
  const [activeTab, setActiveTab] = useState<Category>('OPERATORS');
  const [selectedItem, setSelectedItem] = useState<any | null>(null);
  
  // Load Unlock State
  const globalData = loadGlobalData();
  const unlockedIDs = globalData.unlockedAchievements || [];

  const isTrinketUnlocked = (tid: string) => {
      const achievement = ACHIEVEMENTS.find(a => a.rewardId === tid);
      if (!achievement) return true; 
      return unlockedIDs.includes(achievement.id);
  };

  const getUnlockCondition = (tid: string) => {
      const achievement = ACHIEVEMENTS.find(a => a.rewardId === tid);
      return achievement ? `解锁条件: ${achievement.conditionDescription}` : null;
  }

  // Helper to map string icon names to components
  const getTrinketIcon = (iconName: string, className: string = "") => {
      const size = 24;
      switch(iconName) {
          case 'Circle': return <Circle size={size} className={className} />;
          case 'MoveUp': return <MoveUp size={size} className={className} />;
          case 'Snowflake': return <Snowflake size={size} className={className} />;
          case 'Scroll': return <Scroll size={size} className={className} />;
          case 'CloudLightning': return <CloudLightning size={size} className={className} />;
          case 'FlagTriangleRight': return <FlagTriangleRight size={size} className={className} />;
          case 'Flame': return <Flame size={size} className={className} />;
          case 'Gift': return <Gift size={size} className={className} />;
          case 'Wind': return <Wind size={size} className={className} />;
          case 'CupSoda': return <CupSoda size={size} className={className} />;
          case 'Syringe': return <Syringe size={size} className={className} />;
          case 'Minimize': return <Minimize size={size} className={className} />;
          case 'Spade': return <Spade size={size} className={className} />;
          case 'Smile': return <Smile size={size} className={className} />;
          case 'Banana': return <Banana size={size} className={className} />;
          case 'Dices': return <Dices size={size} className={className} />;
          case 'BatteryCharging': return <BatteryCharging size={size} className={className} />;
          case 'Sword': return <Sword size={size} className={className} />;
          case 'Gem': return <Gem size={size} className={className} />;
          case 'WrapText': return <WrapText size={size} className={className} />;
          case 'Rocket': return <Rocket size={size} className={className} />;
          case 'Axe': return <Axe size={size} className={className} />;
          case 'FlaskRound': return <FlaskRound size={size} className={className} />;
          case 'ShoppingBag': return <ShoppingBag size={size} className={className} />;
          case 'Dna': return <Dna size={size} className={className} />;
          case 'Repeat': return <Repeat size={size} className={className} />;
          case 'FlameKindling': return <FlameKindling size={size} className={className} />;
          case 'Atom': return <Atom size={size} className={className} />;
          case 'Biohazard': return <Biohazard size={size} className={className} />;
          case 'Weight': return <Weight size={size} className={className} />;
          case 'Orbit': return <Orbit size={size} className={className} />;
          case 'Skull': return <Skull size={size} className={className} />;
          case 'Coins': return <Coins size={size} className={className} />;
          case 'Landmark': return <Landmark size={size} className={className} />;
          case 'TrendingUp': return <TrendingUp size={size} className={className} />;
          case 'Sparkles': return <Sparkles size={size} className={className} />;
          case 'Banknote': return <Banknote size={size} className={className} />;
          case 'Utensils': return <Utensils size={size} className={className} />;
          case 'IceCream': return <IceCream size={size} className={className} />;
          case 'Castle': return <Landmark size={size} className={className} />; 
          default: return <Ghost size={size} className={className} />;
      }
  };

  const getListItems = () => {
      switch(activeTab) {
          case 'OPERATORS': return CHARACTERS.map(c => ({
              id: c.id,
              name: c.name,
              desc: c.description,
              stats: { 'HP': c.initStats.maxHealth, 'Element': c.initStats.paddleElement || 'PHYSICAL' },
              icon: <c.icon size={24} />
          }));
          case 'HOSTILES': {
              return BRICK_DATA.map(b => ({
                  id: b.id,
                  name: b.name,
                  desc: b.description,
                  stats: b.stats,
                  color: b.color,
                  icon: <Box size={24} color={b.color} />
              }));
          }
          case 'ANOMALIES': return ANOMALIES.map(a => ({
              id: a.id,
              name: a.name,
              desc: a.description,
              stats: { 'Cost': a.cost, 'Rarity': a.rarity },
              icon: <Zap size={24} className="text-yellow-500" />
          }));
          case 'TRINKETS': return Object.values(TRINKET_REGISTRY).map(t => {
              const unlocked = isTrinketUnlocked(t.id);
              return {
                  id: t.id,
                  name: unlocked ? t.name : '???',
                  desc: unlocked ? t.description : '该数据已被加密。',
                  stats: unlocked ? { 'Price': t.price, 'Rarity': t.rarity } : { 'Status': 'LOCKED' },
                  icon: unlocked ? getTrinketIcon(t.icon, "text-gray-700") : <Lock size={24} className="text-gray-400" />,
                  rarityColor: unlocked ? (RARITY_COLORS[t.rarity] || '#000') : '#52525b',
                  tags: unlocked ? t.tags : [],
                  isLocked: !unlocked,
                  unlockCondition: !unlocked ? getUnlockCondition(t.id) : null
              };
          });
          case 'MECHANICS': return MECHANIC_DATA.map(m => ({
              id: m.id,
              name: m.name,
              desc: m.description,
              stats: m.stats,
              icon: <Cpu size={24} className="text-blue-500" />
          }));
          case 'UPGRADES': {
              const balls = BALL_UPGRADES.map(u => ({
                  id: u.id,
                  name: u.name,
                  desc: u.description,
                  stats: { 'Cost': u.cost, 'Type': 'BALL' },
                  icon: <u.icon size={24} />
              }));
              const paddles = PADDLE_UPGRADES.map(u => ({
                  id: u.id,
                  name: u.name,
                  desc: u.description,
                  stats: { 'Cost': u.cost, 'Type': 'PADDLE' },
                  icon: <u.icon size={24} />
              }));
              return [...balls, ...paddles];
          }
          case 'STAGES': {
            const stages = [];
            for(let t=1; t<=4; t++) {
                for(let s=1; s<=3; s++) {
                     const config = generateStageConfig(t, s, INITIAL_DEMO_STATS);
                     stages.push({
                         id: `${t}-${s}`,
                         name: config.name,
                         desc: `Tier ${t} Stage ${s}`,
                         stats: { 'Target': config.targetScore, 'HP Mult': config.brickHpScalar.toFixed(1) + 'x', 'Rows': config.rows },
                         icon: <Map size={24} />
                     });
                }
            }
            return stages;
        }
          default: return [];
      }
  };

  const listItems = getListItems();

  return (
    <div className="absolute inset-0 bg-zinc-900 pattern-grid flex flex-col items-center overflow-hidden">
        {/* Header */}
        <div className="w-full bg-black p-3 md:p-4 flex justify-between items-center border-b-4 border-white z-10 shrink-0">
            <div className="flex items-center gap-4">
                <button 
                    onClick={() => setGameState(GameState.MENU)}
                    className="bg-white text-black px-3 py-1 md:px-4 md:py-2 font-black border-4 border-transparent hover:border-lime-400 hover:text-lime-600 transition-all flex items-center gap-2 text-sm md:text-base"
                >
                    <ArrowLeft size={16} /> 返回
                </button>
                <h1 className="text-2xl md:text-4xl text-white font-black italic tracking-tighter flex items-center gap-3">
                    <Database size={24} className="text-lime-400 md:w-8 md:h-8" />
                    数据库 // DATABASE
                </h1>
            </div>
            <div className="text-gray-400 font-mono hidden md:block text-xs">
                SYS_VER 1.0.5 // CLASSIFIED
            </div>
        </div>

        {/* Main Content Area */}
        <div className="flex-1 w-full max-w-7xl flex flex-col md:flex-row gap-0 md:gap-4 p-0 md:p-4 overflow-hidden">
            
            {/* LEFT: Navigation & List */}
            <div className="flex-1 flex flex-col h-[40vh] md:h-full gap-2 md:gap-4 overflow-hidden border-b-4 md:border-b-0 border-black bg-zinc-100 p-2 md:p-0 md:bg-transparent">
                {/* Tabs */}
                <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-hide shrink-0">
                    {(['OPERATORS', 'HOSTILES', 'ANOMALIES', 'TRINKETS', 'MECHANICS', 'UPGRADES', 'STAGES'] as Category[]).map(cat => (
                        <button
                            key={cat}
                            onClick={() => { setActiveTab(cat); setSelectedItem(null); }}
                            className={`px-3 py-2 md:px-4 md:py-3 font-black text-xs md:text-sm border-4 border-black uppercase whitespace-nowrap transition-all
                            ${activeTab === cat ? 'bg-lime-400 text-black translate-y-1' : 'bg-white text-gray-500 hover:bg-gray-100'}`}
                        >
                            {cat}
                        </button>
                    ))}
                </div>

                {/* Grid Container */}
                <div className="flex-1 bg-white border-4 border-black brutal-shadow overflow-y-auto p-2 md:p-4">
                    <div className="grid grid-cols-4 sm:grid-cols-5 md:grid-cols-4 lg:grid-cols-5 gap-2 md:gap-3">
                        {listItems.map((item) => (
                            <button
                                key={item.id}
                                onClick={() => setSelectedItem(item)}
                                className={`aspect-square p-1 border-2 md:border-4 flex flex-col items-center justify-center gap-1 transition-all group relative overflow-hidden
                                ${selectedItem?.id === item.id ? 'bg-black text-white border-black' : 'bg-white border-gray-300 hover:border-black'}
                                ${(item as any).isLocked ? 'opacity-60 bg-gray-200' : ''}`}
                            >
                                {/* Rarity Border for Trinkets */}
                                {(item as any).rarityColor && (
                                    <div className="absolute top-0 right-0 w-3 h-3 border-b-2 border-l-2 border-inherit" style={{ backgroundColor: (item as any).rarityColor }}></div>
                                )}

                                <div className={`p-1 md:p-2 rounded-full border-2 border-transparent group-hover:scale-110 transition-transform`}>
                                    {item.icon}
                                </div>
                                <div className="font-bold text-[8px] md:text-[10px] uppercase text-center leading-tight line-clamp-2 w-full px-0.5">
                                    {item.name}
                                </div>
                                {selectedItem?.id === item.id && (
                                    <div className="absolute inset-0 border-4 border-lime-400 pointer-events-none"></div>
                                )}
                            </button>
                        ))}
                    </div>
                </div>
            </div>

            {/* RIGHT: Detail View */}
            <div className="flex-[1.5] h-[60vh] md:h-full overflow-hidden">
                <div className="h-full bg-zinc-800 border-4 border-black brutal-shadow p-4 md:p-8 relative flex flex-col text-white pattern-cross">
                    {/* Corner Decor */}
                    <div className="absolute top-0 left-0 w-8 h-8 border-t-4 border-l-4 border-lime-400"></div>
                    <div className="absolute top-0 right-0 w-8 h-8 border-t-4 border-r-4 border-lime-400"></div>
                    <div className="absolute bottom-0 left-0 w-8 h-8 border-b-4 border-l-4 border-lime-400"></div>
                    <div className="absolute bottom-0 right-0 w-8 h-8 border-b-4 border-r-4 border-lime-400"></div>

                    {selectedItem ? (
                        <div className="animate-in fade-in slide-in-from-right-4 duration-300 h-full flex flex-col overflow-y-auto pr-2 custom-scrollbar">
                            {/* Header */}
                            <div className="flex items-start justify-between border-b-4 border-white pb-4 mb-4 shrink-0">
                                <div>
                                    <div className="text-lime-400 font-mono font-bold text-xs mb-1">ID: {selectedItem.id}</div>
                                    <h2 className={`text-3xl md:text-5xl font-black uppercase leading-none brutal-text-stroke tracking-wide break-words ${(selectedItem as any).isLocked ? 'blur-sm' : ''}`}>
                                        {selectedItem.name}
                                    </h2>
                                </div>
                                <div className="hidden md:block transform rotate-6 bg-white border-4 border-black p-3 text-black">
                                    {React.cloneElement(selectedItem.icon as React.ReactElement<any>, { size: 40 })}
                                </div>
                            </div>

                            {/* Description */}
                            <div className="mb-6 shrink-0">
                                <h3 className="text-sm font-black bg-white text-black inline-block px-2 mb-2">描述 // DESCRIPTION</h3>
                                <div className="bg-black/30 p-4 border-l-4 border-lime-400">
                                    <p className={`text-base md:text-lg font-medium leading-relaxed opacity-90 text-gray-200 ${(selectedItem as any).isLocked ? 'text-red-400 font-black' : ''}`}>
                                        {selectedItem.desc}
                                    </p>
                                    
                                    {/* Keyword Tags Display */}
                                    {selectedItem.tags && (
                                        <div className="flex flex-wrap gap-2 mt-4 pt-4 border-t border-white/20">
                                            {selectedItem.tags.map((tag: string) => (
                                                <span key={tag} className="text-xs font-black bg-white/10 px-2 py-1 border border-white/30 text-lime-400">
                                                    {TAG_TRANSLATIONS[tag] || tag}
                                                </span>
                                            ))}
                                        </div>
                                    )}
                                    
                                    {/* Unlock Hint */}
                                    {(selectedItem as any).unlockCondition && (
                                        <div className="mt-4 pt-4 border-t border-red-500/50 text-red-400 font-black text-sm flex items-center gap-2 animate-pulse">
                                            <Lock size={16}/>
                                            {(selectedItem as any).unlockCondition}
                                        </div>
                                    )}
                                </div>
                            </div>

                            {/* Stats Grid */}
                            {selectedItem.stats && Object.keys(selectedItem.stats).length > 0 && (
                                <div className="mt-auto shrink-0">
                                    <h3 className="text-sm font-black bg-white text-black inline-block px-2 mb-3">参数 // DATA</h3>
                                    <div className="grid grid-cols-2 gap-3">
                                        {Object.entries(selectedItem.stats).map(([key, value]) => (
                                            <div key={key} className="bg-zinc-900 border-2 border-white p-3 flex flex-col">
                                                <span className="text-gray-500 font-mono text-[10px] md:text-xs uppercase">{key}</span>
                                                <span className="text-lg md:text-xl font-black text-lime-400 truncate" title={String(value)}>{value as React.ReactNode}</span>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            )}
                        </div>
                    ) : (
                        <div className="h-full flex flex-col items-center justify-center text-gray-500 opacity-50">
                            <Info size={60} className="mb-4" />
                            <div className="text-xl font-black uppercase tracking-widest text-center">
                                从左侧选择项目<br/>查看详细数据
                            </div>
                        </div>
                    )}
                </div>
            </div>

        </div>
    </div>
  );
};

export default Collection;
