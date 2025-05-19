import React from "react";
import BaseTab from "./base-tab";
import { StandardTabData } from "../product-client-page";

export default function UserEnergy(props: StandardTabData<"userEnergy">) {
  return <BaseTab {...props} />;
}
