import React from "react";
import BaseTab from "./base-tab";
import { StandardTabData } from "../product-client-page";

export default function Transportation(props: StandardTabData<"transportation">) {
  return <BaseTab {...props} />;
}
