import { GoogleGenAI, Type } from "@google/genai";

const getAiClient = (passedKey?: string) => {
  const apiKey = passedKey || process.env.API_KEY || (typeof window !== 'undefined' ? localStorage.getItem('gemini_api_key') : null);
  if (!apiKey) {
    return null;
  }
  return new GoogleGenAI({ apiKey });
};

// ==================== Sticker Scale/Aspect Ratio ====================

export type StickerScale = '1:1' | '4:3' | '3:4' | '16:9' | '9:16' | '3:2' | '2:3';

export interface StickerScaleOption {
  id: StickerScale;
  name: string;
  description: string;
}

export const STICKER_SCALES: StickerScaleOption[] = [
  { id: '1:1', name: '1:1 正方形', description: 'Square (default)' },
  { id: '4:3', name: '4:3 横向', description: 'Landscape 4:3' },
  { id: '3:4', name: '3:4 竖向', description: 'Portrait 3:4' },
  { id: '16:9', name: '16:9 宽屏', description: 'Widescreen 16:9' },
  { id: '9:16', name: '9:16 竖屏', description: 'Vertical 9:16' },
  { id: '3:2', name: '3:2 横向', description: 'Landscape 3:2' },
  { id: '2:3', name: '2:3 竖向', description: 'Portrait 2:3' }
];

// ==================== Sticker Style Presets ====================

export interface StickerStyle {
  id: string;
  name: string;        // 中文显示名
  description: string; // 风格描述
}

export const STICKER_STYLES: StickerStyle[] = [
  {
    id: 'line_cute',
    name: '可爱LINE贴纸',
    description: '可爱的卡通二头身角色，适合日常聊天'
  },
  {
    id: 'chibi_expressive',
    name: 'Q版表情包',
    description: '夸张表情的Q版角色，情绪丰富'
  },
  {
    id: 'kawaii_pastel',
    name: '粉彩少女风',
    description: '柔和粉彩配色，梦幻少女感'
  },
  {
    id: 'dynamic_action',
    name: '动感活力风',
    description: '活泼动作姿势，充满活力'
  },
  {
    id: 'cyberpunk_neon',
    name: '赛博朋克霓虹',
    description: '赛博朋克风格，霓虹灯效果，未来科技感，高对比度配色，紫色和蓝色光效'
  },
  {
    id: 'watercolor_soft',
    name: '水彩手绘风',
    description: '水彩画风格，柔和渐变，手绘质感，淡雅配色，艺术感强'
  },
  {
    id: 'retro_showa',
    name: '日式复古昭和',
    description: '昭和时代复古风格，怀旧配色，经典日式美学，温暖色调'
  },
  {
    id: 'pixel_8bit',
    name: '像素艺术8-bit',
    description: '像素艺术风格，8-bit游戏风格，方块像素，复古游戏感'
  },
  {
    id: 'minimalist_clean',
    name: '极简主义',
    description: '极简风格，简洁线条，留白充足，现代感强，配色简约'
  },
  {
    id: 'vintage_grunge',
    name: '复古做旧风',
    description: '复古做旧效果，纹理质感，怀旧色调，略带磨损感'
  },
  {
    id: 'anime_vibrant',
    name: '日系动漫风',
    description: '日系动漫风格，鲜艳配色，大眼睛，流畅线条，动画质感'
  },
  {
    id: 'sketch_pencil',
    name: '铅笔素描风',
    description: '铅笔素描风格，手绘线条，灰度或淡彩，艺术感强'
  },
  {
    id: 'glitch_art',
    name: '故障艺术风',
    description: '故障艺术效果，数字失真，RGB分离，科技故障感'
  },
  {
    id: 'sticker_material',
    name: '真实贴纸质感',
    description: '模拟真实贴纸质感，有光泽感，轻微阴影，立体效果'
  },
  {
    id: 'monochrome_bw',
    name: '黑白单色',
    description: '黑白单色风格，高对比度，经典黑白，简约有力'
  },
  {
    id: 'gradient_dreamy',
    name: '渐变梦幻风',
    description: '渐变色彩，梦幻效果，柔和过渡，彩虹色系'
  }
];

/**
 * Build the generation prompt with base template + user-defined style
 * If user provides a custom style, it takes priority over the preset style
 * Uses English to save tokens while ensuring accuracy
 */
