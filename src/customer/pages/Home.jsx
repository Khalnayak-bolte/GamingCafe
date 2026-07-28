import { useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { FadeIn, StaggerList, StaggerItem, NeonBtn, SectionHeader } from "../../components/UI";
import { useAuth } from "../../context/AuthContext";
import { supabase } from "../../utils/supabaseClient";
import { promos } from "../../data/customerData";

// ── 3D Tilt Card Wrapper Component
function TiltCard({ children, className = "", onClick }) {
  const [tilt, setTilt] = useState({ x: 0, y: 0 });
  const [active, setActive] = useState(false);

  const handleMouseMove = (e) => {
    const el = e.currentTarget;
    const rect = el.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    const xc = x / rect.width - 0.5;
    const yc = y / rect.height - 0.5;
    setTilt({
      x: -yc * 12,
      y: xc * 12
    });
  };

  const handleMouseLeave = () => {
    setActive(false);
    setTilt({ x: 0, y: 0 });
  };

  return (
    <motion.div
      onMouseMove={handleMouseMove}
      onMouseEnter={() => setActive(true)}
      onMouseLeave={handleMouseLeave}
      onClick={onClick}
      animate={{
        rotateX: active ? tilt.x : 0,
        rotateY: active ? tilt.y : 0,
        scale: active ? 1.02 : 1,
        z: active ? 15 : 0
      }}
      transition={{ type: "spring", stiffness: 90, damping: 22 }}
      style={{ transformStyle: "preserve-3d" }}
      className={`rounded-2xl glass border transition-all duration-300 relative overflow-hidden ${
        onClick ? "cursor-pointer hover:border-cyan-500/50 hover:shadow-neon-cyan" : "hover:border-cyan-800/40"
      } ${className}`}
    >
      {/* Light sweep effect on hover */}
      {active && (
        <motion.div
          initial={{ x: "-100%" }}
          animate={{ x: "100%" }}
          transition={{ duration: 0.6, ease: "easeInOut" }}
          className="absolute inset-0 bg-gradient-to-r from-transparent via-cyan-400/5 to-transparent pointer-events-none"
        />
      )}
      <div style={{ transform: "translateZ(20px)" }} className="h-full w-full relative z-10">
        {children}
      </div>
    </motion.div>
  );
}

// ── 3D Holographic PC Widget
const HologramPC = () => (
  <div className="relative w-24 h-24 flex items-center justify-center flex-shrink-0 select-none">
    {/* Floor glowing ring */}
    <div className="absolute w-20 h-6 bg-cyan-500/10 rounded-full blur-md bottom-2 left-1/2 -translate-x-1/2 animate-pulse" />
    
    {/* Floating Isometric PC Case/Monitor SVG */}
    <motion.svg
      width="60"
      height="60"
      viewBox="0 0 64 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      animate={{ y: [-3, 3, -3] }}
      transition={{ repeat: Infinity, duration: 6, ease: "easeInOut" }}
      className="drop-shadow-[0_0_12px_rgba(0,240,255,0.55)] z-10"
    >
      {/* Screen back case */}
      <polygon points="10,22 40,12 54,24 24,34" fill="#080816" stroke="#00f0ff" strokeWidth="1.5" />
      {/* Screen face */}
      <polygon points="12,20 38,11 50,22 24,31" fill="url(#screenGrad)" />
      {/* Screen reflection line */}
      <line x1="20" y1="18" x2="38" y2="24" stroke="#ffffff" strokeOpacity="0.15" strokeWidth="1" />
      {/* Base/Stand */}
      <polygon points="26,38 34,35 38,42 30,45" fill="#0c0a1a" stroke="#8b00ff" strokeWidth="1" />
      <line x1="30" y1="31" x2="31" y2="38" stroke="#00f0ff" strokeWidth="2.5" />
      {/* Isometric Keyboard */}
      <polygon points="14,46 36,39 44,45 22,52" fill="url(#kbGrad)" stroke="#8b00ff" strokeWidth="1" />
      <defs>
        <linearGradient id="screenGrad" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#08182b" />
          <stop offset="100%" stopColor="#070714" />
        </linearGradient>
        <linearGradient id="kbGrad" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#8b00ff" stopOpacity="0.6" />
          <stop offset="100%" stopColor="#00f0ff" stopOpacity="0.1" />
        </linearGradient>
      </defs>
    </motion.svg>
    
    {/* Spinning HUD rings */}
    <motion.svg
      width="84"
      height="84"
      viewBox="0 0 100 100"
      className="absolute inset-0 pointer-events-none opacity-30"
      animate={{ rotate: 360 }}
      transition={{ repeat: Infinity, duration: 18, ease: "linear" }}
    >
      <circle cx="50" cy="50" r="40" stroke="#00f0ff" strokeWidth="1" strokeDasharray="8, 6" />
      <circle cx="50" cy="50" r="30" stroke="#8b00ff" strokeWidth="0.5" strokeDasharray="2, 8" />
    </motion.svg>
  </div>
);

// Module-level variable to track if the intro was played in the current tab session
let introPlayed = false;

export default function Home() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [available, setAvailable] = useState(0);
  const [showIntro, setShowIntro] = useState(!introPlayed);
  const videoRef = useRef(null);

  useEffect(() => {
    supabase
      .from("stations")
      .select("id", { count: "exact" })
      .eq("status", "available")
      .then(({ count, error }) => {
        if (!error) setAvailable(count || 0);
      });
  }, []);

  // Shield block detection & Safety liveness check
  useEffect(() => {
    if (!showIntro) return;

    // Safety timeout: If video doesn't play within 2s, automatically skip to avoid black screen hang
    const timer = setTimeout(() => {
      if (videoRef.current && videoRef.current.paused) {
        console.warn("Autoplay is blocked or stuck. Skipping splash intro.");
        handleIntroEnd();
      }
    }, 2000);

    // Attempt programmatic play to catch strict browser restrictions (e.g. Brave)
    if (videoRef.current) {
      videoRef.current.play().catch((err) => {
        console.warn("Autoplay promise rejected (blocked):", err);
        handleIntroEnd();
      });
    }

    return () => clearTimeout(timer);
  }, [showIntro]);

  const handleIntroEnd = () => {
    setShowIntro(false);
    introPlayed = true;
  };

  return (
    <>
      <AnimatePresence>
        {showIntro && (
          <motion.div
            initial={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 1.5, ease: "easeInOut" }}
            className="fixed inset-0 z-50 bg-[#030307] flex flex-col justify-center items-center overflow-hidden"
          >
            {/* Custom Intro video background with online fallback */}
            <video
              ref={videoRef}
              src="/assets/intro.mp4"
              poster="/assets/intro.jpg"
              autoPlay
              muted
              playsInline
              onEnded={handleIntroEnd}
              onError={(e) => {
                const videoEl = e.currentTarget;
                const fallbackUrl = "https://assets.mixkit.co/videos/preview/mixkit-cyberpunk-neon-city-street-40036-large.mp4";
                if (videoEl.src !== fallbackUrl && !videoEl.src.includes(fallbackUrl)) {
                  videoEl.src = fallbackUrl;
                  videoEl.load();
                  videoEl.play().catch(() => handleIntroEnd());
                } else {
                  handleIntroEnd();
                }
              }}
              className="absolute w-full h-full object-cover opacity-80"
            />
            
            {/* Dark vignettes */}
            <div className="absolute inset-0 bg-gradient-to-t from-[#030307] via-transparent to-[#030307]" />
            <div className="absolute inset-0 bg-gradient-to-r from-[#030307] via-transparent to-[#030307]" />

            {/* Glowing HUD branding */}
            <div className="absolute z-10 text-center space-y-4">
              <motion.div
                initial={{ scale: 0.8, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ duration: 1.8, ease: "easeOut" }}
                className="w-20 h-20 mx-auto rounded-3xl bg-gradient-to-br from-neon-cyan to-neon-violet flex items-center justify-center text-4xl shadow-neon-cyan mb-2"
              >
                🎮
              </motion.div>
              <motion.h1
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.6, duration: 1.2 }}
                className="font-display text-2xl font-extrabold tracking-[0.25em] text-white"
              >
                NEON ARENA
              </motion.h1>
              <motion.p
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 1.2, duration: 1.2 }}
                className="text-xs font-mono-game text-cyan-400 tracking-widest uppercase"
              >
                Initializing esports environment...
              </motion.p>
            </div>

            {/* Skip Intro controls */}
            <motion.button
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 2.0 }}
              onClick={handleIntroEnd}
              className="absolute bottom-10 right-10 z-20 px-5 py-2.5 glass border border-cyan-800/40 rounded-xl text-xs font-bold font-display uppercase tracking-widest text-cyan-400 hover:text-white hover:border-cyan-500 hover:shadow-neon-cyan transition-all"
            >
              Skip Intro ➔
            </motion.button>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="space-y-6">
      <FadeIn>
        <h1 className="font-display text-lg font-bold text-slate-100 flex items-center gap-2">
          Hey <span className="gradient-text">{user?.name?.split(" ")[0] || "Gamer"}</span> 👋
        </h1>
        <p className="text-sm text-cyan-400/50 mt-0.5">Ready for your next session?</p>
      </FadeIn>

      {/* 3D Stat Cards Row */}
      <div className="grid grid-cols-3 gap-3">
        {/* PCs Free */}
        <TiltCard className="p-4 flex flex-col items-center justify-center text-center">
          <span className="text-xl mb-1 filter drop-shadow-[0_0_8px_rgba(0,240,255,0.4)]">🖥️</span>
          <div className="text-[9px] font-bold tracking-widest text-cyan-500/60 uppercase">PCs Free</div>
          <div className="font-mono-game text-xl font-bold text-cyan-300 mt-0.5">{available}</div>
        </TiltCard>
        {/* Your Pts */}
        <TiltCard className="p-4 flex flex-col items-center justify-center text-center">
          <span className="text-xl mb-1 filter drop-shadow-[0_0_8px_rgba(245,158,11,0.4)]">⭐</span>
          <div className="text-[9px] font-bold tracking-widest text-cyan-500/60 uppercase">Your Pts</div>
          <div className="font-mono-game text-xl font-bold text-amber-400 mt-0.5">{user?.points ?? 0}</div>
        </TiltCard>
        {/* Your Tier */}
        <TiltCard className="p-4 flex flex-col items-center justify-center text-center">
          <span className="text-xl mb-1 filter drop-shadow-[0_0_8px_rgba(245,158,11,0.4)]">👑</span>
          <div className="text-[9px] font-bold tracking-widest text-cyan-500/60 uppercase">Your Tier</div>
          <div className="text-xs font-bold text-amber-400 mt-1 uppercase font-display tracking-wider truncate max-w-full">
            {user?.tier ?? "Standard"}
          </div>
        </TiltCard>
      </div>

      {/* 3D Booking Hero Dashboard Widget */}
      <FadeIn delay={0.15}>
        <TiltCard className="p-5 bg-gradient-to-br from-cyan-950/40 via-bg-card to-violet-950/30 border-cyan-800/40 shadow-neon-sm">
          <div className="flex items-center justify-between gap-4">
            <div className="flex-1">
              <div className="flex items-center gap-2 mb-1">
                <span className="w-1.5 h-1.5 rounded-full bg-green-400 animate-pulse" />
                <span className="text-[9px] font-bold tracking-widest text-cyan-400 uppercase">All Systems Live</span>
              </div>
              <h2 className="font-display text-sm font-extrabold text-slate-100 tracking-wider">Book a Gaming PC</h2>
              <p className="text-xs text-cyan-400/50 mt-1">{available} tournament rigs available</p>
              <NeonBtn onClick={() => navigate("/book")} className="mt-4 shadow-neon-sm">Book Now</NeonBtn>
            </div>
            
            {/* 3D Floating Monitor SVG Projection */}
            <HologramPC />
          </div>
        </TiltCard>
      </FadeIn>

      {/* Offers Section */}
      <div>
        <SectionHeader title="Offers For You" />
        <StaggerList className="space-y-3">
          {promos.map(p => (
            <StaggerItem key={p.id}>
              <TiltCard className="p-4 flex items-center gap-4">
                <span className="text-xs font-bold bg-cyan-950/50 border border-cyan-800/40 text-cyan-300 px-2.5 py-1 rounded-full flex-shrink-0">
                  {p.tag}
                </span>
                <div className="min-w-0 flex-1">
                  <div className="text-sm font-semibold text-slate-100">{p.title}</div>
                  <div className="text-xs text-cyan-400/50">{p.desc}</div>
                </div>
              </TiltCard>
            </StaggerItem>
          ))}
        </StaggerList>
      </div>

      {/* Quick Action Navigation Grid */}
      <div className="grid grid-cols-2 gap-3.5">
        <TiltCard onClick={() => navigate("/menu")} className="p-5 text-center flex flex-col items-center justify-center gap-1.5">
          <div className="text-3xl mb-1 filter drop-shadow-[0_0_8px_rgba(0,240,255,0.35)]">🍔</div>
          <div className="text-sm font-bold text-slate-100 font-display uppercase tracking-wider">Order Food</div>
          <div className="text-xs text-cyan-400/50">Snacks to your PC</div>
        </TiltCard>
        
        <TiltCard onClick={() => navigate("/membership")} className="p-5 text-center flex flex-col items-center justify-center gap-1.5">
          <div className="text-3xl mb-1 filter drop-shadow-[0_0_8px_rgba(245,158,11,0.35)]">🎁</div>
          <div className="text-sm font-bold text-slate-100 font-display uppercase tracking-wider">Rewards</div>
          <div className="text-xs text-cyan-400/50">Redeem points</div>
        </TiltCard>
        
        <TiltCard onClick={() => navigate("/about")} className="p-5 text-center flex flex-col items-center justify-center gap-1.5">
          <div className="text-3xl mb-1 filter drop-shadow-[0_0_8px_rgba(0,240,255,0.35)]">ℹ️</div>
          <div className="text-sm font-bold text-slate-100 font-display uppercase tracking-wider">About Us</div>
          <div className="text-xs text-cyan-400/50">Our gaming arena</div>
        </TiltCard>
        
        <TiltCard onClick={() => navigate("/contact")} className="p-5 text-center flex flex-col items-center justify-center gap-1.5">
          <div className="text-3xl mb-1 filter drop-shadow-[0_0_8px_rgba(0,240,255,0.35)]">📞</div>
          <div className="text-sm font-bold text-slate-100 font-display uppercase tracking-wider">Contact</div>
          <div className="text-xs text-cyan-400/50">Inquire support</div>
        </TiltCard>
      </div>
    </div>
  </>
  );
}
