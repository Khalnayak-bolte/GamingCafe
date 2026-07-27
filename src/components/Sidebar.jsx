import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { LayoutDashboard, Monitor, Package, UtensilsCrossed, Calendar, Users, UserCog, BarChart3, Settings, X, CreditCard } from "lucide-react";

const navGroups = [
  {
    label: "Overview",
    items: [{ id: "dashboard", label: "Dashboard", icon: LayoutDashboard }],
  },
  {
    label: "Operations",
    items: [
      { id: "stations", label: "PC Stations",  icon: Monitor,     badge: "occupied" },
      { id: "pos",      label: "POS / Billing", icon: CreditCard },
      { id: "bookings", label: "Bookings",    icon: Calendar,    badge: "pending" },
      { id: "members",  label: "Members",     icon: Users },
    ],
  },
  {
    label: "Cafe",
    items: [
      { id: "menu",      label: "Food & Beverages", icon: UtensilsCrossed },
      { id: "inventory", label: "Inventory",        icon: Package, badge: "lowstock" },
    ],
  },
  {
    label: "Management",
    items: [
      { id: "staff",    label: "Staff",              icon: UserCog },
      { id: "reports",  label: "Reports & Analytics",icon: BarChart3 },
      { id: "settings", label: "Settings",           icon: Settings },
    ],
  },
];

