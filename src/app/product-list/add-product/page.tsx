"use client";

import { useState } from "react";
import { Tab, TabGroup, TabList, TabPanel, TabPanels } from "@headlessui/react";
import Card from "../../components/ui/Card";
import Button from "../../components/ui/Button";

import ProductInfo from "./tabs/product-info";
import BillOfMaterials from "./tabs/bill-of-materials";
import ProductionEnergy from "./tabs/production-energy";
import UserEnergy from "./tabs/user-energy";
import Transportation from "./tabs/transportation";

// Function to add a new product
function addNewProductToDB() {
  // Logic to add a new product
  console.log("New product added");
}

export default function TabsPage() {
  const [activeTab, setActiveTab] = useState(0);
  const [validationState, setValidationState] = useState<Record<number, boolean>>({
    0: false, // Product Information
    1: false, // Bill of Materials
    2: false, // Production Energy
    3: false, // User Energy
    4: false, // Transportation
  });
  const [showError, setShowError] = useState(false); // Track error message visibility

  const tabs = [
    {
      label: "Product Information",
      content: <ProductInfo validate={isValid => updateValidation(0, isValid)} />,
    },
    {
      label: "Bill of Materials",
      content: <BillOfMaterials validate={isValid => updateValidation(1, isValid)} />,
    },
    {
      label: "Production Energy",
      content: <ProductionEnergy validate={isValid => updateValidation(2, isValid)} />,
    },
    {
      label: "User Energy",
      content: <UserEnergy validate={isValid => updateValidation(3, isValid)} />,
    },
    {
      label: "Transportation",
      content: <Transportation validate={isValid => updateValidation(4, isValid)} />,
    },
  ];

  const updateValidation = (tabIndex: number, isValid: boolean) => {
    setValidationState(prev => ({
      ...prev,
      [tabIndex]: isValid,
    }));
  };

  const isFormValid = Object.values(validationState).every(isValid => isValid);

  const handleAddProductClick = () => {
    if (!isFormValid) {
      setShowError(true); // Show error message
      return;
    }
    addNewProductToDB();
  };

  return (
    <div className="py-12 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      <div className="text-center mb-12">
        <h1 className="text-3xl font-extrabold tracking-tight text-gray-900 dark:text-white sm:text-4xl">
          New Product
        </h1>
      </div>

      <Card className="max-w-7xl mx-auto">
        <TabGroup selectedIndex={activeTab} onChange={setActiveTab}>
          <TabList className="flex border-b mb-6">
            {tabs.map((tab, index) => (
              <Tab
                key={index}
                className={({ selected }) =>
                  `px-4 py-2 text-sm font-medium outline-none ${
                    selected
                      ? "border-b-2 border-green-500 text-green-600"
                      : "text-gray-500 hover:text-gray-700"
                  }`
                }
              >
                {tab.label}
                {!validationState[index] && (
                  <span className="ml-2 text-red-500">*</span> // Add an error indicator
                )}
              </Tab>
            ))}
          </TabList>
          <TabPanels>
            {tabs.map((tab, index) => (
              <TabPanel key={index}>{tab.content}</TabPanel>
            ))}
          </TabPanels>
        </TabGroup>
        <div className="flex justify-end mt-6">
          <Button
            onClick={() =>
              activeTab === tabs.length - 1 ? addNewProductToDB() : setActiveTab(activeTab + 1)
            }
            disabled={activeTab === tabs.length - 1}
            variant={activeTab === tabs.length - 1 ? "secondary" : "primary"}
            className="mr-4" // Add margin-right to create space between buttons
          >
            {"Next"}
          </Button>
          <Button
            onClick={() => handleAddProductClick()}
            disabled={false}
            variant={isFormValid ? "secondary" : "secondary"}
          >
            {"Add Product"}
          </Button>
        </div>
        {showError && (
          <div className="mt-4 text-red-500 text-sm">
            Please fill in all the required fields before adding the product.
          </div>
        )}
      </Card>
    </div>
  );
}
