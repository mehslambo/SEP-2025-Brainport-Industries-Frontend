import { OverrideFactor } from "@/lib/api/productionEmissionApi";

export type FormData = {
  energy_consumption: string;
  reference: string;
  override_factors: OverrideFactor[];
  line_items: number[];
};

// ── Lifecycle options for override factors ───────────────────
export const lifecycleOptions = [
  "A1 - Raw material supply (and upstream production)",
  "A2 - Cradle-to-gate transport to factory",
  "A3 - A3 - Production",
  "A4 - Transport to final destination",
  "A5 - Installation",
  "A1-A3 - Raw material supply and production",
  "A4-A5 - Transport to final destination and installation",
  "B1 - Usage phase",
  "B2 - Maintenance",
  "B3 - Repair",
  "B4 - Replacement",
  "B5 - Update/upgrade, refurbishing",
  "B6 - Operational energy use",
  "B7 - Operational water use",
  "B1-B7 - Entire usage phase",
  "C1 - Reassembly",
  "C2 - Transport to recycler",
  "C3 - Recycling, waste treatment",
  "C4 - Landfill",
  "C1-C4 - Decommissioning",
  "C2-C4 - Transport to recycler and landfill",
  "D - Reuse",
  "Other",
];
