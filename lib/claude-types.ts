export interface WeekendTask {
  name: string;
  area: string;
  category: "water" | "trim" | "harvest" | "sow" | "feed" | "weed" | "other";
  priority: "high" | "medium" | "low";
  duration_mins: number;
  instructions: string;
}

export interface WeekendPlan {
  tasks: WeekendTask[];
  summary: string;
  weather_note: string;
}

export interface PlantingMonth {
  month: string;
  activities: { plant: string; action: string; notes?: string }[];
}

export interface RecommendationResponse {
  recommended_plants: {
    name: string;
    reason: string;
    companion_plants?: string[];
  }[];
  planting_calendar: PlantingMonth[];
  companion_opportunities: { plants: string[]; benefit: string }[];
}

export interface WinterTask {
  task_name: string;
  description: string;
  timing: string;
  category: "mulching" | "lifting" | "pruning" | "tools" | "bed_prep" | "other";
}

export interface WinterResponse {
  checklist: WinterTask[];
  summary: string;
  first_frost_estimate: string;
}

export interface HarvestEstimate {
  plant_name: string;
  status: "ready" | "one_two_weeks" | "one_month" | "not_this_season";
  notes: string;
}

export function extractJSON<T>(text: string): T {
  const match = text.match(/```json\s*([\s\S]*?)\s*```/) || text.match(/(\{[\s\S]*\}|\[[\s\S]*\])/);
  if (!match) throw new Error("No JSON found in response");
  return JSON.parse(match[1]);
}
