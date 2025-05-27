"use client";

import React, { forwardRef, useImperativeHandle, useState, useEffect } from "react";
import Card from "@/app/components/ui/Card";
import Button from "@/app/components/ui/Button";
import { Info, Trash, Edit, Plus, X, Search, ChevronRight } from "lucide-react";
import { DataPassedToTabs, TabHandle } from "../page";
import { useRouter } from "next/navigation";
import { productApi, Product } from "@/lib/api/productApi";
import { bomApi, LineItem } from "@/lib/api/bomApi";
import { transportEmissionApi, CreateTransportEmission, TransportEmission } from "@/lib/api/transportEmissionApi";
import { OverrideFactor, LifecycleStage } from "@/lib/api/materialEmissionApi";

export type Material = {
  id: string;
  productName: string;
  supplierName: string;
  quantity: number;
  emission_total: number;
};

interface LineItemProduct {
  id: number;
  name: string;
  manufacturer_name?: string;
  emission_total: number;
  // Other fields that might be present
  description?: string;
  sku?: string;
  manufacturer?: string;
}

interface BomLineItem {
  id: number;
  quantity: number;
  line_item_product: LineItemProduct;
  parent_product: number;
}

interface LifecycleStageChoice {
  value: string;
  display_name: string;
}

interface TransportEmissionSchema {
  actions: {
    POST: {
      override_factors?: {
        child?: {
          children?: {
            lifecycle_stage?: {
              choices: LifecycleStageChoice[];
            };
          };
        };
      };
    };
  };
}

interface ReferenceEmissionFactors {
  id: number;
  name: string;
  emission_factors: []
}

