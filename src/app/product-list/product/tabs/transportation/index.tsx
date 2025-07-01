"use client";

import React, { forwardRef, useImperativeHandle, useState, useEffect } from "react";
import ImportExportDropdown from "@/app/components/ui/ImportExportDropdown";
import { DataPassedToTabs, TabHandle } from "../../page";
import { TransportEmission } from "@/lib/api/transportEmissionApi";
import { LineItem } from "@/lib/api/bomApi";
import { EmissionReference } from "@/lib/api/emissionReferenceApi";
import Button from "@/app/components/ui/Button";
import { Plus, AlertCircle } from "lucide-react";
import {
  Dialog,
  DialogPanel,
  DialogTitle,
} from "@headlessui/react";
import { OurTable } from "@/app/components/ui/OurTable";
import * as apiCalls from "./api-calls";
import * as Helpers from "./helpers";
import { FormData, getTransportColumns } from "./types";
import { LifecycleStageChoice } from "@/lib/api";
import TransportEmissionModal from "./TransportEmissionModal";

const Index = forwardRef<TabHandle, DataPassedToTabs>(
  ({ productId: productIdString, onFieldChange }, ref) => {
    // State
    const [emissions, setEmissions] = useState<TransportEmission[]>([]);
    const [isLoading, setIsLoading] = useState(false);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
    const [currentEmission, setCurrentEmission] = useState<TransportEmission | null>(null);
    const [deletingEmissionId, setDeletingEmissionId] = useState<number | null>(null);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [formData, setFormData] = useState<FormData>({
      distance: "",
      weight: "",
      reference: "",
      override_factors: [],
      line_items: [],
    });
    const [references, setReferences] = useState<EmissionReference[]>([]);
    const [referenceQuery, setReferenceQuery] = useState("");
    const [bomLineItems, setBomLineItems] = useState<LineItem[]>([]);
    const [bomLineItemQuery, setBomLineItemQuery] = useState("");
    const [lifecycleChoices, setLifecycleChoices] = useState<LifecycleStageChoice[]>([]);
    const [showOverridesForEmission, setShowOverridesForEmission] =
      useState<TransportEmission | null>(null);
    const [showBomItemsForEmission, setShowBomItemsForEmission] =
      useState<TransportEmission | null>(null);
    const [showTemplateModal, setShowTemplateModal] = useState(false);

    // Parse productId
    const productId = () => {
      return parseInt(productIdString || "", 10);
    };

    // Company primary key from localStorage
    const companyPkString = localStorage.getItem("selected_company_id");
    if (!companyPkString) {
      console.error("company_pk is null");
      return null;
    }
    const company_pk = parseInt(companyPkString, 10);

    useImperativeHandle(ref, () => ({
      saveTab: async (): Promise<string> => {
        return "";
      },
      updateTab: async (): Promise<string> => {
        return "";
      },
    }));

    // Fetch initial data whenever productId changes
    useEffect(() => {
      if (productIdString) {
        apiCalls.fetchEmissions(setIsLoading, company_pk, productId, setEmissions);
        apiCalls.fetchBomLineItems(company_pk, productId, setBomLineItems);
        apiCalls.fetchLifecycleChoices(company_pk, productId, setLifecycleChoices);
        apiCalls.fetchReferences(setReferences);
      }
    }, [productIdString]);

    // Define columns of table.
    const columns = getTransportColumns(
      references,
      setShowOverridesForEmission,
      setShowBomItemsForEmission,
      setCurrentEmission,
      setFormData,
      company_pk,
      productId,
      setBomLineItems,
      setLifecycleChoices,
      setReferences,
      setIsModalOpen,
      setDeletingEmissionId,
      setIsDeleteModalOpen
    );

    return (
      <>
        {/* Header */}
        <div>
          <h2 className="text-xl font-semibold mb-4">Transportation Emissions</h2>
          <p className="mb-4">Add or manage transportation emissions.</p>
        </div>

        {/* Emission List */}
        {isLoading ? (
          <div className="text-center py-6">Data loading...</div>
        ) : emissions.length === 0 ? (
          <div className="text-center py-6">No transport emissions yet.</div>
        ) : (
          <OurTable
            caption="A table displaying the transport emissions of this product."
            cardTitle="Emission #"
            items={emissions}
            columns={columns}
          />
        )}

        {/* Add Emission Button */}
        <div className="mt-6">
          <Button
            onClick={() =>
              Helpers.handleOpenModal(
                setCurrentEmission,
                setFormData,
                company_pk,
                productId,
                setBomLineItems,
                setLifecycleChoices,
                setReferences,
                setIsModalOpen
              )
            }
            className="flex items-center gap-2"
            variant="primary"
          >
            <Plus className="w-4 h-4" /> Add Transport Emission
          </Button>
          <ImportExportDropdown
            companyId={company_pk}
            productId={productId()}
            section="transport"
            onImportComplete={() =>
              apiCalls.fetchEmissions(setIsLoading, company_pk, productId, setEmissions)
            }
            showTemplateModal={showTemplateModal}
            setShowTemplateModal={setShowTemplateModal}
          />
        </div>
        {showTemplateModal && (
          <div className="fixed inset-0 z-40 flex items-center justify-center bg-black/50">
            <div className="bg-white dark:bg-gray-800 rounded-lg p-6 w-full max-w-md shadow-lg">
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">
                Template File Blocked
              </h3>
              <p className="text-sm text-gray-700 dark:text-gray-300 mb-4">
                Template files cannot be uploaded. Please provide a valid data file instead.
              </p>
              <div className="flex justify-end">
                <button
                  onClick={() => setShowTemplateModal(false)}
                  className="bg-red text-white px-4 py-2 rounded-md hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-red-500"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Add/Edit Emission Modal */}
        <TransportEmissionModal
          isModalOpen={isModalOpen}
          setIsModalOpen={setIsModalOpen}
          currentEmission={currentEmission}
          setCurrentEmission={setCurrentEmission}
          formData={formData}
          setFormData={setFormData}
          isSubmitting={isSubmitting}
          setIsSubmitting={setIsSubmitting}
          references={references}
          referenceQuery={referenceQuery}
          setReferenceQuery={setReferenceQuery}
          bomLineItems={bomLineItems}
          bomLineItemQuery={bomLineItemQuery}
          setBomLineItemQuery={setBomLineItemQuery}
          lifecycleChoices={lifecycleChoices}
          onFieldChange={onFieldChange}
          company_pk={company_pk}
          productId={productId}
          setEmissions={setEmissions}
          setIsLoading={setIsLoading}
        />

        {/* Delete Confirmation Modal */}
        {isDeleteModalOpen && (
          <Dialog
            open={isDeleteModalOpen}
            as="div"
            className="fixed inset-0 z-20 overflow-y-auto"
            onClose={() => setIsDeleteModalOpen(false)}
          >
            <div className="min-h-screen px-4 text-center">
              <div className="fixed inset-0 bg-black/50" />
              <span className="inline-block h-screen align-middle" aria-hidden="true">
                &#8203;
              </span>
              <DialogPanel className="relative inline-block w-full max-w-md p-6 my-8 overflow-hidden text-left align-middle bg-white dark:bg-gray-800 shadow-xl rounded-lg z-30">
                <DialogTitle className="flex items-center gap-3 mb-4 text-red">
                  <AlertCircle className="w-6 h-6" />
                  <span className="text-lg font-semibold">Confirm Deletion</span>
                </DialogTitle>
                <p className="mb-6">
                  Are you sure you want to delete this transport emission? This action cannot be
                  undone.
                </p>
                <div className="flex justify-end gap-2">
                  <Button onClick={() => setIsDeleteModalOpen(false)} variant="outline">
                    Cancel
                  </Button>
                  <Button
                    onClick={() =>
                      apiCalls.handleDelete(
                        deletingEmissionId,
                        company_pk,
                        productId,
                        setEmissions,
                        emissions,
                        setIsDeleteModalOpen,
                        onFieldChange
                      )
                    }
                    variant="primary"
                    className="bg-red hover:bg-red-800 text-white"
                  >
                    Delete
                  </Button>
                </div>
              </DialogPanel>
            </div>
          </Dialog>
        )}

        {/* Overrides Modal */}
        <Dialog
          open={!!showOverridesForEmission}
          as="div"
          className="fixed inset-0 z-20 overflow-y-auto"
          onClose={() => setShowOverridesForEmission(null)}
        >
          <div className="min-h-screen px-4 text-center">
            <div className="fixed inset-0 bg-black/50" />
            <span className="inline-block h-screen align-middle" aria-hidden="true">
              &#8203;
            </span>
            <DialogPanel className="relative inline-block w-full max-w-md p-6 my-8 overflow-hidden text-left align-middle bg-white dark:bg-gray-800 shadow-xl rounded-lg z-30">
              <DialogTitle
                as="h3"
                className="text-lg font-medium leading-6 text-gray-900 dark:text-white"
              >
                Override Factors
              </DialogTitle>
              <div className="mt-4">
                {showOverridesForEmission?.override_factors &&
                showOverridesForEmission.override_factors.length > 0 ? (
                  <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
                    <thead>
                      <tr>
                        <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                          Lifecycle Stage
                        </th>
                        <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                          Biogenic CO₂
                        </th>
                        <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                          Non-Biogenic CO₂
                        </th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
                      {showOverridesForEmission.override_factors.map((factor, idx) => (
                        <tr key={idx}>
                          <td className="px-4 py-2 text-sm text-gray-900 dark:text-white">
                            {lifecycleChoices.find(c => c.value === factor.lifecycle_stage)
                              ?.display_name ?? factor.lifecycle_stage}
                          </td>
                          <td className="px-4 py-2 text-sm text-gray-900 dark:text-white">
                            {factor.co_2_emission_factor_biogenic}
                          </td>
                          <td className="px-4 py-2 text-sm text-gray-900 dark:text-white">
                            {factor.co_2_emission_factor_non_biogenic}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                ) : (
                  <p className="text-gray-500 dark:text-gray-300">No overrides found.</p>
                )}
              </div>
              <div className="mt-6">
                <Button
                  onClick={() => setShowOverridesForEmission(null)}
                  variant="primary"
                  className="w-full"
                >
                  Close
                </Button>
              </div>
            </DialogPanel>
          </div>
        </Dialog>

        {/* BOM Items Modal */}
        <Dialog
          open={!!showBomItemsForEmission}
          as="div"
          className="fixed inset-0 z-20 overflow-y-auto"
          onClose={() => setShowBomItemsForEmission(null)}
        >
          <div className="min-h-screen px-4 text-center">
            <div className="fixed inset-0 bg-black/50" />
            <span className="inline-block h-screen align-middle" aria-hidden="true">
              &#8203;
            </span>
            <DialogPanel className="relative inline-block w-full max-w-md p-6 my-8 overflow-hidden text-left align-middle bg-white dark:bg-gray-800 shadow-xl rounded-lg z-30">
              <DialogTitle
                as="h3"
                className="text-lg font-medium leading-6 text-gray-900 dark:text-white"
              >
                Associated BOM Items
              </DialogTitle>
              <div className="mt-4">
                {showBomItemsForEmission?.line_items && bomLineItems.length > 0 ? (
                  <div className="overflow-y-auto max-h-96">
                    <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
                      <thead>
                        <tr>
                          <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                            ID
                          </th>
                          <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                            Product Name
                          </th>
                          <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                            Quantity
                          </th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
                        {showBomItemsForEmission.line_items.map(itemId => {
                          const item = bomLineItems.find(i => i.id === itemId);
                          return (
                            <tr key={itemId}>
                              <td className="px-4 py-2 text-sm text-gray-900 dark:text-white">
                                {itemId}
                              </td>
                              <td className="px-4 py-2 text-sm text-gray-900 dark:text-white">
                                {item ? item.line_item_product.name : "Unknown Item"}
                              </td>
                              <td className="px-4 py-2 text-sm text-gray-900 dark:text-white">
                                {item ? item.quantity : "-"}
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                ) : (
                  <p className="text-gray-500 dark:text-gray-300">No BOM items found.</p>
                )}
              </div>
              <div className="mt-6">
                <Button
                  onClick={() => setShowBomItemsForEmission(null)}
                  variant="primary"
                  className="w-full"
                >
                  Close
                </Button>
              </div>
            </DialogPanel>
          </div>
        </Dialog>
      </>
    );
  }
);

Index.displayName = "Transportation";
export default Index;
