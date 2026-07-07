
import { GoogleGenAI } from "@google/genai";

// Fix: Removed global initialization and assume process.env.API_KEY is pre-configured and valid.

export const generateShopkeeperTalk = async (gameState: any, mode: string) => {
  // Fix: Create instance right before call using process.env.API_KEY directly
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

  try {
    const prompt = `
      你是一个Roguelike游戏中的黑市商人，风格是“新波普粗野主义”。
      你说话简短、犀利、有点神经质，喜欢用艺术术语或反乌托邦的梗。
      玩家当前模式：${mode === 'WILD' ? '狂野模式' : '普通模式'}。
      玩家状态：${gameState.currentHealth} HP, ${gameState.gold} 金币。
      玩家刚完成了第 ${gameState.level} 关。
      
      请生成一句简短的欢迎语或吐槽（15字以内，中文）。
      风格参考：安迪·沃霍尔遇见赛博朋克混混。
    `;

    // Fix: Using 'gemini-3-flash-preview' for basic text tasks
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: prompt,
    });

    // Fix: Access response.text property directly
    return response.text.trim();
  } catch (error) {
    console.error("Gemini Error:", error);
    return "交易系统连接中...";
  }
};

export const generateCollectionLore = async (item: string) => {
    // Fix: Create instance right before call using process.env.API_KEY directly
    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  
    try {
      const prompt = `
        为游戏道具“${item}”写一段简短的、神秘的背景描述（中文）。
        游戏风格：高对比度、波普艺术、荒诞、现代工业。
        限制：2句话以内，充满想象力。
      `;
  
      // Fix: Using 'gemini-3-flash-preview' for basic text tasks
      const response = await ai.models.generateContent({
        model: 'gemini-3-flash-preview',
        contents: prompt,
      });
  
      // Fix: Access response.text property directly
      return response.text.trim();
    } catch (error) {
      console.error("Gemini Error:", error);
      return "未知的人造物。";
    }
  };
