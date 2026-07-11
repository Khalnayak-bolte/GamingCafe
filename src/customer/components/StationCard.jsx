import { Card, Badge, NeonBtn } from "../../components/UI";

export default function StationCard({ station, onBook }) {
  const disabled = station.status !== "available";
  return (
    <Card className="p-4 flex flex-col gap-3">
      <div className="flex items-start justify-between">
        <div>
          <div className="font-display text-sm font-bold text-purple-100">{station.name}</div>
          <div className="text-xs text-purple-400/50">{station.zone}</div>
        </div>
        <Badge status={station.status} />
      </div>
      <div className="text-xs text-purple-400/60 space-y-0.5">
        <div>{station.spec.gpu} · {station.spec.cpu}</div>
        <div>{station.spec.ram} · {station.spec.monitor}</div>
      </div>
      <div className="flex items-center justify-between pt-2 border-t border-purple-900/30">
        <span className="font-mono-game text-sm text-purple-300">₹{station.rate}<span className="text-purple-500/40">/hr</span></span>
        <NeonBtn size="sm" disabled={disabled} onClick={() => onBook(station)}>
          {disabled ? "Unavailable" : "Book Now"}
        </NeonBtn>
      </div>
    </Card>
  );
}
