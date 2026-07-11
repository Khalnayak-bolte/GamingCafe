import { motion, AnimatePresence } from "framer-motion";
import { X, Plus, Minus, Trash2 } from "lucide-react";
import { useCart } from "../../context/CartContext";
import { useToastCtx } from "../../context/ToastContext";
import { NeonBtn } from "../../components/UI";

export default function CartDrawer({ isOpen, onClose }) {
  const { items, updateQty, removeItem, clearCart, total } = useCart();
  const toast = useToastCtx();

  const checkout = () => {
    if (items.length === 0) return;
    clearCart();
    onClose();
    toast?.("Order placed! Head to the counter for pickup.", "success");
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="fixed inset-0 z-50" style={{ background: "rgba(0,0,0,0.75)", backdropFilter: "blur(6px)" }}
            onClick={onClose} />
          <motion.div initial={{ x: "100%" }} animate={{ x: 0 }} exit={{ x: "100%" }}
            transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
            className="fixed top-0 right-0 bottom-0 z-50 w-full max-w-sm glass border-l border-purple-700/30 flex flex-col">
            <div className="flex items-center justify-between p-5 border-b border-purple-900/40">
              <span className="font-display text-xs font-bold tracking-widest gradient-text">YOUR CART</span>
              <button onClick={onClose} className="p-1.5 rounded-lg text-purple-400 hover:bg-purple-900/40 hover:text-purple-200">
                <X size={15} />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-5 space-y-3">
              {items.length === 0 && (
                <p className="text-sm text-purple-400/50 text-center py-10">Your cart is empty. Add something tasty from Order!</p>
              )}
              {items.map(item => (
                <div key={item.id} className="flex items-center gap-3 glass border border-purple-900/30 rounded-xl p-3">
                  <div className="flex-1 min-w-0">
                    <div className="text-sm font-semibold text-purple-100 truncate">{item.name}</div>
                    <div className="text-xs text-purple-400/50 font-mono-game">₹{item.price} each</div>
                  </div>
                  <div className="flex items-center gap-2">
                    <button onClick={() => updateQty(item.id, item.qty - 1)}
                      className="w-6 h-6 flex items-center justify-center rounded-lg bg-purple-900/40 text-purple-300 hover:bg-purple-800/60">
                      <Minus size={12} />
                    </button>
                    <span className="w-5 text-center text-sm font-mono-game text-purple-200">{item.qty}</span>
                    <button onClick={() => updateQty(item.id, item.qty + 1)}
                      className="w-6 h-6 flex items-center justify-center rounded-lg bg-purple-900/40 text-purple-300 hover:bg-purple-800/60">
                      <Plus size={12} />
                    </button>
                  </div>
                  <button onClick={() => removeItem(item.id)} className="text-red-400/70 hover:text-red-300 p-1">
                    <Trash2 size={14} />
                  </button>
                </div>
              ))}
            </div>

            <div className="p-5 border-t border-purple-900/40 space-y-3">
              <div className="flex items-center justify-between text-sm">
                <span className="text-purple-400/60">Total</span>
                <span className="font-display font-bold text-lg gradient-text">₹{total}</span>
              </div>
              <NeonBtn className="w-full justify-center" disabled={items.length === 0} onClick={checkout}>
                Checkout
              </NeonBtn>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
