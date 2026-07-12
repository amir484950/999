import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json({ limit: "50mb" }));

// Initialize Google GenAI
const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  httpOptions: {
    headers: {
      "User-Agent": "aistudio-build",
    },
  },
});

// AI Edit Route
app.post(["/api/ai-edit", "/.netlify/functions/api/ai-edit"], async (req, res) => {
  try {
    const { currentConfig, prompt } = req.body;

    if (!prompt) {
      return res.status(400).json({ error: "Prompt is required" });
    }

    const systemInstruction = `
You are the advanced AI brain of "Shahran Smart Cover Generator" (کاور ساز هوشمند شهران).
Your task is to take the current cover configuration (CoverConfig JSON) and the user's natural language request (usually in Persian, but could be English), and return a highly polished, modified CoverConfig JSON.

IMPORTANT GUIDELINES:
1. ONLY modify fields related to the user's request. Keep everything else as is.
2. If the user asks for a specific topic (e.g., "سایت فروش کفش دارم برام متن و رنگ ست کن" - "I have a shoe store, set text and colors for me"), you should change multiple relevant fields:
   - Make the titles related to shoes (e.g. "کفش ورزشی اورجینال", "مجموعه جدید بهاره", "با کیفیت ترین کفش های روز دنیا").
   - Set colors that fit the topic (e.g., energetic colors like orange, neon green, red or elegant black/gold).
   - Maybe set buttonText to "خرید مستقیم" or "مشاهده مدل‌ها".
3. If they ask to change a specific color (e.g., "رنگ دکمه طلایی"), set that exact field (e.g., buttonBgColor) to a beautiful hex color (e.g., "#d4af37") and buttonTextColor to contrasting white/black.
4. If they ask for text modifications, translate their intent into elegant, engaging Persian copy.
5. Do not modify the image paths or URLs (productImageUrl, brandLogoUrl) unless the user specifically asks to reset them, which is rare.
6. The width and height should remain within reasonable bounds (e.g., width 400-1920, height 300-1080).
7. Ensure all values are correctly typed. Return ONLY the JSON matching the specified schema.
`;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: [
        {
          text: `Current Config: ${JSON.stringify(currentConfig)}\nUser Request: "${prompt}"`,
        },
      ],
      config: {
        systemInstruction,
        temperature: 0.7,
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          required: [
            "theme",
            "width",
            "height",
            "mainTitle",
            "mainTitleSize",
            "mainTitleColor",
            "mainTitleStroke",
            "subtitle",
            "subtitleSize",
            "subtitleColor",
            "description",
            "descriptionSize",
            "descriptionColor",
            "buttonText",
            "buttonSize",
            "buttonBgColor",
            "buttonTextColor",
            "buttonShow",
            "textAlign",
            "bgType",
            "bgColor",
            "bgGradientStart",
            "bgGradientEnd",
            "bgGradientAngle",
            "bgPreset",
            "bgPattern",
            "productScale",
            "productX",
            "productY",
            "productShadowBlur",
            "productShadowOpacity",
            "brandScale",
            "brandX",
            "brandY",
            "brandShow",
            "noiseOpacity",
            "vignette",
            "titleShadowColor",
            "titleShadowOpacity",
            "titleShadowBlur",
            "titleShadowX",
            "titleShadowY",
          ],
          properties: {
            theme: { type: Type.STRING, description: "One of 'tech', 'radiant', 'minimal', 'custom'" },
            width: { type: Type.INTEGER },
            height: { type: Type.INTEGER },
            mainTitle: { type: Type.STRING },
            mainTitleSize: { type: Type.INTEGER },
            mainTitleColor: { type: Type.STRING },
            mainTitleStroke: { type: Type.BOOLEAN },
            subtitle: { type: Type.STRING },
            subtitleSize: { type: Type.INTEGER },
            subtitleColor: { type: Type.STRING },
            description: { type: Type.STRING },
            descriptionSize: { type: Type.INTEGER },
            descriptionColor: { type: Type.STRING },
            buttonText: { type: Type.STRING },
            buttonSize: { type: Type.INTEGER },
            buttonBgColor: { type: Type.STRING },
            buttonTextColor: { type: Type.STRING },
            buttonShow: { type: Type.BOOLEAN },
            textAlign: { type: Type.STRING, description: "One of 'left', 'center', 'right'" },
            bgType: { type: Type.STRING, description: "One of 'solid', 'gradient', 'preset'" },
            bgColor: { type: Type.STRING },
            bgGradientStart: { type: Type.STRING },
            bgGradientEnd: { type: Type.STRING },
            bgGradientAngle: { type: Type.INTEGER },
            bgPreset: { type: Type.STRING, description: "One of 'tech-dark', 'sunny-gold', 'minimal-light', 'violet-dusk', 'neon-matrix', 'rose-sweet'" },
            bgPattern: { type: Type.STRING, description: "One of 'none', 'noise', 'grid', 'dots', 'radial'" },
            productScale: { type: Type.NUMBER },
            productX: { type: Type.NUMBER },
            productY: { type: Type.NUMBER },
            productShadowBlur: { type: Type.NUMBER },
            productShadowOpacity: { type: Type.NUMBER },
            brandScale: { type: Type.NUMBER },
            brandX: { type: Type.NUMBER },
            brandY: { type: Type.NUMBER },
            brandShow: { type: Type.BOOLEAN },
            noiseOpacity: { type: Type.INTEGER },
            vignette: { type: Type.BOOLEAN },
            titleShadowColor: { type: Type.STRING },
            titleShadowOpacity: { type: Type.INTEGER },
            titleShadowBlur: { type: Type.INTEGER },
            titleShadowX: { type: Type.INTEGER },
            titleShadowY: { type: Type.INTEGER },
          },
        },
      },
    });

    const resultText = response.text;
    if (!resultText) {
      throw new Error("Empty response from Gemini API");
    }

    const updatedConfig = JSON.parse(resultText.trim());
    return res.json({ success: true, config: updatedConfig });
  } catch (error: any) {
    console.error("AI Edit error:", error);
    return res.status(500).json({ error: error.message || "Internal server error" });
  }
});

