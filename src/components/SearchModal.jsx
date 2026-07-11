import { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Search, X } from "lucide-react";
import { stations, members, inventory, menuItems, bookings } from "../data";

const ALL_ITEMS = [
  ...stations.map(s => ({ label: s.name, sub: `${s.zone} · ${s.status}`, icon: "🖥️", page: "stations" })),
  ...members.map(m => ({ label: m.name, sub: `${m.tier} Member · ${m.email}`, icon: "👤", page: "members" })),
  ...inventory.map(i => ({ label: i.name, sub: `${i.category} · Qty: ${i.qty}`, icon: "📦", page: "inventory" })),
  ...menuItems.map(m => ({ label: m.name, sub: `${m.category} · ₹${m.price}`, icon: "🍔", page: "menu" })),
  ...bookings.map(b => ({ label: b.id, sub: `${b.member} · ${b.station} · ${b.status}`, icon: "📅", page: "bookings" })),
];

export default function SearchModal({ isOpen, onClose, onNavigate }) {
  const [query, setQuery] = useState("");
  const inputRef = useRef(null);

  useEffect(() => {
    if (isOpen) {
      setQuery("");
      setTimeout(() => inputRef.current?.focus(), 80);
    }
  }, [isOpen]);

  // Ctrl+K / Cmd+K to open
  useEffect(() => {
    const handler = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key === "k") {
        e.preventDefault();
        isOpen ? onClose() : onNavigate(null); // parent handles open
      }
      if (e.key === "Escape" && isOpen) onClose();
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [isOpen, onClose, onNavigate]);

  const results = query.trim().length < 1
    ? []
    : ALL_ITEMS.filter(item =>
        item.label.toLowerCase().includes(query.toLowerCase()) ||
        item.sub.toLowerCase().includes(query.toLowerCase())
      ).slice(0, 8);

  const handleSelect = (item) => {
    onNavigate(item.page);
    onClose();
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-[100] flex items-start justify-center pt-24 px-4"
          style={{ background: "rgba(0,0,0,0.75)", backdropFilter: "blur(8px)" }}
          onClick={e => e.target === e.currentTarget && onClose()}
        >
          <motion.div
            initial={{ scale: 0.92, opacity: 0, y: -20 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            exit={{ scale: 0.92, opacity: 0, y: -20 }}
            transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
            className="w-full max-w-xl glass border border-purple-700/30 rounded-2xl shadow-neon-purple overflow-hidden"
          >
            {/* Input */}
            <div className="flex items-center gap-3 px-5 py-4 border-b border-purple-900/40">
              <Search size={16} className="text-purple-400 flex-shrink-0" />
              <input
                ref={inputRef}
                value={query}
                onChange={e => setQuery(e.target.value)}
                placeholder="Search stations, members, inventory, menu..."
                className="flex-1 bg-transparent outline-none text-sm text-purple-100 placeholder-purple-500/50"
              />
              {query && (
                <button onClick={() => setQuery("")} className="text-purple-500 hover:text-purple-300">
                  <X size={14} />
                </button>
              )}
              <kbd className="text-[10px] glass border border-purple-800/40 rounded px-1.5 py-0.5 font-mono text-purple-500/50">ESC</kbd>
            </div>

            {/* Results */}
            <div className="max-h-80 overflow-y-auto">
              {query.trim() === "" && (
                <div className="py-10 text-center text-purple-500/40 text-sm">
                  Start typing to search across all data...
                </div>
              )}
              {query.trim() !== "" && results.length === 0 && (
                <div className="py-10 text-center text-purple-500/40 text-sm">
                  No results for "<span className="text-purple-300">{query}</span>"
                </div>
              )}
              {results.map((item, i) => (
                <motion.button
                  key={i}
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: i * 0.04 }}
                  onClick={() => handleSelect(item)}
                  className="w-full flex items-center gap-3 px-5 py-3 hover:bg-purple-900/25 transition-colors text-left border-b border-purple-900/20 last:border-0"
                >
                  <span className="text-lg w-7 flex-shrink-0">{item.icon}</span>
                  <div className="flex-1 min-w-0">
                    <div className="text-sm font-semibold text-purple-100 truncate">{item.label}</div>
                    <div className="text-xs text-purple-400/50 truncate">{item.sub}</div>
                  </div>
                  <span className="text-[10px] glass border border-purple-800/30 rounded px-2 py-0.5 text-purple-500/50 capitalize flex-shrink-0">
                    {item.page}
                  </span>
                </motion.button>
              ))}
            </div>

            {/* Footer hint */}
            <div className="px-5 py-2.5 border-t border-purple-900/30 flex gap-4 text-[10px] text-purple-600/50">
              <span>↵ to navigate</span>
              <span>ESC to close</span>
              <span>⌘K to toggle</span>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
