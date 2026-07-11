import { motion, AnimatePresence } from "framer-motion";
import { X } from "lucide-react";

// ── Fade-in wrapper
export const FadeIn = ({ children, delay=0, className="" }) => (
  <motion.div
    initial={{ opacity:0, y:16 }}
    animate={{ opacity:1, y:0 }}
    transition={{ duration:0.4, delay, ease:[0.22,1,0.36,1] }}
    className={className}>
    {children}
  </motion.div>
);

// ── Stagger list
export const StaggerList = ({ children, className="" }) => (
  <motion.div initial="hidden" animate="visible"
    variants={{ visible:{ transition:{ staggerChildren:0.07 } } }}
    className={className}>
    {children}
  </motion.div>
);

export const StaggerItem = ({ children, className="" }) => (
  <motion.div
    variants={{
      hidden:{ opacity:0, y:20, scale:0.96 },
      visible:{ opacity:1, y:0, scale:1, transition:{ duration:0.4, ease:[0.22,1,0.36,1] } },
    }}
    className={className}>
    {children}
  </motion.div>
);

// ── Stat card
export const StatCard = ({ label, value, icon, sub, color="cyan", delay=0 }) => {
  const gradients = {
    cyan:   "from-cyan-950/40 to-bg-card border-cyan-800/30",
    violet: "from-purple-950/40 to-bg-card border-purple-800/30",
    rose:   "from-rose-950/40 to-bg-card border-rose-800/30",
    gold:   "from-amber-950/40 to-bg-card border-amber-800/30",
  };
  const topbars = {
    cyan:   "from-neon-cyan to-neon-violet",
    violet: "from-neon-violet to-neon-lavender",
    rose:   "from-neon-rose to-pink-500",
    gold:   "from-neon-gold to-yellow-500",
  };
  const vals = {
    cyan:   "text-cyan-300 text-glow-cyan",
    violet: "text-purple-300 text-glow-violet",
    rose:   "text-rose-300",
    gold:   "text-amber-300",
  };
  const glows = {
    cyan:   "#00f0ff",
    violet: "#8b00ff",
    rose:   "#ff0055",
    gold:   "#ffaa00",
  };
  return (
    <motion.div
      initial={{ opacity:0, y:20, scale:0.95 }}
      animate={{ opacity:1, y:0, scale:1 }}
      transition={{ duration:0.45, delay, ease:[0.22,1,0.36,1] }}
      whileHover={{ y:-3, scale:1.02, transition:{ duration:0.2 } }}
      className={`relative overflow-hidden rounded-2xl bg-gradient-to-br ${gradients[color] || gradients.cyan} border glass p-5 cursor-default`}>
      <div className={`absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r ${topbars[color] || topbars.cyan}`}/>
      <div className="absolute -top-8 -right-8 w-24 h-24 rounded-full opacity-[0.08]"
        style={{ background:glows[color] || glows.cyan, filter:"blur(24px)" }}/>
      <div className="flex items-center justify-between mb-3">
        <span className="text-xs font-semibold tracking-widest text-slate-400/60 uppercase">{label}</span>
        <span className="text-xl">{icon}</span>
      </div>
      <motion.div className={`font-display text-3xl font-bold ${vals[color] || vals.cyan} mb-1`}
        initial={{ opacity:0 }} animate={{ opacity:1 }} transition={{ delay:delay+0.2 }}>
        {value}
      </motion.div>
      {sub && <div className="text-xs text-slate-400/40">{sub}</div>}
    </motion.div>
  );
};

