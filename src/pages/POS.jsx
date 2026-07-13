import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Trash2, Printer, Plus, Minus } from "lucide-react";
import { FadeIn, Card, NeonBtn, StatCard, FormSelect } from "../components/UI";
import { useToastCtx } from "../context/ToastContext";
import { supabase } from "../utils/supabaseClient";

export default function POS() {
  const toast = useToastCtx();
  const [loading, setLoading] = useState(true);
  
  // Dynamic datasets from Supabase
  const [stations, setStations] = useState([]);
  const [menuItems, setMenuItems] = useState([]);
  const [members, setMembers] = useState([]);

  const [cart, setCart] = useState([]);
  const [sessionHours, setSessionHours] = useState(1);
  const [selectedStation, setSelectedStation] = useState("");
  const [selectedMember, setSelectedMember] = useState("");
  const [paymentMethod, setPaymentMethod] = useState("UPI");
  const [showReceipt, setShowReceipt] = useState(false);
  const [receiptData, setReceiptData] = useState(null);
  const [menuSearch, setMenuSearch] = useState("");
  const [menuCat, setMenuCat] = useState("All");

  // Mobile layout state
  const [activeMobileTab, setActiveMobileTab] = useState("menu");

  const loadData = async () => {
    setLoading(true);
    try {
      // Load available stations
      const { data: stationData } = await supabase
        .from("stations")
        .select("*")
        .order("name", { ascending: true });
      setStations(stationData || []);

      // Set default station to first available
      const firstAvail = stationData?.find(s => s.status === "available");
      if (firstAvail && !selectedStation) {
        setSelectedStation(firstAvail.name);
      }

      // Load active menu items
      const { data: menuData } = await supabase
        .from("menu_items")
        .select("*")
        .eq("available", true)
        .order("name", { ascending: true });
      setMenuItems(menuData || []);

      // Load members
      const { data: memberData } = await supabase
        .from("profiles")
        .select("*")
        .eq("role", "customer")
        .order("name", { ascending: true });
      setMembers(memberData || []);

    } catch (err) {
      console.error(err);
      toast("Error synchronizing POS data", "error");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const availableStations = stations.filter(s => s.status === "available");
  const station = stations.find(s => s.name === selectedStation);
  const sessionCost = (station?.rate || 0) * sessionHours;

  const filteredMenu = menuItems
    .filter(m => menuCat === "All" || m.category === menuCat)
    .filter(m => m.name.toLowerCase().includes(menuSearch.toLowerCase()));

  const addToCart = (item) => {
    setCart(prev => {
      const existing = prev.find(c => c.id === item.id);
      if (existing) return prev.map(c => c.id === item.id ? { ...c, qty: c.qty + 1 } : c);
      return [...prev, { ...item, qty: 1 }];
    });
  };

  const removeFromCart = (id) => setCart(prev => prev.filter(c => c.id !== id));

  const updateQty = (id, delta) => {
    setCart(prev => prev
      .map(c => c.id === id ? { ...c, qty: c.qty + delta } : c)
      .filter(c => c.qty > 0)
    );
  };

  const foodTotal = cart.reduce((s, c) => s + c.price * c.qty, 0);
  const subtotal = sessionCost + foodTotal;
  const tax = Math.round(subtotal * 0.05);
  const total = subtotal + tax;

  const handleCheckout = async () => {
    if (!selectedStation) {
      toast("Select a PC station to create a billing invoice", "error");
      return;
    }

    try {
      const itemsList = cart.map(c => `${c.name} × ${c.qty}`).join(", ");
      const finalItems = itemsList ? `${selectedStation} Session, ${itemsList}` : `${selectedStation} Session`;

      // 1. Log order to database
      const { error: orderError } = await supabase
        .from("orders")
        .insert({
          ord_id: `ORD-${Date.now().toString().slice(-4)}`,
          member_name: selectedMember || "Walk-in",
          items: finalItems,
          amount: total,
          status: "success"
        });

      if (orderError) throw orderError;

      // 2. Log transaction to database
      const { error: txnError } = await supabase
        .from("transactions")
        .insert({
          txn_id: `TXN-${Date.now().toString().slice(-6)}`,
          member_name: selectedMember || "Walk-in",
          type: "Session",
          amount: total,
          method: paymentMethod,
          status: "success"
        });

      if (txnError) throw txnError;

      // Set print data
      setReceiptData({
        id: `TXN-${Date.now().toString().slice(-6)}`,
        date: new Date().toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" }),
        station: selectedStation,
        member: selectedMember || "Walk-in",
        sessionHours,
        sessionCost,
        items: cart,
        subtotal,
        tax,
        total,
        paymentMethod
      });

      toast("Payment completed successfully!", "success");
      
      // Reset forms
      setCart([]);
      setSessionHours(1);
      setSelectedMember("");
      setShowReceipt(true);
      loadData();
    } catch (err) {
      console.error(err);
      toast(err.message || "Checkout failed", "error");
    }
  };

  const cats = ["All", "Food", "Beverages", "Snacks", "Combos"];
  const totalItemsCount = cart.reduce((acc, c) => acc + c.qty, 0);

  if (loading && stations.length === 0) {
    return <div className="text-center py-20 text-cyan-400 font-semibold">Syncing POS registers...</div>;
  }

  return (
    <div className="flex flex-col h-full space-y-4">
      {/* Mobile Tab Switcher */}
      <div className="flex lg:hidden gap-2">
        <button
          onClick={() => setActiveMobileTab("menu")}
          className={`flex-1 py-2.5 text-center text-xs font-bold rounded-xl border transition-all ${
            activeMobileTab === "menu"
              ? "bg-gradient-to-r from-neon-cyan to-neon-violet text-black border-transparent shadow-neon-sm"
              : "glass border-cyan-950/30 text-cyan-400/60"
          }`}
        >
          Select Items
        </button>
        <button
          onClick={() => setActiveMobileTab("bill")}
          className={`flex-1 py-2.5 text-center text-xs font-bold rounded-xl border relative transition-all ${
            activeMobileTab === "bill"
              ? "bg-gradient-to-r from-neon-cyan to-neon-violet text-black border-transparent shadow-neon-sm"
              : "glass border-cyan-950/30 text-cyan-400/60"
          }`}
        >
          Current Bill
          {totalItemsCount > 0 && (
            <span className="absolute -top-1.5 -right-1.5 bg-gradient-to-r from-neon-cyan to-neon-violet text-black text-[9px] font-bold w-4 h-4 rounded-full flex items-center justify-center">
              {totalItemsCount}
            </span>
          )}
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        {/* LEFT — Menu selector */}
        <div className={`lg:col-span-2 space-y-4 ${activeMobileTab === "menu" ? "block" : "hidden lg:block"}`}>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <StatCard label="Session Cost" value={`₹${sessionCost}`} icon="🖥️" color="cyan" delay={0} />
            <StatCard label="Food Total"   value={`₹${foodTotal}`}   icon="🍔" color="rose"   delay={0.05} />
            <StatCard label="Tax (5%)"     value={`₹${tax}`}         icon="📋" color="violet" delay={0.1} />
            <StatCard label="Grand Total"  value={`₹${total}`}       icon="💰" color="cyan"   delay={0.15} />
          </div>

          {/* Session config */}
          <FadeIn delay={0.15}>
            <Card className="p-4">
              <h3 className="font-display text-xs font-bold tracking-widest text-cyan-300/70 uppercase mb-3">Session Details</h3>
              <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
                <FormSelect label="Station" value={selectedStation} onChange={e => setSelectedStation(e.target.value)}>
                  {availableStations.map(s => <option key={s.id}>{s.name}</option>)}
                  {availableStations.length === 0 && <option value="">No stations free</option>}
                </FormSelect>
                <FormSelect label="Member" value={selectedMember} onChange={e => setSelectedMember(e.target.value)}>
                  <option value="">Walk-in</option>
                  {members.map(m => <option key={m.id} value={m.name}>{m.name} ({m.tier})</option>)}
                </FormSelect>
                <div className="mb-4">
                  <label className="block text-xs font-semibold tracking-widest text-cyan-500/40 uppercase mb-1.5">Duration</label>
                  <div className="flex items-center gap-2">
                    <button onClick={() => setSessionHours(h => Math.max(1, h - 1))}
                      className="w-8 h-8 glass border border-cyan-800/40 rounded-lg text-cyan-300 hover:bg-cyan-950/30 flex items-center justify-center transition-colors">
                      <Minus size={13} />
                    </button>
                    <span className="font-display text-lg font-bold gradient-text w-8 text-center">{sessionHours}h</span>
                    <button onClick={() => setSessionHours(h => Math.min(12, h + 1))}
                      className="w-8 h-8 glass border border-cyan-800/40 rounded-lg text-cyan-300 hover:bg-cyan-950/30 flex items-center justify-center transition-colors">
                      <Plus size={13} />
                    </button>
                  </div>
                </div>
                <FormSelect label="Payment" value={paymentMethod} onChange={e => setPaymentMethod(e.target.value)}>
                  {["UPI", "Cash", "Card", "Member Credits"].map(m => <option key={m}>{m}</option>)}
                </FormSelect>
              </div>
            </Card>
          </FadeIn>

          {/* Menu items */}
          <FadeIn delay={0.2}>
            <Card className="p-4">
              <div className="flex items-center justify-between mb-4 flex-wrap gap-2">
                <h3 className="font-display text-xs font-bold tracking-widest text-cyan-300/70 uppercase">Add Food & Drinks</h3>
                <input value={menuSearch} onChange={e => setMenuSearch(e.target.value)}
                  placeholder="🔍 Search menu..."
                  className="bg-bg-secondary border border-cyan-950/40 rounded-xl px-3 py-1.5 text-xs text-slate-200 placeholder-cyan-700/40 focus:outline-none focus:border-cyan-500 w-40" />
              </div>
              <div className="flex gap-2 mb-4 flex-wrap">
                {cats.map(c => (
                  <button key={c} onClick={() => setMenuCat(c)}
                    className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all ${
                      menuCat === c 
                        ? "bg-gradient-to-r from-neon-cyan to-neon-violet text-black font-bold" 
                        : "glass border border-cyan-900/30 text-cyan-400/60 hover:text-cyan-300"
                    }`}>
                    {c}
                  </button>
                ))}
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 max-h-80 overflow-y-auto pr-1">
                {filteredMenu.map(item => (
                  <motion.button key={item.id} whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.97 }}
                    onClick={() => addToCart(item)}
                    className="glass border border-cyan-950/30 hover:border-cyan-500/50 rounded-xl p-3 text-left transition-all hover:shadow-neon-sm">
                    <div className="text-xs font-semibold text-slate-100 mb-0.5 leading-snug">{item.name}</div>
                    <div className="text-xs text-slate-500">{item.category}</div>
                    <div className="font-mono-game text-sm font-bold gradient-text mt-1.5">₹{item.price}</div>
                  </motion.button>
                ))}
              </div>
            </Card>
          </FadeIn>
        </div>

        {/* RIGHT — Cart / Bill */}
        <div className={`${activeMobileTab === "bill" ? "block" : "hidden lg:block"}`}>
          <FadeIn delay={0.25}>
            <Card className="p-4 flex flex-col h-fit sticky top-20">
              <h3 className="font-display text-xs font-bold tracking-widest text-cyan-300/70 uppercase mb-4">Current Bill</h3>

              {/* Session line */}
              <div className="flex justify-between items-center py-2.5 border-b border-cyan-950/30 text-sm">
                <div>
                  <div className="text-slate-200 font-medium">🖥️ {selectedStation || "No station selected"}</div>
                  <div className="text-xs text-slate-500">{sessionHours}h × ₹{station?.rate || 0}/hr</div>
                </div>
                <span className="font-mono-game text-cyan-400">₹{sessionCost}</span>
              </div>

              {/* Cart items */}
              <div className="flex-1 space-y-1.5 my-3 max-h-64 overflow-y-auto">
                <AnimatePresence>
                  {cart.length === 0 && (
                    <div className="py-10 text-center text-cyan-400/20 text-xs font-semibold">No food items added yet</div>
                  )}
                  {cart.map(item => (
                    <motion.div key={item.id}
                      initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }}
                      className="flex items-center gap-2 py-1.5">
                      <div className="flex-1 min-w-0">
                        <div className="text-xs font-medium text-slate-200 truncate">{item.name}</div>
                        <div className="text-xs text-slate-500">₹{item.price} each</div>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <button onClick={() => updateQty(item.id, -1)}
                          className="w-5 h-5 rounded-md glass border border-cyan-800/40 text-cyan-400 hover:text-cyan-200 flex items-center justify-center text-xs">−</button>
                        <span className="font-mono-game text-xs text-cyan-300 w-4 text-center">{item.qty}</span>
                        <button onClick={() => updateQty(item.id, 1)}
                          className="w-5 h-5 rounded-md glass border border-cyan-800/40 text-cyan-400 hover:text-cyan-200 flex items-center justify-center text-xs">+</button>
                      </div>
                      <span className="font-mono-game text-xs text-cyan-300 w-12 text-right">₹{item.price * item.qty}</span>
                      <button onClick={() => removeFromCart(item.id)} className="text-red-400/60 hover:text-red-400 ml-1">
                        <Trash2 size={12} />
                      </button>
                    </motion.div>
                  ))}
                </AnimatePresence>
              </div>

              {/* Totals */}
              <div className="border-t border-cyan-950/30 pt-3 space-y-1.5 text-sm">
                <div className="flex justify-between text-slate-400/60">
                  <span>Subtotal</span><span className="font-mono-game">₹{subtotal}</span>
                </div>
                <div className="flex justify-between text-slate-400/60">
                  <span>GST (5%)</span><span className="font-mono-game">₹{tax}</span>
                </div>
                {selectedMember && (
                  <div className="flex justify-between text-green-400/80 text-xs">
                    <span>Member tier status</span><span className="font-mono-game">applied</span>
                  </div>
                )}
                <div className="flex justify-between font-bold text-base pt-2 border-t border-cyan-950/30">
                  <span className="gradient-text font-display">TOTAL</span>
                  <span className="font-mono-game gradient-text">₹{total}</span>
                </div>
              </div>

              <div className="mt-4 space-y-2">
                <NeonBtn className="w-full justify-center" onClick={handleCheckout}>
                  💳 Generate Bill
                </NeonBtn>
                <NeonBtn variant="secondary" className="w-full justify-center" onClick={() => setCart([])}>
                  Clear Cart
                </NeonBtn>
              </div>
            </Card>
          </FadeIn>
        </div>
      </div>

      {/* Receipt Modal */}
      <AnimatePresence>
        {showReceipt && receiptData && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-4"
            style={{ background: "rgba(0,0,0,0.8)", backdropFilter: "blur(10px)" }}
            onClick={e => e.target === e.currentTarget && setShowReceipt(false)}>
            <motion.div initial={{ scale: 0.9, y: 20 }} animate={{ scale: 1, y: 0 }} exit={{ scale: 0.9, y: 20 }}
              className="w-full max-w-sm glass border border-cyan-800/30 rounded-2xl shadow-neon-cyan overflow-hidden">
              <div className="p-6">
                {/* Header */}
                <div className="text-center mb-4">
                  <div className="font-display text-xl gradient-text font-bold">NEON ARENA</div>
                  <div className="text-xs text-cyan-400/50 tracking-widest">GAMING CAFE</div>
                  <div className="text-xs text-slate-500 mt-1">{receiptData.date}</div>
                  <div className="font-mono-game text-xs text-cyan-400 mt-0.5">{receiptData.id}</div>
                </div>

                <div className="border-t border-dashed border-cyan-950/40 pt-3 mb-3 space-y-1.5 text-sm">
                  <div className="flex justify-between text-slate-300">
                    <span>Station</span><span className="font-mono-game">{receiptData.station}</span>
                  </div>
                  <div className="flex justify-between text-slate-300">
                    <span>Member</span><span>{receiptData.member}</span>
                  </div>
                  <div className="flex justify-between text-slate-300">
                    <span>Session ({receiptData.sessionHours}h)</span>
                    <span className="font-mono-game">₹{receiptData.sessionCost}</span>
                  </div>
                </div>

                {receiptData.items.length > 0 && (
                  <div className="border-t border-dashed border-cyan-950/40 pt-3 mb-3 space-y-1 text-sm">
                    {receiptData.items.map(item => (
                      <div key={item.id} className="flex justify-between text-slate-300">
                        <span>{item.name} × {item.qty}</span>
                        <span className="font-mono-game">₹{item.price * item.qty}</span>
                      </div>
                    ))}
                  </div>
                )}

                <div className="border-t border-dashed border-cyan-950/40 pt-3 space-y-1 text-sm">
                  <div className="flex justify-between text-slate-400/60">
                    <span>Subtotal</span><span className="font-mono-game">₹{receiptData.subtotal}</span>
                  </div>
                  <div className="flex justify-between text-slate-400/60">
                    <span>GST (5%)</span><span className="font-mono-game">₹{receiptData.tax}</span>
                  </div>
                  <div className="flex justify-between font-bold text-base pt-2 border-t border-cyan-950/40">
                    <span className="gradient-text">TOTAL</span>
                    <span className="font-mono-game gradient-text">₹{receiptData.total}</span>
                  </div>
                  <div className="text-center text-xs text-slate-500 pt-1.5 font-bold uppercase tracking-wider">{receiptData.paymentMethod}</div>
                </div>

                <div className="text-center text-xs text-slate-600 mt-4 border-t border-dashed border-cyan-950/30 pt-3">
                  Thank you for gaming with us! 🎮
                </div>
              </div>

              <div className="flex gap-3 p-4 border-t border-cyan-950/30">
                <NeonBtn variant="secondary" className="flex-1 justify-center" onClick={() => setShowReceipt(false)}>Close</NeonBtn>
                <NeonBtn className="flex-1 justify-center" onClick={() => { window.print(); toast("Printing receipt...", "success"); }}>
                  <Printer size={14} /> Print
                </NeonBtn>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
