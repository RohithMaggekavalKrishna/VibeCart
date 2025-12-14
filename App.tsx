import React, { useState, useEffect } from 'react';
import { Onboarding } from './components/Onboarding';
import { DynamicStore } from './components/DynamicStore';
import { storageService } from './services/storage';
import { User, UserPreferences } from './types';

declare global {
  interface Window {
    GEMINI_API_KEY?: string;
  }
}

const App: React.FC = () => {
  const [user, setUser] = useState<User | null>(null);
  const [prefs, setPrefs] = useState<UserPreferences | null>(null);
  const [loading, setLoading] = useState(true);
  const [apiKeyReady, setApiKeyReady] = useState(false);

  // API Key handling for AI Studio environment
  useEffect(() => {
    const checkApiKey = async () => {
      // If we already have env var, good.
      if (process.env.API_KEY) {
        setApiKeyReady(true);
        return;
      }
      
      // If running in AI Studio capable iframe
      const aistudio = (window as any).aistudio;
      if (aistudio) {
        const hasKey = await aistudio.hasSelectedApiKey();
        if (hasKey) {
          setApiKeyReady(true);
        }
      } else {
        // Fallback for local dev if no key provided
        console.warn("No AI Studio context found. Ensure API_KEY is set in env or code.");
      }
    };
    checkApiKey();
  }, []);

  const requestKey = async () => {
    const aistudio = (window as any).aistudio;
    if (aistudio) {
      await aistudio.openSelectKey();
      setApiKeyReady(true);
    } else {
      alert("Please set API_KEY in environment variables.");
    }
  };

  // Auth & Data Load
  useEffect(() => {
    const loadData = () => {
      const storedUser = storageService.getUser();
      const storedPrefs = storageService.getPreferences();
      
      if (storedUser) setUser(storedUser);
      if (storedPrefs) setPrefs(storedPrefs);
      setLoading(false);
    };
    loadData();
  }, []);

  const handleLogin = (email: string) => {
    const newUser: User = { id: `u_${Date.now()}`, email };
    storageService.saveUser(newUser);
    setUser(newUser);
  };

  const handleOnboardingComplete = (newPrefs: UserPreferences) => {
    storageService.savePreferences(newPrefs);
    setPrefs(newPrefs);
  };

  const handleLogout = () => {
    storageService.logout();
    setUser(null);
    setPrefs(null);
  };

  if (!apiKeyReady && !process.env.API_KEY) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-gray-900 text-white p-6 text-center">
        <h1 className="text-4xl font-bold mb-4">VibeCart</h1>
        <p className="mb-8 text-gray-400">AI-Powered Commerce Demo</p>
        <button 
          onClick={requestKey}
          className="bg-indigo-600 hover:bg-indigo-500 text-white font-bold py-3 px-6 rounded-lg transition-colors"
        >
          Select Google API Key to Start
        </button>
        <p className="mt-4 text-xs text-gray-500">Requires a valid Google GenAI API Key</p>
      </div>
    );
  }

  if (loading) return null;

  if (!user) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="max-w-md w-full bg-white p-8 rounded-xl shadow-xl">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Welcome to VibeCart</h1>
          <p className="text-gray-500 mb-6">Enter your email to start your personalized shopping experience.</p>
          <form 
            onSubmit={(e) => {
              e.preventDefault();
              const email = (e.currentTarget.elements.namedItem('email') as HTMLInputElement).value;
              if (email) handleLogin(email);
            }}
          >
            <input 
              type="email" 
              name="email" 
              placeholder="you@example.com"
              required
              className="w-full p-3 border border-gray-300 rounded-lg mb-4 focus:ring-2 focus:ring-indigo-500 outline-none"
            />
            <button 
              type="submit" 
              className="w-full bg-black text-white font-bold py-3 rounded-lg hover:bg-gray-800 transition-colors"
            >
              Continue
            </button>
          </form>
        </div>
      </div>
    );
  }

  if (!prefs) {
    return <Onboarding userId={user.id} onComplete={handleOnboardingComplete} />;
  }

  return <DynamicStore preferences={prefs} onLogout={handleLogout} />;
};

export default App;