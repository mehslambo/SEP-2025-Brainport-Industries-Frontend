"use client";

import React, { forwardRef, useEffect, useImperativeHandle, useState } from "react";
import { DataPassedToTabs, Mode, TabHandle } from "../page";

const ProductionEnergy = forwardRef<TabHandle, DataPassedToTabs>(
  ({ productId, tabKey, mode, setProductId, onFieldChange, onTabSaved, onTabSaveError }, ref) => {
    const company_pk = localStorage.getItem("selected_company_id");
    const access_token = localStorage.getItem("access_token");

    useImperativeHandle(ref, () => ({ saveTab }));

    const saveTab = async (): Promise<boolean> => {
      onTabSaved(tabKey);
      return true;
    };

    // Fetch all BoM data
    useEffect(() => {
        if (mode == Mode.EDIT) {
        // TODO: fetch data here if needed
        onTabSaved(tabKey);
      }
    }, [mode]);

    // Example JSX return, adjust as needed for your UI
    return <div>Production Energy Tab for product {productId}</div>;
  }
);

ProductionEnergy.displayName = "ProductionEnergy";
export default ProductionEnergy;