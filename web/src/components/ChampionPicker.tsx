import { useMemo, useRef, useState } from "react";
import type { ChampionOption } from "../utils/champions";
import { SearchablePicker, type PickerOption } from "./SearchablePicker";

interface ChampionPickerProps {
  championId: number;
  champions: ChampionOption[];
  onChange: (championId: number) => void;
}

export function ChampionPicker({
  championId,
  champions,
  onChange,
}: ChampionPickerProps) {
  const [pickerOpen, setPickerOpen] = useState(false);
  const anchorRef = useRef<HTMLButtonElement>(null);

  const options: PickerOption[] = useMemo(
    () =>
      champions.map((c) => ({
        id: String(c.id),
        label: c.name,
        imageSrc: `/champions/${c.id}.png`,
      })),
    [champions],
  );

  return (
    <div className="champion-picker">
      <button
        ref={anchorRef}
        type="button"
        className="champion-btn"
        onClick={() => setPickerOpen(true)}
        title="Change champion"
      >
        <img
          src={`/champions/${championId}.png`}
          alt=""
          className="champion-img"
        />
      </button>
      <SearchablePicker
        open={pickerOpen}
        onClose={() => setPickerOpen(false)}
        options={options}
        onSelect={(id) => onChange(Number(id))}
        title="Champion"
        anchorRef={anchorRef}
      />
    </div>
  );
}
