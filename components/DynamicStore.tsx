import React, { useState, useEffect } from 'react';
import { UserPreferences, UIConfig, Product, CartItem, Transaction, PaymentConfig } from '../types';
import { generateUIConfig, generateUpsells } from '../services/geminiService';
import { fetchBaseProducts } from '../services/productService';
import { storageService } from '../services/storage';

interface Props {
  preferences: UserPreferences;
  onLogout: () => void;
}

export const DynamicStore: React.FC<Props> = ({ preferences, onLogout }) => {
  const [config, setConfig] = useState<UIConfig | null>(null);
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [cart, setCart] = useState<CartItem[]>([]);
  
  // Modals
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isHistoryOpen, setIsHistoryOpen] = useState(false);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);

  const [history, setHistory] = useState<Transaction[]>([]);
  const [isProcessingPayment, setIsProcessingPayment] = useState(false);
  const [checkoutComplete, setCheckoutComplete] = useState<Transaction | null>(null);
  
  // Real Payment Config
  const [paymentConfig, setPaymentConfig] = useState<PaymentConfig>({ enabled: false });

  // Initialize UI and Products
  useEffect(() => {
    const init = async () => {
      setLoading(true);
      const pastTxns = storageService.getTransactions();
      const savedPayment = storageService.getPaymentConfig();
      setHistory(pastTxns);
      setPaymentConfig(savedPayment);

      // Parallel execution for speed
      const [uiRes, baseProdRes] = await Promise.all([
        generateUIConfig(preferences),
        fetchBaseProducts()
      ]);

      if (uiRes) setConfig(uiRes);
      
      // Once we have base products, generate hallucinated upsells
      // Pass purchase history to improve recommendations
      const upsells = await generateUpsells(preferences, baseProdRes.slice(0, 3), pastTxns);
      
      // Shuffle real and AI products
      const mixed = [...baseProdRes, ...upsells].sort(() => Math.random() - 0.5);
      setProducts(mixed);
      setLoading(false);
    };
    init();
  }, [preferences]);

  const addToCart = (product: Product) => {
    setCart(prev => {
      const existing = prev.find(p => p.id === product.id);
      if (existing) {
        return prev.map(p => p.id === product.id ? { ...p, quantity: p.quantity + 1 } : p);
      }
      return [...prev, { ...product, quantity: 1 }];
    });
    setIsCartOpen(true);
  };

  const cartTotal = cart.reduce((acc, item) => acc + (item.price * item.quantity), 0);

  // Handle Payment (Real or Simulated)
  const handlePayment = async () => {
    setIsProcessingPayment(true);

    // 1. Check for Real Payment Link
    if (paymentConfig.enabled && paymentConfig.paymentLink) {
      // Create a pending transaction record before leaving
      const transaction: Transaction = {
        id: `txn_${Date.now()}`,
        userId: preferences.userId,
        totalAmount: cartTotal,
        items: cart,
        timestamp: Date.now(),
        status: 'pending' // Pending external payment
      };
      storageService.addTransaction(transaction);
      
      // Redirect to real Flowglad checkout
      window.location.href = paymentConfig.paymentLink;
      return; 
    }
    
    // 2. Simulated Flowglad Payment
    await new Promise(resolve => setTimeout(resolve, 2500));

    const transaction: Transaction = {
      id: `txn_${Date.now()}`,
      userId: preferences.userId,
      totalAmount: cartTotal,
      items: cart,
      timestamp: Date.now(),
      status: 'completed'
    };

    storageService.addTransaction(transaction);
    setHistory(prev => [transaction, ...prev]);
    setIsProcessingPayment(false);
    setCheckoutComplete(transaction);
    setCart([]);
  };

  const handleSaveSettings = (link: string) => {
    const newConfig: PaymentConfig = {
      paymentLink: link,
      enabled: !!link
    };
    storageService.savePaymentConfig(newConfig);
    setPaymentConfig(newConfig);
    setIsSettingsOpen(false);
  };

  if (loading || !config) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-black text-white p-6 text-center">
        <div className="w-16 h-16 border-4 border-indigo-500 border-t-transparent rounded-full animate-spin mb-4"></div>
        <h2 className="text-xl font-mono animate-pulse">Consulting the Vibe Algorithm...</h2>
        <p className="text-gray-400 mt-2 text-sm">Generating custom UI, Palette & Products</p>
      </div>
    );
  }

  // --- Dynamic Styles ---
  const dynamicStyle = {
    backgroundColor: config.colorPalette.background,
    color: config.colorPalette.textMain,
    fontFamily: config.typography.fontFamily === 'serif' ? 'Playfair Display, serif' : 
                config.typography.fontFamily === 'mono' ? 'Fira Code, monospace' : 'Inter, sans-serif',
  };

  const cardClass = {
    minimal: 'border-b',
    bordered: 'border rounded-lg',
    shadow: 'rounded-xl shadow-lg',
    glassmorphism: 'rounded-xl backdrop-blur-md bg-white/10 border border-white/20'
  }[config.layout.cardStyle];

  const btnClass = `px-6 py-3 rounded transition-transform active:scale-95 font-bold shadow-md`;
  const primaryBtnStyle = {
    backgroundColor: config.colorPalette.primary,
    color: config.colorPalette.primaryText,
  };

  // --- Render ---

  if (checkoutComplete) {
    return (
      <div style={dynamicStyle} className="min-h-screen flex items-center justify-center p-6 animate-fade-in">
        <div 
          className="max-w-lg w-full p-8 text-center rounded-2xl"
          style={{ backgroundColor: config.colorPalette.surface }}
        >
          <div className="text-6xl mb-4">✨</div>
          <h2 className="text-3xl font-bold mb-2">Vibe Secured.</h2>
          <p className="mb-6 opacity-80">Payment successful via Flowglad (Simulated).</p>
          <div className="text-left bg-black/5 p-4 rounded-lg mb-6 font-mono text-sm">
            <p>Txn ID: {checkoutComplete.id}</p>
            <p>Amount: ${checkoutComplete.totalAmount.toFixed(2)}</p>
            <p>Items: {checkoutComplete.items.length}</p>
          </div>
          <button 
            onClick={() => setCheckoutComplete(null)}
            className={btnClass}
            style={primaryBtnStyle}
          >
            Keep Shopping
          </button>
        </div>
      </div>
    );
  }

  return (
    <div style={dynamicStyle} className="min-h-screen transition-colors duration-700">
      {/* Header */}
      <header className="sticky top-0 z-40 backdrop-blur-sm border-b border-black/5 px-6 py-4 flex justify-between items-center">
        <div>
          <h1 className={`text-2xl ${config.typography.headingWeight === 'bold' ? 'font-bold' : 'font-normal'}`}>
            VibeCart
          </h1>
          <p className="text-xs opacity-60 uppercase tracking-widest">{config.vibeName}</p>
        </div>
        <div className="flex gap-4 items-center">
           <button 
             onClick={() => setIsSettingsOpen(true)} 
             className="p-2 opacity-50 hover:opacity-100 transition-opacity"
             title="Settings"
           >
             <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12.22 2h-.44a2 2 0 0 0-2 2v.18a2 2 0 0 1-1 1.73l-.43.25a2 2 0 0 1-2 0l-.15-.08a2 2 0 0 0-2.73.73l-.22.38a2 2 0 0 0 .73 2.73l.15.1a2 2 0 0 1 1 1.72v.51a2 2 0 0 1-1 1.74l-.15.09a2 2 0 0 0-.73 2.73l.22.38a2 2 0 0 0 2.73.73l.15-.08a2 2 0 0 1 2 0l.43.25a2 2 0 0 1 1 1.73V20a2 2 0 0 0 2 2h.44a2 2 0 0 0 2-2v-.18a2 2 0 0 1 1-1.73l.43-.25a2 2 0 0 1 2 0l.15.08a2 2 0 0 0 2.73-.73l.22-.39a2 2 0 0 0-.73-2.73l-.15-.09a2 2 0 0 1-1-1.74v-.47a2 2 0 0 1 1-1.74l.15-.09a2 2 0 0 0 .73-2.73l-.22-.39a2 2 0 0 0-2.73-.73l-.15.08a2 2 0 0 1-2 0l-.43-.25a2 2 0 0 1-1-1.73V4a2 2 0 0 0-2-2z"/><circle cx="12" cy="12" r="3"/></svg>
           </button>
          <button onClick={() => setIsHistoryOpen(true)} className="text-sm hover:underline">
            Orders
          </button>
          <button onClick={() => setIsCartOpen(true)} className="relative">
            <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="9" cy="21" r="1"/><circle cx="20" cy="21" r="1"/><path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6"/></svg>
            {cart.length > 0 && (
              <span className="absolute -top-2 -right-2 w-5 h-5 rounded-full flex items-center justify-center text-xs font-bold" style={{ backgroundColor: config.colorPalette.accent, color: config.colorPalette.surface }}>
                {cart.length}
              </span>
            )}
          </button>
           <button onClick={onLogout} className="opacity-50 hover:opacity-100 text-sm">Exit</button>
        </div>
      </header>

      {/* Hero */}
      <div className="px-6 py-12 md:py-20 max-w-7xl mx-auto">
        <h2 
          className="text-4xl md:text-6xl mb-6 leading-tight animate-slide-up"
          style={{ fontWeight: config.typography.headingWeight === 'extrabold' ? 800 : 400 }}
        >
          {config.copy.welcomeMessage}
        </h2>
        <p className="max-w-xl text-lg opacity-80 animate-slide-up" style={{ animationDelay: '100ms' }}>
          {config.vibeDescription}
        </p>
      </div>

      {/* Grid */}
      <main className={`
        px-6 pb-20 max-w-7xl mx-auto grid gap-6 
        ${config.layout.density === 'compact' ? 'gap-4' : 'gap-8'}
        grid-cols-1 md:grid-cols-2 lg:grid-cols-${config.layout.productGridColumns}
      `}>
        {products.map((product) => (
          <div 
            key={product.id} 
            className={`
              ${cardClass} overflow-hidden group relative flex flex-col
              transition-all hover:-translate-y-1 duration-300
            `}
            style={{ 
              borderColor: config.layout.cardStyle === 'bordered' ? config.colorPalette.textMuted : 'transparent',
              backgroundColor: config.colorPalette.surface,
            }}
          >
            {product.isAiGenerated && (
              <div className="absolute top-2 left-2 px-2 py-1 text-xs font-bold uppercase tracking-wider rounded z-10 bg-black/80 text-white">
                AI Pick
              </div>
            )}
            
            <div className="aspect-square w-full overflow-hidden bg-gray-100 relative">
              <img 
                src={product.image} 
                alt={product.title} 
                className="w-full h-full object-contain p-4 group-hover:scale-105 transition-transform duration-500 mix-blend-multiply" 
              />
            </div>

            <div className="p-4 flex flex-col flex-grow">
              <div className="flex justify-between items-start mb-2">
                <h3 className="font-bold text-lg leading-tight line-clamp-2">{product.title}</h3>
                <span className="font-mono ml-2 whitespace-nowrap">${product.price.toFixed(2)}</span>
              </div>
              
              <p className="text-sm opacity-70 line-clamp-3 mb-4 flex-grow" style={{ color: config.colorPalette.textMuted }}>
                {product.description}
              </p>

              {product.upsellReason && (
                 <p className="text-xs italic mb-4 opacity-80" style={{ color: config.colorPalette.accent }}>
                   ✨ {product.upsellReason}
                 </p>
              )}

              <button 
                onClick={() => addToCart(product)}
                className={`w-full py-3 mt-auto font-bold rounded hover:opacity-90 transition-opacity`}
                style={primaryBtnStyle}
              >
                Add to Cart
              </button>
            </div>
          </div>
        ))}
      </main>

      {/* History Drawer */}
      {isHistoryOpen && (
        <div className="fixed inset-0 z-50 flex justify-end bg-black/50 backdrop-blur-sm animate-fade-in">
          <div 
            className="w-full max-w-md h-full overflow-y-auto shadow-2xl p-6 flex flex-col"
            style={{ backgroundColor: config.colorPalette.surface }}
          >
             <div className="flex justify-between items-center mb-6">
              <h2 className="text-2xl font-bold">Past Orders</h2>
              <button onClick={() => setIsHistoryOpen(false)} className="p-2 hover:bg-black/5 rounded-full">✕</button>
            </div>

            {history.length === 0 ? (
               <div className="flex-grow flex items-center justify-center opacity-50 italic">
                 No purchase history yet.
               </div>
            ) : (
               <div className="space-y-4">
                 {history.map(txn => (
                   <div key={txn.id} className="border-b border-black/10 pb-4">
                     <div className="flex justify-between mb-2">
                       <span className="font-mono text-xs opacity-60">{new Date(txn.timestamp).toLocaleDateString()}</span>
                       <span className={`font-bold ${txn.status === 'pending' ? 'text-orange-500' : ''}`}>
                         ${txn.totalAmount.toFixed(2)}
                         {txn.status === 'pending' && <span className="text-[10px] uppercase ml-2 border border-orange-500 rounded px-1">Pending</span>}
                       </span>
                     </div>
                     <div className="space-y-1">
                       {txn.items.map((item, idx) => (
                         <div key={idx} className="flex justify-between text-sm">
                           <span className="opacity-80 truncate pr-4">{item.title}</span>
                           <span className="opacity-50">x{item.quantity}</span>
                         </div>
                       ))}
                     </div>
                   </div>
                 ))}
               </div>
            )}
          </div>
        </div>
      )}

      {/* Settings Modal */}
      {isSettingsOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm animate-fade-in p-4">
           <div 
            className="w-full max-w-md p-6 rounded-xl shadow-2xl"
            style={{ backgroundColor: config.colorPalette.surface, color: config.colorPalette.textMain }}
          >
             <div className="flex justify-between items-center mb-6">
               <h2 className="text-2xl font-bold">Store Settings</h2>
               <button onClick={() => setIsSettingsOpen(false)} className="p-2 hover:bg-black/5 rounded-full">✕</button>
             </div>
             
             <div className="mb-6">
               <h3 className="font-bold mb-2">Real Payments (Flowglad)</h3>
               <p className="text-sm opacity-70 mb-4">
                 To enable real payments, paste your Flowglad Payment Link below. 
                 When enabled, checkout will redirect to this URL.
               </p>
               <input 
                 type="url"
                 defaultValue={paymentConfig.paymentLink}
                 placeholder="https://buy.flowglad.com/..."
                 className="w-full p-3 rounded border bg-transparent opacity-80 mb-2 focus:opacity-100 outline-none focus:ring-2"
                 style={{ borderColor: config.colorPalette.textMuted, color: config.colorPalette.textMain }}
                 id="paymentLinkInput"
               />
             </div>

             <div className="flex gap-4">
               <button 
                 onClick={() => {
                   const input = document.getElementById('paymentLinkInput') as HTMLInputElement;
                   handleSaveSettings(input.value);
                 }}
                 className="flex-1 py-3 font-bold rounded"
                 style={primaryBtnStyle}
               >
                 Save & Enable
               </button>
             </div>
          </div>
        </div>
      )}

      {/* Cart Drawer / Payment Modal */}
      {isCartOpen && (
        <div className="fixed inset-0 z-50 flex justify-end bg-black/50 backdrop-blur-sm animate-fade-in">
          <div 
            className="w-full max-w-md h-full overflow-y-auto shadow-2xl p-6 flex flex-col"
            style={{ backgroundColor: config.colorPalette.surface }}
          >
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-2xl font-bold">Cart ({cart.length})</h2>
              <button onClick={() => setIsCartOpen(false)} className="p-2 hover:bg-black/5 rounded-full">✕</button>
            </div>

            {cart.length === 0 ? (
              <div className="flex-grow flex items-center justify-center opacity-50 italic">
                {config.copy.emptyCartMessage}
              </div>
            ) : (
              <div className="space-y-4 flex-grow">
                {cart.map((item, idx) => (
                  <div key={`${item.id}-${idx}`} className="flex gap-4 border-b pb-4 border-black/5">
                    <img src={item.image} className="w-16 h-16 object-cover rounded bg-white" />
                    <div>
                      <p className="font-bold text-sm line-clamp-1">{item.title}</p>
                      <p className="text-sm opacity-60">${item.price}</p>
                      <p className="text-xs mt-1">Qty: {item.quantity}</p>
                    </div>
                  </div>
                ))}
              </div>
            )}

            <div className="mt-6 border-t border-black/10 pt-4">
              <div className="flex justify-between text-xl font-bold mb-6">
                <span>Total</span>
                <span>${cartTotal.toFixed(2)}</span>
              </div>
              
              {isProcessingPayment ? (
                 <button 
                  disabled
                  className={`${btnClass} w-full flex items-center justify-center gap-2 cursor-wait`}
                  style={{ backgroundColor: '#222', color: '#fff' }} 
                >
                  <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></span>
                  Processing...
                </button>
              ) : (
                <button 
                  onClick={handlePayment}
                  disabled={cart.length === 0}
                  className={`${btnClass} w-full`}
                  style={primaryBtnStyle}
                >
                  {paymentConfig.enabled 
                    ? `Pay on Flowglad (${config.copy.checkoutButtonText})` 
                    : config.copy.checkoutButtonText
                  }
                </button>
              )}
              <p className="text-center text-xs mt-3 opacity-50">
                {paymentConfig.enabled 
                  ? "Redirects to secure payment page" 
                  : "Secured by Flowglad (Test Mode)"}
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};