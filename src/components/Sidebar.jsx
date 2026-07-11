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
      {/* Mobile overlay */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/80 z-40 lg:hidden"
            onClick={onClose}
          />
        )}
      </AnimatePresence>

      {/* Sidebar panel */}
      <motion.aside
        initial={false}
        animate={{ x: mobileOpen ? 0 : undefined }}
        className={`
          fixed top-0 left-0 bottom-0 w-64 flex flex-col z-50
          bg-bg-secondary border-r border-cyan-950/30
          transition-transform duration-300
          ${mobileOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"}
        `}
      >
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
          <button onClick={onClose} className="ml-auto lg:hidden text-cyan-400 hover:text-cyan-200 p-1">
            <X size={16} />
          </button>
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
                      onClick={() => { onChange(item.id); onClose(); }}
                      whileHover={{ x: 2 }}
                      whileTap={{ scale: 0.98 }}
                      className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all relative group
                        ${isActive
                          ? "bg-gradient-to-r from-cyan-950/60 to-purple-950/30 text-cyan-200 border border-cyan-800/30 shadow-neon-sm"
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
      </motion.aside>
    </>
  );
}

function LiveClock() {
  const [time, setTime] = useState(new Date().toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit" }));
  useEffect(() => {
    const t = setInterval(() => setTime(new Date().toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit" })), 1000);
    return () => clearInterval(t);
  }, []);
  return <span className="ml-auto font-mono-game text-xs text-cyan-400">{time}</span>;
}

import React, { useState, useEffect } from "react";
