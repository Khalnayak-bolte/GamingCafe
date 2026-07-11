import { NavLink } from "react-router-dom";
import { Home, Monitor, Calendar, UtensilsCrossed, Crown } from "lucide-react";

const tabs = [
  { to: "/", label: "Home", icon: Home, end: true },
  { to: "/book", label: "Book", icon: Monitor },
  { to: "/bookings", label: "Bookings", icon: Calendar },
  { to: "/menu", label: "Order", icon: UtensilsCrossed },
  { to: "/membership", label: "Rewards", icon: Crown },
];

export default function CustomerNav() {
  return (
    <nav className="fixed bottom-0 left-0 right-0 z-40 glass border-t border-purple-900/30 flex items-center justify-around px-2 py-2 max-w-3xl mx-auto lg:rounded-t-2xl lg:border lg:border-b-0 lg:mb-0">
      {tabs.map(tab => {
        const Icon = tab.icon;
        return (
          <NavLink key={tab.to} to={tab.to} end={tab.end}
            className={({ isActive }) =>
              `flex flex-col items-center gap-1 px-3 py-1.5 rounded-xl text-[10px] font-semibold tracking-wide transition-colors ${
                isActive ? "text-purple-200" : "text-purple-500/50 hover:text-purple-300"
              }`
            }>
            {({ isActive }) => (
              <>
                <Icon size={18} className={isActive ? "text-purple-300" : ""} />
                {tab.label}
                {isActive && <span className="w-1 h-1 rounded-full bg-gradient-to-r from-neon-purple to-neon-pink" />}
              </>
            )}
          </NavLink>
        );
      })}
    </nav>
  );
}