const Transportation = forwardRef<TabHandle, DataPassedToTabs>(
  (
    { productId, setProductId, onFieldChange, onTabSaved, onTabSaveError },
    ref
  ): React.ReactElement => {
    const company_pk = localStorage.getItem("selected_company_id");
    const access_token = localStorage.getItem("access_token");
    const [isLoading, setIsLoading] = useState(false);
    const [materials, setMaterials] = useState<Material[]>([]);
    const [transportEmissions, setTransportEmissions] = useState<TransportEmission[]>([]);
    const router = useRouter();
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [distance, setDistance] = useState<number>(0);
    const [weight, setWeight] = useState<number>(0);
    const [referenceEmissionFactors, setReferenceEmissionFactors] = useState<ReferenceEmissionFactors[]>([]);
    const [reference, setReference] = useState<number>(0);
    const [overrideEmissons, setOverrideEmissons] = useState<OverrideFactor[]>([]);
    const [lifecycleStageChoices, setLifecycleStageChoices] = useState<LifecycleStageChoice[]>([]);

    useImperativeHandle(ref, () => ({ saveTab }));

    const saveTab = async (): Promise<boolean> => {
      onTabSaved();
      return true;
    };

    // Fetch all BoM data
    useEffect(() => {
      // Only fetch when we have a valid product ID
      if (productId) {
        fetchBOMItems();
        fetchTransportEmissions();
        fetchLifecycleStageChoices();
        fetchReferences();
      }
    }, [productId]);

    const handleClickToAddEmissions = () => {
      setIsModalOpen(true);
      setDistance(0);
      setWeight(0);
      setReference(0);
      setOverrideEmissons([]);
    };

    const handleAddTransportEmission = async () => {
      try {
        const newEmission: CreateTransportEmission = {
          distance,
          weight,
          reference,
          override_factors: overrideEmissons.length > 0
            ? overrideEmissons.map(o => ({
                id: o.id, 
                lifecycle_stage: o.lifecycle_stage,
                co_2_emission_factor: o.co_2_emission_factor,
              }))
            : [],
        };

        transportEmissionApi.createTransportEmission(
          parseInt(company_pk || "0"),
          parseInt(productId || "0"),
          newEmission
        ).then(async (response) => {
          console.log("New transport emission added:", response);

          setIsModalOpen(false);
          await fetchTransportEmissions();
        });
      } catch (error) {
        // handle error
      }
    };

    const fetchBOMItems = async () => {
      if (!productId) {
        console.log("productId", productId);
      }

      const token = localStorage.getItem("access_token");
      const company_pk = localStorage.getItem("selected_company_id");

      try {
        const response = await fetch(
          `${process.env.NEXT_PUBLIC_API_URL}/companies/${company_pk}/products/${productId}/bom/`,
          {
            headers:
             {
              Authorization: "Bearer " + token,
            },
          }
        );

        if (!response.ok) {
          console.error(`Failed to fetch BoM items: ${response.status}`);
        }

        const data = (await response.json()) as BomLineItem[];
        console.log("BOM items fetched:", data);

        const transformedMaterials: Material[] = data.map((item: BomLineItem) => ({
          id: item.id.toString(),
          productName: item.line_item_product.name,
          supplierName: item.line_item_product.manufacturer_name || "Unknown",
          quantity: item.quantity,
          emission_total: parseFloat(
            (item.line_item_product.emission_total * item.quantity).toFixed(2)
          ),
        }));

        setMaterials(transformedMaterials);
      } catch (error) {
        console.error("Error fetching BoM items:", error);
      }
    };

    const fetchTransportEmissions = async () => {
      if (!productId) {
        console.log("productId", productId);
      }

      const token = localStorage.getItem("access_token");
      const company_pk = localStorage.getItem("selected_company_id");

      try {
        const emissionsResponse = await fetch(
          `${process.env.NEXT_PUBLIC_API_URL}/companies/${company_pk}/products/${productId}/emissions/transport/`,
          {
            headers: {
              Authorization: "Bearer " + token,
            },
          }
        );
        console.log(
          "",
          `${process.env.NEXT_PUBLIC_API_URL}/companies/${company_pk}/products/${productId}/emissions/transport/`
        );

        if (!emissionsResponse.ok) {
          console.error(`Failed to fetch transport emissions: ${emissionsResponse.status}`);
        }

        const emissionsData = (await emissionsResponse.json()) as TransportEmission[];
        console.log("Transport emissions fetched:", emissionsData);
        setTransportEmissions(emissionsData);
      } catch (error) {
        console.error("Error fetching emissions items:", error);
      }
    };
    
    interface LifecycleStageChoice {
      value: string;
      display_name: string;
    }

    interface TransportEmissionSchema {
      actions: {
        POST: {
          override_factors?: {
            child?: {
              children?: {
                lifecycle_stage?: {
                  choices: LifecycleStageChoice[];
                };
              };
            };
          };
        };
      };
    }

    const fetchLifecycleStageChoices = async (): Promise<void> => {
      try {
        const token     = localStorage.getItem("access_token");
        const companyPk = localStorage.getItem("selected_company_id");

        if (!token || !companyPk) {
          router.push("/login");
          return;
        }

        const res = await fetch(
          `${process.env.NEXT_PUBLIC_API_URL}/companies/${companyPk}/products/${productId}/emissions/transport/`,
          {
            method : "OPTIONS",
            headers: {
              Authorization: `Bearer ${token}`,
            },
          },
        );

        if (!res.ok) {
          console.error("Failed to fetch lifecycle stages");
          return;
        }

        const schema = (await res.json()) as TransportEmissionSchema;

        let choices =
          schema?.actions?.POST?.override_factors?.child?.children?.lifecycle_stage
            ?.choices ?? [];

        setLifecycleStageChoices(choices);
      } catch (err) {
        console.error("Error fetching lifecycle stages:", err);
      }
    };

    const fetchReferences = async () => {
      if (!productId) {
        console.log("productId", productId);
      }

      const token = localStorage.getItem("access_token");
      const company_pk = localStorage.getItem("selected_company_id");

      try {
        const referenceResponse = await fetch(
          `${process.env.NEXT_PUBLIC_API_URL}/reference/transport`,
          {
            headers: {
              Authorization: "Bearer " + token,
            },
          }
        );
        console.log(
          "",
          `${process.env.NEXT_PUBLIC_API_URL}/companies/${company_pk}/products/${productId}/emissions/transport/`
        );

        if (!referenceResponse.ok) {
          console.error(`Failed to fetch transport emissions: ${referenceResponse.status}`);
        }

        const referenceData = (await referenceResponse.json()) as ReferenceEmissionFactors[];
        console.log("Transport emissions fetched:", referenceData);
        setReferenceEmissionFactors(referenceData);
      } catch (error) {
        console.error("Error fetching emissions items:", error);
      }
    };

    const handleDelete = async (id: number) => {
      try {
        const token = localStorage.getItem("access_token");
        const company_pk = localStorage.getItem("selected_company_id");

        if (!token || !company_pk) {
          router.push("/login");
          return;
        }

        const response = await fetch(
          `${process.env.NEXT_PUBLIC_API_URL}/companies/${company_pk}/products/${productId}/emissions/transport/${id}/`,
          {
            method: "DELETE",
            headers: {
              Authorization: "Bearer " + token,
            },
          }
        );

        if (!response.ok) {
          console.error("Failed to delete emission");
        }
        
        const updatedEmissions = transportEmissions.filter(
          transportEmission => transportEmission.id !== id
        );
        setTransportEmissions(updatedEmissions);
      } catch (error) {
        console.error("Error deleting transport emission:", error);
      }
    };

    const handleEdit = (id: number) => {

    };

    return (
      <>
        <div>
          <h2 className="text-xl font-semibold mb-4">Transportation emissions</h2>
          <p className="mb-4">Add transportation emissions.</p>
        </div>
        <table className="min-w-full text-sm">
          <thead>
            <tr className="text-left border-b">
              <td className="p-2">Distance</td>
              <td className="p-2">Weight</td>
              <td className="p-2">Emission factor (reference)</td>
              <td className="p-2">Lifecycle stage</td>
              <td className="p-2">Emissions (kg CO2e)</td>
            </tr>
          </thead>
          <tbody>
            {transportEmissions.map((emission, idx) =>
              emission.override_factors && emission.override_factors.length > 0 ? (
                emission.override_factors.map((factor, fIdx) => (
                  <tr
                    key={`${emission.id}-${factor.id}`}
                    className="border-b hover:bg-gray-50 bg-blue-50"
                  >
                    <td className="p-2">{emission.distance}</td>
                    <td className="p-2">{emission.weight}</td>
                    <td className="p-2">{factor.co_2_emission_factor}</td>
                    <td className="p-2">{factor.lifecycle_stage}</td>
                    <td className="p-2">
                      {emission.distance * emission.weight * factor.co_2_emission_factor}
                    </td>
                    <td className="p-2">
                      <div className="flex space-x-2">
                        <button
                          onClick={() => handleEdit(emission.id)}
                          className="p-1 hover:bg-gray-100 rounded-full"
                        >
                          <Edit className="w-4 h-4 text-blue-500" />
                        </button>
                        <button
                          onClick={() => handleDelete(emission.id)}
                          className="p-1 hover:bg-gray-100 rounded-full"
                        >
                          <Trash className="w-4 h-4 text-red-500" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              ) : (
                <tr key={emission.id} className="border-b hover:bg-gray-50">
                  <td className="p-2">{emission.distance}</td>
                  <td className="p-2">{emission.weight}</td>
                  <td className="p-2">{emission.reference}</td>
                  <td className="p-2">Reference</td>
                  <td className="p-2">
                    {emission.distance * emission.weight * emission.reference}
                  </td>
                  <td className="p-2">
                    <div className="flex space-x-2">
                      <button
                        onClick={() => handleEdit(emission.id)}
                        className="p-1 hover:bg-gray-100 rounded-full"
                      >
                        <Edit className="w-4 h-4 text-blue-500" />
                      </button>
                      <button
                        onClick={() => handleDelete(emission.id)}
                        className="p-1 hover:bg-gray-100 rounded-full"
                      >
                        <Trash className="w-4 h-4 text-red-500" />
                      </button>
                    </div>
                  </td>
                </tr>
              )
            )}
            {transportEmissions.length === 0 && (
              <tr>
                <td colSpan={6} className="text-center text-gray-500 py-4">
                  No transport emissions added yet.
                </td>
              </tr>
            )}
          </tbody>
        </table>
        <div className="mt-6">
          <Button
            onClick={handleClickToAddEmissions}
            className="flex items-center gap-2"
            variant="primary"
          >
            <Plus className="w-4 h-4" /> Add an emission
          </Button>
        </div>
        {/* Add Transport Emission Modal */}
        {isModalOpen && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-20">
            <Card className="w-11/12 max-w-2xl">
              <div>
                {/* Header with title and close button */}
                <div className="flex justify-between items-center mb-4">
                  <h3 className="text-lg font-semibold">Enter transport emission details</h3>
                  <button
                    onClick={() => setIsModalOpen(false)}
                    className="p-1 rounded-full hover:bg-gray-100"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>

                {/* Content */}
                {
                  <div className="mb-4">
                    <label className="block text-sm font-medium text-gray-700 mb-1">Distance</label>
                    <div className="relative mb-4">
                      <input
                        type="number"
                        placeholder="100"
                        value={distance}
                        onChange={e => setDistance(parseFloat(e.target.value))}
                        className="w-full p-2 border rounded-lg"
                      />
                    </div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Weight</label>
                    <div className="relative mb-4">
                      <input
                        type="number"
                        placeholder="1"
                        value={weight}
                        onChange={e => setWeight(parseFloat(e.target.value))}
                        className="w-full p-2 border rounded-lg"
                      />
                    </div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Reference emission factor</label>
                    <select
                      className="w-full border px-3 py-2 rounded text-sm leading-tight appearance-none"
                      value={reference}
                      onChange={e => setReference(Number(e.target.value))}
                    >
                      <option value="">Select reference emission factor</option>
                      {referenceEmissionFactors.map(ref => (
                        <option key={ref.id} value={ref.id}>
                          {ref.name}
                        </option>
                      ))}
                    </select>
                    <div className="relative mb-4">
                    <label className="block text-sm font-medium text-gray-700 mb-1 mt-4">
                      Lifecycle stage
                    </label>
                    {/* Render each override input row */}
                    <div className="space-y-2">
                      {overrideEmissons.map((override, index) => (
                        <div key={index} className="flex flex-col md:flex-row gap-2 items-stretch md:items-center">
                          {/* Lifecycle stage select */}
                          <select
                            className="flex-1 border px-3 py-2 rounded text-sm leading-tight appearance-none"
                            value={override.lifecycle_stage}
                            onChange={(e) => {
                              const updated = [...overrideEmissons];
                              updated[index].lifecycle_stage = e.target.value as LifecycleStage;
                              setOverrideEmissons(updated);
                            }}
                          >
                            {lifecycleStageChoices.map(({ value, display_name }) => (
                              <option key={value} value={value}>
                                {display_name}
                              </option>
                            ))}
                          </select>

                          {/* CO2 emission factor input */}
                          <input
                            type="number"
                            step="0.1"
                            placeholder="kg CO2e"
                            className="flex-1 border px-3 py-2 rounded text-sm leading-tight appearance-none"
                            value={override.co_2_emission_factor}
                            onChange={(e) => {
                              const updated = [...overrideEmissons];
                              updated[index].co_2_emission_factor = parseFloat(e.target.value) || 0;
                              setOverrideEmissons(updated);
                            }}
                          />

                          {/* Remove override row */}
                          <button
                            type="button"
                            onClick={() => {
                              const updated = overrideEmissons.filter((_, i) => i !== index);
                              setOverrideEmissons(updated);
                            }}
                            className="text-red-500 hover:text-red-700"
                          >
                            <X className="w-5 h-5" />
                          </button>
                        </div>
                      ))}
                    </div>

                    {/* Add new override */}
                    <div className="mt-2">
                      <Button
                        type="button"
                        variant="primary"
                        className="flex items-center gap-2"
                        onClick={() =>
                          setOverrideEmissons([
                            ...overrideEmissons,
                            { id: 0, lifecycle_stage: lifecycleStageChoices[0]?.value as LifecycleStage, co_2_emission_factor: 0 },
                          ])
                        }
                      >
                        <Plus className="w-4 h-4" /> Add override
                      </Button>
                    </div>
                  </div>              
                  </div>
                }

                {/* Footer with buttons */}
                <div className="flex justify-between mt-6 pt-4 border-t">
                  {
                    <>
                      <Button onClick={() => setIsModalOpen(false)} variant="outline">
                        Cancel
                      </Button>
                      <Button
                        onClick={handleAddTransportEmission}
                        variant="primary"
                        disabled={!distance || !weight || !reference}
                      >
                        Add Emission
                      </Button>
                    </>
                  }
                </div>
              </div>
            </Card>
          </div>
        )}
      </>
    );
  }
);

Transportation.displayName = "Transportation";
export default Transportation;
