import { useState, useMemo, useEffect } from "react";
import { FadeIn, StaggerList, StaggerItem, SectionHeader } from "../../components/UI";
import { useToastCtx } from "../../context/ToastContext";
import { useCart } from "../../context/CartContext";
import MenuItemCard from "../components/MenuItemCard";
import { supabase } from "../../utils/supabaseClient";

const categories = ["All", "Combos", "Food", "Beverages", "Snacks"];

export default function OrderMenu() {
  const toast = useToastCtx();
  const { addItem } = useCart();
  const [menuItems, setMenuItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [cat, setCat] = useState("All");

  useEffect(() => {
    setLoading(true);
    supabase
      .from("menu_items")
      .select("*")
      .eq("available", true)
      .order("name", { ascending: true })
      .then(({ data, error }) => {
        if (!error) setMenuItems(data || []);
        setLoading(false);
      });
  }, []);

  const filtered = useMemo(
    () => menuItems.filter(m => cat === "All" || m.category === cat),
    [menuItems, cat]
  );

  const handleAdd = (item) => {
    addItem(item);
    toast?.(`${item.name} added to cart`, "success");
  };

  if (loading && menuItems.length === 0) {
    return <div className="text-center py-20 text-cyan-400 font-semibold">Loading cafe menu...</div>;
  }

  return (
    <div className="space-y-5">
      <FadeIn>
        <h1 className="font-display text-lg font-bold text-slate-100">Order Food & Drinks</h1>
        <p className="text-sm text-cyan-400/50 mt-1">Delivered right to your station</p>
      </FadeIn>

      <div className="flex gap-2 overflow-x-auto pb-1">
        {categories.map(c => (
          <button key={c} onClick={() => setCat(c)}
            className={`whitespace-nowrap px-3.5 py-1.5 rounded-xl text-xs font-semibold border transition-colors ${
              cat === c
                ? "bg-gradient-to-r from-cyan-950/60 to-violet-950/30 text-slate-200 border-cyan-800/40"
                : "text-cyan-400/50 border-cyan-950/30 hover:text-cyan-300"
            }`}>
            {c}
          </button>
        ))}
      </div>

      <SectionHeader title={`${filtered.length} Items`} />
      <StaggerList className="space-y-3">
        {filtered.map(item => (
          <StaggerItem key={item.id}>
            <MenuItemCard item={item} onAdd={handleAdd} />
          </StaggerItem>
        ))}
      </StaggerList>
    </div>
  );
}
