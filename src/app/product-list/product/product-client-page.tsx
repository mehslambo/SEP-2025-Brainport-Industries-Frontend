"use client";
import { useState, useEffect } from "react";

import { TabGroup, TabList, Tab, TabPanels, TabPanel } from "@headlessui/react";

import { CircleAlert } from "lucide-react";

import ProductInfo from "./tabs/product-info";
import BillOfMaterials, { Material } from "./tabs/bill-of-materials";
import ProductionEnergy from "./tabs/production-energy";
import UserEnergy from "./tabs/user-energy";
import Transportation from "./tabs/transportation";
import Card from "@/app/components/ui/Card";
import Button from "@/app/components/ui/Button";

// 1) Define each tab’s data shape
interface ProductInfoData {
  name: string;
  description: string;
  manufacturer: string;
  sku: string;
  is_public: boolean;
}
interface BillOfMatData {
  materials: Material[];
  productId: string;
}
interface ProductionEnergyData {
  annualUse: number;
}
interface UserEnergyData {
  dailyUse: number;
}
interface TransportationData {
  distance: number;
  method: string;
}

// 2) Put them together
export interface FormData {
  productInfo: ProductInfoData;
  billOfMaterials: BillOfMatData;
  productionEnergy: ProductionEnergyData;
  userEnergy: UserEnergyData;
  transportation: TransportationData;
}

// 3) TabKey is exactly the keys of FormData
export type TabKey = keyof FormData;

// 4) Errors type → for each tab you get a map fieldName→errorMsg
type TabFieldAttributes = {
  [K in TabKey]: Partial<Record<keyof FormData[K], string>>;
};

export type FormPlaceholders = TabFieldAttributes;
export type FormTooltips = TabFieldAttributes;

type FormFieldTypes = {
  [K in TabKey]: Record<keyof FormData[K], string>;
};

export type FormFieldTitles = FormFieldTypes;
export type FormErrors = FormFieldTypes;

export type requiredFields = {
  [K in TabKey]: Record<keyof FormData[K], boolean>;
};

// 5) Generic props for any tab
export interface StandardTabData<K extends TabKey> {
  data: FormData[K];
  placeholderTexts: FormPlaceholders[K];
  tooltipTexts: FormTooltips[K];
  fieldTypes: FormFieldTypes[K];
  fieldTitles: FormFieldTitles[K];
  requiredFields: requiredFields[K];
  errors: FormErrors[K];
  disabled: boolean;
  onFieldChange: <F extends keyof FormData[K]>(name: F, value: FormData[K][F]) => void;
}

export interface BomTabData {
  materials: Material[];
  setMaterials: (materials: Material[]) => void;
  productId: string;
}

// 1) common fields
interface BaseTabConfig {
  label: string;
  endpoint: string;
  saved: boolean;
  disabled: boolean;
  errorBannerText: string;
}

// 2) billOfMaterials tab
interface BillOfMaterialsTabConfig extends BaseTabConfig {
  key: "billOfMaterials";
  Comp: React.ComponentType<BomTabData>;
}

// 3) every other tab
type OtherKey = Exclude<TabKey, "billOfMaterials">;
interface StandardTabConfig<K extends OtherKey> extends BaseTabConfig {
  key: K;
  Comp: React.ComponentType<StandardTabData<K>>;
}

// 4) union them all
export type TabConfigItem =
  | BillOfMaterialsTabConfig
  | StandardTabConfig<"productInfo">
  | StandardTabConfig<"productionEnergy">
  | StandardTabConfig<"userEnergy">
  | StandardTabConfig<"transportation">;

// interface TabConfigItem {
//   key: TabKey;
//   label: string;
//   Comp: React.ComponentType<any>;
//   endpoint: string;
//   saved: boolean;
//   disabled: boolean;
//   errorBannerText: string;
// }

export enum ViewingMode {
  ADD = "add",
  EDIT = "edit",
  VIEW = "view",
}

// API URL from environment variables with fallback
const URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000/api";
console.log("API URL:", URL);

