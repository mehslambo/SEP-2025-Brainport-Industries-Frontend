'use client';

import { useState } from 'react';
import Card from "../../components/ui/Card";
import Button from "../../components/ui/Button";


import ProductInfo from "./tabs/product-info";
import BillOfMaterials from "./tabs/bill-of-materials";
import ProductionEnergy from "./tabs/production-energy";
import UserEnergy from "./tabs/user-energy";
import Transportation from "./tabs/transportation";


export default function TabsPage() {
  const [activeTab, setActiveTab] = useState(0); // State to track the active tab

  // Define the tabs and their content
  const tabs = [
    { label: "Product Information", content: <ProductInfo/> },
    { label: "Bill of Materials", content: <BillOfMaterials/> },
    { label: "Production Energy", content: <ProductionEnergy/> },
    { label: "User Energy", content: <UserEnergy/> },
    { label: "Transportation", content: <Transportation/> }
  ];

  return (
    <div className="py-12 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      <div className="text-center mb-12">
        <h1 className="text-3xl font-extrabold tracking-tight text-gray-900 dark:text-white sm:text-4xl">
          Self-Assessment Tabs
        </h1>
      </div>

      <Card className="max-w-7xl mx-auto">
        {/* Tab Navigation */}
        <div className="flex border-b mb-6">
          {tabs.map((tab, index) => (
            <button
              key={index}
              onClick={() => setActiveTab(index)}
              className={`px-4 py-2 text-sm font-medium ${
                activeTab === index
                  ? "border-b-2 border-green-500 text-green-600"
                  : "text-gray-500 hover:text-gray-700"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Tab Content */}
        <div>{tabs[activeTab].content}</div>
        <div className="flex justify-end mt-6">
        <Button onClick={activeTab ? tabs.length :  => setActiveTab(index)}>  Next  </Button>
        </div>
      </Card>
    </div>
  );
}