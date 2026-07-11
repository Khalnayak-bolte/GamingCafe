import { useState, useMemo, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { FadeIn, SectionHeader, Modal, FormSelect, NeonBtn } from "../../components/UI";
import { useToastCtx } from "../../context/ToastContext";
import StationCard from "../components/StationCard";
import { useAuth } from "../../context/AuthContext";
import { supabase } from "../../utils/supabaseClient";
import { timeSlots } from "../../data/customerData";

const zones = ["All Zones", "VIP Zone", "Pro Zone", "Standard Zone", "Casual Zone"];

export default function BookStation() {
  const toast = useToastCtx();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [stations, setStations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [zone, setZone] = useState("All Zones");
  const [selected, setSelected] = useState(null);
  const [slot, setSlot] = useState(timeSlots[0]);
  const [duration, setDuration] = useState(1);

  const loadStations = async () => {
    setLoading(true);
    const { data, error } = await supabase
      .from("stations")
      .select("*")
      .order("name", { ascending: true });
    
    if (error) {
      console.error(error);
      toast("Error fetching stations", "error");
    } else {
      setStations(data || []);
    }
    setLoading(false);
  };

  useEffect(() => {
    loadStations();
  }, []);

  const filtered = useMemo(
    () => stations.filter(s => zone === "All Zones" || s.zone === zone),
    [stations, zone]
  );

  const confirmBooking = async () => {
    if (!selected) return;
    try {
      const amt = selected.rate * duration;
      const { error } = await supabase
        .from("bookings")
        .insert({
          member_id: user?.id || null,
          member_name: user?.name || "Guest Gamer",
          station_name: selected.name,
          date: "Today",
          time: slot,
          duration: duration,
          game: "Valorant",
          amount: amt,
          status: "confirmed"
        });

      if (error) throw error;
      
      toast?.(`${selected.name} booked for ${duration}h at ${slot}!`, "success");
      setSelected(null);
      navigate("/bookings");
    } catch (err) {
      console.error(err);
      toast?.("Booking failed: " + err.message, "error");
    }
  };

  if (loading && stations.length === 0) {
    return <div className="text-center py-20 text-purple-400 font-semibold">Finding best stations...</div>;
  }

  return (
    <div className="space-y-5">
      <FadeIn>
        <h1 className="font-display text-lg font-bold text-purple-100">Book a Station</h1>
        <p className="text-sm text-purple-400/50 mt-1">Pick your zone and grab a PC</p>
      </FadeIn>

      <div className="flex gap-2 overflow-x-auto pb-1">
        {zones.map(z => (
          <button key={z} onClick={() => setZone(z)}
            className={`whitespace-nowrap px-3.5 py-1.5 rounded-xl text-xs font-semibold border transition-colors ${
              zone === z
                ? "bg-gradient-to-r from-purple-900/60 to-pink-900/30 text-purple-200 border-purple-600/40"
                : "text-purple-400/50 border-purple-900/30 hover:text-purple-300"
            }`}>
            {z}
          </button>
        ))}
      </div>

      <SectionHeader title={`${filtered.length} Stations`} />
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {filtered.map(s => (
          <StationCard key={s.id} station={s} onBook={setSelected} />
        ))}
      </div>

      <Modal isOpen={!!selected} onClose={() => setSelected(null)} title={`🖥️ BOOK ${selected?.name}`}
        footer={<>
          <NeonBtn variant="secondary" onClick={() => setSelected(null)}>Cancel</NeonBtn>
          <NeonBtn onClick={confirmBooking}>Confirm Booking</NeonBtn>
        </>}>
        <FormSelect label="Time Slot" value={slot} onChange={e => setSlot(e.target.value)}>
          {timeSlots.map(t => <option key={t} value={t}>{t}</option>)}
        </FormSelect>
        <FormSelect label="Duration" value={duration} onChange={e => setDuration(Number(e.target.value))}>
          {[1, 2, 3, 4].map(h => <option key={h} value={h}>{h} hour{h > 1 ? "s" : ""}</option>)}
        </FormSelect>
        {selected && (
          <div className="flex items-center justify-between text-sm pt-2 border-t border-purple-900/30">
            <span className="text-purple-400/60">Estimated Total</span>
            <span className="font-mono-game text-purple-200 font-bold">₹{selected.rate * duration}</span>
          </div>
        )}
      </Modal>
    </div>
  );
}
