import championAbilities from "../../../assets/champion_abilities.json";
import skillOrderData from "../../../assets/skill_max_order.json";
import { DEFAULT_SKILL_MAX_ORDER } from "../constants";
import type {
  AbilitySlot,
  ChampionAbilityData,
  LaneId,
} from "../types";

const ABILITIES = championAbilities as Record<string, ChampionAbilityData>;
const SKILL_ORDERS = skillOrderData as Record<
  string,
  Partial<Record<LaneId, AbilitySlot[]>>
>;

function synthesizeOrder(maxOrder: AbilitySlot[]): AbilitySlot[] {
  const order: AbilitySlot[] = [];
  const ranks: Record<AbilitySlot, number> = { Q: 0, W: 0, E: 0, R: 0 };
  const priority = maxOrder.filter((s): s is "Q" | "W" | "E" => s !== "R");
  for (const slot of ["Q", "W", "E"] as const) {
    if (!priority.includes(slot)) priority.push(slot);
  }

  while (order.length < 18) {
    const lv = order.length + 1;
    if ((lv === 6 || lv === 11 || lv === 16) && ranks.R < 3) {
      order.push("R");
      ranks.R += 1;
      continue;
    }
    const maxBasicRank = Math.min(5, Math.ceil(lv / 2));
    let placed = false;
    for (const skill of priority) {
      if (ranks[skill] < maxBasicRank) {
        order.push(skill);
        ranks[skill] += 1;
        placed = true;
        break;
      }
    }
    if (!placed) break;
  }
  return order;
}

// No UI override for skill order: ranks always follow baked popular order per role.
export function getSkillOrder(
  championId: number,
  lane: LaneId,
): AbilitySlot[] {
  const byLane = SKILL_ORDERS[String(championId)];
  const order = byLane?.[lane];
  if (order && order.length > 0) return order as AbilitySlot[];
  if (byLane) {
    const fallback = Object.values(byLane).find((o) => o && o.length > 0);
    if (fallback) return fallback as AbilitySlot[];
  }
  return synthesizeOrder([...DEFAULT_SKILL_MAX_ORDER]);
}

export function getChampionAbilities(
  championId: number,
): ChampionAbilityData | null {
  return ABILITIES[String(championId)] ?? null;
}

export function getAbilityIconUrl(image: string): string {
  return `/abilities/${image}`;
}

export function getAbilityRanks(
  level: number,
  skillOrder: AbilitySlot[],
): Record<AbilitySlot, number> {
  const ranks: Record<AbilitySlot, number> = { Q: 0, W: 0, E: 0, R: 0 };
  const clamped = Math.max(0, Math.min(18, Math.floor(level)));
  const order =
    skillOrder.length >= clamped
      ? skillOrder
      : synthesizeOrder(
          skillOrder.filter((s): s is "Q" | "W" | "E" => s !== "R").length
            ? skillOrder.filter((s): s is "Q" | "W" | "E" => s !== "R")
            : [...DEFAULT_SKILL_MAX_ORDER],
        );

  for (let i = 0; i < clamped; i++) {
    const skill = order[i];
    if (skill === "Q" || skill === "W" || skill === "E" || skill === "R") {
      ranks[skill] += 1;
    }
  }
  return ranks;
}

export function getBaseCooldownAtRank(
  cooldowns: number[],
  rank: number,
): number | null {
  if (rank <= 0) return null;
  const index = Math.min(rank, cooldowns.length) - 1;
  return cooldowns[index] ?? null;
}