// ── Badge
export const Badge = ({ status }) => {
  const styles = {
    available:  "bg-emerald-950/40 text-emerald-300 border-emerald-500/30",
    occupied:   "bg-cyan-950/40 text-cyan-300 border-cyan-500/30",
    maintenance:"bg-slate-900/60 text-slate-400 border-slate-700/40",
    confirmed:  "bg-emerald-950/40 text-emerald-300 border-emerald-500/30",
    pending:    "bg-amber-950/40 text-amber-300 border-amber-500/30",
    completed:  "bg-purple-950/40 text-purple-300 border-purple-700/30",
    cancelled:  "bg-rose-950/40 text-rose-300 border-rose-800/30",
    active:     "bg-emerald-950/40 text-emerald-300 border-emerald-500/30",
    inactive:   "bg-slate-950/60 text-slate-400 border-slate-800/40",
    leave:      "bg-amber-950/40 text-amber-300 border-amber-800/30",
    ok:         "bg-emerald-950/40 text-emerald-300 border-emerald-500/30",
    low:        "bg-amber-950/40 text-amber-300 border-amber-800/30",
    critical:   "bg-rose-950/40 text-rose-300 border-rose-800/30",
    out:        "bg-rose-950/40 text-rose-300 border-rose-800/30",
    success:    "bg-emerald-950/40 text-emerald-300 border-emerald-500/30",
    refunded:   "bg-rose-950/40 text-rose-300 border-rose-800/30",
    Elite:      "bg-amber-950/40 text-amber-300 border-amber-600/40",
    Pro:        "bg-purple-950/40 text-purple-300 border-purple-600/40",
    Standard:   "bg-cyan-950/40 text-cyan-300 border-cyan-800/40",
  };
  const dots = {
    available:"bg-emerald-400", occupied:"bg-cyan-400", maintenance:"bg-slate-500",
    confirmed:"bg-emerald-400", pending:"bg-amber-400", completed:"bg-purple-400", cancelled:"bg-rose-400",
    active:"bg-emerald-400", inactive:"bg-slate-500", leave:"bg-amber-400",
    ok:"bg-emerald-400", low:"bg-amber-400", critical:"bg-rose-400", out:"bg-rose-400",
    success:"bg-emerald-400", refunded:"bg-rose-400",
  };
  const labels = {
    available:"Available", occupied:"Occupied", maintenance:"Maintenance",
    confirmed:"Confirmed", pending:"Pending", completed:"Completed", cancelled:"Cancelled",
    active:"Active", inactive:"Inactive", leave:"On Leave",
    ok:"In Stock", low:"Low Stock", critical:"Critical", out:"Out of Stock",
    success:"Success", refunded:"Refunded", Elite:"👑 Elite", Pro:"⚡ Pro", Standard:"🎮 Standard",
  };
  return (
    <span className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold border ${styles[status]||"bg-slate-900 text-slate-300 border-slate-700"}`}>
      {dots[status] && <span className={`w-1.5 h-1.5 rounded-full ${dots[status]}`}/>}
      {labels[status]||status}
    </span>
  );
};

// ── Neon button
export const NeonBtn = ({ children, onClick, variant="primary", size="md", className="", disabled=false }) => {
  const sizes = { sm:"px-3 py-1.5 text-xs gap-1.5", md:"px-4 py-2 text-sm gap-2", lg:"px-6 py-3 text-base gap-2" };
  const variants = {
    primary: "bg-gradient-to-r from-neon-cyan to-neon-violet text-black font-extrabold shadow-neon-sm hover:shadow-neon-cyan hover:text-white",
    secondary:"glass border border-cyan-800/30 text-cyan-300 hover:border-cyan-500/60 hover:text-cyan-200",
    danger:  "bg-gradient-to-r from-neon-rose to-red-600 text-white shadow-neon-rose",
    ghost:   "text-cyan-400/70 hover:text-cyan-200 hover:bg-cyan-950/20",
  };
  return (
    <motion.button
      whileHover={{ scale: disabled?1:1.04 }}
      whileTap={{ scale: disabled?1:0.96 }}
      onClick={onClick} disabled={disabled}
      className={`inline-flex items-center rounded-xl font-semibold transition-all duration-200 ${sizes[size]} ${variants[variant]} ${disabled?"opacity-50 cursor-not-allowed":"cursor-pointer"} ${className}`}>
      {children}
    </motion.button>
  );
};

// ── Card
export const Card = ({ children, className="", onClick, neon=false }) => (
  <motion.div
    whileHover={{ y:-1 }}
    onClick={onClick}
    className={`rounded-2xl glass border transition-all duration-300
      ${neon?"neon-border":"border-cyan-950/30"}
      ${onClick?"cursor-pointer hover:border-cyan-500/50 hover:shadow-neon-cyan":"hover:border-cyan-800/40"}
      ${className}`}>
    {children}
  </motion.div>
);

// ── Section header
export const SectionHeader = ({ title, action }) => (
  <div className="flex items-center justify-between mb-5 flex-wrap gap-3">
    <h2 className="font-display text-xs font-bold tracking-[0.15em] text-cyan-300/70 uppercase">{title}</h2>
    {action}
  </div>
);

// ── Modal
export const Modal = ({ isOpen, onClose, title, children, footer }) => (
  <AnimatePresence>
    {isOpen && (
      <motion.div initial={{ opacity:0 }} animate={{ opacity:1 }} exit={{ opacity:0 }}
        className="fixed inset-0 z-50 flex items-center justify-center p-4"
        style={{ background:"rgba(0,0,0,0.85)", backdropFilter:"blur(12px)" }}
        onClick={e => e.target===e.currentTarget && onClose()}>
        <motion.div
          initial={{ scale:0.88, opacity:0, y:24 }}
          animate={{ scale:1, opacity:1, y:0 }}
          exit={{ scale:0.88, opacity:0, y:24 }}
          transition={{ duration:0.3, ease:[0.22,1,0.36,1] }}
          className="w-full max-w-lg glass rounded-2xl border border-cyan-800/30 shadow-neon-cyan overflow-hidden">
          <div className="flex items-center justify-between p-5 border-b border-cyan-950/40">
            <span className="font-display text-xs font-bold tracking-widest gradient-text">{title}</span>
            <button onClick={onClose}
              className="p-1.5 rounded-lg text-cyan-400 hover:bg-cyan-950/40 hover:text-cyan-200 transition-colors">
              <X size={15}/>
            </button>
          </div>
          <div className="p-5 max-h-[65vh] overflow-y-auto">{children}</div>
          {footer && <div className="flex justify-end gap-3 p-5 border-t border-cyan-950/40">{footer}</div>}
        </motion.div>
      </motion.div>
    )}
  </AnimatePresence>
);

// ── Form controls
export const FormInput = ({ label, ...props }) => (
  <div className="mb-4">
    {label && <label className="block text-xs font-semibold tracking-widest text-cyan-400/50 uppercase mb-1.5">{label}</label>}
    <input {...props}
      className="w-full bg-bg-secondary border border-cyan-950/50 rounded-xl px-4 py-2.5 text-sm text-slate-100 placeholder-cyan-850/40 focus:outline-none focus:border-neon-cyan focus:shadow-neon-sm transition-all"/>
  </div>
);

export const FormSelect = ({ label, children, ...props }) => (
  <div className="mb-4">
    {label && <label className="block text-xs font-semibold tracking-widest text-cyan-400/50 uppercase mb-1.5">{label}</label>}
    <select {...props}
      className="w-full bg-bg-secondary border border-cyan-950/50 rounded-xl px-4 py-2.5 text-sm text-slate-100 focus:outline-none focus:border-neon-cyan transition-all cursor-pointer">
      {children}
    </select>
  </div>
);

// ── Toggle
export const Toggle = ({ on, onChange }) => (
  <motion.button onClick={() => onChange(!on)}
    className={`relative w-10 h-5 rounded-full transition-colors duration-300 flex-shrink-0
      ${on?"bg-gradient-to-r from-neon-cyan to-neon-violet shadow-neon-sm":"bg-cyan-950/80 border border-cyan-800/40"}`}>
    <motion.span
      animate={{ x: on?20:2 }}
      transition={{ type:"spring", stiffness:500, damping:30 }}
      className="absolute top-0.5 w-4 h-4 rounded-full bg-white shadow block"/>
  </motion.button>
);

// ── Data table
export const DataTable = ({ headers, children }) => (
  <div className="overflow-x-auto">
    <table className="w-full border-collapse">
      <thead>
        <tr className="border-b border-cyan-950/40 bg-bg-secondary/60">
          {headers.map(h => (
            <th key={h} className="text-left py-3 px-4 text-[10px] font-bold tracking-[0.15em] text-cyan-500/50 uppercase whitespace-nowrap">
              {h}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>{children}</tbody>
    </table>
  </div>
);

export const TR = ({ children, onClick }) => (
  <motion.tr
    initial={{ opacity:0 }} animate={{ opacity:1 }}
    onClick={onClick}
    className={`border-b border-cyan-950/10 transition-colors last:border-0
      ${onClick?"cursor-pointer":""} hover:bg-cyan-950/10`}>
    {children}
  </motion.tr>
);

export const TD = ({ children, className="" }) => (
  <td className={`py-3 px-4 text-sm text-slate-300 align-middle ${className}`}>{children}</td>
);

// Toast context shim - pages call useToastFn() to get the addToast fn
import { createContext, useContext } from "react";
export const ToastCtx = createContext(null);
export const useToastFn = () => useContext(ToastCtx);
export const useToastCall = () => {
  const fn = useContext(ToastCtx);
  return fn || (() => {});
};
