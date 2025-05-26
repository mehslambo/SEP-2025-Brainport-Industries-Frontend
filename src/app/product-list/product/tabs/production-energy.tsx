"use client";

import React, { forwardRef, useImperativeHandle, useState, useEffect } from "react";
import { DataPassedToTabs, TabHandle } from "../page";
import { productionEnergyApi, ProductionEnergyEmission, EmissionOverrideFactor } from "@/lib/api/productionEmissionApi";
import Card from "@/app/components/ui/Card";
import Button from "@/app/components/ui/Button";
import { Plus, Trash, Edit, X, AlertCircle } from "lucide-react";

const ProductionEnergy = forwardRef<TabHandle, DataPassedToTabs>(
  ({ productId: productIdString, setProductId, onFieldChange, onTabSaved, onTabSaveError }, ref) => {
    const [emissions, setEmissions] = useState<ProductionEnergyEmission[]>([]);
    const [isLoading, setIsLoading] = useState(false);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
    const [currentEmission, setCurrentEmission] = useState<ProductionEnergyEmission | null>(null);
    const [formData, setFormData] = useState<{
      energy_consumption: string;
      reference: string;
      override_factors: EmissionOverrideFactor[];
    }>({
      energy_consumption: "",
      reference: "",
      override_factors: []
    });
    const [deletingEmissionId, setDeletingEmissionId] = useState<number | null>(null);
    const [isSubmitting, setIsSubmitting] = useState(false);

    const company_pk_string = localStorage.getItem("selected_company_id");
    if (!company_pk_string) {
      console.error("company_pk is null");
      return null;
    }
    const company_pk = parseInt(company_pk_string, 10);

    const productId = () => {
      const id = parseInt(productIdString, 10);
      if (isNaN(id)) {
        throw new Error("productId is not a number");
      }
      return id;
    };

    useImperativeHandle(ref, () => ({ saveTab }));

    // Save tab function which is called from the parent
    const saveTab = async (): Promise<boolean> => {
      onTabSaved();
      return true;
    };

    // Fetch emissions when component mounts
    useEffect(() => {
      if (productIdString) {
        fetchEmissions();
      }
    }, [productIdString]);

    const fetchEmissions = async () => {
      setIsLoading(true);
      try {
        const data = await productionEnergyApi.getAllProductionEmissions(company_pk, productId());
        setEmissions(data);
      } catch (error) {
        console.error("Error fetching emissions:", error);
      } finally {
        setIsLoading(false);
      }
    };

    const handleOpenModal = (emission: ProductionEnergyEmission | null = null) => {
      if (emission) {
        setCurrentEmission(emission);
        setFormData({
          energy_consumption: emission.energy_consumption.toString(),
          reference: emission.reference?.toString() || "",
          override_factors: emission.override_factors || []
        });
      } else {
        setCurrentEmission(null);
        setFormData({
          energy_consumption: "",
          reference: "",
          override_factors: []
        });
      }
      setIsModalOpen(true);
    };

    const handleCloseModal = () => {
      setIsModalOpen(false);
      setCurrentEmission(null);
    };

    const handleSubmit = async () => {
      const energyConsumption = parseFloat(formData.energy_consumption);
      if (isNaN(energyConsumption) || energyConsumption < 0) {
        alert("Please enter a valid energy consumption value (must be 0 or greater)");
        return;
      }

      setIsSubmitting(true);
      try {
        const reference = formData.reference ? parseInt(formData.reference) : null;

        const data = {
          energy_consumption: energyConsumption,
          reference,
          override_factors: formData.override_factors.length > 0 ? formData.override_factors : undefined
        };

        if (currentEmission) {
          // Update existing emission
          await productionEnergyApi.updateProductionEmission(
            company_pk,
            productId(),
            currentEmission.id,
            data
          );
        } else {
          // Create new emission
          await productionEnergyApi.createProductionEmission(company_pk, productId(), data);
        }

        // Refresh the emissions list
        await fetchEmissions();
        setIsModalOpen(false);
        onFieldChange(); // Notify parent component of changes
      } catch (error) {
        console.error("Error saving emission:", error);
        onTabSaveError("Failed to save production energy emission");
      } finally {
        setIsSubmitting(false);
      }
    };

    const handleConfirmDelete = (emissionId: number) => {
      setDeletingEmissionId(emissionId);
      setIsDeleteModalOpen(true);
    };

    const handleDelete = async () => {
      if (deletingEmissionId === null) return;

      try {
        await productionEnergyApi.deleteProductionEmission(company_pk, productId(), deletingEmissionId);
        setEmissions(emissions.filter(emission => emission.id !== deletingEmissionId));
        setIsDeleteModalOpen(false);
        setDeletingEmissionId(null);
        onFieldChange(); // Notify parent component of changes
      } catch (error) {
        console.error("Error deleting emission:", error);
        onTabSaveError("Failed to delete production energy emission");
      }
    };

    // Add an override factor field
    const handleAddOverrideFactor = () => {
      setFormData({
        ...formData,
        override_factors: [...formData.override_factors, { lifecycle_stage: "", co_2_emission_factor: 0 }]
      });
    };

    // Update an override factor
    const handleOverrideFactorChange = (index: number, field: 'name' | 'value', value: string) => {
      const updatedFactors = [...formData.override_factors];
      if (field === 'name') {
        updatedFactors[index].lifecycle_stage = value;
      } else {
        updatedFactors[index].co_2_emission_factor = parseFloat(value);
      }

      setFormData({
        ...formData,
        override_factors: updatedFactors
      });
    };

    // Remove an override factor
    const handleRemoveOverrideFactor = (index: number) => {
      const updatedFactors = [...formData.override_factors];
      updatedFactors.splice(index, 1);
      setFormData({
        ...formData,
        override_factors: updatedFactors
      });
    };

    return (
      <>
        <div>
          <h2 className="text-xl font-semibold mb-4">Production Energy</h2>
          <p className="mb-4">Track energy consumption during manufacturing process.</p>
        </div>

        {/* Emissions list - mobile view */}
        <div className="md:hidden">
          {isLoading ? (
            <div className="text-center py-4">Loading...</div>
          ) : emissions.length === 0 ? (
            <div className="text-center text-gray-500 py-4">No production energy emissions added yet.</div>
          ) : (
            emissions.map((emission) => (
              <div key={emission.id} className="border rounded-lg p-4 mb-4 shadow-sm">
                <div className="flex justify-between items-center mb-2">
                  <h3 className="font-medium">Emission #{emission.id}</h3>
                  <div className="flex space-x-2">
                    <button
                      onClick={() => handleOpenModal(emission)}
                      className="p-1 hover:bg-gray-100 rounded-full"
                    >
                      <Edit className="w-4 h-4 text-blue-500" />
                    </button>
                    <button
                      onClick={() => handleConfirmDelete(emission.id)}
                      className="p-1 hover:bg-gray-100 rounded-full"
                    >
                      <Trash className="w-4 h-4 text-red-500" />
                    </button>
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-2 text-sm">
                  <div className="text-gray-500">Energy Consumption:</div>
                  <div>{emission.energy_consumption} kWh</div>
                  {emission.reference && (
                    <>
                      <div className="text-gray-500">Reference:</div>
                      <div>{emission.reference}</div>
                    </>
                  )}
                  {emission.created_at && (
                    <>
                      <div className="text-gray-500">Created:</div>
                      <div>{new Date(emission.created_at).toLocaleDateString()}</div>
                    </>
                  )}
                </div>
              </div>
            ))
          )}
        </div>

        {/* Emissions list - desktop view */}
        <div className="hidden md:block overflow-x-auto">
          <table className="min-w-full text-sm">
            <thead>
            <tr className="text-left border-b">
              <th className="p-2">ID</th>
              <th className="p-2">Energy Consumption (kWh)</th>
              <th className="p-2">Reference</th>
              <th className="p-2">Created</th>
              <th className="p-2">Actions</th>
            </tr>
            </thead>
            <tbody>
            {isLoading ? (
              <tr>
                <td colSpan={5} className="text-center py-4">
                  Loading...
                </td>
              </tr>
            ) : emissions.length === 0 ? (
              <tr>
                <td colSpan={5} className="text-center text-gray-500 py-4">
                  No production energy emissions added yet.
                </td>
              </tr>
            ) : (
              emissions.map((emission) => (
                <tr key={emission.id} className="border-b hover:bg-gray-50">
                  <td className="p-2">{emission.id}</td>
                  <td className="p-2">{emission.energy_consumption}</td>
                  <td className="p-2">{emission.reference || "—"}</td>
                  <td className="p-2">
                    {emission.created_at
                      ? new Date(emission.created_at).toLocaleDateString()
                      : "—"}
                  </td>
                  <td className="p-2">
                    <div className="flex space-x-2">
                      <button
                        onClick={() => handleOpenModal(emission)}
                        className="p-1 hover:bg-gray-100 rounded-full"
                        aria-label="Edit emission"
                      >
                        <Edit className="w-4 h-4 text-blue-500" />
                      </button>
                      <button
                        onClick={() => handleConfirmDelete(emission.id)}
                        className="p-1 hover:bg-gray-100 rounded-full"
                        aria-label="Delete emission"
                      >
                        <Trash className="w-4 h-4 text-red-500" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            )}
            </tbody>
          </table>
        </div>

        {/* Add Emission button */}
        <div className="mt-6">
          <Button
            onClick={() => handleOpenModal()}
            className="flex items-center gap-2"
            variant="primary"
          >
            <Plus className="w-4 h-4" /> Add Production Energy
          </Button>
        </div>

        {/* Add/Edit Emission Modal */}
        {isModalOpen && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-20">
            <Card className="w-11/12 max-w-lg">
              <div className="flex justify-between items-center mb-4">
                <h3 className="text-lg font-semibold">
                  {currentEmission ? "Edit" : "Add"} Production Energy
                </h3>
                <button
                  onClick={handleCloseModal}
                  className="p-1 rounded-full hover:bg-gray-100"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="space-y-4">
                <div>
                  <label
                    htmlFor="energy_consumption"
                    className="block text-sm font-medium text-gray-700 mb-1"
                  >
                    Energy Consumption (kWh) *
                  </label>
                  <input
                    type="number"
                    id="energy_consumption"
                    min="0"
                    step="0.01"
                    value={formData.energy_consumption}
                    onChange={(e) =>
                      setFormData({ ...formData, energy_consumption: e.target.value })
                    }
                    className="w-full p-2 border rounded-lg"
                    required
                  />
                </div>

                <div>
                  <label
                    htmlFor="reference"
                    className="block text-sm font-medium text-gray-700 mb-1"
                  >
                    Reference (optional)
                  </label>
                  <input
                    type="number"
                    id="reference"
                    value={formData.reference}
                    onChange={(e) =>
                      setFormData({ ...formData, reference: e.target.value })
                    }
                    className="w-full p-2 border rounded-lg"
                  />
                </div>

                <div>
                  <div className="flex justify-between items-center mb-2">
                    <label className="block text-sm font-medium text-gray-700">
                      Override Factors (optional)
                    </label>
                    <button
                      type="button"
                      onClick={handleAddOverrideFactor}
                      className="text-sm text-red hover:text-red-800"
                    >
                      + Add Factor
                    </button>
                  </div>

                  {formData.override_factors.map((factor, index) => (
                    <div key={index} className="flex gap-2 mb-2">
                      <select
                        value={factor.lifecycle_stage}
                        onChange={(e) =>
                          handleOverrideFactorChange(index, "name", e.target.value)
                        }
                        className="flex-1 p-2 border rounded-lg"
                      >
                        <option value="" disabled>Select lifecycle stage</option>
                        <option value="A1">A1 - Raw material supply (and upstream production)</option>
                        <option value="A2">A2 - Cradle-to-gate transport to factory</option>
                        <option value="A3">A3 - Production</option>
                        <option value="A4">A4 - Transport to final destination</option>
                        <option value="A5">A5 - Installation</option>
                        <option value="A1-A3">A1-A3 - Raw material supply and production</option>
                        <option value="A4-A5">A4-A5 - Transport to final destination and installation</option>
                        <option value="B1">B1 - Usage phase</option>
                        <option value="B2">B2 - Maintenance</option>
                        <option value="B3">B3 - Repair</option>
                        <option value="B4">B4 - Replacement</option>
                        <option value="B5">B5 - Update/upgrade, refurbishing</option>
                        <option value="B6">B6 - Operational energy use</option>
                        <option value="B7">B7 - Operational water use</option>
                        <option value="B1-B7">B1-B7 - Entire usage phase</option>
                        <option value="C1">C1 - Reassembly</option>
                        <option value="C2">C2 - Transport to recycler</option>
                        <option value="C3">C3 - Recycling, waste treatment</option>
                        <option value="C4">C4 - Landfill</option>
                        <option value="C1-C4">C1-C4 - Decommissioning</option>
                        <option value="C2-C4">C2-C4 - Transport to recycler and landfill</option>
                        <option value="D">D - Reuse</option>
                        <option value="Other">Other</option>
                      </select>
                      <input
                        type="number"
                        placeholder="Value"
                        value={factor.co_2_emission_factor}
                        onChange={(e) =>
                          handleOverrideFactorChange(index, "value", e.target.value)
                        }
                        className="w-24 p-2 border rounded-lg"
                      />
                      <button
                        type="button"
                        onClick={() => handleRemoveOverrideFactor(index)}
                        className="p-2 text-red-500 hover:bg-red-50 rounded-lg"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>

              <div className="flex justify-end gap-2 mt-6 pt-4 border-t">
                <Button onClick={handleCloseModal} variant="outline">
                  Cancel
                </Button>
                <Button
                  onClick={handleSubmit}
                  variant="primary"
                  disabled={isSubmitting || !formData.energy_consumption}
                >
                  {isSubmitting ? "Saving..." : "Save"}
                </Button>
              </div>
            </Card>
          </div>
        )}

        {/* Delete Confirmation Modal */}
        {isDeleteModalOpen && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-20">
            <Card className="w-11/12 max-w-md">
              <div className="flex items-center gap-3 mb-4 text-red-600">
                <AlertCircle className="w-6 h-6" />
                <h3 className="text-lg font-semibold">Confirm Deletion</h3>
              </div>

              <p className="mb-6">
                Are you sure you want to delete this production energy emission? This action cannot be undone.
              </p>

              <div className="flex justify-end gap-2">
                <Button
                  onClick={() => setIsDeleteModalOpen(false)}
                  variant="outline"
                >
                  Cancel
                </Button>
                <Button onClick={handleDelete} variant="primary">
                  Delete
                </Button>
              </div>
            </Card>
          </div>
        )}
      </>
    );
  }
);

ProductionEnergy.displayName = "ProductionEnergy";
export default ProductionEnergy;