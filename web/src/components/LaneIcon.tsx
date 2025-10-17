import type { LaneId } from "../types";

interface LaneIconProps {
  lane: LaneId;
  title: string;
}

export function LaneIcon({ lane, title }: LaneIconProps) {
  return (
    <div className="lane-icon" title={title}>
      <img src={`/lanes/${lane}.png`} alt="" aria-hidden="true" />
    </div>
  );
}
