import { useState, useEffect } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useAuth } from "../../../context/AuthContext";
import { LogItem } from "@/lib/api/auditLogApi";
import { EmissionTrace, Product } from "@/lib/api/productApi";
import { fetchEmissionsTreeData } from "../emissionsTreeService";

export function useEmissionsTreeState() {
  const { isLoading, requireAuth } = useAuth();
  const router = useRouter();
  const searchParams = useSearchParams();
  
  // Core data state
  const [dataLoading, setDataLoading] = useState(true);
  const [error, setError] = useState("");
  const [emissions, setEmissions] = useState<EmissionTrace | null>(null);
  const [product, setProduct] = useState<Product | null>(null);
  const [logItems, setLogItems] = useState<LogItem[]>([]);
  const [companyId, setCompanyId] = useState<string | null>(null);
  
  // Modal states
  const [showExportModal, setShowExportModal] = useState(false);
  const [selectedProductForExport, setSelectedProductForExport] = useState<Product | null>(null);
  const [pendingProductId, setPendingProductId] = useState<string | null>(null);
  const [pendingProductName, setPendingProductName] = useState<string>("");
  const [aiModalStep, setAiModalStep] = useState<"confirm" | "loading" | "result" | null>(null);
  const [aiAdvice, setAiAdvice] = useState<string | null>(null);
  const [userPromptInput, setUserPromptInput] = useState<string>("");
  
  // Delete states
  const [toDeleteProduct, setToDeleteProduct] = useState<Product | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [deleteSuccess, setDeleteSuccess] = useState(false);
  const [deleteError, setDeleteError] = useState("");

  const productId = searchParams.get("id");

  requireAuth();

  useEffect(() => {
    if (!isLoading) {
      fetchEmissionsTreeData({
        searchParams,
        productId,
        setDataLoading,
        setError,
        setCompanyId,
        setEmissions,
        setProduct,
        setLogItems
      });
    }
  }, [isLoading, searchParams, productId]);

  return {
    // Auth state
    isLoading,
    // Core data
    dataLoading,
    error,
    emissions,
    product,
    logItems,
    companyId,
    productId,
    router,
    // Export modal state
    showExportModal,
    setShowExportModal,
    selectedProductForExport,
    setSelectedProductForExport,
    // AI modal state
    pendingProductId,
    setPendingProductId,
    pendingProductName,
    setPendingProductName,
    aiModalStep,
    setAiModalStep,
    aiAdvice,
    setAiAdvice,
    userPromptInput,
    setUserPromptInput,
    // Delete state
    toDeleteProduct,
    setToDeleteProduct,
    isDeleting,
    setIsDeleting,
    deleteSuccess,
    setDeleteSuccess,
    deleteError,
    setDeleteError,
  };
}