export default function Sidebar({ current, onChange, badges, mobileOpen, onClose }) {
  return (
    <>
      {/* DESKTOP SIDEBAR (Visible only on lg screens) */}
      <aside className="hidden lg:flex fixed top-0 left-0 bottom-0 w-64 flex-col z-40 bg-bg-secondary border-r border-cyan-950/30">
        {/* Logo */}
        <div className="flex items-center gap-3 px-5 py-5 border-b border-cyan-950/30">
          <motion.div
            animate={{ rotate: [0, 5, -5, 0] }}
            transition={{ repeat: Infinity, duration: 4, ease: "easeInOut" }}
            className="w-10 h-10 rounded-xl bg-gradient-to-br from-neon-cyan to-neon-violet flex items-center justify-center text-lg shadow-neon-cyan flex-shrink-0"
          >
            🎮
          </motion.div>
          <div>
            <div className="font-display text-sm font-bold gradient-text tracking-wider">NEON ARENA</div>
            <div className="text-[10px] text-cyan-400/50 tracking-widest uppercase">Gaming Cafe Mgmt</div>
          </div>
        </div>

        {/* Nav */}
        <nav className="flex-1 overflow-y-auto py-4 px-3 space-y-5">
          {navGroups.map(group => (
            <div key={group.label}>
              <p className="text-[9px] font-bold tracking-[0.2em] text-cyan-500/40 uppercase px-3 mb-2">{group.label}</p>
              <div className="space-y-0.5">
                {group.items.map(item => {
                  const Icon = item.icon;
                  const isActive = current === item.id;
                  const badgeCount = item.badge ? badges[item.badge] : 0;
                  return (
                    <motion.button
                      key={item.id}
                      onClick={() => { onChange(item.id); }}
                      whileHover={{ x: 2 }}
                      whileTap={{ scale: 0.98 }}
                      className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all relative group
                        ${isActive
                          ? "bg-gradient-to-r from-cyan-950/60 to-violet-950/30 text-cyan-200 border border-cyan-800/30 shadow-neon-sm"
                          : "text-cyan-400/60 hover:text-cyan-300 hover:bg-cyan-950/20"
                        }`}
                    >
                      {isActive && (
                        <motion.div
                          layoutId="active-pill"
                          className="absolute left-0 top-1/2 -translate-y-1/2 w-0.5 h-4 rounded-r-full bg-gradient-to-b from-neon-cyan to-neon-violet"
                          transition={{ type: "spring", stiffness: 400, damping: 30 }}
                        />
                      )}
                      <Icon size={16} className={isActive ? "text-cyan-300" : "text-cyan-500/60 group-hover:text-cyan-400"} />
                      <span className="flex-1 text-left">{item.label}</span>
                      {badgeCount > 0 && (
                        <motion.span
                          initial={{ scale: 0 }} animate={{ scale: 1 }}
                          className="bg-gradient-to-r from-neon-cyan to-neon-violet text-black text-[10px] font-bold px-1.5 py-0.5 rounded-full min-w-[18px] text-center"
                        >
                          {badgeCount}
                        </motion.span>
                      )}
                    </motion.button>
                  );
                })}
              </div>
            </div>
          ))}
        </nav>

        {/* Footer */}
        <div className="p-4 border-t border-cyan-950/30 space-y-3">
          <div className="flex items-center gap-2 px-1">
            <motion.span
              animate={{ opacity: [1, 0.3, 1] }}
              transition={{ repeat: Infinity, duration: 2 }}
              className="w-2 h-2 rounded-full bg-green-400 flex-shrink-0"
            />
            <span className="text-[10px] text-cyan-400/50 tracking-widest uppercase">Cafe Open</span>
            <LiveClock />
          </div>
          <div className="flex items-center gap-3 glass border border-cyan-950/30 rounded-xl p-3">
            <div className="w-8 h-8 rounded-full bg-gradient-to-br from-neon-cyan to-neon-violet flex items-center justify-center text-xs font-bold text-black flex-shrink-0 font-display">YA</div>
            <div className="flex-1 min-w-0">
              <div className="text-sm font-semibold text-cyan-200 truncate">Yash Rajbhar</div>
              <div className="text-xs text-cyan-400/50">Manager · Admin</div>
            </div>
          </div>
        </div>
      </aside>

      {/* MOBILE POPUP MENU CONSOLE (Full screen popup on click) */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            transition={{ duration: 0.2, ease: "easeOut" }}
            className="fixed inset-0 z-50 lg:hidden bg-bg-primary bg-grid overflow-y-auto flex flex-col p-6"
          >
            {/* Header */}
            <div className="flex items-center gap-3 py-3 border-b border-cyan-800/40 mb-6">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-neon-cyan to-neon-violet flex items-center justify-center text-lg shadow-neon-cyan flex-shrink-0">🎮</div>
              <div>
                <div className="font-display text-sm font-bold text-slate-100 tracking-wider">NEON ARENA</div>
                <div className="text-[10px] text-cyan-400 font-bold tracking-widest uppercase">Console Navigation</div>
              </div>
              <button onClick={onClose} className="ml-auto p-2 glass border border-cyan-800/40 rounded-xl text-cyan-400 hover:text-cyan-200">
                <X size={18} />
              </button>
            </div>

            {/* Menu Grid */}
            <div className="grid grid-cols-2 gap-3.5 flex-1 pb-4">
              {navGroups.flatMap(g => g.items).map((item, idx) => {
                const Icon = item.icon;
                const isActive = current === item.id;
                const badgeCount = item.badge ? badges[item.badge] : 0;
                return (
                  <motion.button
                    key={item.id}
                    initial={{ opacity: 0, y: 15 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: idx * 0.03, type: "spring", stiffness: 180, damping: 15 }}
                    onClick={() => { onChange(item.id); onClose(); }}
                    className={`relative p-4 rounded-2xl border flex flex-col items-center justify-center text-center gap-3.5 transition-all cursor-pointer h-28
                      ${isActive
                        ? "bg-gradient-to-r from-neon-cyan to-neon-violet border-transparent shadow-neon-cyan text-black"
                        : "bg-bg-secondary border-cyan-800/60 text-slate-100 hover:border-cyan-500/60"
                      }`}
                  >
                    <div className={`p-2.5 rounded-xl ${isActive ? "bg-white/40 text-black" : "bg-cyan-950/40 text-cyan-400"}`}>
                      <Icon size={20} />
                    </div>
                    <span className={`text-[10px] font-bold tracking-widest uppercase font-display ${isActive ? "text-black font-extrabold" : "text-slate-200"}`}>{item.label}</span>
                    {badgeCount > 0 && (
                      <span className="absolute top-2.5 right-2.5 bg-gradient-to-r from-neon-cyan to-neon-violet text-black text-[9px] font-extrabold px-1.5 py-0.5 rounded-full shadow-neon-sm border border-black/10">
                        {badgeCount}
                      </span>
                    )}
                  </motion.button>
                );
              })}
            </div>

            {/* Footer */}
            <div className="border-t border-cyan-800/40 mt-auto pt-5 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-full bg-gradient-to-br from-neon-cyan to-neon-violet flex items-center justify-center text-xs font-bold text-black font-display">YA</div>
                <div>
                  <div className="text-xs font-bold text-slate-100">Yash Rajbhar</div>
                  <div className="text-[10px] text-cyan-400 font-semibold">Manager · Admin</div>
                </div>
              </div>
              <div className="flex flex-col items-end">
                <span className="text-[9px] text-slate-400 uppercase tracking-widest mb-0.5">Live Time</span>
                <LiveClock />
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}

function LiveClock() {
  const [time, setTime] = useState(new Date().toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit" }));
  useEffect(() => {
    const t = setInterval(() => setTime(new Date().toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit" })), 1000);
    return () => clearInterval(t);
  }, []);
  return <span className="ml-auto font-mono-game text-xs text-cyan-400 font-bold">{time}</span>;
}