export default function ProductClientPage({
  viewingMode,
  productId,
  setProductId,
}: {
  viewingMode: ViewingMode;
  productId: string;
  setProductId: (id: string) => void;
}) {
  const company_pk = localStorage.getItem("selected_company_id");
  const access_token = localStorage.getItem("access_token");

  const [activeTab, setActiveTab] = useState(0);
  const [bom, setBom] = useState<Material[]>([]);

  // State for all tabs
  const [formData, setFormData] = useState<FormData>({
    productInfo: { name: "", description: "", manufacturer: "", sku: "", is_public: false },
    billOfMaterials: { materials: [], productId: productId },
    productionEnergy: { annualUse: 0 },
    userEnergy: { dailyUse: 0 },
    transportation: { distance: 0, method: "" },
  });

  // Errors from server: fieldName → error message
  const [formErrors, setFormErrors] = useState<FormErrors>({
    productInfo: {
      name: "Please enter the value",
      description: "",
      manufacturer: "Please enter the value",
      sku: "Please enter the value",
      is_public: "",
    },
    billOfMaterials: { materials: "", productId: "" },
    productionEnergy: { annualUse: "Please enter the value" },
    userEnergy: { dailyUse: "Please enter the value" },
    transportation: { distance: "Please enter the value", method: "Please enter the value" },
  });

  // These don't need to be in the state, but are used for rendering
  const placeholderTexts: FormPlaceholders = {
    productInfo: {
      name: "iPhone 5s",
      description: "A mobile phone.",
      manufacturer: "Apple",
      sku: "1337",
    },
    billOfMaterials: { materials: "", productId: productId },
    productionEnergy: { annualUse: "Please enter the value" },
    userEnergy: { dailyUse: "Please enter the value" },
    transportation: { distance: "Please enter the value", method: "Please enter the value" },
  };

  // These don't need to be in the state, but are used for rendering
  const tooltipTexts: FormTooltips = {
    productInfo: {
      name: "Enter the full name of the product. This field is required.",
      description: "Enter the description of the product.",
      manufacturer: "Enter the full name of the manufacturer. This field is required.",
      sku: "Enter the SKU (Stock Keeping Unit) of the product. This field is required.",
      is_public: "Enter the public status of the product. This field is required.",
    },
    billOfMaterials: { materials: "", productId: "" },
    productionEnergy: { annualUse: "Please enter the value" },
    userEnergy: { dailyUse: "Please enter the value" },
    transportation: { distance: "Please enter the value", method: "Please enter the value" },
  };

  // These don't need to be in the state, but are used for rendering
  const fieldTypes: FormFieldTypes = {
    productInfo: {
      name: "text",
      description: "text",
      manufacturer: "text",
      sku: "text",
      is_public: "radio",
    },
    billOfMaterials: { materials: "", productId: "" },
    productionEnergy: { annualUse: "text" },
    userEnergy: { dailyUse: "text" },
    transportation: { distance: "text", method: "text" },
  };

  // These don't need to be in the state, but are used for rendering
  const fieldTitles: FormFieldTitles = {
    productInfo: {
      name: "Product name",
      description: "Product Description",
      manufacturer: "Manufacturer",
      sku: "SKU",
      is_public: "Publicly listed in company catalog?",
    },
    billOfMaterials: { materials: "", productId: "" },
    productionEnergy: { annualUse: "text" },
    userEnergy: { dailyUse: "text" },
    transportation: { distance: "text", method: "text" },
  };

  // These don't need to be in the state, but are used for rendering
  const requiredFields: requiredFields = {
    productInfo: { name: true, description: false, manufacturer: true, sku: true, is_public: true },
    billOfMaterials: { materials: false, productId: false },
    productionEnergy: { annualUse: true },
    userEnergy: { dailyUse: true },
    transportation: { distance: true, method: true },
  };

  // 1) The ordered array for rendering:
  const [tabConfig, setTabConfig] = useState<TabConfigItem[]>([
    {
      key: "productInfo",
      label: "Product Information",
      Comp: ProductInfo,
      endpoint: `/companies/${company_pk}/products/`,
      saved: false,
      disabled: false, // first tab always enabled
      errorBannerText: "",
    },
    {
      key: "billOfMaterials",
      label: "Bill of Materials",
      Comp: BillOfMaterials,
      endpoint: `/companies/${company_pk}/products/${productId}/bom/`,
      saved: false,
      disabled: false, // disabled until productInfo is saved
      errorBannerText: "",
    },
    {
      key: "productionEnergy",
      label: "Production Energy",
      Comp: ProductionEnergy,
      endpoint: `/companies/${company_pk}/products/${productId}/production_energy/`,
      saved: false,
      disabled: true, // disabled until productInfo is saved
      errorBannerText: "",
    },
    {
      key: "userEnergy",
      label: "User Energy",
      Comp: UserEnergy,
      endpoint: `/companies/${company_pk}/products/${productId}/user_energy/`,
      saved: false,
      disabled: true, // disabled until productInfo is saved
      errorBannerText: "",
    },
    {
      key: "transportation",
      label: "Transportation",
      Comp: Transportation,
      endpoint: `/companies/${company_pk}/products/${productId}/transportation/`,
      saved: false,
      disabled: true, // disabled until productInfo is saved
      errorBannerText: "",
    },
  ]);

  // 2) Build a lookup record from that array:
  const tabLookup: Record<TabKey, (typeof tabConfig)[number]> = Object.fromEntries(
    tabConfig.map(tc => [tc.key, tc])
  ) as Record<TabKey, (typeof tabConfig)[number]>;

  // Generic onChange
  const handleFieldChange = <K extends TabKey, F extends keyof FormData[K]>(
    tabKey: K,
    name: F,
    value: FormData[K][F]
  ): void => {
    setFormData(d => ({
      ...d,
      [tabKey]: { ...d[tabKey], [name]: value },
    }));
    // clear previous error for this field, or set error if field is empty
    setFormErrors(e => ({
      ...e,
      [tabKey]: {
        ...e[tabKey],
        [name]:
          value === "" || value === null || value === undefined ? "Please enter the value" : "",
      },
    }));

    setTabConfig(cfg => cfg.map(t => (t.key === tabKey ? { ...t, saved: false } : t)));
  };

  // POST to server, handle 200 vs 400 responses
  const saveTab = async (tabKey: TabKey): Promise<boolean> => {
    const { endpoint } = tabLookup[tabKey];
    const payload = formData[tabKey];
    try {
      const res = await fetch(URL + endpoint, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${access_token}`,
        },
        body: JSON.stringify(payload),
      });
      if (res.ok) {
        // Update the saved state for this tab
        setTabConfig(cfg => cfg.map(t => (t.key === tabKey ? { ...t, saved: true } : t)));
        // Reset the errors for this tab
        setFormErrors(e => ({
          ...e,
          [tabKey]: Object.fromEntries(
            Object.keys(formData[tabKey]).map(field => [field, ""])
          ) as FormErrors[typeof tabKey],
        }));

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
        setFormErrors(e => ({ ...e, [tabKey]: flat }));
        return false;
      }
      console.error("Unexpected status", res.status);
      return false;
    } catch (err) {
      console.error("Network error", err);
      return false;
    }
  };

  const handleSaveAndNext = async () => {
    setTabConfig(cfg => cfg.map((t, i) => (i == activeTab ? { ...t, errorBannerText: "" } : t)));
    const tabKey = tabConfig[activeTab].key;

    // If it is not Product Info tab, we dont need to save it
    if (tabKey != "productInfo") {
      setTabConfig(cfg => cfg.map(t => (t.key === tabKey ? { ...t, saved: true } : t)));

      setActiveTab(i => Math.min(i + 1, tabConfig.length - 1));
      return;
    }
    //otherwise, we save the current tab
    const ok = await saveTab(tabKey);

    if (!ok) {
      setTabConfig(cfg =>
        cfg.map((t, i) =>
          i == activeTab
            ? { ...t, errorBannerText: "Failed to save the current tab. Please try again." }
            : t
        )
      );
      console.error("Failed to save tab", tabKey);
      return;
    }

    if (activeTab === 0) {
      setTabConfig(config => config.map(tab => ({ ...tab, disabled: false })));
    }

    setActiveTab(i => Math.min(i + 1, tabConfig.length - 1));
  };

  const handleAddProduct = () => {
    if (tabConfig.every(tab => tab.saved)) {
      console.log("All sections saved — final submit");
      // e.g. fetch('/api/products/finalize', …)
    } else {
      setTabConfig(cfg =>
        cfg.map((t, i) =>
          i == activeTab
            ? { ...t, errorBannerText: "Please save all sections before adding a new product." }
            : t
        )
      );
    }
  };

  // Fetch all BoM data
  useEffect(() => {
    // Only fetch when we have a valid product ID and we're viewing the BoM tab
    if (productId && tabConfig[1].key === "billOfMaterials" && !tabConfig[1].disabled) {
      fetchBOMItems();
    }
  }, [productId, tabConfig[1].disabled]);

  const fetchBOMItems = async () => {
    if (!productId) return;

    try {
      const response = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/companies/${company_pk}/products/${productId}/bom/`,
        {
          headers: {
            Authorization: `Bearer ${access_token}`,
          },
        }
      );

      if (!response.ok) {
        throw new Error(`Failed to fetch BoM items: ${response.status}`);
      }

      const data = await response.json();
      console.log("BOM items fetched:", data);

      const transformedMaterials: Material[] = data.map((item: any) => ({
        id: item.id.toString(),
        productName: item.line_item_product.name,
        supplierName: item.line_item_product.manufacturer_name || "Unknown",
        quantity: item.quantity,
        emission_total: item.line_item_product.emission_total * item.quantity,
      }));

      setBom(transformedMaterials);
    } catch (error) {
      console.error("Error fetching BoM items:", error);
    }
  };

  return (
    <div className="py-12 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      <Card>
        <TabGroup selectedIndex={activeTab} onChange={setActiveTab}>
          <TabList className="flex border-b mb-6">
            {tabConfig.map(t => (
              <Tab
                key={t.key}
                disabled={t.disabled}
                className={({ selected }) =>
                  selected
                    ? "border-b-2 border-green-500 text-green-600 px-4 py-2 flex items-center"
                    : "text-gray-500 hover:text-gray-700 px-4 py-2 flex items-center"
                }
              >
                <span className="flex items-center">
                  {t.label}
                  {!t.saved && (
                    <CircleAlert className="ml-2 text-red-500" size={18} aria-label="Unsaved" />
                  )}
                </span>
              </Tab>
            ))}
          </TabList>
          <TabPanels>
            {tabConfig.map(t => {
              switch (t.key) {
                case "billOfMaterials":
                  return (
                    <TabPanel key={t.key}>
                      <t.Comp materials={bom} setMaterials={setBom} productId={productId} />
                    </TabPanel>
                  );
                case "productInfo":
                  return (
                    <TabPanel key={t.key}>
                      <t.Comp
                        data={formData.productInfo}
                        placeholderTexts={placeholderTexts.productInfo}
                        tooltipTexts={tooltipTexts.productInfo}
                        fieldTypes={fieldTypes.productInfo}
                        fieldTitles={fieldTitles.productInfo}
                        requiredFields={requiredFields.productInfo}
                        errors={formErrors.productInfo}
                        disabled={tabConfig[activeTab].disabled}
                        onFieldChange={(name, val) => handleFieldChange("productInfo", name, val)}
                      />
                    </TabPanel>
                  );
                case "productionEnergy":
                  return (
                    <TabPanel key={t.key}>
                      <t.Comp
                        data={formData.productionEnergy}
                        placeholderTexts={placeholderTexts.productionEnergy}
                        tooltipTexts={tooltipTexts.productionEnergy}
                        fieldTypes={fieldTypes.productionEnergy}
                        fieldTitles={fieldTitles.productionEnergy}
                        requiredFields={requiredFields.productionEnergy}
                        errors={formErrors.productionEnergy}
                        disabled={tabConfig[activeTab].disabled}
                        onFieldChange={(name, val) =>
                          handleFieldChange("productionEnergy", name, val)
                        }
                      />
                    </TabPanel>
                  );
                case "userEnergy":
                  return (
                    <TabPanel key={t.key}>
                      <t.Comp
                        data={formData.userEnergy}
                        placeholderTexts={placeholderTexts.userEnergy}
                        tooltipTexts={tooltipTexts.userEnergy}
                        fieldTypes={fieldTypes.userEnergy}
                        fieldTitles={fieldTitles.userEnergy}
                        requiredFields={requiredFields.userEnergy}
                        errors={formErrors.userEnergy}
                        disabled={tabConfig[activeTab].disabled}
                        onFieldChange={(name, val) => handleFieldChange("userEnergy", name, val)}
                      />
                    </TabPanel>
                  );
                case "transportation":
                  return (
                    <TabPanel key={t.key}>
                      <t.Comp
                        data={formData.transportation}
                        placeholderTexts={placeholderTexts.transportation}
                        tooltipTexts={tooltipTexts.transportation}
                        fieldTypes={fieldTypes.transportation}
                        fieldTitles={fieldTitles.transportation}
                        requiredFields={requiredFields.transportation}
                        errors={formErrors.transportation}
                        disabled={tabConfig[activeTab].disabled}
                        onFieldChange={(name, val) =>
                          handleFieldChange("transportation", name, val)
                        }
                      />
                    </TabPanel>
                  );
                default:
                  return null;
              }
            })}
          </TabPanels>
        </TabGroup>

        {tabConfig[activeTab].errorBannerText != "" && (
          <div className="mt-4 text-red-500">{tabConfig[activeTab].errorBannerText}</div>
        )}

        <div className="flex justify-end space-x-4 mt-6">
          <Button
            onClick={handleSaveAndNext}
            disabled={tabConfig[activeTab].saved}
            variant={tabConfig[activeTab].saved ? "outline" : "primary"}
          >
            Save & Next
          </Button>
          <Button
            onClick={handleAddProduct}
            disabled={!tabConfig.every(tab => tab.saved)}
            variant={!tabConfig.every(tab => tab.saved) ? "outline" : "primary"}
          >
            Add Product
          </Button>
        </div>
      </Card>
    </div>
  );
}
