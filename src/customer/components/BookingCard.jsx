import { Card, Badge, NeonBtn } from "../../components/UI";

export default function BookingCard({ booking, onCancel }) {
  const cancellable = booking.status === "confirmed" || booking.status === "pending";
  return (
    <Card className="p-4 flex items-center gap-4">
      <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-purple-900/60 to-pink-900/30 border border-purple-700/30 flex items-center justify-center text-lg flex-shrink-0">
        🖥️
      </div>
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2 flex-wrap">
          <span className="text-sm font-semibold text-purple-100">{booking.station}</span>
          <span className="text-xs text-purple-500/40">·</span>
          <span className="text-xs text-purple-400/50">{booking.zone}</span>
        </div>
        <div className="text-xs text-purple-400/50 mt-0.5">
          {booking.date}, {booking.time} · {booking.duration}h · {booking.game}
        </div>
      </div>
      <div className="text-right flex-shrink-0 space-y-1.5">
        <div className="font-mono-game text-sm text-purple-300">₹{booking.amount}</div>
        <Badge status={booking.status} />
        {cancellable && onCancel && (
          <button onClick={() => onCancel(booking.id)}
            className="block text-[10px] text-red-400/70 hover:text-red-300 font-semibold tracking-wide uppercase">
            Cancel
          </button>
        )}
      </div>
    </Card>
  );
}
