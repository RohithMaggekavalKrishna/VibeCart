import React, { useState } from 'react';
import { UserPreferences } from '../types';

interface Props {
  onComplete: (prefs: UserPreferences) => void;
  userId: string;
}

export const Onboarding: React.FC<Props> = ({ onComplete, userId }) => {
  const [step, setStep] = useState(1);
  const [formData, setFormData] = useState<Partial<UserPreferences>>({
    userId,
    moodTags: [],
  });

  const handleNext = () => {
    if (step < 3) setStep(step + 1);
    else if (formData.ageRange && formData.stylePreference) {
      onComplete(formData as UserPreferences);
    }
  };

  const moods = ['Chill', 'Energetic', 'Gloomy', 'Romantic', 'Productive', 'Party', 'Cozy', 'Adventurous'];

  return (
    <div className="min-h-screen bg-gray-900 text-white flex items-center justify-center p-4">
      <div className="max-w-md w-full bg-gray-800 rounded-2xl p-8 shadow-2xl border border-gray-700">
        <div className="mb-8">
          <div className="h-2 bg-gray-700 rounded-full">
            <div 
              className="h-2 bg-indigo-500 rounded-full transition-all duration-500" 
              style={{ width: `${(step / 3) * 100}%` }}
            />
          </div>
        </div>

        {step === 1 && (
          <div className="animate-fade-in">
            <h2 className="text-2xl font-bold mb-2">Who are you?</h2>
            <p className="text-gray-400 mb-6">Help the AI curate your vibe.</p>
            
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-2">Age Group</label>
                <select 
                  className="w-full bg-gray-700 rounded-lg p-3 outline-none focus:ring-2 focus:ring-indigo-500"
                  onChange={(e) => setFormData({...formData, ageRange: e.target.value})}
                  value={formData.ageRange || ''}
                >
                  <option value="">Select...</option>
                  <option value="gen-z">Gen Z (18-25)</option>
                  <option value="millennial">Millennial (26-40)</option>
                  <option value="gen-x">Gen X (41-55)</option>
                  <option value="boomer">Boomer (55+)</option>
                </select>
              </div>

               <div>
                <label className="block text-sm font-medium mb-2">Gender Identity</label>
                <select 
                  className="w-full bg-gray-700 rounded-lg p-3 outline-none focus:ring-2 focus:ring-indigo-500"
                  onChange={(e) => setFormData({...formData, gender: e.target.value})}
                  value={formData.gender || ''}
                >
                  <option value="">Select...</option>
                  <option value="female">Female</option>
                  <option value="male">Male</option>
                  <option value="non-binary">Non-binary</option>
                </select>
              </div>
            </div>
          </div>
        )}

        {step === 2 && (
          <div className="animate-fade-in">
            <h2 className="text-2xl font-bold mb-2">Your Style & Budget</h2>
            
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-2">Aesthetic</label>
                <select 
                  className="w-full bg-gray-700 rounded-lg p-3 outline-none focus:ring-2 focus:ring-indigo-500"
                  onChange={(e) => setFormData({...formData, stylePreference: e.target.value})}
                  value={formData.stylePreference || ''}
                >
                  <option value="">Select...</option>
                  <option value="minimalist">Minimalist</option>
                  <option value="streetwear">Streetwear / Hype</option>
                  <option value="vintage">Vintage / Retro</option>
                  <option value="luxury">Luxury / Elegant</option>
                  <option value="cyberpunk">Tech / Cyberpunk</option>
                  <option value="outdoorsy">Outdoorsy / Gorpcore</option>
                </select>
              </div>

               <div>
                <label className="block text-sm font-medium mb-2">Spending Comfort</label>
                <div className="grid grid-cols-3 gap-2">
                  {['budget', 'moderate', 'luxury'].map((type) => (
                    <button
                      key={type}
                      className={`p-2 rounded-lg text-sm capitalize border ${
                        formData.spendingComfort === type 
                        ? 'bg-indigo-600 border-indigo-600' 
                        : 'border-gray-600 hover:border-gray-400'
                      }`}
                      onClick={() => setFormData({...formData, spendingComfort: type as any})}
                    >
                      {type}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {step === 3 && (
          <div className="animate-fade-in">
             <h2 className="text-2xl font-bold mb-2">Current Vibe</h2>
             <p className="text-gray-400 mb-4">How are you feeling right now?</p>
             
             <div className="flex flex-wrap gap-2 mb-6">
               {moods.map(mood => (
                 <button
                  key={mood}
                  onClick={() => {
                    const current = formData.moodTags || [];
                    const exists = current.includes(mood);
                    setFormData({
                      ...formData,
                      moodTags: exists ? current.filter(m => m !== mood) : [...current, mood]
                    });
                  }}
                  className={`px-4 py-2 rounded-full text-sm transition-all ${
                    formData.moodTags?.includes(mood)
                    ? 'bg-indigo-500 text-white transform scale-105'
                    : 'bg-gray-700 text-gray-300 hover:bg-gray-600'
                  }`}
                 >
                   {mood}
                 </button>
               ))}
             </div>
          </div>
        )}

        <button
          onClick={handleNext}
          disabled={
            (step === 1 && (!formData.ageRange || !formData.gender)) ||
            (step === 2 && (!formData.stylePreference || !formData.spendingComfort)) ||
            (step === 3 && (formData.moodTags?.length === 0))
          }
          className="w-full mt-6 bg-gradient-to-r from-indigo-500 to-purple-600 text-white font-bold py-3 rounded-lg hover:opacity-90 disabled:opacity-50 disabled:cursor-not-allowed transition-all shadow-lg"
        >
          {step === 3 ? 'Generate My Shop' : 'Next'}
        </button>
      </div>
    </div>
  );
};