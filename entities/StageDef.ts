
import { DemoStageConfig, DemoPlayerStats } from '../types';
import { IS_MOBILE } from '../constants';
import { isModifierActive } from './ChallengeModifiers';

export const generateStageConfig = (t: number, s: number, currentStats: DemoPlayerStats): DemoStageConfig => {
      let targetScore = 1000;
      let hpScalar = 1.0;
      let name = `TIER ${t} // ${s}`;
      let type: 'NORMAL' | 'ELITE' | 'BOSS' = 'NORMAL';
      
      let rows = IS_MOBILE ? 8 : 6; 
      let hazardMod = 0;
      let bossModifiers: string[] = [];

      const isBossRush = isModifierActive(currentStats.challengeModifiers, 'CHALLENGE_BOSS_RUSH');
      const isDoubleBoss = isModifierActive(currentStats.challengeModifiers, 'CHALLENGE_DOUBLE_BOSS');

      if (s === 3 || isBossRush) {
          type = 'BOSS';
          const spawnBosses = ['TECH_LOCKDOWN', 'DOOM_DAY', 'DEMON_HORD', 'ZOMBIE_DAY'];
          let validLayoutBosses = ['RAINBOW_WALL', 'FORTRESS_WALL', 'BOSS_SHIFTING', 'BOSS_FACTORY'];
          
          if (t === 1) validLayoutBosses = validLayoutBosses.filter(b => b !== 'BOSS_FACTORY');
          if (t === 2) validLayoutBosses = validLayoutBosses.filter(b => b !== 'RAINBOW_WALL');

          if (isDoubleBoss) {
              if (Math.random() < 0.5) {
                  const l = validLayoutBosses[Math.floor(Math.random() * validLayoutBosses.length)];
                  const s = spawnBosses[Math.floor(Math.random() * spawnBosses.length)];
                  bossModifiers = [l, s];
              } else {
                  const shuffled = [...spawnBosses].sort(() => 0.5 - Math.random());
                  bossModifiers = shuffled.slice(0, 2);
              }
              name += " (DUAL)";
          } else {
              const all = [...validLayoutBosses, ...spawnBosses];
              const chosen = all[Math.floor(Math.random() * all.length)];
              bossModifiers = [chosen];
          }

          if (isBossRush && s !== 3) name = `${t}-${s} 畸变首领`;
      }

      if (t === 1) {
          if (s === 1) { name = "1-1 基础协议"; targetScore = 600; hpScalar = 1.0; }
          else if (s === 2) { name = "1-2 预热测试"; type = isBossRush ? 'BOSS' : 'ELITE'; targetScore = 1500; hpScalar = 1.4; rows = IS_MOBILE ? 9 : 7; hazardMod = 0.2; }
          else { name = "1-3 核心主机 I"; targetScore = 4000; hpScalar = 4.0; rows = IS_MOBILE ? 10 : 8; hazardMod = 0.5; }
      } else if (t === 2) {
          if (s === 1) { name = "2-1 工业废墟"; targetScore = 8000; hpScalar = 2.4; rows = IS_MOBILE ? 9 : 7; hazardMod = 0.2; }
          else if (s === 2) { name = "2-2 自动化产线"; type = isBossRush ? 'BOSS' : 'ELITE'; targetScore = 15000; hpScalar = 3.2; rows = IS_MOBILE ? 10 : 8; hazardMod = 0.3; }
          else { name = "2-3 污染核心"; targetScore = 35000; hpScalar = 8.0; rows = IS_MOBILE ? 12 : 10; hazardMod = 0.6; }
      } else if (t === 3) {
           name = `3-${s} 生化实验室`;
           targetScore = 60000 * Math.pow(1.5, s-1);
           hpScalar = 8.0 + (s * 2); 
           rows = IS_MOBILE ? 11 : 9;
           hazardMod = 0.4;
      } else if (t === 4) {
           name = `4-${s} 畸变核心`;
           targetScore = 150000 * Math.pow(1.5, s-1);
           hpScalar = 15.0 + (s * 3);
           rows = IS_MOBILE ? 13 : 11;
           hazardMod = 0.6;
      } else if (t === 5) {
           name = `5-${s} 终焉视界`;
           targetScore = 300000 * Math.pow(1.6, s-1);
           hpScalar = 25.0 + (s * 5);
           rows = IS_MOBILE ? 14 : 12;
           hazardMod = 0.8;
      } else {
          const scalingFactor = Math.pow(2.2, t - 3);
          name = `TIER ${t} // ${s}`;
          targetScore = Math.floor(100000 * scalingFactor * s);
          hpScalar = 10 + (t * 2);
          rows = IS_MOBILE ? 13 : 11;
          hazardMod = 0.5;
      }

      if (isModifierActive(currentStats.challengeModifiers, 'CHALLENGE_HP_UP')) hpScalar *= 1.2;
      if (isModifierActive(currentStats.challengeModifiers, 'CHALLENGE_SCORE_UP')) targetScore = Math.floor(targetScore * 1.3);
      if (currentStats.globalBrickHpMult) hpScalar *= currentStats.globalBrickHpMult;

      // APPLY CUSTOM HP MULTIPLIER
      if (currentStats.customHpMult && currentStats.customHpMult !== 1.0) {
          hpScalar *= currentStats.customHpMult;
      }

      return {
          id: t * 10 + s, tier: t, stage: s, type, targetScore, brickHpScalar: hpScalar, rows, hazardMod, name, bossModifiers
      };
  };
