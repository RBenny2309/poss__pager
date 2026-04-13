import React, { useState, useEffect, useMemo, useCallback } from "react";
import { Search, Plus, Minus, ShoppingCart, ArrowRight, X, Loader } from "lucide-react";
import { getTheme, COMMON_STYLES, FONTS } from "./theme";

// Internal lightweight placeholder aligned with Level 2 Surface
const PlaceholderImg = () => (
  <div className="w-full h-full bg-[#121a23] flex items-center justify-center">
    <div className="w-4 h-4 border border-[#3d4958]/20 rotate-45" />
  </div>
);

export default function POSView({
  menu,
  categories,
  cart,
  selectedCategory,
  setSelectedCategory,
  availableTokens,
  selectedToken,
  onSetToken,
  onAddToCart,
  onRemoveFromCart,
  onCheckout,
  isDarkMode,
  discount,
  taxRate,
}) {
  const theme = getTheme(isDarkMode);
  const [search, setSearch] = useState("");
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [currentTime, setCurrentTime] = useState(new Date());
  const [isPOSScreen, setIsPOSScreen] = useState(false);

  // Inventory Check State
  const [isCheckingInventory, setIsCheckingInventory] = useState(false);
  const [showMissingDialog, setShowMissingDialog] = useState(false);
  const [missingItems, setMissingItems] = useState([]);

  useEffect(() => {
    const handleResize = () => {
      setIsPOSScreen(window.innerWidth <= 1024 && window.innerHeight <= 768);
    };
    handleResize();
    window.addEventListener("resize", handleResize);
    
    const timer = setInterval(() => setCurrentTime(new Date()), 1000);
    return () => {
      window.removeEventListener("resize", handleResize);
      clearInterval(timer);
    };
  }, []);

  const filteredProducts = useMemo(() => {
    let list = [];
    const catKeys = (selectedCategory === "All" || !selectedCategory) 
      ? Object.keys(menu) 
      : [selectedCategory];
    
    catKeys.forEach(key => {
      if (menu[key]) list = list.concat(menu[key]);
    });

    if (search) {
      const s = search.toLowerCase();
      return list.filter(p => p.name.toLowerCase().includes(s));
    }
    return list;
  }, [menu, selectedCategory, search]);

  const cartSubtotal = cart.reduce((s, i) => s + i.price * i.quantity, 0);
  const taxAmount = (cartSubtotal - discount) * (taxRate / 100);
  const grandTotal = Math.round(Math.max(0, cartSubtotal - discount) + taxAmount);
  const totalItemsInCart = cart.reduce((sum, item) => sum + item.quantity, 0);

  const getCartQty = useCallback((id) => {
    const item = cart.find(i => i.id === id);
    return item ? item.quantity : 0;
  }, [cart]);

  // Inventory Check Interceptor
  const handleCheckout = async () => {
    try {
      setIsCheckingInventory(true);
      
      const payload = {
        items: cart.map(item => ({
          product_id: item.id,
          quantity: item.quantity,
          price: item.price
        })),
        discount: discount || 0,
        tax_rate: taxRate || 0,
      };

      const res = await fetch('/orders/check-inventory', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });

      if (res.ok) {
        const data = await res.json();
        if (data.can_fulfill === false && data.missing_items && data.missing_items.length > 0) {
          setMissingItems(data.missing_items);
          setShowMissingDialog(true);
          setIsCheckingInventory(false);
          return; // Stop flow and wait for user decision
        }
      }
    } catch (err) {
      console.error("Inventory check failed, proceeding normally:", err);
    }

    // Proceed if inventory is fine or if check fails
    setIsCheckingInventory(false);
    onCheckout();
    setIsCartOpen(false);
  };

  const handleRemoveAffected = () => {
    const affectedIds = missingItems.map(item => item.product_id);
    affectedIds.forEach(id => {
      const itemInCart = cart.find(c => c.id === id);
      if (itemInCart) {
        // Decrement completely based on quantity
        for (let i = 0; i < itemInCart.quantity; i++) {
          onRemoveFromCart(itemInCart);
        }
      }
    });
    setShowMissingDialog(false);
  };

  const handleContinueAnyway = () => {
    setShowMissingDialog(false);
    // Pass override flag to checkout flow/parent
    onCheckout({ override_missing_ingredients: true });
    setIsCartOpen(false);
  };

  return (
    <div className={`relative flex h-full w-full overflow-hidden ${isPOSScreen ? 'md:pb-6' : ''} ${theme.bg.main} ${theme.text.main}`} style={{ fontFamily: FONTS.sans }}>
      
      {/* LEFT: PRODUCTS AREA */}
      <div className={`flex-1 flex flex-col border-r ${theme.border.light} ${theme.bg.main} w-full`}>
        
        {/* TOP NAV: SEARCH & FILTERS */}
        <div className={`p-3 sm:p-4 md:p-4 space-y-3 sm:space-y-4 border-b ${theme.border.light} ${theme.bg.main}`}>
          <div className="relative">
            <Search className={`absolute left-3 top-2.5 sm:top-3 ${theme.text.muted}`} size={16} />
            <input
              className={`${COMMON_STYLES.input(isDarkMode)} pl-9 sm:pl-10 py-2 sm:py-2.5 min-h-[44px] text-xs sm:text-sm md:text-base`}
              placeholder="SEARCH TERMINAL..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          <div className="flex gap-2 overflow-x-auto no-scrollbar pb-1">
            {["All", ...categories].map((cat) => (
              <button
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                className={`px-4 sm:px-5 py-2 min-h-[44px] flex items-center justify-center text-[10px] sm:text-xs font-bold uppercase tracking-[0.05em] transition-none whitespace-nowrap ${
                  (selectedCategory === cat || (!selectedCategory && cat === "All"))
                    ? theme.button.primary
                    : theme.button.ghost
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        {/* RESPONSIVE PRODUCT GRID */}
        <div className="flex-1 overflow-y-auto p-3 sm:p-4 grid grid-cols-2 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-2 content-start no-scrollbar">
          {filteredProducts.map((p) => {
            const qty = getCartQty(p.id);
            return (
              <div 
                key={p.id} 
                className={`flex flex-col sm:flex-row p-2 gap-2 cursor-pointer group active:scale-[0.98] ${COMMON_STYLES.card(isDarkMode)} ${theme.bg.card} ${theme.bg.hover}`}
              >
                {/* Image & Qty */}
                <div className="flex flex-row sm:flex-col items-center justify-between sm:justify-start gap-2 w-full sm:w-10 md:w-12 shrink-0">
                  <div className={`w-10 h-10 md:w-12 md:h-12 shrink-0 overflow-hidden relative rounded-sm ${theme.bg.subtle}`}>
                    {(p.image_url || p.image) ? (
                      <img 
                        alt={p.name} 
                        loading="lazy" 
                        className="w-full h-full object-cover grayscale-[0.3] group-hover:grayscale-0" 
                        src={p.image_url || p.image} 
                      />
                    ) : <PlaceholderImg />}
                    {qty > 0 && <div className="absolute inset-0 border-2 border-[#c0c1ff]/50 pointer-events-none" />}
                  </div>
                  
                  {/* Quantity Controls */}
                  <div className="flex items-center justify-between w-[70px] sm:w-full px-0.5">
                    <button onClick={(e) => { e.stopPropagation(); onRemoveFromCart(p); }} className={`flex items-center justify-center p-1 sm:p-0 ${theme.text.muted} hover:${theme.text.main}`}><Minus size={12} /></button>
                    <span className={`text-[10px] font-bold ${qty > 0 ? theme.text.primary : theme.text.main}`}>{qty}</span>
                    <button onClick={(e) => { e.stopPropagation(); onAddToCart(p); }} className={`flex items-center justify-center p-1 sm:p-0 ${theme.text.muted} hover:${theme.text.main}`}><Plus size={12} /></button>
                  </div>
                </div>

                {/* Info */}
                <div className="flex flex-col justify-start overflow-hidden text-left w-full py-0.5">
                  <span className={`text-[8px] font-bold uppercase tracking-[0.05em] mb-0.5 ${theme.text.muted}`}>{p.category}</span>
                  <h3 className={`font-bold text-[10px] md:text-[11px] leading-tight line-clamp-2 ${theme.text.main}`}>{p.name}</h3>
                  <p className={`text-[10px] md:text-[11px] font-mono font-bold mt-auto pt-1 ${theme.text.main}`}>₹{p.price}</p>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* MOBILE CART TOGGLE FAB */}
      <button
        onClick={() => setIsCartOpen(true)}
        className={`md:hidden fixed bottom-6 right-6 z-30 p-4 min-h-[56px] min-w-[56px] rounded-full shadow-xl flex items-center justify-center ${theme.button.primary}`}
      >
        <ShoppingCart size={24} />
        {totalItemsInCart > 0 && (
          <span className="absolute -top-2 -right-2 bg-red-500 text-white text-[10px] font-bold w-6 h-6 flex items-center justify-center rounded-full border-2 border-white dark:border-[#0b0f14]">
            {totalItemsInCart}
          </span>
        )}
      </button>

      {/* MOBILE SIDEBAR BACKDROP */}
      {isCartOpen && (
        <div 
          className="fixed inset-0 z-40 bg-black/50 backdrop-blur-sm md:hidden"
          onClick={() => setIsCartOpen(false)}
        />
      )}

      {/* RIGHT: CART SIDEBAR */}
      <aside 
        className={`
          fixed inset-y-0 right-0 z-50 w-[85vw] sm:w-[320px] shrink-0
          transform transition-transform duration-300 ease-in-out
          md:relative md:z-0 md:w-[260px] lg:w-[300px] md:translate-x-0
          flex flex-col border-l shadow-2xl md:shadow-none
          ${isCartOpen ? "translate-x-0" : "translate-x-full"}
          ${theme.border.light} ${theme.bg.subtle}
        `}
      >
        <div className={`p-3 sm:p-4 md:p-4 border-b ${theme.border.light} flex items-center justify-between gap-2`}>
          <h2 className={`text-base sm:text-lg md:text-xl font-bold tracking-tight whitespace-nowrap ${theme.text.main}`}>Current Cart</h2>
          <div className="flex items-center gap-2">
            <select 
              value={selectedToken} 
              onChange={(e) => onSetToken(e.target.value)}
              className={`${COMMON_STYLES.input(isDarkMode)} w-auto min-w-[80px] max-w-[110px] text-xs sm:text-sm px-2 py-1 min-h-[36px] font-mono font-bold tracking-[0.05em] cursor-pointer`}
            >
              {availableTokens.map(t => <option key={t} value={t}>Token #{t}</option>)}
            </select>
            <button 
              className={`md:hidden p-2 min-h-[44px] min-w-[44px] flex items-center justify-center rounded-md ${theme.button.ghost}`}
              onClick={() => setIsCartOpen(false)}
            >
              <X size={20} />
            </button>
          </div>
        </div>

        {/* CART ITEMS */}
        <div className="flex-1 overflow-y-auto p-3 sm:p-4 space-y-2 no-scrollbar">
          {cart.length === 0 ? (
            <div className={`h-full flex flex-col items-center justify-center opacity-40 ${theme.text.muted}`}>
              <ShoppingCart size={40} className="sm:w-12 md:w-10 md:h-10 sm:h-12" strokeWidth={1} />
              <p className="text-[9px] sm:text-[10px] md:text-xs font-bold uppercase mt-4 tracking-[0.05em]">No Items Found</p>
            </div>
          ) : (
            cart.map((item) => (
              <div 
                key={item.id} 
                className={`flex justify-between items-center py-2 sm:py-3 px-3 border-l-2 border-l-[#c0c1ff] ${theme.bg.card} ${theme.bg.hover}`}
              >
                <div className="flex flex-col text-left overflow-hidden pr-2">
                  <span className={`text-[11px] sm:text-[12px] md:text-[13px] font-bold truncate ${theme.text.main}`}>{item.name}</span>
                  <span className={`text-[8px] sm:text-[9px] font-mono font-bold uppercase tracking-[0.05em] ${theme.text.secondary}`}>x{item.quantity} @ ₹{item.price}</span>
                </div>
                <span className={`text-[11px] sm:text-[12px] md:text-[13px] font-mono font-bold shrink-0 ${theme.text.main}`}>₹{item.price * item.quantity}</span>
              </div>
            ))
          )}
        </div>

        {/* TOTALS & CONFIRM */}
        <div className={`p-3 sm:p-4 md:p-4 border-t ${theme.border.light} ${theme.bg.subtle}`}>
          <div className="space-y-2 mb-3 sm:mb-4">
            <div className={`flex justify-between items-center text-[8px] sm:text-[9px] md:text-[10px] uppercase tracking-[0.05em] font-bold ${theme.text.secondary}`}>
              <span>Subtotal</span>
              <span className="font-mono">₹{cartSubtotal}</span>
            </div>
            <div className={`flex justify-between items-center text-[8px] sm:text-[9px] md:text-[10px] uppercase tracking-[0.05em] font-bold ${theme.text.secondary}`}>
              <span>Tax ({taxRate}%)</span>
              <span className="font-mono">₹{taxAmount.toFixed(0)}</span>
            </div>
          </div>

          <div className={`pt-3 border-t ${theme.border.light} flex justify-between items-baseline mb-3 sm:mb-4`}>
            <span className={`text-[9px] sm:text-[10px] md:text-[11px] font-bold uppercase tracking-[0.05em] ${theme.text.secondary}`}>Total</span>
            <span className={`text-2xl sm:text-3xl md:text-4xl font-mono font-bold tracking-tighter ${theme.text.primary}`}>₹{grandTotal}</span>
          </div>

          <button
            disabled={cart.length === 0 || isCheckingInventory}
            onClick={handleCheckout}
            className={`w-full py-3 sm:py-4 min-h-[44px] font-bold text-[10px] sm:text-[11px] md:text-xs uppercase tracking-[0.05em] flex items-center justify-center gap-2 sm:gap-3 transition-none disabled:opacity-50 ${theme.button.primary}`}
          >
            {isCheckingInventory ? (
              <Loader className="animate-spin" size={16} />
            ) : (
              <>
                <span>Confirm Order</span>
                <ArrowRight size={14} />
              </>
            )}
          </button>
        </div>
      </aside>

      {/* POS SYSTEM FOOTER */}
      {isPOSScreen && (
        <div className={`hidden md:flex fixed bottom-0 left-0 w-full h-6 px-4 items-center justify-between text-[10px] font-mono font-bold uppercase tracking-[0.05em] z-50 border-t ${theme.border.light} ${theme.bg.subtle} ${theme.text.muted}`}>
          <div className="flex items-center gap-6">
            <span className="flex items-center gap-1.5"><span className="text-green-500 text-[10px] leading-none">●</span> System Online</span>
            <span>Terminal: T-01</span>
          </div>
          <div className="flex items-center gap-6">
            <span>Shift End: 11:30 PM</span>
            <span>Local Time: {currentTime.toLocaleTimeString()}</span>
          </div>
        </div>
      )}

      {/* MISSING INGREDIENTS DIALOG */}
      {showMissingDialog && (
        <div className={`fixed inset-0 z-[60] flex items-center justify-center p-4 ${theme.bg.overlay} backdrop-blur-sm`} style={{ fontFamily: FONTS.sans }}>
          <div className={`w-[95vw] sm:w-full sm:max-w-md flex flex-col p-4 sm:p-6 md:p-6 ${COMMON_STYLES.modal(isDarkMode)}`}>
            <div className="flex justify-between items-start mb-2">
              <h2 className="text-lg sm:text-xl font-bold tracking-tight text-red-500">Inventory Alert</h2>
              <button 
                onClick={() => setShowMissingDialog(false)} 
                className={`p-1.5 rounded-md transition-none ${theme.button.ghost}`}
              >
                <X size={18} />
              </button>
            </div>
            
            <p className={`text-xs sm:text-sm mb-4 ${theme.text.secondary}`}>
              Some ingredients are missing for selected items. Do you want to continue?
            </p>
            
            <div className={`mb-6 p-3 rounded bg-red-500/10 border border-red-500/20 max-h-40 overflow-y-auto ${COMMON_STYLES.scrollbar(isDarkMode)}`}>
              <ul className={`list-disc pl-4 text-xs sm:text-sm font-bold ${theme.text.main}`}>
                {[...new Set(missingItems.map(i => i.product_name))].map((name, idx) => (
                  <li key={idx}>{name}</li>
                ))}
              </ul>
            </div>
            
            <div className="flex flex-col sm:flex-row gap-3">
              <button 
                onClick={handleRemoveAffected}
                className={`flex-1 py-3 text-[10px] sm:text-[11px] font-bold uppercase tracking-[0.05em] rounded-md transition-colors ${theme.button.secondary}`}
              >
                Remove Affected
              </button>
              <button 
                onClick={handleContinueAnyway}
                className={`flex-1 py-3 text-[10px] sm:text-[11px] font-bold uppercase tracking-[0.05em] rounded-md transition-colors bg-red-500 hover:bg-red-600 text-white`}
              >
                Continue Anyway
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}