import { useState, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";

export function useToast() {
  const [toasts, setToasts] = useState([]);
  const addToast = useCallback((msg, type = "success") => {
    const id = Date.now() + Math.random();
    setToasts(t => [...t, { id, msg, type }]);
    setTimeout(() => setToasts(t => t.filter(x => x.id !== id)), 3500);
  }, []);
  return { toasts, addToast };
}

export function ToastRenderer({ toasts }) {
  const icons   = { success:"✅", error:"❌", warning:"⚠️", info:"ℹ️" };
  const borders = { success:"border-l-green-500", error:"border-l-red-500", warning:"border-l-yellow-500", info:"border-l-purple-500" };
  return (
    <div className="fixed bottom-6 right-6 flex flex-col gap-2 z-[9999] pointer-events-none">
      <AnimatePresence>
        {toasts.map(t => (
          <motion.div key={t.id}
            initial={{ opacity:0, x:60, scale:0.9 }}
            animate={{ opacity:1, x:0, scale:1 }}
            exit={{ opacity:0, x:60, scale:0.9 }}
            className={`glass border-l-4 ${borders[t.type]||borders.info} border-purple-800/30 rounded-xl px-4 py-3 flex items-center gap-3 text-sm text-purple-100 min-w-[260px] shadow-neon-purple pointer-events-auto`}>
            <span>{icons[t.type]}</span>
            <span>{t.msg}</span>
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
}
