import { User, UserPreferences, Transaction, PaymentConfig } from '../types';

const KEYS = {
  USER: 'vibecart_user',
  PREFS: 'vibecart_prefs',
  TRANSACTIONS: 'vibecart_transactions',
  PAYMENT: 'vibecart_payment_config',
};

export const storageService = {
  // User
  getUser: (): User | null => {
    const data = localStorage.getItem(KEYS.USER);
    return data ? JSON.parse(data) : null;
  },
  saveUser: (user: User): void => {
    localStorage.setItem(KEYS.USER, JSON.stringify(user));
  },
  logout: (): void => {
    localStorage.removeItem(KEYS.USER);
    localStorage.removeItem(KEYS.PREFS);
    localStorage.removeItem(KEYS.PAYMENT);
  },

  // Preferences
  getPreferences: (): UserPreferences | null => {
    const data = localStorage.getItem(KEYS.PREFS);
    return data ? JSON.parse(data) : null;
  },
  savePreferences: (prefs: UserPreferences): void => {
    localStorage.setItem(KEYS.PREFS, JSON.stringify(prefs));
  },

  // Transactions
  getTransactions: (): Transaction[] => {
    const data = localStorage.getItem(KEYS.TRANSACTIONS);
    return data ? JSON.parse(data) : [];
  },
  addTransaction: (transaction: Transaction): void => {
    const current = storageService.getTransactions();
    localStorage.setItem(KEYS.TRANSACTIONS, JSON.stringify([transaction, ...current]));
  },

  // Payment Config
  getPaymentConfig: (): PaymentConfig => {
    const data = localStorage.getItem(KEYS.PAYMENT);
    return data ? JSON.parse(data) : { enabled: false };
  },
  savePaymentConfig: (config: PaymentConfig): void => {
    localStorage.setItem(KEYS.PAYMENT, JSON.stringify(config));
  }
};