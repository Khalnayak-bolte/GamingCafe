import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { StatCard, StaggerList, StaggerItem, NeonBtn, Badge, Modal, FormInput, FormSelect, useToastCall } from "../components/UI";
import { supabase } from "../utils/supabaseClient";

export default function Stations() {
  const toast = useToastCall();
  const [stList, setStList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filterZone, setFilterZone] = useState("All");

  // Add Station form states
  const [addOpen, setAddOpen] = useState(false);
  const [addName, setAddName] = useState("");
  const [addZone, setAddZone] = useState("VIP Zone");
  const [addGpu, setAddGpu] = useState("");
  const [addCpu, setAddCpu] = useState("");
  const [addRam, setAddRam] = useState("");
  const [addMonitor, setAddMonitor] = useState("");
  const [addRate, setAddRate] = useState(120);

  // Session form states
  const [sessionOpen, setSessionOpen] = useState(false);
  const [selectedStation, setSelectedStation] = useState(null);
  const [sessionUser, setSessionUser] = useState("");
  const [sessionHours, setSessionHours] = useState(1);
  const [sessionGame, setSessionGame] = useState("");
  const [sessionPayment, setSessionPayment] = useState("UPI");

  const loadStations = async () => {
    setLoading(true);
    const { data, error } = await supabase
      .from("stations")
      .select("*")
      .order("name", { ascending: true });
    
    if (error) {
      console.error(error);
      toast("Error loading stations", "error");
    } else {
      setStList(data || []);
    }
    setLoading(false);
  };

  useEffect(() => {
    loadStations();
  }, []);

  const zones = ["All", ...new Set(stList.map(s => s.zone))];
  const filtered = filterZone === "All" ? stList : stList.filter(s => s.zone === filterZone);

  const handleAddStation = async () => {
    if (!addName.trim()) {
      toast("Station Name is required", "error");
      return;
    }
    try {
      const spec = { gpu: addGpu, cpu: addCpu, ram: addRam, monitor: addMonitor };
      const { error } = await supabase
        .from("stations")
        .insert({
          name: addName.trim(),
          zone: addZone,
          rate: Number(addRate),
          spec,
          status: "available"
        });

      if (error) throw error;

      toast("Station added!", "success");
      setAddOpen(false);
      // Reset form
      setAddName("");
      setAddGpu("");
      setAddCpu("");
      setAddRam("");
      setAddMonitor("");
      setAddRate(120);
      loadStations();
    } catch (err) {
      console.error(err);
      toast(err.message || "Failed to add station", "error");
    }
  };

  const openStart = (s) => {
    setSelectedStation(s);
    setSessionUser("");
    setSessionHours(1);
    setSessionGame("");
    setSessionPayment("UPI");
    setSessionOpen(true);
  };

  const handleStartSession = async () => {
    if (!selectedStation) return;
    try {
      const rate = selectedStation.rate;
      const amount = rate * sessionHours;

      // Update station status to occupied
      const { error: stationError } = await supabase
        .from("stations")
        .update({
          status: "occupied",
          current_user_name: sessionUser.trim() || "Guest",
          current_game: sessionGame.trim() || "Valorant",
          session_start_time: new Date().toISOString()
        })
        .eq("id", selectedStation.id);

      if (stationError) throw stationError;

      // Log transaction
      const { error: txnError } = await supabase
        .from("transactions")
        .insert({
          txn_id: `TXN-${Date.now().toString().slice(-6)}`,
          member_name: sessionUser.trim() || "Guest",
          type: "Session",
          amount,
          method: sessionPayment,
          status: "success"
        });

      if (txnError) throw txnError;

      toast("Gaming session initialized!", "success");
      setSessionOpen(false);
      loadStations();
    } catch (err) {
      console.error(err);
      toast(err.message || "Failed to start session", "error");
    }
  };

  const endSession = async (station) => {
    if (!station) return;
    try {
      // Calculate final active billing if applicable
      const start = new Date(station.session_start_time);
      const now = new Date();
      const hoursPlayed = Math.max(1, Math.ceil((now - start) / 3600000));
      const amount = station.rate * hoursPlayed;

      // Release station
      const { error: stationError } = await supabase
        .from("stations")
        .update({
          status: "available",
          current_user_name: null,
          current_game: null,
          session_start_time: null
        })
        .eq("id", station.id);

      if (stationError) throw stationError;

      toast("Session ended", "success");
      loadStations();
    } catch (err) {
      console.error(err);
      toast(err.message || "Failed to end session", "error");
    }
  };

  if (loading && stList.length === 0) {
    return (
      <div className="flex items-center justify-center py-20 text-cyan-400 font-semibold">
        Syncing PC Stations...
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard label="Available"   value={stList.filter(s=>s.status==="available").length}   icon="🟢" color="cyan" delay={0}    />
        <StatCard label="Occupied"    value={stList.filter(s=>s.status==="occupied").length}    icon="🔴" color="violet"   delay={0.05} />
        <StatCard label="Maintenance" value={stList.filter(s=>s.status==="maintenance").length} icon="🟡" color="gold"   delay={0.1}  />
        <StatCard label="Total"       value={stList.length}                                     icon="💻" color="cyan" delay={0.15} />
      </div>

      {/* Filters */}
      <div className="flex items-center justify-between gap-3 flex-wrap">
        <div className="flex gap-2 flex-wrap">
          {zones.map(z => (
            <motion.button key={z} whileTap={{ scale: 0.95 }} onClick={() => setFilterZone(z)}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all ${
                filterZone === z
                  ? "bg-gradient-to-r from-neon-cyan to-neon-violet text-black shadow-neon-sm font-extrabold"
                  : "glass border border-cyan-900/30 text-cyan-400/60 hover:text-cyan-300"
              }`}>
              {z}
            </motion.button>
          ))}
        </div>
        <NeonBtn onClick={() => setAddOpen(true)}>+ Add Station</NeonBtn>
      </div>

      {/* Zones */}
      {stList.length === 0 ? (
        <div className="text-center py-10 text-cyan-400/50">No stations found. Create one to get started!</div>
      ) : (
        [...new Set(filtered.map(s => s.zone))].map(zone => (
          <div key={zone} className="mb-6">
            <h3 className="text-[10px] font-bold tracking-[0.2em] text-cyan-500/40 uppercase mb-3">{zone}</h3>
            <StaggerList className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
              {filtered.filter(s => s.zone === zone).map(station => (
                <StaggerItem key={station.id}>
                  <StationCard station={station} onEnd={endSession} onStart={openStart} />
                </StaggerItem>
              ))}
            </StaggerList>
          </div>
        ))
      )}

      {/* Add Station Modal */}
      <Modal isOpen={addOpen} onClose={() => setAddOpen(false)} title="🖥️ ADD STATION"
        footer={<>
          <NeonBtn variant="secondary" onClick={() => setAddOpen(false)}>Cancel</NeonBtn>
          <NeonBtn onClick={handleAddStation}>Add Station</NeonBtn>
        </>}>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <FormInput label="Station Name" placeholder="e.g. PC-17" value={addName} onChange={e => setAddName(e.target.value)} />
          <FormSelect label="Zone" value={addZone} onChange={e => setAddZone(e.target.value)}>
            <option>VIP Zone</option><option>Pro Zone</option><option>Standard Zone</option><option>Casual Zone</option>
          </FormSelect>
          <FormInput label="GPU" placeholder="e.g. RTX 4090" value={addGpu} onChange={e => setAddGpu(e.target.value)} />
          <FormInput label="CPU" placeholder="e.g. i9-13900K" value={addCpu} onChange={e => setAddCpu(e.target.value)} />
          <FormInput label="RAM" placeholder="e.g. 32GB DDR5" value={addRam} onChange={e => setAddRam(e.target.value)} />
          <FormInput label="Monitor" placeholder='e.g. 27" 360Hz' value={addMonitor} onChange={e => setAddMonitor(e.target.value)} />
          <div className="sm:col-span-2">
            <FormInput label="Hourly Rate (₹)" type="number" placeholder="120" value={addRate} onChange={e => setAddRate(e.target.value)} />
          </div>
        </div>
      </Modal>

      {/* Start Session Modal */}
      <Modal isOpen={sessionOpen} onClose={() => setSessionOpen(false)} title="▶ START SESSION"
        footer={<>
          <NeonBtn variant="secondary" onClick={() => setSessionOpen(false)}>Cancel</NeonBtn>
          <NeonBtn onClick={handleStartSession}>▶ Start Session</NeonBtn>
        </>}>
        <FormInput label="Station" value={selectedStation?.name || ""} readOnly />
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <FormInput label="Member / Walk-in" placeholder="Name or leave blank..." value={sessionUser} onChange={e => setSessionUser(e.target.value)} />
          <FormSelect label="Duration" value={sessionHours} onChange={e => setSessionHours(Number(e.target.value))}>
            <option value={1}>1 Hour — ₹{selectedStation?.rate}</option>
            <option value={2}>2 Hours — ₹{(selectedStation?.rate || 0) * 2}</option>
            <option value={3}>3 Hours — ₹{(selectedStation?.rate || 0) * 3}</option>
            <option value={4}>4 Hours — ₹{(selectedStation?.rate || 0) * 4}</option>
          </FormSelect>
          <FormInput label="Game" placeholder="Game being played..." value={sessionGame} onChange={e => setSessionGame(e.target.value)} />
          <FormSelect label="Payment" value={sessionPayment} onChange={e => setSessionPayment(e.target.value)}>
            <option>UPI</option><option>Cash</option><option>Card</option><option>Member Credits</option>
          </FormSelect>
        </div>
        <div className="glass rounded-xl p-4 flex items-center justify-between border border-cyan-950/30 mt-1">
          <span className="text-sm text-slate-400/60 font-semibold">Estimated Total</span>
          <span className="font-display text-2xl gradient-text">₹{(selectedStation?.rate || 0) * sessionHours}</span>
        </div>
      </Modal>
    </div>
  );
}

function StationCard({ station, onEnd, onStart }) {
  const [elapsed, setElapsed] = useState("00:00:00");

  useEffect(() => {
    if (station.status !== "occupied" || !station.session_start_time) return;

    const updateTimer = () => {
      const start = new Date(station.session_start_time);
      const now = new Date();
      const diff = Math.max(0, now - start);
      const hours = String(Math.floor(diff / 3600000)).padStart(2, "0");
      const mins = String(Math.floor((diff % 3600000) / 60000)).padStart(2, "0");
      const secs = String(Math.floor((diff % 60000) / 1000)).padStart(2, "0");
      setElapsed(`${hours}:${mins}:${secs}`);
    };

    updateTimer();
    const interval = setInterval(updateTimer, 1000);
    return () => clearInterval(interval);
  }, [station.status, station.session_start_time]);

  const borderColor = station.status === "occupied" ? "border-cyan-600/50" : station.status === "maintenance" ? "border-amber-600/40" : "border-cyan-950/20";
  const topBar = station.status === "occupied" ? "from-neon-cyan to-neon-violet" : station.status === "maintenance" ? "from-neon-gold to-yellow-500" : "from-emerald-500 to-neon-cyan";

  return (
    <motion.div
      whileHover={{ y: -4, scale: 1.02 }}
      transition={{ duration: 0.2 }}
      className={`relative glass rounded-2xl border ${borderColor} p-4 overflow-hidden cursor-default`}
    >
      <div className={`absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r ${topBar}`} />
      {station.status === "occupied" && (
        <div className="absolute -top-6 -right-6 w-20 h-20 rounded-full opacity-10 bg-neon-cyan" style={{ filter: "blur(20px)" }} />
      )}

      <div className="flex items-center justify-between mb-3">
        <span className="font-display text-xl font-bold gradient-text">{station.name}</span>
        <Badge status={station.status} />
      </div>

      <div className="space-y-1 mb-3">
        {[["GPU", station.spec.gpu], ["CPU", station.spec.cpu], ["RAM", station.spec.ram], ["Monitor", station.spec.monitor]].map(([k, v]) => (
          <div key={k} className="flex justify-between text-xs">
            <span className="text-cyan-500/50">{k}</span>
            <span className="text-slate-300/70 font-mono-game">{v}</span>
          </div>
        ))}
      </div>

      {station.status === "occupied" && (
        <div className="space-y-2">
          <div className="h-px bg-cyan-950/40" />
          <motion.div
            animate={{ opacity: [1, 0.6, 1] }} transition={{ repeat: Infinity, duration: 1.5 }}
            className="text-center font-mono-game text-xl font-bold gradient-text"
          >
            {elapsed}
          </motion.div>
          <div className="flex items-center gap-1.5 text-xs text-slate-400/60">
            <span>👤</span><span>{station.current_user_name || "Guest"}</span>
            <span className="ml-auto">🎮</span><span>{station.current_game || "Valorant"}</span>
          </div>
          <NeonBtn variant="danger" size="sm" className="w-full justify-center mt-1" onClick={() => onEnd(station)}>
            End Session
          </NeonBtn>
        </div>
      )}

      {station.status === "available" && (
        <div className="space-y-2">
          <div className="h-px bg-cyan-950/40" />
          <div className="text-center text-xs text-slate-500">₹{station.rate}/hr</div>
          <NeonBtn size="sm" className="w-full justify-center" onClick={() => onStart(station)}>
            Start Session
          </NeonBtn>
        </div>
      )}

      {station.status === "maintenance" && (
        <div className="space-y-2">
          <div className="h-px bg-cyan-950/40" />
          <div className="text-center text-xs text-amber-500/60 font-semibold py-1">Under Maintenance</div>
          <NeonBtn variant="secondary" size="sm" className="w-full justify-center" onClick={() => onEnd(station)}>
            End Maintenance
          </NeonBtn>
        </div>
      )}
    </motion.div>
  );
}
