import { FC } from "react";
import ExportModal from "../../../components/ui/ExportModal";
import AIAdviceModal from "../../components/AIAdviceModal";
import DeleteProductModal from "../../components/DeleteProductModal";
import { Product } from "@/lib/api/productApi";
import * as Helpers from "../../helpers";

interface ModalManagerProps {
  // Export modal
  showExportModal: boolean;
  selectedProductForExport: Product | null;
  companyId: string | null;
  setShowExportModal: (show: boolean) => void;
  setSelectedProductForExport: (product: Product | null) => void;
  
  // AI modal
  aiModalStep: "confirm" | "loading" | "result" | null;
  pendingProductName: string;
  aiAdvice: string | null;
  userPromptInput: string;
  setUserPromptInput: (input: string) => void;
  setAiModalStep: (step: "confirm" | "loading" | "result" | null) => void;
  setAiAdvice: (advice: string | null) => void;
  setPendingProductId: (id: string | null) => void;
  pendingProductId: string | null;
  product: Product | null;
  setPendingProductName: (name: string) => void;
  
  // Delete modal
  toDeleteProduct: Product | null;
  deleteSuccess: boolean;
  deleteError: string;
  isDeleting: boolean;
  setIsDeleting: (deleting: boolean) => void;
  setDeleteSuccess: (success: boolean) => void;
  setDeleteError: (error: string) => void;
  setToDeleteProduct: (product: Product | null) => void;
}

export const ModalManager: FC<ModalManagerProps> = ({
  showExportModal,
  selectedProductForExport,
  companyId,
  setShowExportModal,
  setSelectedProductForExport,
  aiModalStep,
  pendingProductName,
  aiAdvice,
  userPromptInput,
  setUserPromptInput,
  setAiModalStep,
  setAiAdvice,
  setPendingProductId,
  pendingProductId,
  product,
  setPendingProductName,
  toDeleteProduct,
  deleteSuccess,
  deleteError,
  isDeleting,
  setIsDeleting,
  setDeleteSuccess,
  setDeleteError,
  setToDeleteProduct,
}) => {
  return (
    <>
      {/* Export modal - conditionally rendered when export is triggered */}
      {showExportModal && selectedProductForExport && companyId && (
        <ExportModal
          isOpen={showExportModal}
          onClose={() => Helpers.closeExportModal({
            setShowExportModal,
            setSelectedProductForExport
          })}
          product={selectedProductForExport}
          companyId={companyId}
        />
      )}

      {/* AI advice modal - handles different steps of AI interaction */}
      <AIAdviceModal
        isOpen={aiModalStep !== null}
        onClose={() => {
          // Reset AI modal state when closing
          setAiModalStep(null);
          setAiAdvice(null);
          setPendingProductId(null);
          setUserPromptInput("");
        }}
        step={aiModalStep}
        productName={pendingProductName}
        aiAdvice={aiAdvice}
        userPromptInput={userPromptInput}
        setUserPromptInput={setUserPromptInput}
        onRequestAdvice={async (prompt) => {
          // Process AI advice request when user confirms
          if (pendingProductId !== null) {
            await Helpers.handleRequestProductAdvice({
              productId: pendingProductId,
              prompt,
              productName: product?.name || "",
              setAiModalStep,
              setAiAdvice,
              setPendingProductName
            });
          }
        }}
      />

      {/* Delete Confirmation Modal - shown when delete is triggered */}
      <DeleteProductModal
        isOpen={!!toDeleteProduct}
        toDeleteProduct={toDeleteProduct}
        deleteSuccess={deleteSuccess}
        deleteError={deleteError}
        displaySuccessModal={true}
        isDeleting={isDeleting}
        setIsDeleting={setIsDeleting}
        setDeleteSuccess={setDeleteSuccess}
        setDeleteError={setDeleteError}
        setToDeleteProduct={setToDeleteProduct}
      />
    </>
  );
};