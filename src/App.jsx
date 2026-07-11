import { useState, useCallback } from "react";
import { Link } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { Menu, Bell, Search } from "lucide-react";
import Sidebar from "./components/Sidebar";
import SearchModal from "./components/SearchModal";
import Dashboard from "./pages/Dashboard";
import Stations from "./pages/Stations";
import POS from "./pages/POS";
import { Inventory, Menu as MenuPage, Bookings, Members, Staff, Reports, Settings } from "./pages/Pages";
import { useToast, ToastRenderer } from "./hooks/useToast";
import { ToastCtx } from "./context/ToastContext";
import { stations, bookings, inventory } from "./data";


const PAGE_TITLES = {
  dashboard:"Dashboard", stations:"PC Stations", inventory:"Inventory",
  menu:"Food & Beverages", bookings:"Bookings", members:"Members",
  staff:"Staff", reports:"Reports & Analytics", settings:"Settings", pos:"POS / Billing",
};
const PAGE_ICONS = {
  dashboard:"📊", stations:"🖥️", inventory:"📦", menu:"🍔",
  bookings:"📅", members:"👥", staff:"🧑‍💼", reports:"📈", settings:"⚙️", pos:"💳",
};

function PageRenderer({ page }) {
  const map = {
    dashboard:<Dashboard/>, stations:<Stations/>, inventory:<Inventory/>,
    menu:<MenuPage/>, bookings:<Bookings/>, members:<Members/>,
    staff:<Staff/>, reports:<Reports/>, settings:<Settings/>, pos:<POS/>,
  };
  return (
    <AnimatePresence mode="wait">
      <motion.div key={page}
        initial={{ opacity:0, y:12 }} animate={{ opacity:1, y:0 }} exit={{ opacity:0, y:-8 }}
        transition={{ duration:0.25, ease:[0.22,1,0.36,1] }}>
        {map[page] || <Dashboard/>}
      </motion.div>
    </AnimatePresence>
  );
}

export default function App() {
  const [page, setPage]         = useState("dashboard");
  const [sidebar, setSidebar]   = useState(false);
  const [searchOpen, setSearch] = useState(false);
  const { toasts, addToast }    = useToast();

  const badges = {
    occupied: stations.filter(s=>s.status==="occupied").length,
    pending:  bookings.filter(b=>b.status==="pending").length,
    lowstock: inventory.filter(i=>i.status!=="ok").length,
  };

  const handlePage = (p) => { setPage(p); setSidebar(false); };

  return (
    <ToastCtx.Provider value={addToast}>
      <div className="min-h-screen bg-bg-primary bg-grid relative overflow-x-hidden">

        {/* Ambient glows */}
        <div className="fixed top-0 left-64 w-[500px] h-[500px] pointer-events-none z-0"
          style={{ background:"radial-gradient(circle, rgba(0,240,255,0.04) 0%, transparent 70%)" }}/>
        <div className="fixed bottom-0 right-0 w-[400px] h-[400px] pointer-events-none z-0"
          style={{ background:"radial-gradient(circle, rgba(139,0,255,0.03) 0%, transparent 70%)" }}/>

        <Sidebar current={page} onChange={handlePage} badges={badges}
          mobileOpen={sidebar} onClose={()=>setSidebar(false)}/>

        <div className="lg:ml-64 flex flex-col min-h-screen relative z-10">

          {/* Topbar */}
          <header className="sticky top-0 z-30 h-16 glass border-b border-cyan-950/30 flex items-center px-5 gap-4">
            <button onClick={()=>setSidebar(true)}
              className="lg:hidden p-2 rounded-xl text-cyan-400 hover:bg-cyan-950/30 transition-colors">
              <Menu size={18}/>
            </button>

            <div className="flex items-center gap-2">
              <span className="text-lg">{PAGE_ICONS[page]}</span>
              <h1 className="font-display text-sm font-bold tracking-widest gradient-text">{PAGE_TITLES[page]}</h1>
            </div>

            <div className="flex-1"/>

            <Link to="/" className="hidden md:block text-xs text-cyan-400/50 hover:text-cyan-300 font-semibold tracking-wide px-2">
              View Customer Site ↗
            </Link>

            <div onClick={() => setSearch(true)}
              className="hidden md:flex items-center gap-2 glass border border-cyan-950/30 rounded-xl px-4 py-2 w-60 hover:border-cyan-500/50 transition-colors group cursor-pointer">
              <Search size={13} className="text-cyan-500/50 group-hover:text-cyan-400"/>
              <span className="text-sm text-cyan-500/40 flex-1">Search anything...</span>
              <span className="text-[10px] glass border border-cyan-900/30 rounded px-1.5 py-0.5 font-mono text-cyan-500/40">⌘K</span>
            </div>

            <motion.button whileHover={{scale:1.05}} whileTap={{scale:0.95}}
              onClick={()=>addToast("3 alerts: 2 low stock, 1 pending booking","warning")}
              className="relative p-2 glass border border-cyan-950/30 rounded-xl text-cyan-400 hover:text-cyan-200 hover:border-cyan-500/50 transition-colors">
              <Bell size={15}/>
              <motion.span animate={{scale:[1,1.4,1]}} transition={{repeat:Infinity,duration:2}}
                className="absolute top-1.5 right-1.5 w-1.5 h-1.5 bg-neon-rose rounded-full shadow-neon-pink"/>
            </motion.button>

            <motion.div whileHover={{scale:1.05}} onClick={()=>handlePage("settings")}
              className="w-8 h-8 rounded-full bg-gradient-to-br from-neon-cyan to-neon-violet flex items-center justify-center text-xs font-bold text-black cursor-pointer shadow-neon-sm font-display">
              YA
            </motion.div>
          </header>

          <main className="flex-1 p-5 lg:p-6">
            <PageRenderer page={page}/>
          </main>
        </div>

        <ToastRenderer toasts={toasts}/>
        <SearchModal isOpen={searchOpen} onClose={() => setSearch(false)} onNavigate={(p) => { if(p) { handlePage(p); } else { setSearch(true); } }} />
      </div>
    </ToastCtx.Provider>
  );
}
