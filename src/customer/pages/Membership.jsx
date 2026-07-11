import { useState, useEffect } from "react";
import { FadeIn, StaggerList, StaggerItem, Card, Badge, SectionHeader, StatCard } from "../../components/UI";
import { useAuth } from "../../context/AuthContext";
import { supabase } from "../../utils/supabaseClient";

const TIER_NEXT = { Standard: { next: "Pro", need: 100 }, Pro: { next: "Elite", need: 300 }, Elite: null };

export default function Membership() {
  const { user } = useAuth();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  const tier = user?.tier ?? "Standard";
  const points = user?.points ?? 0;
  const nextInfo = TIER_NEXT[tier];
  const progress = nextInfo ? Math.min(100, Math.round((points / nextInfo.need) * 100)) : 100;

  useEffect(() => {
    if (!user) return;
    setLoading(true);
    supabase
      .from("orders")
      .select("*")
      .eq("member_name", user.name)
      .order("created_at", { ascending: false })
      .then(({ data, error }) => {
        if (!error) {
          const mapped = data?.map(o => ({
            id: o.ord_id,
            items: o.items,
            amount: o.amount,
            date: o.date,
            status: o.status
          })) || [];
          setOrders(mapped);
        }
        setLoading(false);
      });
  }, [user]);

  return (
    <div className="space-y-6">
      <FadeIn>
        <h1 className="font-display text-lg font-bold text-purple-100">Rewards & Membership</h1>
        <p className="text-sm text-purple-400/50 mt-1">Play more, earn more</p>
      </FadeIn>

      <FadeIn delay={0.1}>
        <Card className="p-5 bg-gradient-to-br from-purple-950/70 to-pink-950/30 border-purple-700/30">
          <div className="flex items-center justify-between mb-4">
            <div>
              <div className="text-xs text-purple-400/50 uppercase tracking-widest">Current Tier</div>
              <div className="font-display text-xl font-bold gradient-text mt-1">{tier}</div>
            </div>
            <Badge status={tier} />
          </div>
          {nextInfo ? (
            <>
              <div className="flex items-center justify-between text-xs text-purple-400/60 mb-1.5">
                <span>{points} pts</span>
                <span>{nextInfo.need} pts for {nextInfo.next}</span>
              </div>
              <div className="h-2 rounded-full bg-purple-950/80 overflow-hidden">
                <div className="h-full bg-gradient-to-r from-neon-purple to-neon-pink rounded-full transition-all"
                  style={{ width: `${progress}%` }} />
              </div>
            </>
          ) : (
            <div className="text-xs text-purple-400/50">You've reached the top tier 👑</div>
          )}
        </Card>
      </FadeIn>

      <div className="grid grid-cols-3 gap-3">
        <StatCard label="Points" value={points} icon="⭐" color="purple" delay={0} />
        <StatCard label="Hours Played" value={user?.hours ?? 0} icon="⏱️" color="pink" delay={0.05} />
        <StatCard label="Total Spent" value={`₹${user?.spent ?? 0}`} icon="💳" color="violet" delay={0.1} />
      </div>

      <div>
        <SectionHeader title="Recent Orders" />
        <StaggerList className="space-y-3">
          {orders.map(o => (
            <StaggerItem key={o.id}>
              <Card className="p-4 flex items-center gap-4">
                <div className="w-10 h-10 rounded-xl bg-purple-900/40 flex items-center justify-center text-base flex-shrink-0">🧾</div>
                <div className="flex-1 min-w-0">
                  <div className="text-sm font-semibold text-purple-100 truncate">{o.items}</div>
                  <div className="text-xs text-purple-400/50">{o.date}</div>
                </div>
                <div className="text-right flex-shrink-0 space-y-1">
                  <div className="font-mono-game text-sm text-purple-300">₹{o.amount}</div>
                  <Badge status={o.status} />
                </div>
              </Card>
            </StaggerItem>
          ))}
          {!loading && orders.length === 0 && (
            <p className="text-sm text-purple-400/50 text-center py-10">No recent orders found.</p>
          )}
        </StaggerList>
      </div>
    </div>
  );
}
