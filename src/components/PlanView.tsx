type Pin = {
  id: string;
  label: string;
  x: number;
  y: number;
  critical: boolean;
};

type Props = {
  src: string;
  pins: Pin[];
  activeId?: string;
  onSelect?: (id: string) => void;
};

function PlanView({ src, pins, activeId, onSelect }: Props) {
  return (
    <div className="relative overflow-hidden rounded-lg border border-line bg-white">
      <img src={src} alt="Plantegning" className="block w-full" />

      {pins.map((pin) => (
        <button
          key={pin.id}
          type="button"
          onClick={() => onSelect?.(pin.id)}
          style={{ left: `${pin.x}%`, top: `${pin.y}%` }}
          className={`absolute grid size-7 -translate-1/2 place-items-center rounded-full border-2 border-white text-sm font-bold text-white shadow-md transition ${
            pin.critical ? "bg-red-600" : "bg-amber-500"
          } ${pin.id === activeId ? "scale-125 ring-4 ring-primary/40" : ""}`}
        >
          {pin.label}
        </button>
      ))}
    </div>
  );
}

export default PlanView;
