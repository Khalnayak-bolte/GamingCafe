import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { FadeIn, StaggerList, StaggerItem, Card, NeonBtn, StatCard, SectionHeader } from "../../components/UI";
import { useAuth } from "../../context/AuthContext";
import { supabase } from "../../utils/supabaseClient";
import { promos } from "../../data/customerData";

export default function Home() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [available, setAvailable] = useState(0);

  useEffect(() => {
    supabase
      .from("stations")
      .select("id", { count: "exact" })
      .eq("status", "available")
      .then(({ count, error }) => {
        if (!error) setAvailable(count || 0);
      });
  }, []);

  return (
    <div className="space-y-6">
      <FadeIn>
        <h1 className="font-display text-lg font-bold text-purple-100">
          Hey {user?.name?.split(" ")[0] || "Gamer"} 👋
        </h1>
        <p className="text-sm text-purple-400/50 mt-1">Ready for your next session?</p>
      </FadeIn>

      <div className="grid grid-cols-3 gap-3">
        <StatCard label="PCs Free" value={available} icon="🖥️" color="purple" delay={0} />
        <StatCard label="Your Pts" value={user?.points ?? 0} icon="⭐" color="pink" delay={0.05} />
        <StatCard label="Your Tier" value={user?.tier ?? "Standard"} icon="👑" color="violet" delay={0.1} />
      </div>

      <FadeIn delay={0.15}>
        <Card className="p-5 bg-gradient-to-br from-purple-950/70 to-pink-950/30 border-purple-700/30">
          <div className="flex items-center justify-between flex-wrap gap-3">
            <div>
              <div className="font-display text-sm font-bold text-purple-100">Book a Gaming PC</div>
              <div className="text-xs text-purple-400/50 mt-0.5">{available} stations available right now</div>
            </div>
            <NeonBtn onClick={() => navigate("/book")}>Book Now</NeonBtn>
          </div>
        </Card>
      </FadeIn>

      <div>
        <SectionHeader title="Offers For You" />
        <StaggerList className="space-y-3">
          {promos.map(p => (
            <StaggerItem key={p.id}>
              <Card className="p-4 flex items-center gap-4">
                <span className="text-xs font-bold bg-purple-900/50 border border-purple-700/40 text-purple-300 px-2.5 py-1 rounded-full flex-shrink-0">
                  {p.tag}
                </span>
                <div className="min-w-0">
                  <div className="text-sm font-semibold text-purple-100">{p.title}</div>
                  <div className="text-xs text-purple-400/50">{p.desc}</div>
                </div>
              </Card>
            </StaggerItem>
          ))}
        </StaggerList>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <Card onClick={() => navigate("/menu")} className="p-4 text-center cursor-pointer">
          <div className="text-2xl mb-1">🍔</div>
          <div className="text-sm font-semibold text-purple-100">Order Food</div>
          <div className="text-xs text-purple-400/50">Snacks & drinks to your PC</div>
        </Card>
        <Card onClick={() => navigate("/membership")} className="p-4 text-center cursor-pointer">
          <div className="text-2xl mb-1">🎁</div>
          <div className="text-sm font-semibold text-purple-100">Rewards</div>
          <div className="text-xs text-purple-400/50">Redeem your points</div>
        </Card>
      </div>
    </div>
  );
}
