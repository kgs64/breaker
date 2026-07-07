
import React, { useState, useEffect, useRef } from 'react';
import { DemoPlayerStats, Element, Rarity, Trinket, Anomaly, DishType } from '../types';
import { ANOMALIES } from '../entities/AnomalyEntity';
import { SHOP_PRICES, ECONOMY, RARITY_COLORS, MAX_TRINKETS, TAG_TRANSLATIONS, ACHIEVEMENTS } from '../constants';
import { TRINKET_REGISTRY } from '../entities/TrinketEntity';
import { BALL_UPGRADES, PADDLE_UPGRADES, WOK_UPGRADES, ShopUpgrade } from '../entities/UpgradeData';
import { isModifierActive } from '../entities/ChallengeModifiers';
import { loadGlobalData, saveGlobalData } from '../services/storageService';
import { 
    Target, Flame, Snowflake, Activity, Shield, ArrowRight, Zap, Ghost, Box, Lock, RefreshCw, Gift, Briefcase, FlaskConical, Check, X, Info,
    Circle, MoveUp, Scroll, CloudLightning, FlagTriangleRight, Wind, CupSoda, Syringe, Minimize, Spade, Smile, Banana, Dices, BatteryCharging, Sword, Gem, WrapText, Rocket, Axe, FlaskRound, ShoppingBag, Dna, Repeat, FlameKindling, Atom, Biohazard, Weight, Orbit, Skull, Coins, Landmark, TrendingUp, Sparkles, Banknote, Utensils, IceCream, Castle,
    Settings, Volume2, Monitor, Waves, Archive
} from 'lucide-react';
import { soundManager } from '../services/soundManager';
import InventoryOverlay from './InventoryOverlay';

interface DemoShopProps {
  stats: DemoPlayerStats;
  setStats: React.Dispatch<React.SetStateAction<DemoPlayerStats>>;
  onExit: () => void;
}

type TabType = 'BALLS' | 'PADDLES' | 'TRINKETS' | 'ANOMALIES' | 'KITCHEN';

interface ShopInventory {
    balls: ShopUpgrade[];
    paddles: ShopUpgrade[];
    trinkets: Trinket[];
    anomalies: Anomaly[];
    wokUpgrades: ShopUpgrade[];
}

