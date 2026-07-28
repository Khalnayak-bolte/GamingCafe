import { Outlet, Link } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { useState } from "react";
import { ShoppingCart } from "lucide-react";
import CustomerNav from "./components/CustomerNav";
import CartDrawer from "./components/CartDrawer";
import { useAuth } from "../context/AuthContext";
import { useCart } from "../context/CartContext";

export default function CustomerApp() {
  const { user } = useAuth();
  const { count } = useCart();
  const [cartOpen, setCartOpen] = useState(false);

  return (
    <div className="h-screen flex flex-col bg-bg-primary bg-grid relative overflow-hidden">
      <div className="fixed top-0 left-1/2 -translate-x-1/2 w-[600px] h-[400px] pointer-events-none z-0"
        style={{ background: "radial-gradient(circle, rgba(0,240,255,0.04) 0%, transparent 70%)" }} />

      {/* Topbar */}
      <header className="z-30 h-16 glass border-b border-cyan-950/30 flex items-center px-5 gap-4 flex-shrink-0">
        <Link to="/" className="flex items-center gap-2">
          <span className="text-lg">🎮</span>
          <span className="font-display text-sm font-bold gradient-text tracking-wider">NEON ARENA</span>
        </Link>

        <div className="flex-1" />

        <button onClick={() => setCartOpen(true)}
          className="relative p-2 glass border border-cyan-950/30 rounded-xl text-cyan-400 hover:text-cyan-200 hover:border-cyan-600/50 transition-colors">
          <ShoppingCart size={16} />
          {count > 0 && (
            <span className="absolute -top-1.5 -right-1.5 bg-gradient-to-r from-neon-cyan to-neon-violet text-black text-[10px] font-bold w-4 h-4 rounded-full flex items-center justify-center">
              {count}
            </span>
          )}
        </button>

        {user ? (
          <Link to="/profile"
            className="w-8 h-8 rounded-full bg-gradient-to-br from-neon-cyan to-neon-violet flex items-center justify-center text-xs font-bold text-black shadow-neon-sm font-display">
            {user?.avatar || "G"}
          </Link>
        ) : (
          <Link to="/login"
            className="px-3 py-1.5 rounded-xl border border-cyan-500/50 text-cyan-400 hover:text-cyan-200 text-xs font-semibold font-display shadow-neon-sm transition-all">
            Login
          </Link>
        )}
      </header>

      <main className="flex-1 overflow-y-auto p-5 max-w-3xl w-full mx-auto relative z-10">
        <AnimatePresence mode="wait">
          <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
            className="pb-5">
            <Outlet />
          </motion.div>
        </AnimatePresence>
      </main>

      <CustomerNav />
      <CartDrawer isOpen={cartOpen} onClose={() => setCartOpen(false)} />
    </div>
  );
}
