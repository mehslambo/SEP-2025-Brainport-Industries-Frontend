import React, { forwardRef, useImperativeHandle, useState } from "react";
import BaseTab from "./base-tab";
import { DataPassedToTabs, TabHandle } from "../product-client-page";
import RadioField from "./components/RadioField";
import TextField from "./components/TextField";

const ProductInfo = forwardRef<TabHandle, DataPassedToTabs>(
  ({ productId, setProductId, onTabSaved, onTabSaveError }, ref) => {

  useImperativeHandle(ref, () => ({ handleNext, saveTab }));

  const company_pk = localStorage.getItem("selected_company_id");
  const access_token = localStorage.getItem("access_token");

  interface FieldValues {
    name: string;
    description: string;
    manufacturer: string;
    sku: string;
    is_public: boolean;
  }

  type FieldKey = keyof FieldValues;


  type FieldErrors = Record<FieldKey, string>;

  type FieldPlaceholders = Partial<Record<FieldKey, string>>;

  type FieldTooltips = FieldPlaceholders

  type FieldTypes = FieldErrors

  type FieldTitles  = FieldErrors

  type requiredFields = Record<FieldKey, boolean>;


  // State for all tabs
  const [fieldValues, setFieldValues] = useState<FieldValues>({
    name: "",
    description: "",
    manufacturer: "",
    sku: "",
    is_public: false,
  });

  // Errors from server: fieldName → error message
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>(
 {
      name: "Please enter the value",
      description: "",
      manufacturer: "Please enter the value",
      sku: "Please enter the value",
      is_public: "",
    },
  );


  // These don't need to be in the state, but are used for rendering
const placeholderTexts: FieldPlaceholders = {
  name: "iPhone 5s",
  description: "A mobile phone.",
  manufacturer: "Apple",
  sku: "1337",
};

  // These don't need to be in the state, but are used for rendering
  const tooltipTexts: FieldTooltips = {
      name: "Enter the full name of the product. This field is required.",
      description: "Enter the description of the product.",
      manufacturer: "Enter the full name of the manufacturer. This field is required.",
      sku: "Enter the SKU (Stock Keeping Unit) of the product. This field is required.",
      is_public: "Enter the public status of the product. This field is required.",
  };

  // These don't need to be in the state, but are used for rendering
  const fieldTypes: FieldTypes = {
      name: "text",
      description: "text",
      manufacturer: "text",
      sku: "text",
      is_public: "radio",
  };

  // These don't need to be in the state, but are used for rendering
  const fieldTitles: FieldTitles = {
      name: "Product name",
      description: "Product Description",
      manufacturer: "Manufacturer",
      sku: "SKU",
      is_public: "Publicly listed in company catalog?",
  };

  // These don't need to be in the state, but are used for rendering
  const requiredFields: requiredFields = {
      name: true,
      description: false,
      manufacturer: true,
      sku: true,
      is_public: true
  };

  // Generic onChange
  const handleFieldChange = <K extends FieldKey>(
    name: K,
    value: FieldValues[K]
  ): void => {
    setFieldValues(d => ({
      ...d,
      [name]: value
    }));
    // clear previous error for this field, or set error if field is empty
    setFieldErrors(e => ({
      ...e,
      [name]: value === "" || value === null || value === undefined ? "Please enter the value" : "",
    }));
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
      const res = await fetch(URL + `/companies/${company_pk}/products/`, {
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

        return true;
      }
      if (res.status === 400) {
        const errs: Record<string, string[]> = await res.json();
        const flat: Record<string, string> = {};
        Object.entries(errs).forEach(([field, msgs]) => {
          flat[field] = msgs.join(" ");
        });
        setFieldErrors(e => ({ ...e, flat }));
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

export default ProductInfo;
