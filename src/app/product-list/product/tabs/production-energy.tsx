import React from "react";
import BaseTab from "./base-tab";
import { StandardTabData } from "../product-client-page";

export default function ProductionEnergy(props: StandardTabData<"productionEnergy">) {
  return <BaseTab {...props} />;
}
