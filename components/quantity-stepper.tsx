import { MAX_QUANTITY } from "@/lib/quantity";

type Props = { label: string; value: number; onChange: (value: number) => void };

const BUTTON =
  "grid w-11 cursor-pointer place-items-center transition-colors hover:bg-white/10 disabled:cursor-default disabled:bg-transparent disabled:text-white/30 motion-reduce:transition-none";

export function QuantityStepper({ label, value, onChange }: Props) {
  return (
    <div role="group" aria-label={label} className="flex h-11 w-fit border border-white/30 text-lg">
      <button type="button" aria-label="One fewer" disabled={value <= 1} onClick={() => onChange(value - 1)} className={BUTTON}>
        −
      </button>
      <output className="grid w-8 place-items-center tabular-nums">{value}</output>
      <button type="button" aria-label="One more" disabled={value >= MAX_QUANTITY} onClick={() => onChange(value + 1)} className={BUTTON}>
        +
      </button>
    </div>
  );
}
