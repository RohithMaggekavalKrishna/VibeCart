// User & Preferences
export interface User {
  id: string;
  email: string;
}

export interface UserPreferences {
  userId: string;
  ageRange: string;
  gender: string;
  stylePreference: string;
  spendingComfort: 'budget' | 'moderate' | 'luxury';
  moodTags: string[];
}

// Commerce
export interface Product {
  id: number | string;
  title: string;
  price: number;
  description: string;
  category: string;
  image: string;
  isAiGenerated?: boolean;
  upsellReason?: string; // Why the AI chose this
}

export interface CartItem extends Product {
  quantity: number;
}

export interface Transaction {
  id: string;
  userId: string;
  totalAmount: number;
  items: CartItem[];
  timestamp: number;
  status: 'pending' | 'completed' | 'failed';
}

export interface PaymentConfig {
  paymentLink?: string; // URL to Flowglad checkout
  enabled: boolean;
}

// AI UI Configuration
export interface UIConfig {
  vibeName: string; // e.g., "Cyberpunk Midnight" or "Cozy Cottage"
  vibeDescription: string;
  colorPalette: {
    background: string;
    surface: string;
    primary: string; // Button background
    primaryText: string; // Button text
    textMain: string;
    textMuted: string;
    accent: string;
  };
  typography: {
    fontFamily: 'sans' | 'serif' | 'mono';
    headingWeight: 'normal' | 'bold' | 'extrabold';
  };
  layout: {
    density: 'compact' | 'comfortable' | 'spacious';
    cardStyle: 'minimal' | 'bordered' | 'shadow' | 'glassmorphism';
    productGridColumns: number;
  };
  copy: {
    welcomeMessage: string;
    checkoutButtonText: string;
    emptyCartMessage: string;
  };
}