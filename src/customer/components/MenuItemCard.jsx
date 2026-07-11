import { Card, NeonBtn } from "../../components/UI";

export default function MenuItemCard({ item, onAdd }) {
  return (
    <Card className="p-4 flex items-center gap-4">
      <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-purple-900/60 to-pink-900/30 border border-purple-700/30 flex items-center justify-center text-lg flex-shrink-0">
        {item.category === "Beverages" ? "🥤" : item.category === "Food" ? "🍔" : item.category === "Combos" ? "🎁" : "🍟"}
      </div>
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-1.5 flex-wrap">
          <span className="text-sm font-semibold text-purple-100">{item.name}</span>
          {item.popular && <span className="text-[10px]">🔥</span>}
        </div>
        <div className="text-xs text-purple-400/50">{item.category}</div>
      </div>
      <div className="text-right flex-shrink-0 space-y-1.5">
        <div className="font-mono-game text-sm text-purple-300">₹{item.price}</div>
        <NeonBtn size="sm" disabled={!item.available} onClick={() => onAdd(item)}>
          {item.available ? "Add" : "Sold Out"}
        </NeonBtn>
      </div>
    </Card>
  );
}
