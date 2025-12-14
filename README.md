# VibeCart 🛒✨

> An AI-powered commerce experience that shifts its shape to match your soul.

VibeCart is a "vibe-coded" shopping application where the entire user interface—colors, fonts, layouts, and copy—is generated at runtime by Google's Gemini models based on the user's demographics and current mood.

## 🚀 Key Features

- **Runtime UI Generation**: No static templates. The interface is hallucinated by AI based on your "vibe" (e.g., "Gloomy Monday" vs "Hypebeast Friday").
- **Hybrid Product Engine**: Merges real inventory (FakeStoreAPI) with AI-generated "upsell" products tailored to your purchase history.
- **Vibe-Based Commerce**: Your purchase history and mood influence the ranking and description of products.
- **Flexible Payments**: Built-in support for **Flowglad** payments (both simulated mode and real payment links).
- **Zero-Backend Deployment**: Runs entirely in the browser using ES Modules, React, and LocalStorage.

## 🛠️ Tech Stack

- **Frontend**: React 19 (via ESM), Tailwind CSS
- **AI**: Google Gemini Web SDK (`@google/genai`)
- **Data**: LocalStorage (persisted user sessions & transactions)
- **Payments**: Flowglad integration

## 📦 Installation & Setup

No build step is required! This project uses ES Modules directly in the browser.

1. **Clone the repository**
   ```bash
   git clone https://github.com/yourusername/vibecart.git
   cd vibecart
   ```

2. **Run locally**
   You need a simple HTTP server because ESM doesn't work over `file://`.
   ```bash
   npx http-server .
   # OR
   python3 -m http.server
   ```

3. **Open in Browser**
   Navigate to `http://localhost:8080`.

4. **API Key**
   - The app requires a Google GenAI API Key.
   - It will prompt you to select one via the AI Studio integration, or you can set `GEMINI_API_KEY` in `window` scope if modifying the code.

## 💳 Flowglad Integration

To test real payments:
1. Create a Payment Link in your Flowglad dashboard.
2. Open VibeCart settings (Gear icon).
3. Paste your Flowglad Payment Link.
4. Checkout! The app will redirect you to the secure payment page.

## 📁 Project Structure

```
vibecart/
├── components/       # React components (Onboarding, Store, etc.)
├── services/         # Logic for Storage, Gemini AI, and Products
├── App.tsx           # Main entry logic
├── types.ts          # TypeScript interfaces
├── index.html        # Entry point
└── index.tsx         # React root
```

## 📄 License

MIT
