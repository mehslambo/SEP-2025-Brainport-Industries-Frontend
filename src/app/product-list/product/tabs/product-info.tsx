import React from "react";
import BaseTab from "./base-tab";
import { StandardTabData } from "../product-client-page";

export default function ProductInfo(props: StandardTabData<"productInfo">) {
  return <BaseTab {...props} />;
}
