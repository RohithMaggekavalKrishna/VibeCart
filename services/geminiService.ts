import { GoogleGenAI, Type, Schema } from "@google/genai";
import { UserPreferences, UIConfig, Product, Transaction } from "../types";

// Helper to ensure we have a key (or handle the UI state elsewhere)
const getAI = () => {
  const apiKey = process.env.API_KEY || (window as any).GEMINI_API_KEY;
  if (!apiKey) return null;
  return new GoogleGenAI({ apiKey });
};

// UI Config Schema
const uiSchema: Schema = {
  type: Type.OBJECT,
  properties: {
    vibeName: { type: Type.STRING, description: "A creative name for the current UI vibe (e.g., 'Neon Tokyo', 'Cottagecore Sunday')" },
    vibeDescription: { type: Type.STRING, description: "A short, evocative description of this vibe." },
    colorPalette: {
      type: Type.OBJECT,
      properties: {
        background: { type: Type.STRING, description: "Hex code for main background" },
        surface: { type: Type.STRING, description: "Hex code for card/surface background" },
        primary: { type: Type.STRING, description: "Hex code for primary actions" },
        primaryText: { type: Type.STRING, description: "Hex code for text on primary buttons" },
        textMain: { type: Type.STRING, description: "Hex code for main headings" },
        textMuted: { type: Type.STRING, description: "Hex code for secondary text" },
        accent: { type: Type.STRING, description: "Hex code for accents/highlights" },
      },
      required: ["background", "surface", "primary", "primaryText", "textMain", "textMuted", "accent"],
    },
    typography: {
      type: Type.OBJECT,
      properties: {
        fontFamily: { type: Type.STRING, enum: ["sans", "serif", "mono"] },
        headingWeight: { type: Type.STRING, enum: ["normal", "bold", "extrabold"] },
      },
      required: ["fontFamily", "headingWeight"],
    },
    layout: {
      type: Type.OBJECT,
      properties: {
        density: { type: Type.STRING, enum: ["compact", "comfortable", "spacious"] },
        cardStyle: { type: Type.STRING, enum: ["minimal", "bordered", "shadow", "glassmorphism"] },
        productGridColumns: { type: Type.INTEGER },
      },
      required: ["density", "cardStyle", "productGridColumns"],
    },
    copy: {
      type: Type.OBJECT,
      properties: {
        welcomeMessage: { type: Type.STRING },
        checkoutButtonText: { type: Type.STRING },
        emptyCartMessage: { type: Type.STRING },
      },
      required: ["welcomeMessage", "checkoutButtonText", "emptyCartMessage"],
    },
  },
  required: ["vibeName", "vibeDescription", "colorPalette", "typography", "layout", "copy"],
};

export const generateUIConfig = async (prefs: UserPreferences): Promise<UIConfig | null> => {
  const ai = getAI();
  if (!ai) return null;

  try {
    const prompt = `
      Generate a UI configuration for a commerce app tailored to this user:
      Age: ${prefs.ageRange}
      Gender: ${prefs.gender}
      Style: ${prefs.stylePreference}
      Spending: ${prefs.spendingComfort}
      Current Mood: ${prefs.moodTags.join(', ')}

      The design should be distinct and reflect their mood.
      For example, 'sad' might be minimal, dark, comfortable. 'Happy' might be colorful, spacious.
      'Luxury' spending should feel elegant (serif fonts, gold/black/white).
      'Budget' should feel friendly and accessible.
      Use valid hex codes.
    `;

    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: uiSchema,
        temperature: 1.2, // High creativity for "Vibe"
      },
    });

    return JSON.parse(response.text.trim()) as UIConfig;
  } catch (error) {
    console.error("Failed to generate UI:", error);
    return null;
  }
};

const productSchema: Schema = {
  type: Type.OBJECT,
  properties: {
    products: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          title: { type: Type.STRING },
          price: { type: Type.NUMBER },
          description: { type: Type.STRING },
          category: { type: Type.STRING },
          upsellReason: { type: Type.STRING },
          imageKeyword: { type: Type.STRING, description: "A single keyword to search picsum photos for this product image" }
        },
        required: ["title", "price", "description", "category", "upsellReason", "imageKeyword"],
      },
    },
  },
};

export const generateUpsells = async (
  prefs: UserPreferences, 
  contextProducts: Product[], 
  purchaseHistory: Transaction[] = []
): Promise<Product[]> => {
  const ai = getAI();
  if (!ai) return [];

  try {
    const historySummary = purchaseHistory
      .slice(0, 5) // Last 5 transactions
      .map(t => t.items.map(i => i.title).join(', '))
      .join('; ');

    const prompt = `
      Create 3 unique, AI-hallucinated product recommendations for this user.
      User Profile: ${JSON.stringify(prefs)}
      Past Purchase History: ${historySummary || "None yet"}
      Context: User is looking at products like: ${contextProducts.map(p => p.title).join(', ')}.

      If spending comfort is 'luxury', create high-ticket items.
      If mood is 'wild', create wacky items.
      Products should be interesting bundles or add-ons.
      If they have purchase history, recommend items that complement their previous buys.
    `;

    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: productSchema,
      },
    });

    const data = JSON.parse(response.text.trim());
    
    return data.products.map((p: any, index: number) => ({
      id: `ai-${Date.now()}-${index}`,
      title: p.title,
      price: p.price,
      description: p.description,
      category: p.category,
      image: `https://picsum.photos/seed/${p.imageKeyword}${index}/400/400`,
      isAiGenerated: true,
      upsellReason: p.upsellReason,
    }));

  } catch (error) {
    console.error("Upsell gen error:", error);
    return [];
  }
};