const buildStickerPrompt = (
  style: StickerStyle, 
  customStyle?: string, 
  scale: StickerScale = '1:1'
): string => {
  const basePrompt = `Design a cute chibi character from the reference image and generate 16 LINE-style stickers. Requirements:

- Creative poses and text layouts, diverse and unique designs
- All text on stickers must be in Simplified Chinese (unless user specifies otherwise)
- Character proportions: chibi style (2-head ratio)
- 16 stickers should include: greeting, happy, sad, angry, surprised, thinking, working, resting, exercising, celebrating, thanking, apologizing, cheering, goodnight, good morning, goodbye, and other varied scenarios
- Background must be pure white (#FFFFFF), no other colors or patterns
- Adequate spacing (at least 20px) between each sticker
- All stickers must have the same aspect ratio: ${scale}`;

  // If user provided custom style, prioritize it
  const hasCustomStyle = customStyle && customStyle.trim();
  const styleDescription = hasCustomStyle ? customStyle.trim() : style.description;

  // Build style section
  let styleSection = '';
  if (hasCustomStyle) {
    styleSection = `Visual Style (STRICTLY FOLLOW):
User-specified style: ${styleDescription}

Follow the user's style description precisely, including:
- Color palette and tones
- Art techniques and textures
- Overall visual style
- Any specific elements or effects mentioned

If user mentions specific styles (e.g., "cyberpunk", "watercolor", "pixel"), ensure the style is fully reflected.`;
  } else {
    styleSection = `Visual Style:
${styleDescription}

Ensure all stickers fully match the above style characteristics.`;
  }

  // Add IP/fandom knowledge instruction
  const ipInstruction = `Character Knowledge:
If the character is from a known IP (anime, game, movie, etc.), reference popular canon plot points, iconic lines, or fandom memes when creating stickers. Stay true to the character's personality and known catchphrases.`;

  // Add emphasis for custom style
  const emphasis = hasCustomStyle 
    ? `\n\n⚠️ IMPORTANT: User has explicitly specified style requirements. Strictly follow the user's style description to ensure generated stickers fully meet user expectations.`
    : '';

  return `${basePrompt}\n\n${styleSection}\n\n${ipInstruction}${emphasis}`;
};

/**
 * Generate a sticker sheet using Gemini 3 Pro Image model
 */
export const generateStickerSheet = async (
  referenceImage: string,
  style: StickerStyle,
  customStyle?: string,
  scale: StickerScale = '1:1',
  userApiKey?: string
): Promise<string> => {
  const ai = getAiClient(userApiKey);
  if (!ai) throw new Error("API_KEY is not set");

  try {
    // Remove data:image/xxx;base64, prefix if present
    const cleanBase64 = referenceImage.includes(',')
      ? referenceImage.split(',')[1]
      : referenceImage;

    const prompt = buildStickerPrompt(style, customStyle, scale);

    const response = await ai.models.generateContent({
      model: 'gemini-3-pro-image-preview',
      contents: {
        parts: [
          {
            inlineData: {
              mimeType: 'image/png',
              data: cleanBase64
            }
          },
          {
            text: prompt
          }
        ]
      }
    });

    // Extract the generated image from response
    if (response.candidates && response.candidates[0]?.content?.parts) {
      for (const part of response.candidates[0].content.parts) {
        if (part.inlineData) {
          const mimeType = part.inlineData.mimeType || 'image/png';
          return `data:${mimeType};base64,${part.inlineData.data}`;
        }
      }
    }

    throw new Error("No image returned from generation");

  } catch (error) {
    console.error("Sticker Generation Error:", error);
    throw error;
  }
};

// ==================== Sticker Naming ====================

export const generateStickerName = async (base64Image: string, userApiKey?: string): Promise<string> => {
  const ai = getAiClient(userApiKey);
  if (!ai) return "sticker";

  try {
    // Remove data:image/png;base64, prefix
    const cleanBase64 = base64Image.split(',')[1];

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: {
        parts: [
          {
            inlineData: {
              mimeType: 'image/png',
              data: cleanBase64
            }
          },
          {
            text: "Analyze this sticker. Return a JSON object with a 'filename' property containing a short, descriptive name (max 3 words) in English using snake_case. If there is text, try to capture the meaning or emotion. Example: 'sad_crying', 'thumbs_up', 'working_hard'."
          }
        ]
      },
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            filename: { type: Type.STRING }
          }
        }
      }
    });

    if (response.text) {
      const data = JSON.parse(response.text);
      return data.filename || "sticker";
    }
    return "sticker";

  } catch (error) {
    console.error("Gemini Naming Error:", error);
    return "sticker"; // Fallback
  }
};
