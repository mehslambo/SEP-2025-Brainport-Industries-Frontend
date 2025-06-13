import { OverrideFactor } from "@/lib/api";
export type LifecycleChoice = {
  value: string;
  display_name: string;
};

export type FormData = {
  distance: string;
  weight: string;
  reference: string;
  override_factors: OverrideFactor[];
  line_items: number[];
};