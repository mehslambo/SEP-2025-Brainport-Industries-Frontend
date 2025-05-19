'use client';
import { useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { TabGroup, TabList, Tab, TabPanels, TabPanel } from '@headlessui/react';

import { CircleAlert } from 'lucide-react';

import ProductInfo from './tabs/product-info';
import BillOfMaterials, { Material } from './tabs/bill-of-materials';
import ProductionEnergy from './tabs/production-energy';
import UserEnergy from './tabs/user-energy';
import Transportation from './tabs/transportation';
import Card from '@/app/components/ui/Card';
import Button from '@/app/components/ui/Button';

// 1) Define each tab’s data shape
interface ProductInfoData   { name: string, description: string, manufacturer: string, sku: string, is_public: boolean }
interface BillOfMatData     { materials: Material[], product_id: string }
interface ProductionEnergyData { annualUse: number }
interface UserEnergyData    { dailyUse: number }
interface TransportationData { distance: number; method: string }

// 2) Put them together
export interface FormData {
  productInfo:    ProductInfoData
  billOfMaterials:BillOfMatData
  productionEnergy:ProductionEnergyData
  userEnergy:     UserEnergyData
  transportation: TransportationData
}

// 3) TabKey is exactly the keys of FormData
export type TabKey = keyof FormData

// 4) Errors type → for each tab you get a map fieldName→errorMsg
type TabFieldAttributes = {
  [K in TabKey]: Partial<Record<keyof FormData[K], string>>
}

export type FormPlaceholders = TabFieldAttributes;
export type FormTooltips = TabFieldAttributes;

type FormFieldTypes = {
  [K in TabKey]: Record<keyof FormData[K], string>
}

export type FormFieldTitles = FormFieldTypes
export type FormErrors = FormFieldTypes


export type requiredFields = {
  [K in TabKey]: Record<keyof FormData[K], boolean>
}

// 5) Generic props for any tab
export interface TabData<K extends TabKey> {
  data:    FormData[K]
  placeholderTexts: FormPlaceholders[K]
  tooltipTexts:     FormTooltips[K]
  fieldTypes:      FormFieldTypes[K]
  fieldTitles:     FormFieldTitles[K]
  requiredFields:  requiredFields[K]
  errors:  FormErrors[K]
  disabled: boolean
  onFieldChange: <F extends keyof FormData[K]>(name: F, value: FormData[K][F]) => void
}

interface TabConfigItem {
  key:      TabKey
  label:    string
  Comp:     React.ComponentType<any>
  endpoint: string
  saved:    boolean
  disabled: boolean
  errorBannerText: string
}

export enum ViewingMode {
  ADD = 'add',
  EDIT = 'edit',
  VIEW = 'view',
}

const URL = 'https://carboninsight.win.tue.nl';


export default function ProductClientPage() {

  const searchParams = useSearchParams();
  let viewingMode = searchParams.get('mode') as ViewingMode
  let product_id= searchParams.get('product_id') as string;

  const company_pk = localStorage.getItem("selected_company_id");
  const access_token = localStorage.getItem("access_token");

  const [activeTab, setActiveTab] = useState(0);
  const [bom, setBom] = useState<Material[]>([]);

  // State for all tabs
  const [formData, setFormData] = useState<FormData>({
    productInfo:     { name: '', description: '', manufacturer: '', sku: '', is_public: false},
    billOfMaterials: { materials: [], product_id: product_id },
    productionEnergy:{ annualUse:0 },
    userEnergy:      { dailyUse:0 },
    transportation:  { distance:0, method:'' },
  });

  // Errors from server: fieldName → error message
  const [formErrors, setFormErrors] = useState<FormErrors>({
    productInfo:     { name: "Please enter the value", description: '', manufacturer: "Please enter the value", sku: "Please enter the value", is_public: '' },
    billOfMaterials: { materials: "", product_id: "" },
    productionEnergy:{ annualUse: "Please enter the value" },
    userEnergy:      { dailyUse: "Please enter the value" },
    transportation:  { distance: "Please enter the value", method: "Please enter the value" },
  });


  // These don't need to be in the state, but are used for rendering
  const placeholderTexts: FormPlaceholders = {
    productInfo:     { name: "iPhone 5s", description: "A mobile phone.", manufacturer: "Apple", sku: "1337"},
    billOfMaterials: { materials: "", product_id: product_id },
    productionEnergy:{ annualUse: "Please enter the value" },
    userEnergy:      { dailyUse: "Please enter the value" },
    transportation:  { distance: "Please enter the value", method: "Please enter the value" },
  };

    // These don't need to be in the state, but are used for rendering
  const tooltipTexts: FormTooltips = {
    productInfo:     { name: "Enter the full name of the product. This field is required.", description: "Enter the description of the product.", manufacturer: "Enter the full name of the manufacturer. This field is required.", sku: "Enter the SKU (Stock Keeping Unit) of the product. This field is required.", is_public: "Enter the public status of the product. This field is required." },
    billOfMaterials: { materials: "", product_id: "" },
    productionEnergy:{ annualUse: "Please enter the value" },
    userEnergy:      { dailyUse: "Please enter the value" },
    transportation:  { distance: "Please enter the value", method: "Please enter the value" },
  };

  // These don't need to be in the state, but are used for rendering
  const fieldTypes: FormFieldTypes = {
    productInfo:     { name: "text", description: "text", manufacturer: "text", sku: "text", is_public: "radio" },
    billOfMaterials: { materials: "", product_id: "" },
    productionEnergy:{ annualUse: "text" },
    userEnergy:      { dailyUse: "text" },
    transportation:  { distance: "text", method: "text" },
  };

    // These don't need to be in the state, but are used for rendering
  const fieldTitles: FormFieldTitles = {
    productInfo:     { name: "Product name", description: "Product Description", manufacturer: "Manufacturer", sku: "SKU", is_public: "Publicly listed in company catalog?" },
    billOfMaterials: { materials: "", product_id: "" },
    productionEnergy:{ annualUse: "text" },
    userEnergy:      { dailyUse: "text" },
    transportation:  { distance: "text", method: "text" },
  };

      // These don't need to be in the state, but are used for rendering
  const requiredFields: requiredFields = {
    productInfo:     { name: true, description: false, manufacturer: true, sku: true, is_public: true },
    billOfMaterials: { materials: false, product_id: false },
    productionEnergy: { annualUse: true },
    userEnergy:       { dailyUse: true },
    transportation:   { distance: true, method: true },
  };
  
 // 1) The ordered array for rendering:
const [tabConfig, setTabConfig] = useState<TabConfigItem[]>([
    {
      key:      'productInfo',
      label:    'Product Information',
      Comp:     ProductInfo,
      endpoint: `/api/companies/${company_pk}/products/`,
      saved:    false,
      disabled: false,        // first tab always enabled
      errorBannerText: '',
    },
    {
      key:      'billOfMaterials',
      label:    'Bill of Materials',
      Comp:     BillOfMaterials,
      endpoint: `/api/companies/${company_pk}/products/${product_id}/bom/`,
      saved:    false,
      disabled: true,         // disabled until productInfo is saved
      errorBannerText: '',
    },
    {
      key:      'productionEnergy',
      label:    'Production Energy',
      Comp:     ProductionEnergy,
      endpoint: `/api/companies/${company_pk}/products/${product_id}/production_energy/`,
      saved:    false,
      disabled: true,         // disabled until productInfo is saved
      errorBannerText: '',
    },
    {
      key:      'userEnergy',
      label:    'User Energy',
      Comp:     UserEnergy,
      endpoint: `/api/companies/${company_pk}/products/${product_id}/user_energy/`,
      saved:    false,
      disabled: true,         // disabled until productInfo is saved
      errorBannerText: '',
    },
    {
      key:      'transportation',
      label:    'Transportation',
      Comp:     Transportation,
      endpoint: `/api/companies/${company_pk}/products/${product_id}/transportation/`,
      saved:    false,
      disabled: true,         // disabled until productInfo is saved
      errorBannerText: '',
    }

  ]);

    // 2) Build a lookup record from that array:
  const tabLookup: Record<TabKey, typeof tabConfig[number]> =
    Object.fromEntries(tabConfig.map(tc => [tc.key, tc])) as any;

  // Generic onChange
  const handleFieldChange = <K extends TabKey, F extends keyof FormData[K]>(
    tabKey: K,
    name: F,
    value: FormData[K][F]
  ): void => {
    setFormData(d => ({
      ...d,
      [tabKey]: { ...d[tabKey], [name]: value }
    }));
    // clear previous error for this field, or set error if field is empty
    setFormErrors(e => ({
      ...e,
      [tabKey]: { 
      ...e[tabKey], 
      [name]: value === '' || value === null || value === undefined
        ? "Please enter the value"
        : ''
      }
    }));

    setTabConfig(cfg =>
      cfg.map((t, i) =>
        t.key === tabKey
        ? { ...t, saved: false }
        : t
      ))
  };

  // POST to server, handle 200 vs 400 responses
  const saveTab = async (tabKey: TabKey): Promise<boolean> => {
    const { endpoint } = tabLookup[tabKey];
    const payload = formData[tabKey];
    try {
      const res = await fetch(URL + endpoint, {
        method:'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${access_token}`
        },
        body:JSON.stringify(payload)
      });
      if (res.ok) {
        // Update the saved state for this tab
         setTabConfig(cfg =>
          cfg.map((t, i) =>
            t.key === tabKey
            ? { ...t, saved: true }
            : t
          ))
        // Reset the errors for this tab
        setFormErrors(e => ({
          ...e,
          [tabKey]: Object.fromEntries(
            Object.keys(formData[tabKey]).map(field => [field, ''])
          ) as FormErrors[typeof tabKey]
        }));

        // save the product id for the next tab
        res.json().then((data: { id: string }) => { product_id = data.id; });
        return true;
      }
      if (res.status === 400) {
        const errs: Record<string,string[]> = await res.json();
        const flat: Record<string,string> = {};
        Object.entries(errs).forEach(([field,msgs]) => {
          flat[field] = msgs.join(' ');
        });
        setFormErrors(e => ({ ...e, [tabKey]: flat }));
        return false;
      }
      console.error('Unexpected status', res.status);
      return false;
    } catch (err) {
      console.error('Network error', err);
      return false;
    }
  };

  const handleSaveAndNext = async () => {
    setTabConfig(cfg =>
          cfg.map((t, i) =>
            i == activeTab
            ? { ...t, errorBannerText: ''}
            : t
          ))
    const tabKey = tabConfig[activeTab].key;

    // If it is not Product Info tab, we dont need to save it
     if (tabKey != 'productInfo') {
      setTabConfig(cfg =>
          cfg.map((t, i) =>
            t.key === tabKey
            ? { ...t, saved: true }
            : t
          ))

      setActiveTab(i => Math.min(i + 1, tabConfig.length - 1));
      return;
    }
    //otherwise, we save the current tab
    const ok = await saveTab(tabKey);


    if (!ok) {
      setTabConfig(cfg =>
        cfg.map((t, i) =>
          i == activeTab
          ? { ...t, errorBannerText: "Failed to save the current tab. Please try again."}
          : t
        ))
      console.error('Failed to save tab', tabKey);
      return;
    }
    
    if (activeTab === 0) {
      setTabConfig(config =>
        config.map(tab => ({ ...tab, disabled: false }))
      );
    }

    setActiveTab(i => Math.min(i + 1, tabConfig.length - 1));
  };

  const handleAddProduct = () => {
    if (tabConfig.every(tab => tab.saved)) {
      console.log('All sections saved — final submit');
      // e.g. fetch('/api/products/finalize', …)
    } else {
      setTabConfig(cfg =>
        cfg.map((t, i) =>
          i == activeTab
          ? { ...t, errorBannerText: "Please save all sections before adding a new product."}
          : t
        ))
    }
  };

  return (
    <div className="py-12 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      <Card>
        <TabGroup selectedIndex={activeTab} onChange={setActiveTab}>
          <TabList className="flex border-b mb-6">
            {tabConfig.map((t,i) => (
                <Tab
                key={t.key}
                disabled={t.disabled}
                className={({ selected }) =>
                  selected
                  ? 'border-b-2 border-green-500 text-green-600 px-4 py-2 flex items-center'
                  : 'text-gray-500 hover:text-gray-700 px-4 py-2 flex items-center'
                }
                >
                <span className="flex items-center">
                  {t.label}
                  {!t.saved && (
                  <CircleAlert
                    className="ml-2 text-red-500"
                    size={18}
                    aria-label="Unsaved"
                  />
                  )}
                </span>
                </Tab>
            ))}
          </TabList>
          <TabPanels>
            {tabConfig.map((t,i) => {
              const Comp = t.Comp;
              return (
                <TabPanel key={t.key}>
                  {Comp === BillOfMaterials ? (
                    <BillOfMaterials
                      materials={bom}
                      setMaterials={setBom}
                      product_id={product_id}
                    />
                  ) : (
                    <Comp
                      data={formData[t.key]}
                      placeholderTexts={placeholderTexts[t.key]}
                      tooltipTexts={tooltipTexts[t.key]}
                      fieldTypes={fieldTypes[t.key]}
                      fieldTitles={fieldTitles[t.key]}
                      requiredFields={requiredFields[t.key]}
                      errors={formErrors[t.key]}
                      viewingMode={viewingMode}
                      onFieldChange={
                        <F extends keyof FormData[typeof t.key]>(
                          name: F,
                          val: FormData[typeof t.key][F]
                        ) => handleFieldChange(t.key, name, val)
                      }
                    />
                  )}
                </TabPanel>
              );
            })}
          </TabPanels>
        </TabGroup>

        {tabConfig[activeTab].errorBannerText != '' && (
            <div className="mt-4 text-red-500">
              {tabConfig[activeTab].errorBannerText}
            </div>
        )}

        <div className="flex justify-end space-x-4 mt-6">
          <Button onClick={handleSaveAndNext}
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