const DemoShop: React.FC<DemoShopProps> = ({ stats, setStats, onExit }) => {
  const [activeTab, setActiveTab] = useState<TabType>('BALLS');
  const [seed, setSeed] = useState(0);
  const [showInventory, setShowInventory] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  
  const [settings, setSettings] = useState(() => {
      const global = loadGlobalData();
      return global.settings || { bgmVolume: 40, sfxVolume: 50, shakeIntensity: 80, enableEffects: true, targetFPS: 60 };
  });

  const updateGlobalSettings = (newSettings: typeof settings) => {
      setSettings(newSettings);
      const global = loadGlobalData();
      saveGlobalData({ ...global, settings: { ...global.settings, ...newSettings } });
  };

  useEffect(() => {
      soundManager.setVolumes(settings.bgmVolume / 100, settings.sfxVolume / 100);
  }, [settings.bgmVolume, settings.sfxVolume]);
  
  const [shopItems, setShopItems] = useState<ShopInventory | null>(null);

  const [selectedItem, setSelectedItem] = useState<{
      type: TabType;
      index: number;
      data: any;
      cost: number;
      currency: string;
      isBought: boolean;
      isOwned: boolean;
  } | null>(null);
  
  const [isConfirmingBuy, setIsConfirmingBuy] = useState(false);

  const [purchasedSlots, setPurchasedSlots] = useState<Record<string, number[]>>({
      'BALLS': [], 'PADDLES': [], 'TRINKETS': [], 'ANOMALIES': [], 'KITCHEN': []
  });

  const hasWok = stats.trinkets.includes('iron_wok');

  const isChallengeInflation = isModifierActive(stats.challengeModifiers, 'CHALLENGE_PRICE_UP');
  let priceMultiplier = isChallengeInflation ? 1.2 : 1.0;
  
  const isHyperInflation = stats.activeRunAnomalies?.includes('ANOMALY_INFLATION');
  if (isHyperInflation) priceMultiplier *= 2.0;

  // APPLY CUSTOM PRICE MULTIPLIER
  if (stats.customPriceMult && stats.customPriceMult !== 1.0) {
      priceMultiplier *= stats.customPriceMult;
  }

  const getPrice = (base: number, id: string = '', isWokUpgrade: boolean = false) => {
      if (isWokUpgrade) {
          const count = (stats.upgradeCounts && stats.upgradeCounts[id]) || 0;
          return id === 'WOK_FERMENTATION' ? base + (count * 5) : base + (count * 10);
      }
      const inflationCost = Math.ceil(base * priceMultiplier);
      const count = (stats.upgradeCounts && stats.upgradeCounts[id]) || 0;
      return inflationCost + (count * 2);
  };

  const seededRandom = (s: number) => {
      const x = Math.sin(s++) * 10000;
      return x - Math.floor(x);
  }

  const getTrinketIcon = (iconName: string, className: string = "") => {
      const size = 32;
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
          default: return <Gift size={size} className={className} />;
      }
  };

  const generateInventory = (currentSeed: number, previousItems?: ShopInventory) => {
      const slotBonus = stats.globalShopSlotBonus || 0;
      const globalData = loadGlobalData();
      const unlockedIDs = globalData.unlockedAchievements || [];
      const isTrinketUnlocked = (tid: string) => {
          const achievement = ACHIEVEMENTS.find(a => a.rewardId === tid);
          return achievement ? unlockedIDs.includes(achievement.id) : true;
      };

      const ballPool = BALL_UPGRADES.filter(u => !u.checkOwned || !u.checkOwned(stats));
      const balls: ShopUpgrade[] = [];
      let availableBallPool = [...ballPool];
      if (previousItems) {
          const prevIds = previousItems.balls.map(b => b.id);
          const filtered = availableBallPool.filter(b => !prevIds.includes(b.id));
          if (filtered.length >= 3) availableBallPool = filtered;
      }
      const ballCount = 3 + slotBonus;
      for (let i = 0; i < ballCount; i++) {
          if (availableBallPool.length === 0) break;
          const s = stats.totalScore + currentSeed + i * 42; 
          const index = Math.floor(seededRandom(s) * availableBallPool.length);
          balls.push(availableBallPool[index]);
          availableBallPool.splice(index, 1);
      }

      const paddlePool = PADDLE_UPGRADES.filter(u => !u.checkOwned || !u.checkOwned(stats));
      const paddles: ShopUpgrade[] = [];
      let availablePaddlePool = [...paddlePool];
      if (previousItems) {
          const prevIds = previousItems.paddles.map(p => p.id);
          const filtered = availablePaddlePool.filter(p => !prevIds.includes(p.id));
          if (filtered.length >= 4) availablePaddlePool = filtered;
      }
      const paddleCount = 4 + slotBonus;
      for (let i = 0; i < paddleCount; i++) {
          if (availablePaddlePool.length === 0) break;
          const s = stats.totalScore + currentSeed + i * 123;
          const index = Math.floor(seededRandom(s) * availablePaddlePool.length);
          paddles.push(availablePaddlePool[index]);
          availablePaddlePool.splice(index, 1);
      }

      const availableTrinkets = Object.values(TRINKET_REGISTRY).filter(t => (!stats.trinkets.includes(t.id)) && t.rarity !== 'HIDDEN' && isTrinketUnlocked(t.id) && !t.cookingRelated);
      const trinkets: Trinket[] = [];
      const getRarity = (val: number): Rarity => {
          if (val < 0.35) return 'COMMON';
          if (val < 0.70) return 'RARE';
          if (val < 0.90) return 'EPIC';
          return 'LEGENDARY';
      };
      const ownedTags = stats.trinkets.flatMap(tid => TRINKET_REGISTRY[tid]?.tags || []);
      let tempTrinketPool = [...availableTrinkets];
      if (previousItems) {
          const prevIds = previousItems.trinkets.map(t => t.id);
          const filtered = tempTrinketPool.filter(t => !prevIds.includes(t.id));
          if (filtered.length >= 6) tempTrinketPool = filtered;
      }
      const trinketCount = 6 + slotBonus;
      for (let i = 0; i < trinketCount; i++) {
          const raritySeed = seededRandom(stats.totalScore + currentSeed + i * 13);
          const targetRarity = getRarity(raritySeed);
          const rarityPool = tempTrinketPool.filter(t => t.rarity === targetRarity);
          if (rarityPool.length > 0) {
              const itemSeed = seededRandom(stats.totalScore + currentSeed + i * 99);
              let totalWeight = 0;
              const weightedPool = rarityPool.map(t => {
                  let weight = 1; 
                  if (t.tags) t.tags.forEach(tag => { if (ownedTags.includes(tag)) weight += 3; });
                  if (t.id.includes('bracelet')) weight *= 0.2; 
                  totalWeight += weight;
                  return { item: t, weight };
              });
              let randomWeight = itemSeed * totalWeight;
              let selectedItem = weightedPool[0].item;
              for (const entry of weightedPool) {
                  randomWeight -= entry.weight;
                  if (randomWeight < 0) { selectedItem = entry.item; break; }
              }
              trinkets.push(selectedItem);
              const globalIndex = tempTrinketPool.indexOf(selectedItem);
              if (globalIndex > -1) tempTrinketPool.splice(globalIndex, 1);
          }
      }

      const anomalyShuffled = [...ANOMALIES].sort(() => seededRandom(currentSeed + 100) - 0.5);
      const anomalies = anomalyShuffled.slice(0, 3);
      const wokUpgrades = WOK_UPGRADES;
      return { balls, paddles, trinkets, anomalies, wokUpgrades };
  };

  useEffect(() => {
      soundManager.playBGM('SHOP');
      if (!shopItems) setShopItems(generateInventory(seed));
      return () => soundManager.stopBGM();
  }, []); 

  useEffect(() => { setSelectedItem(null); setIsConfirmingBuy(false); }, [activeTab, seed]);

  const handleSelectItem = (type: TabType, index: number, data: any) => {
      if (selectedItem?.type === type && selectedItem?.index === index) { handleBuy(); return; }
      soundManager.playUI('CLICK');
      let cost = 0;
      let currency = 'GOLD';
      let isBought = purchasedSlots[type]?.includes(index);
      let isOwned = false;
      if (type === 'BALLS' || type === 'PADDLES') {
          const u = data as ShopUpgrade;
          cost = getPrice(u.cost, u.id);
          const currentPurchases = stats.upgradeCounts?.[u.id] || 0;
          // Fix: Declared maxReached
          const maxReached = u.maxPurchases ? currentPurchases >= u.maxPurchases : false;
          isOwned = (u.checkOwned ? u.checkOwned(stats) : false) || maxReached;
      } else if (type === 'TRINKETS') {
          const t = data as Trinket;
          cost = getPrice(t.price);
          isOwned = stats.trinkets.includes(t.id);
      } else if (type === 'ANOMALIES') {
          const a = data as Anomaly;
          cost = getPrice(a.cost);
          isOwned = stats.activeAnomalies?.includes(a.id) || false;
      } else if (type === 'KITCHEN') {
          const u = data as ShopUpgrade;
          cost = getPrice(u.baseCost || u.cost, u.id, true);
          currency = u.currencyType || 'DISH_ANY';
          isBought = false;
          isOwned = false;
      }
      setSelectedItem({ type, index, data, cost, currency, isBought, isOwned });
      setIsConfirmingBuy(false);
  };

  const checkCanAfford = (cost: number, currency: string) => {
      if (currency === 'GOLD') return stats.gold >= cost;
      const counts = stats.dishCounts;
      if (!counts) return false;
      if (currency === 'DISH_ANY') {
          const total = (Object.values(counts) as number[]).reduce((a, b) => a + b, 0);
          return total >= cost;
      } else {
          const type = currency.replace('DISH_', '') as DishType;
          return (counts[type] || 0) >= cost;
      }
  };

  const deductCurrency = (cost: number, currency: string) => {
      if (currency === 'GOLD') { setStats(prev => ({ ...prev, gold: prev.gold - cost })); return; }
      setStats(prev => {
          const newCounts = { ...prev.dishCounts };
          if (currency === 'DISH_ANY') {
              let remaining = cost;
              for (const key of Object.keys(newCounts) as DishType[]) {
                  if (remaining <= 0) break;
                  const take = Math.min(newCounts[key], remaining);
                  newCounts[key] -= take;
                  remaining -= take;
              }
          } else {
              const type = currency.replace('DISH_', '') as DishType;
              newCounts[type] = Math.max(0, (newCounts[type] || 0) - cost);
          }
          return { ...prev, dishCounts: newCounts };
      });
  };

  const handleBuy = () => {
      if (!selectedItem) return;
      const { type, index, data, cost, currency } = selectedItem;
      if (type !== 'KITCHEN') {
          if (purchasedSlots[type]?.includes(index)) return;
          if (type === 'TRINKETS' && stats.trinkets.includes(data.id)) return;
          if (type === 'ANOMALIES' && stats.activeAnomalies?.includes(data.id)) return;
          if ((type === 'BALLS' || type === 'PADDLES') && data.maxPurchases) {
               const count = stats.upgradeCounts?.[data.id] || 0;
               if (count >= data.maxPurchases) return;
          }
      }
      if (!isConfirmingBuy) { setIsConfirmingBuy(true); soundManager.playUI('CLICK'); return; }
      if (!checkCanAfford(cost, currency)) { soundManager.playUI('ERROR'); return; }
      deductCurrency(cost, currency);
      if (type === 'BALLS' || type === 'PADDLES' || type === 'KITCHEN') {
          const u = data as ShopUpgrade;
          setStats(prev => {
              let newState = u.effect(prev);
              if ((u.id === 'POWER_UP' || u.id === 'KINETIC_SUBVERSION') && prev.characterId === 'WARRIOR') newState = { ...newState, paddlePower: newState.paddlePower + 3 };
              const counts = newState.upgradeCounts || {};
              return { ...newState, upgradeCounts: { ...counts, [u.id]: (counts[u.id] || 0) + 1 } };
          });
          if (type === 'KITCHEN') {
              const nextCost = getPrice(u.baseCost || u.cost, u.id, true) + (u.id === 'WOK_FERMENTATION' ? 5 : 10);
              setSelectedItem(prev => prev ? { ...prev, cost: nextCost } : null);
          }
      } else if (type === 'TRINKETS') {
          const t = data as Trinket;
          if (stats.trinkets.length >= stats.unlockedTrinketSlots) { soundManager.playUI('ERROR'); alert("背包已满！"); return; }
          let extraSlots = 0, addedTrinkets = [t.id], extraStockTimer = stats.stockTimer || 0, extraMass = 0, extraShieldCharges = stats.unbeatableShieldCharges, enableRhythm = false, extraBalls = 0;
          if (t.id === 'joker_card') extraSlots = 3;
          if (t.id === 'a_share') extraStockTimer = 2;
          if (t.id === 'gravity_core') extraMass = 1;
          if (t.id === 'unbeatable_shield') extraShieldCharges = 3;
          if (t.id === 'portable_sampler') enableRhythm = true; 
          if (t.id === 'crystal_tower') extraBalls = 2;
          if (t.id === 'garage_band') {
              extraSlots = 3;
              const commons = Object.values(TRINKET_REGISTRY).filter(tr => tr.rarity === 'COMMON' && !stats.trinkets.includes(tr.id) && !addedTrinkets.includes(tr.id) && tr.id !== 'garage_band');
              const shuffled = commons.sort(() => 0.5 - Math.random()).slice(0, 3);
              shuffled.forEach(c => addedTrinkets.push(c.id));
          }
          if (t.id === 'pick_up_leak') setStats(prev => ({ ...prev, gold: prev.gold + 15 }));
          else setStats(prev => ({ ...prev, trinkets: [...prev.trinkets, ...addedTrinkets], unlockedTrinketSlots: Math.min(MAX_TRINKETS, prev.unlockedTrinketSlots + extraSlots), stockTimer: extraStockTimer > 0 ? extraStockTimer : prev.stockTimer, ballMass: prev.ballMass + extraMass, ballCount: prev.ballCount + extraBalls, unbeatableShieldCharges: extraShieldCharges, hasRhythmEngine: prev.hasRhythmEngine || enableRhythm, upgradeCounts: { ...prev.upgradeCounts, [t.id]: (prev.upgradeCounts[t.id] || 0) + 1 } }));
      } else if (type === 'ANOMALIES') {
          const a = data as Anomaly;
          setStats(prev => ({ ...prev, activeAnomalies: [...(prev.activeAnomalies || []), a.id], upgradeCounts: { ...prev.upgradeCounts, [a.id]: (prev.upgradeCounts[a.id] || 0) + 1 } }));
      }
      if (type !== 'KITCHEN') { setPurchasedSlots(prev => ({ ...prev, [type]: [...prev[type], index] })); setSelectedItem(prev => prev ? { ...prev, isBought: true } : null); }
      setIsConfirmingBuy(false);
      soundManager.playPowerup();
  };

  const handleReroll = () => {
      if (stats.gold >= stats.rerollCost) {
          const nextSeed = seed + 1;
          setShopItems(generateInventory(seed + 1, shopItems || undefined));
          setStats(prev => ({ ...prev, gold: prev.gold - prev.rerollCost, rerollCost: prev.rerollCost + ECONOMY.REROLL_INC, upgradeCounts: { ...prev.upgradeCounts, 'REROLL': (prev.upgradeCounts['REROLL'] || 0) + 1 } }));
          setSeed(nextSeed);
          setPurchasedSlots({ 'BALLS': [], 'PADDLES': [], 'TRINKETS': [], 'ANOMALIES': [], 'KITCHEN': [] });
          setSelectedItem(null);
          soundManager.playUI('CONFIRM');
      } else { soundManager.playUI('ERROR'); }
  }

  const renderGrid = () => {
      if (!shopItems) return null;
      let items: any[] = [];
      if (activeTab === 'BALLS') items = shopItems.balls;
      if (activeTab === 'PADDLES') items = shopItems.paddles;
      if (activeTab === 'TRINKETS') items = shopItems.trinkets;
      if (activeTab === 'ANOMALIES') items = shopItems.anomalies;
      if (activeTab === 'KITCHEN') items = shopItems.wokUpgrades;
      if (items.length === 0) return <div className="text-center w-full mt-10 text-gray-400 font-black text-2xl">已售罄 / OUT OF STOCK</div>
      return (
          <div className="grid grid-cols-4 gap-3 md:gap-4 p-4">
              {items.map((item, idx) => {
                  const isSelected = selectedItem?.index === idx && selectedItem?.type === activeTab;
                  const isBought = purchasedSlots[activeTab]?.includes(idx);
                  let isOwned = false, purchaseCount = 0;
                  if (activeTab === 'BALLS' || activeTab === 'PADDLES' || activeTab === 'KITCHEN') {
                      const u = item as ShopUpgrade;
                      purchaseCount = stats.upgradeCounts?.[u.id] || 0;
                      // Fix: Declared maxReached
                      const maxReached = u.maxPurchases ? purchaseCount >= u.maxPurchases : false;
                      isOwned = (u.checkOwned ? u.checkOwned(stats) : false) || maxReached;
                  } else if (activeTab === 'TRINKETS') isOwned = stats.trinkets.includes((item as Trinket).id);
                  else if (activeTab === 'ANOMALIES') isOwned = stats.activeAnomalies?.includes((item as Anomaly).id) || false;
                  const isDisabled = (activeTab !== 'KITCHEN' && (isBought || (isOwned && !isBought)));
                  let borderColor = '#000';
                  if (activeTab === 'TRINKETS') borderColor = RARITY_COLORS[(item as Trinket).rarity] || '#000';
                  if (activeTab === 'KITCHEN') borderColor = '#f97316';
                  return (
                      <button key={idx} onClick={() => handleSelectItem(activeTab, idx, item)} className={`aspect-square flex flex-col items-center justify-center border-4 transition-all relative group overflow-hidden p-1 ${isSelected ? 'bg-black text-white ring-4 ring-lime-400 z-10' : isDisabled ? 'bg-gray-200 opacity-50' : 'bg-white hover:-translate-y-1 hover:shadow-[4px_4px_0px_0px_#000]'}`} style={{ borderColor: isSelected ? '#000' : borderColor }}>
                          <div className={`transform transition-transform mb-1 ${isSelected ? 'scale-110' : 'scale-100'}`}>{activeTab === 'TRINKETS' ? getTrinketIcon((item as Trinket).icon) : activeTab === 'ANOMALIES' ? <Ghost size={32} /> : <item.icon size={32} />}</div>
                          <div className={`text-[8px] md:text-[10px] font-black uppercase text-center leading-tight line-clamp-2 w-full ${isSelected ? 'text-lime-400' : 'text-gray-800'}`}>{item.name}</div>
                          {(activeTab === 'KITCHEN' || (item as any).maxPurchases !== undefined) && (<div className="absolute top-0 left-0 bg-black text-white text-[8px] px-1 font-mono font-bold">LV.{purchaseCount}</div>)}
                          {isDisabled && (<div className="absolute inset-0 flex items-center justify-center bg-black/10 z-20">{isBought ? <Check className="text-green-600" size={48} strokeWidth={4} /> : <Lock className="text-gray-500" size={32} />}</div>)}
                          {activeTab === 'TRINKETS' && (<div className="absolute top-0 right-0 w-4 h-4 border-b-2 border-l-2 border-inherit bg-inherit"></div>)}
                      </button>
                  );
              })}
          </div>
      );
  }

  const renderKeywords = (item: any) => {
      if (activeTab !== 'TRINKETS') return null;
      const t = item as Trinket;
      if (!t.tags) return null;
      const tagColors: Record<string, string> = { 'FIRE': 'bg-red-100 text-red-700 border-red-300', 'ICE': 'bg-cyan-100 text-cyan-700 border-cyan-300', 'VOLT': 'bg-yellow-100 text-yellow-700 border-yellow-300', 'POISON': 'bg-purple-100 text-purple-700 border-purple-300', 'ARCANE': 'bg-fuchsia-100 text-fuchsia-700 border-fuchsia-300', 'NOTE': 'bg-violet-100 text-violet-700 border-violet-300', 'FOCUS': 'bg-amber-100 text-amber-700 border-amber-300', 'COMBO': 'bg-blue-100 text-blue-700 border-blue-300', 'ECONOMY': 'bg-emerald-100 text-emerald-700 border-emerald-300', 'PHYSICS': 'bg-gray-100 text-gray-700 border-gray-300', 'RED': 'bg-red-50 text-red-900 border-red-500', 'ORANGE': 'bg-orange-50 text-orange-900 border-orange-500', 'BALLS': 'bg-blue-50 text-blue-900 border-blue-500' };
      return (
          <div className="flex flex-wrap gap-2 mt-2">{t.tags.map(tag => (<span key={tag} className={`text-[10px] md:text-xs font-black px-2 py-0.5 border rounded-sm ${tagColors[tag] || 'bg-gray-100 text-gray-600 border-gray-300'}`}>{TAG_TRANSLATIONS[tag] || tag}</span>))}</div>
      );
  };

  const tabs = ['BALLS', 'PADDLES', 'TRINKETS', 'ANOMALIES'];
  if (hasWok) tabs.push('KITCHEN');

  return (
    <div className="absolute inset-0 bg-zinc-50 pattern-grid flex flex-col overflow-hidden">
        <div className="flex-none bg-black text-white p-2 md:p-4 flex justify-between items-center z-20">
             <div className="flex items-center gap-4"><div className="text-xl md:text-2xl font-black italic">补给站 // DEPOT</div></div>
             <div className="flex items-center gap-2 md:gap-4">
                 <div className="flex flex-col md:flex-row gap-0 md:gap-4 font-mono font-bold items-end md:items-center text-sm md:text-base">
                     {isChallengeInflation && (<span className="text-red-500 font-black animate-pulse bg-white px-1 text-[10px] md:text-xs">INFLATION +20%</span>)}
                     {isHyperInflation && (<span className="text-red-500 font-black animate-pulse bg-white px-1 text-[10px] md:text-xs">HYPER-INFLATION +100%</span>)}
                     {stats.customPriceMult && stats.customPriceMult !== 1.0 && (<span className="text-cyan-400 font-black bg-white px-1 text-[10px] md:text-xs">CUSTOM PRICE {Math.round(stats.customPriceMult*100)}%</span>)}
                     <span className="text-amber-400">GOLD: ${stats.gold}</span>
                     {hasWok && stats.dishCounts && (<span className="text-orange-400 flex items-center gap-1"><Utensils size={14}/> {Object.values(stats.dishCounts).reduce((a: number, b: number) => a+b, 0)} DISHES</span>)}
                     <button onClick={() => setShowInventory(true)} className="flex items-center gap-1 bg-white text-black px-2 py-1 ml-2 hover:bg-cyan-200"><Briefcase size={16} /> <span className="text-xs">背包 {stats.trinkets.length}/{stats.unlockedTrinketSlots}</span></button>
                 </div>
                 <button onClick={() => { soundManager.playUI('CLICK'); setShowSettings(true); }} className="bg-zinc-800 text-white p-2 border-2 border-white hover:bg-zinc-700 transition-colors"><Settings size={20} /></button>
             </div>
        </div>
        <div className="flex-none flex bg-gray-100 border-b-4 border-black overflow-x-auto scrollbar-hide">
            {tabs.map(tab => (<button key={tab} onClick={() => { setActiveTab(tab as TabType); soundManager.playUI('CLICK'); }} className={`flex-1 py-3 md:py-4 px-2 font-black text-sm md:text-xl uppercase transition-all whitespace-nowrap ${activeTab === tab ? (tab === 'KITCHEN' ? 'bg-orange-500 text-white shadow-inner' : 'bg-lime-400 text-black shadow-inner') : 'text-gray-500 hover:bg-gray-200'}`}>{tab === 'KITCHEN' ? '后厨' : tab}</button>))}
        </div>
        {showSettings && (
             <div className="absolute inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
                 <div className="bg-white p-6 border-4 border-black brutal-shadow flex flex-col gap-6 w-full max-w-sm">
                     <div className="flex justify-between items-center border-b-4 border-black pb-2"><h2 className="text-3xl font-black italic">系统设置</h2><button onClick={() => { soundManager.playUI('CLICK'); setShowSettings(false); }} className="hover:text-red-500"><X size={24} /></button></div>
                     <div className="space-y-4">
                         <div className="border-2 border-black p-2 bg-gray-50"><div className="flex items-center gap-2 font-bold mb-2"><Volume2 size={16} /> 音频控制</div><div className="mb-2"><div className="flex justify-between text-xs font-bold mb-1"><span>音乐 (BGM)</span><span>{settings.bgmVolume}%</span></div><input type="range" min="0" max="100" value={settings.bgmVolume} onChange={(e) => updateGlobalSettings({...settings, bgmVolume: parseInt(e.target.value)})} className="w-full h-2 bg-gray-300 rounded-lg appearance-none cursor-pointer accent-black"/></div><div><div className="flex justify-between text-xs font-bold mb-1"><span>音效 (SFX)</span><span>{settings.sfxVolume}%</span></div><input type="range" min="0" max="100" value={settings.sfxVolume} onChange={(e) => updateGlobalSettings({...settings, sfxVolume: parseInt(e.target.value)})} className="w-full h-2 bg-gray-300 rounded-lg appearance-none cursor-pointer accent-black"/></div></div>
                         <div className="border-2 border-black p-2 bg-gray-50"><div className="flex items-center gap-2 font-bold mb-2"><Monitor size={16} /> 视觉效果</div><div className="mb-2 flex items-center justify-between"><span className="text-xs font-bold">高画质特效</span><button onClick={() => updateGlobalSettings({...settings, enableEffects: !settings.enableEffects})} className={`w-12 h-6 flex items-center p-1 border-2 border-black transition-colors ${settings.enableEffects ? 'bg-lime-400 justify-end' : 'bg-gray-300 justify-start'}`}><div className="w-3 h-3 bg-black"></div></button></div><div><div className="flex justify-between text-xs font-bold mb-1"><span className="flex items-center gap-1"><Waves size={12}/> 震动强度</span><span>{settings.shakeIntensity}%</span></div><input type="range" min="0" max="200" value={settings.shakeIntensity} onChange={(e) => updateGlobalSettings({...settings, shakeIntensity: parseInt(e.target.value)})} className="w-full h-2 bg-gray-300 rounded-lg appearance-none cursor-pointer accent-black"/></div></div>
                     </div>
                     <button onClick={() => { soundManager.playUI('CLICK'); setShowSettings(false); }} className="bg-black text-white py-3 font-black text-xl hover:bg-gray-800 transition-all border-4 border-black">关闭</button>
                 </div>
             </div>
        )}
        {showInventory && ( <InventoryOverlay stats={stats} setStats={setStats} onClose={() => setShowInventory(false)} /> )}
        <div className="flex-1 overflow-y-auto w-full bg-white/50 pb-[350px]"><div className="w-full max-w-4xl mx-auto">{renderGrid()}</div></div>
        <div className="absolute bottom-0 left-0 w-full h-[350px] md:h-[260px] bg-white border-t-4 border-black shadow-[0_-4px_20px_rgba(0,0,0,0.1)] flex flex-col z-30 pb-4 md:pb-0">
            <div className="flex-1 p-4 md:p-6 flex flex-col md:flex-row gap-4 md:gap-6 overflow-hidden">
                {selectedItem ? (
                    <>
                        <div className="flex-1 flex flex-col justify-center overflow-y-auto md:overflow-visible"><div className="flex items-center gap-3 mb-2 shrink-0"><h2 className="text-xl md:text-3xl font-black uppercase leading-none">{selectedItem.data.name}</h2>{activeTab === 'TRINKETS' && (<span className="text-xs font-mono font-bold px-2 py-1 bg-black text-white" style={{ backgroundColor: RARITY_COLORS[selectedItem.data.rarity] || '#000' }}>{selectedItem.data.rarity}</span>)}</div><p className="text-sm md:text-base font-medium text-gray-700 leading-snug">{selectedItem.data.description}</p>{renderKeywords(selectedItem.data)}</div>
                        <div className="w-full md:w-64 shrink-0 flex flex-col gap-2 justify-end md:justify-center">
                            <div className="flex justify-between md:block text-right items-center">
                                <div className="text-xs text-gray-500 font-black uppercase md:mb-1">价格</div>
                                <div className={`text-3xl md:text-4xl font-black ${checkCanAfford(selectedItem.cost, selectedItem.currency) ? 'text-black' : 'text-red-500'}`}>{selectedItem.currency !== 'GOLD' ? (<span className="flex items-center justify-end gap-1">{selectedItem.cost} <Utensils size={24}/></span>) : (`$${selectedItem.cost}`)}</div>
                                {selectedItem.currency !== 'GOLD' && (<div className="text-[10px] text-gray-400 font-mono">{selectedItem.currency === 'DISH_ANY' ? '(任意菜肴)' : `(${selectedItem.currency.replace('DISH_', '')})`}</div>)}
                            </div>
                            {activeTab !== 'KITCHEN' && (selectedItem.isBought || (selectedItem.isOwned && !selectedItem.isBought)) ? (<div className="bg-gray-200 text-gray-500 font-black text-center py-2 md:py-3 border-2 border-gray-300">{selectedItem.isBought ? "本次已购" : "已拥有"}</div>) : (<button disabled={!checkCanAfford(selectedItem.cost, selectedItem.currency)} onClick={handleBuy} className={`py-1 md:py-2 px-3 md:px-4 font-black text-sm md:text-lg border-4 border-black flex items-center justify-center gap-2 transition-all shadow-[2px_2px_0px_0px_#000] active:shadow-none active:translate-x-[2px] active:translate-y-[2px] ${!checkCanAfford(selectedItem.cost, selectedItem.currency) ? 'bg-gray-300 text-gray-500 cursor-not-allowed border-gray-400' : isConfirmingBuy ? 'bg-lime-400 animate-pulse' : 'bg-black text-white hover:bg-gray-800'}`}>{isConfirmingBuy ? <span className="flex items-center gap-2"><Check size={16}/> 确认购买?</span> : "购买"}</button>)}
                        </div>
                    </>
                ) : ( <div className="w-full h-full flex flex-col items-center justify-center text-gray-400"><Info size={48} className="mb-2 opacity-50"/><p className="font-mono font-bold text-lg">选择上方物品查看详情</p></div>)}
            </div>
            <div className="h-14 md:h-16 bg-zinc-100 border-t-2 border-gray-300 flex items-center justify-between px-4 md:px-6 shrink-0"><button onClick={handleReroll} disabled={stats.gold < stats.rerollCost} className={`flex items-center gap-2 font-black text-xs md:text-base px-3 py-2 border-2 border-black bg-white transition-all ${stats.gold < stats.rerollCost ? 'opacity-50' : 'hover:bg-red-100 hover:text-red-600'}`}><RefreshCw size={14} /> 刷新 (${stats.rerollCost})</button><button onClick={() => { soundManager.playUI('CLICK'); onExit(); }} className="flex items-center gap-2 font-black text-xs md:text-base px-4 py-2 bg-black text-white border-2 border-black hover:bg-lime-400 hover:text-black hover:border-black transition-all group">离开商店 <ArrowRight size={14} className="group-hover:translate-x-1 transition-transform" /></button></div>
        </div>
    </div>
  );
};

export default DemoShop;
