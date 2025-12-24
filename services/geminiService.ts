
import { GoogleGenAI, Type } from "@google/genai";
import { WeatherData, AIInsight } from "../types";

export const getWeatherInsights = async (weather: WeatherData): Promise<AIInsight> => {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  
  const prompt = `
    请为城市 ${weather.city} 生成一段具有诗意且视觉感强的天气总结及生活建议。
    当前天气状况为 ${weather.condition}，气温 ${weather.temp}°C（最高: ${weather.high}, 最低: ${weather.low}）。
    风速为 ${weather.windSpeed} km/h，湿度为 ${weather.humidity}%。
    
    请使用中文回复。风格要专业、优雅且具有启发性。重点突出当天的“氛围感”。
  `;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            summary: { type: Type.STRING, description: "一段关于天气的诗意总结，约2句话。" },
            lifestyleTip: { type: Type.STRING, description: "针对今天天气的具体活动建议。" },
            dressCode: { type: Type.STRING, description: "基于天气状况的穿衣指南。" },
            adventureScore: { type: Type.NUMBER, description: "1-100分的户外冒险指数。" }
          },
          required: ["summary", "lifestyleTip", "dressCode", "adventureScore"]
        }
      }
    });

    return JSON.parse(response.text);
  } catch (error) {
    console.error("AI Insights Error:", error);
    return {
      summary: "大自然正在绘制它独有的杰作，请静静感受天空的律动。",
      lifestyleTip: "非常适合专注工作或进行一次安静的散步。",
      dressCode: "建议适度叠穿，以应对当天的气温变化。",
      adventureScore: 75
    };
  }
};
