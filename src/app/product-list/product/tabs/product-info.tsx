"use client";

import React, { forwardRef, useImperativeHandle, useState } from "react";
import { DataPassedToTabs, TabHandle } from "../page";
import RadioField from "./components/RadioField";
import TextField from "./components/TextField";

const ProductInfo = forwardRef<TabHandle, DataPassedToTabs>(
  ({ productId, setProductId, onFieldChange, onTabSaved, onTabSaveError }, ref) => {
    useImperativeHandle(ref, () => ({ saveTab }));

    const company_pk = localStorage.getItem("selected_company_id");
    const access_token = localStorage.getItem("access_token");
    const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000/api";

    interface FieldValues {
      name: string;
      description: string;
      manufacturer_name: string;
      manufacturer_country: string;
      manufacturer_city: string;
      manufacturer_street: string;
      manufacturer_zip_code: string;
      year_of_construction: string;
      family: string;
      sku: string;
      reference_impact_unit: string;
      pcf_calculation_method: string;
      is_public: boolean;
    }

    type FieldKey = keyof FieldValues;
    type FieldErrors = Record<FieldKey, string>;
    type FieldPlaceholders = Partial<Record<FieldKey, string>>;
    type FieldTooltips = FieldPlaceholders;
    type FieldTypes = FieldErrors;
    type FieldTitles = FieldErrors;
    type requiredFields = Record<FieldKey, boolean>;

    // State for all tabs
    const [fieldValues, setFieldValues] = useState<FieldValues>({
      name: "",
      description: "",
      manufacturer_name: "",
      manufacturer_country: "",
      manufacturer_city: "",
      manufacturer_street: "",
      manufacturer_zip_code: "",
      year_of_construction: "",
      family: "",
      sku: "",
      reference_impact_unit: "",
      pcf_calculation_method: "",
      is_public: true,
    });

    // Errors from server: fieldName → error message
    const [fieldErrors, setFieldErrors] = useState<FieldErrors>({
      name: "Please enter the value",
      description: "Please enter the value",
      manufacturer_name: "Please enter the value",
      manufacturer_country: "Please enter the value",
      manufacturer_city: "Please enter the value",
      manufacturer_street: "Please enter the value",
      manufacturer_zip_code: "Please enter the value",
      year_of_construction: "Please enter the value",
      family: "Please enter the value",
      sku: "Please enter the value",
      reference_impact_unit: "Please enter the value",
      pcf_calculation_method: "Please enter the value",
      is_public: "",
    });

    // These don't need to be in the state, but are used for rendering
    const placeholderTexts: FieldPlaceholders = {
      name: "iPhone 5s",
      description: "A mobile phone.",
      manufacturer_name: "Apple Inc.",
      manufacturer_country: "AF",
      manufacturer_city: "Kabul",
      manufacturer_street: "Main Street 1",
      manufacturer_zip_code: "1001",
      year_of_construction: "1900",
      family: "Electronics",
      sku: "1337",
      reference_impact_unit: "g",
      pcf_calculation_method: "EN 15804",
    };

    // These don't need to be in the state, but are used for rendering
    const tooltipTexts: FieldTooltips = {
      name: "Full product name (required).",
      description: "Product description.",
      manufacturer_name: "Manufacturer name (required).",
      manufacturer_country: "Country code, e.g. AF.",
      manufacturer_city: "City of manufacturer.",
      manufacturer_street: "Street address of manufacturer.",
      manufacturer_zip_code: "ZIP code of manufacturer.",
      year_of_construction: "Year this product was constructed.",
      family: "Product family or category.",
      sku: "Stock Keeping Unit (required).",
      reference_impact_unit: "Unit for impact reference, e.g. g.",
      pcf_calculation_method: "Calculation method, e.g. EN 15804.",
      is_public: "Is this product publicly listed?",
    };

    // These don't need to be in the state, but are used for rendering
    const fieldTypes: FieldTypes = {
      name: "text",
      description: "text",
      manufacturer_name: "text",
      manufacturer_country: "text",
      manufacturer_city: "text",
      manufacturer_street: "text",
      manufacturer_zip_code: "text",
      year_of_construction: "text",
      family: "text",
      sku: "text",
      reference_impact_unit: "text",
      pcf_calculation_method: "text",
      is_public: "radio",
    };

    // These don't need to be in the state, but are used for rendering
    const fieldTitles: FieldTitles = {
      name: "Product Name",
      description: "Product Description",
      manufacturer_name: "Manufacturer Name",
      manufacturer_country: "Manufacturer Country",
      manufacturer_city: "Manufacturer City",
      manufacturer_street: "Manufacturer Street",
      manufacturer_zip_code: "Manufacturer ZIP Code",
      year_of_construction: "Year of Construction",
      family: "Family",
      sku: "SKU",
      reference_impact_unit: "Reference Impact Unit",
      pcf_calculation_method: "PCF Calculation Method",
      is_public: "Publicly Listed?",
    };

    // These don't need to be in the state, but are used for rendering
    const requiredFields: requiredFields = {
      name: true,
      description: false,
      manufacturer_name: true,
      manufacturer_country: true,
      manufacturer_city: false,
      manufacturer_street: false,
      manufacturer_zip_code: false,
      year_of_construction: true,
      family: false,
      sku: true,
      reference_impact_unit: true,
      pcf_calculation_method: true,
      is_public: true,
    };

    // Generic onChange
    const handleFieldChange = <K extends FieldKey>(name: K, value: FieldValues[K]): void => {
      setFieldValues(d => ({
        ...d,
        [name]: value,
      }));
      // clear previous error for this field, or set error if field is empty
      setFieldErrors(e => ({
        ...e,
        [name]:
          value === "" || value === null || value === undefined ? "Please enter the value" : "",
      }));
      onFieldChange();
    };

    const handleNext = async () => {
      if (await saveTab()) {
        onTabSaved();
      } else {
        onTabSaveError("Failed to save the current tab. Please try again.");
      }
    };

    // POST to server, handle 200 vs 400 responses
    const saveTab = async (): Promise<boolean> => {
      try {
        const res = await fetch(API_URL + `/companies/${company_pk}/products/`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${access_token}`,
          },
          body: JSON.stringify(fieldValues),
        });
        if (res.ok) {
          // save the product id for the next tab
          const data = await res.json();

          setProductId(data.id.toString());

          onTabSaved();

          return true;
        }
        if (res.status === 400) {
          // new payload shape: { type, errors: [ { attr, detail, … }, … ] }
          const payload: {
            type: string;
            errors: Array<{ attr: string; detail: string }>;
          } = await res.json();

          const flat: Partial<FieldErrors> = {};
          payload.errors.forEach(({ attr, detail }) => {
            flat[attr as FieldKey] = detail;
          });

          setFieldErrors(prev => ({ ...prev, ...flat }));
          return false;
        }
        console.error("Unexpected status", res.status);
        return false;
      } catch (err) {
        console.error("Network error", err);
        return false;
      }
    };

    const fieldKeys = Object.keys(fieldValues) as Array<keyof FieldValues>;

    return (
      <div className="space-y-6">
        {fieldKeys.map(fieldKey => {
          const common = {
            name: String(fieldKey),
            label: fieldTitles[fieldKey],
            error: fieldErrors[fieldKey],
          };
          switch (fieldTypes[fieldKey]) {
            case "radio":
              return (
                <RadioField
                  key={fieldKey}
                  {...common}
                  value={fieldValues[fieldKey] as boolean}
                  options={[
                    { label: "Yes", value: true },
                    { label: "No", value: false },
                  ]}
                  onChange={(val: boolean) =>
                    handleFieldChange(fieldKey, val as FieldValues[typeof fieldKey])
                  }
                />
              );

            default:
              return (
                <TextField
                  key={fieldKey}
                  {...common}
                  required={requiredFields[fieldKey]}
                  value={fieldValues[fieldKey] as string}
                  placeholder={placeholderTexts[fieldKey] ?? ""}
                  tooltip={tooltipTexts[fieldKey] ?? ""}
                  onChange={(val: string) =>
                    handleFieldChange(fieldKey, val as FieldValues[typeof fieldKey])
                  }
                />
              );
          }
        })}
      </div>
    );
  }
);

ProductInfo.displayName = "ProductInfo";
export default ProductInfo;
