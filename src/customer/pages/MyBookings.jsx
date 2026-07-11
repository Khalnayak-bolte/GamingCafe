import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { FadeIn, StaggerList, StaggerItem, NeonBtn, SectionHeader } from "../../components/UI";
import { useToastCtx } from "../../context/ToastContext";
import BookingCard from "../components/BookingCard";
import { useAuth } from "../../context/AuthContext";
import { supabase } from "../../utils/supabaseClient";

const TABS = ["Upcoming", "Past"];

export default function MyBookings() {
  const toast = useToastCtx();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [tab, setTab] = useState("Upcoming");
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);

  const loadBookings = async () => {
    if (!user) return;
    setLoading(true);
    try {
      // Query bookings for this member
      const { data, error } = await supabase
        .from("bookings")
        .select("*")
        .eq("member_id", user.id)
        .order("created_at", { ascending: false });

      if (error) throw error;
      
      // Map to correct properties expected by BookingCard (e.g. station name vs object mapping)
      const mapped = data?.map(b => ({
        id: b.id.slice(-6).toUpperCase(),
        station: b.station_name,
        date: b.date,
        time: b.time,
        duration: b.duration,
        game: b.game,
        amount: b.amount,
        status: b.status,
        dbId: b.id // Keep DB ID for cancellations
      })) || [];

      setBookings(mapped);
    } catch (err) {
      console.error(err);
      toast?.("Error loading bookings", "error");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadBookings();
  }, [user]);

  const cancel = async (id, dbId) => {
    try {
      const { error } = await supabase
        .from("bookings")
        .update({ status: "cancelled" })
        .eq("id", dbId);

      if (error) throw error;

      toast?.("Booking cancelled", "info");
      loadBookings();
    } catch (err) {
      console.error(err);
      toast?.("Cancellation failed", "error");
    }
  };

  const upcoming = bookings.filter(b => ["confirmed", "pending"].includes(b.status));
  const past = bookings.filter(b => ["completed", "cancelled"].includes(b.status));
  const list = tab === "Upcoming" ? upcoming : past;

  if (loading && bookings.length === 0) {
    return <div className="text-center py-20 text-purple-400 font-semibold">Retrieving your bookings...</div>;
  }

  return (
    <div className="space-y-5">
      <FadeIn className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="font-display text-lg font-bold text-purple-100">My Bookings</h1>
          <p className="text-sm text-purple-400/50 mt-1">Track your sessions</p>
        </div>
        <NeonBtn onClick={() => navigate("/book")}>+ New Booking</NeonBtn>
      </FadeIn>

      <div className="flex gap-2">
        {TABS.map(t => (
          <button key={t} onClick={() => setTab(t)}
            className={`px-4 py-1.5 rounded-xl text-xs font-semibold border transition-colors ${
              tab === t
                ? "bg-gradient-to-r from-purple-900/60 to-pink-900/30 text-purple-200 border-purple-600/40"
                : "text-purple-400/50 border-purple-900/30 hover:text-purple-300"
            }`}>
            {t}
          </button>
        ))}
      </div>

      <SectionHeader title={`${list.length} ${tab} Booking${list.length !== 1 ? "s" : ""}`} />
      <StaggerList className="space-y-3">
        {list.map(b => (
          <StaggerItem key={b.id}>
            <BookingCard booking={b} onCancel={tab === "Upcoming" ? () => cancel(b.id, b.dbId) : undefined} />
          </StaggerItem>
        ))}
        {list.length === 0 && (
          <p className="text-sm text-purple-400/50 text-center py-10">No {tab.toLowerCase()} bookings yet.</p>
        )}
      </StaggerList>
    </div>
  );
}