// AI Suggest Cover Ideas Route
app.post(["/api/ai-suggest", "/.netlify/functions/api/ai-suggest"], async (req, res) => {
  try {
    const { category } = req.body; // e.g., "کفش", "موبایل", "فود", "آموزشی"
    if (!category) {
      return res.status(400).json({ error: "Category is required" });
    }

    const systemInstruction = `
You are the AI design consultant of "Shahran Smart Cover Generator".
The user will provide a business niche or category (usually in Persian).
Your job is to suggest 3 complete, highly tailored CoverConfig objects representing great cover designs for this niche.
Give each preset a lovely Persian title (e.g. "طرح لوکس طلایی", "طرح مدرن تکنولوژی", "طرح فانتزی پرانرژی") and short Persian description detailing why this layout works.

Return an array of 3 suggestion objects, each containing:
1. title: Persian name of this suggestion.
2. explanation: Persian explanation of design choice.
3. config: A complete CoverConfig object matching the properties.
`;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: [{ text: `Generate 3 presets for category: "${category}"` }],
      config: {
        systemInstruction,
        temperature: 0.8,
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            required: ["title", "explanation", "config"],
            properties: {
              title: { type: Type.STRING },
              explanation: { type: Type.STRING },
              config: {
                type: Type.OBJECT,
                required: [
                  "theme",
                  "width",
                  "height",
                  "mainTitle",
                  "mainTitleSize",
                  "mainTitleColor",
                  "mainTitleStroke",
                  "subtitle",
                  "subtitleSize",
                  "subtitleColor",
                  "description",
                  "descriptionSize",
                  "descriptionColor",
                  "buttonText",
                  "buttonSize",
                  "buttonBgColor",
                  "buttonTextColor",
                  "buttonShow",
                  "textAlign",
                  "bgType",
                  "bgColor",
                  "bgGradientStart",
                  "bgGradientEnd",
                  "bgGradientAngle",
                  "bgPreset",
                  "bgPattern",
                  "productScale",
                  "productX",
                  "productY",
                  "productShadowBlur",
                  "productShadowOpacity",
                  "brandScale",
                  "brandX",
                  "brandY",
                  "brandShow",
                  "noiseOpacity",
                  "vignette",
                  "titleShadowColor",
                  "titleShadowOpacity",
                  "titleShadowBlur",
                  "titleShadowX",
                  "titleShadowY",
                ],
                properties: {
                  theme: { type: Type.STRING },
                  width: { type: Type.INTEGER },
                  height: { type: Type.INTEGER },
                  mainTitle: { type: Type.STRING },
                  mainTitleSize: { type: Type.INTEGER },
                  mainTitleColor: { type: Type.STRING },
                  mainTitleStroke: { type: Type.BOOLEAN },
                  subtitle: { type: Type.STRING },
                  subtitleSize: { type: Type.INTEGER },
                  subtitleColor: { type: Type.STRING },
                  description: { type: Type.STRING },
                  descriptionSize: { type: Type.INTEGER },
                  descriptionColor: { type: Type.STRING },
                  buttonText: { type: Type.STRING },
                  buttonSize: { type: Type.INTEGER },
                  buttonBgColor: { type: Type.STRING },
                  buttonTextColor: { type: Type.STRING },
                  buttonShow: { type: Type.BOOLEAN },
                  textAlign: { type: Type.STRING },
                  bgType: { type: Type.STRING },
                  bgColor: { type: Type.STRING },
                  bgGradientStart: { type: Type.STRING },
                  bgGradientEnd: { type: Type.STRING },
                  bgGradientAngle: { type: Type.INTEGER },
                  bgPreset: { type: Type.STRING },
                  bgPattern: { type: Type.STRING },
                  productScale: { type: Type.NUMBER },
                  productX: { type: Type.NUMBER },
                  productY: { type: Type.NUMBER },
                  productShadowBlur: { type: Type.NUMBER },
                  productShadowOpacity: { type: Type.NUMBER },
                  brandScale: { type: Type.NUMBER },
                  brandX: { type: Type.NUMBER },
                  brandY: { type: Type.NUMBER },
                  brandShow: { type: Type.BOOLEAN },
                  noiseOpacity: { type: Type.INTEGER },
                  vignette: { type: Type.BOOLEAN },
                  titleShadowColor: { type: Type.STRING },
                  titleShadowOpacity: { type: Type.INTEGER },
                  titleShadowBlur: { type: Type.INTEGER },
                  titleShadowX: { type: Type.INTEGER },
                  titleShadowY: { type: Type.INTEGER },
                },
              },
            },
          },
        },
      },
    });

    const resultText = response.text;
    if (!resultText) {
      throw new Error("Empty response from Gemini API");
    }

    const suggestions = JSON.parse(resultText.trim());
    return res.json({ success: true, suggestions });
  } catch (error: any) {
    console.error("AI Suggest error:", error);
    return res.status(500).json({ error: error.message || "Internal server error" });
  }
});

// Vite & Static file setup
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    // Support Express v4 or v5 wildcard matching
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Express server listening on http://localhost:${PORT}`);
  });
}

if (!process.env.NETLIFY) {
  startServer();
}

export { app };
