import { motion } from "framer-motion";
import { FadeIn, Card, SectionHeader } from "../../components/UI";

export default function About() {
  return (
    <div className="space-y-6">
      <FadeIn>
        <h1 className="font-display text-lg font-bold text-slate-100">About Neon Arena 🎮</h1>
        <p className="text-sm text-cyan-400/50 mt-1">Discover the ultimate esports experience</p>
      </FadeIn>

      <FadeIn delay={0.1}>
        <Card className="p-5 bg-gradient-to-br from-cyan-950/40 to-bg-card border-cyan-800/30">
          <SectionHeader title="Our Mission" />
          <p className="text-sm text-slate-300 leading-relaxed">
            Neon Arena is more than just a gaming parlor; it's a sanctuary for gamers, developers, and esports enthusiasts. 
            Established in 2026, we provide top-tier hardware, ultra-fast 1Gbps network pipes, and a premium atmosphere 
            tailored for casual play, streaming, and competitive events.
          </p>
        </Card>
      </FadeIn>

      <FadeIn delay={0.2}>
        <SectionHeader title="Esports Seating Zones" />
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <Card className="p-4 flex flex-col justify-between">
            <div>
              <span className="text-2xl">👑</span>
              <h3 className="font-display text-sm font-bold text-slate-100 mt-2">VIP Zone</h3>
              <p className="text-xs text-slate-400 mt-1">High-end gaming rigs equipped with RTX 4090 GPUs, 360Hz monitors, and premium Secretlab gaming chairs.</p>
            </div>
            <span className="font-mono-game text-xs text-cyan-400 mt-3 font-semibold">₹120/hr</span>
          </Card>

          <Card className="p-4 flex flex-col justify-between">
            <div>
              <span className="text-2xl">⚡</span>
              <h3 className="font-display text-sm font-bold text-slate-100 mt-2">Pro Zone</h3>
              <p className="text-xs text-slate-400 mt-1">Tournament-ready setups built with RTX 4080s and BenQ Zowie 240Hz screens for absolute competitive speed.</p>
            </div>
            <span className="font-mono-game text-xs text-cyan-400 mt-3 font-semibold">₹100/hr</span>
          </Card>

          <Card className="p-4 flex flex-col justify-between">
            <div>
              <span className="text-2xl">🎮</span>
              <h3 className="font-display text-sm font-bold text-slate-100 mt-2">Standard Zone</h3>
              <p className="text-xs text-slate-400 mt-1">Comfortable and clean zones with RTX 4070 rigs, perfect for casual Co-Op or multiplayer sessions.</p>
            </div>
            <span className="font-mono-game text-xs text-cyan-400 mt-3 font-semibold">₹80/hr</span>
          </Card>
        </div>
      </FadeIn>

      <FadeIn delay={0.3}>
        <Card className="p-5">
          <SectionHeader title="Arena Amenities" />
          <ul className="space-y-2 text-sm text-slate-300">
            <li>🥤 <b>Gamer Café</b>: Dynamic food ordering right to your active seat.</li>
            <li>🚀 <b>Fibre Internet</b>: Redundant 1Gbps fiber lines with zero packet loss.</li>
            <li>🎧 <b>Top Peripherals</b>: Premium Razer, Logitech, and SteelSeries peripherals.</li>
            <li>🏆 <b>Weekly Tournaments</b>: Show your skills in our local LAN leagues.</li>
          </ul>
        </Card>
      </FadeIn>
    </div>
  );
}
