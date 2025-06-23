import { translateImportError } from "@/utils/translateImportError";

/**
 * Handles the product deletion process including state management
 */
export const confirmDelete = async ({
  toDeleteProduct,
  setIsDeleting,
  setDeleteSuccess,
  setDeleteError,
  onDeleteSuccess,
  router,
}: {
  toDeleteProduct: any;
  onDeleteSuccess?: () => void;
  setIsDeleting: (isDeleting: boolean) => void;
  setDeleteSuccess: (isSuccess: boolean) => void;
  setDeleteError: (error: string) => void;
  router: any;
}) => {
  if (!toDeleteProduct) return;

  setIsDeleting(true);

  try {
    const token = typeof window !== "undefined" ? localStorage.getItem("access_token") : null;
    const company_pk =
      typeof window !== "undefined" ? localStorage.getItem("selected_company_id") : null;

    if (!token || !company_pk) {
      router.push("/login");
      return;
    }

    const res = await fetch(
      `${process.env.NEXT_PUBLIC_API_URL}/companies/${company_pk}/products/${toDeleteProduct.id}/`,
      { method: "DELETE", headers: { Authorization: `Bearer ${token}` } }
    );

    if (!res.ok) {
      const errData = await res.json().catch(() => null);
      throw new Error(errData?.detail || "Failed to delete product");
    }

    // Show success message
    setDeleteSuccess(true);

    // Call the success callback after deletion is confirmed
    if (onDeleteSuccess) onDeleteSuccess();

    // Redirect after a short delay
    setTimeout(() => {
      router.push("/product-list");
    }, 2000);
  } catch (e) {
    console.error("Error deleting product:", e);
    setDeleteError("Failed to delete product. Please try again.");
    setIsDeleting(false);
  }
};

/**
 * Handles AI product advice requests including state management
 */
export const handleRequestProductAdvice = async ({
  productId,
  prompt,
  productName,
  setAiModalStep,
  setAiAdvice,
  setPendingProductName,
}: {
  productId: string;
  prompt: string;
  productName: string;
  setAiModalStep: (step: "confirm" | "loading" | "result" | null) => void;
  setAiAdvice: (advice: string | null) => void;
  setPendingProductName: (name: string) => void;
}) => {
  const API_URL = process.env.NEXT_PUBLIC_API_URL;
  const token = typeof window !== "undefined" ? localStorage.getItem("access_token") : null;
  const company =
    typeof window !== "undefined" ? localStorage.getItem("selected_company_id") : null;

  if (!API_URL || !token || !company) return;

  try {
    setAiModalStep("loading");

    const res = await fetch(`${API_URL}/companies/${company}/products/${productId}/ai/`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        product_id: productId,
        user_prompt: prompt,
      }),
    });

    const data = await res.json();

    setAiAdvice(data.response);
    setPendingProductName(productName ?? "this product");
    setAiModalStep("result");
  } catch (err) {
    console.error("Failed to request AI advice", err);
    setAiModalStep(null);
    setAiAdvice(null);
  }
};

/**
 * Handles initiating the export workflow
 */
export const handleProductExport = ({
  product,
  event,
  setSelectedProductForExport,
  setShowExportModal,
}: {
  product: any;
  event: React.MouseEvent;
  setSelectedProductForExport: (product: any) => void;
  setShowExportModal: (show: boolean) => void;
}) => {
  event.stopPropagation();
  setSelectedProductForExport(product);
  setShowExportModal(true);
};

/**
 * Handles closing the export modal
 */
export const closeExportModal = ({
  setShowExportModal,
  setSelectedProductForExport,
}: {
  setShowExportModal: (show: boolean) => void;
  setSelectedProductForExport: (product: any | null) => void;
}) => {
  setShowExportModal(false);
  setSelectedProductForExport(null);
};

/**
 * Sets up the AI advisor modal state
 */
export const initiateAIAdvice = ({
  productId,
  productName,
  setPendingProductId,
  setPendingProductName,
  setAiModalStep,
}: {
  productId: string;
  productName: string;
  setPendingProductId: (id: string | null) => void;
  setPendingProductName: (name: string) => void;
  setAiModalStep: (step: "confirm" | "loading" | "result" | null) => void;
}) => {
  setPendingProductId(productId);
  setPendingProductName(productName);
  setAiModalStep("confirm");
};

/**
 * Navigates to the product edit page
 */
export const navigateToProductEdit = ({ id, router }: { id: string; router: any }) => {
  router.push(`/product-list/product?product_id=${id}`);
};

/**
 * Prepares the product deletion workflow
 */
export const setupProductDeletion = ({
  product,
  setToDeleteProduct
}: {
  product: any;
  setToDeleteProduct: (product: any) => void;
}) => {
  setToDeleteProduct(product);
};

/**
 * Downloads a product import template in the specified format
 */
export const handleTemplateDownload = async (
  format: "csv" | "xlsx",
  options: {
    apiBaseUrl?: string;
    setError?: (message: string) => void;
    liveRegionId?: string;
  } = {}
): Promise<void> => {
  const {
    apiBaseUrl = process.env.NEXT_PUBLIC_API_URL || "",
    setError,
    liveRegionId = "status-announcements",
  } = options;

  try {
    const companyId = localStorage.getItem("selected_company_id");
    const token = localStorage.getItem("access_token");

    if (!companyId || !token) {
      const errorMsg = "Company ID or authentication token not found.";
      if (setError) setError(errorMsg);
      return;
    }

    // Create a live region announcement for screen readers
    const liveRegion = document.getElementById(liveRegionId);
    if (liveRegion) {
      liveRegion.textContent = `Downloading ${format.toUpperCase()} template...`;
    }

    // Construct the API URL
    const url = `${apiBaseUrl}/companies/${companyId}/products/export/${format}/?template=true`;

    // Make the request
    const response = await fetch(url, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });

    if (!response.ok) {
      throw new Error(`Failed to download template: ${response.statusText}`);
    }

    // Get the blob and create an object URL
    const blob = await response.blob();
    const objectUrl = URL.createObjectURL(blob);

    // Create a download link and trigger it
    const link = document.createElement("a");
    link.href = objectUrl;

    // Get filename from Content-Disposition header or use default
    const contentDisposition = response.headers.get("Content-Disposition");
    const fileName = contentDisposition
      ? contentDisposition.split("filename=")[1].replace(/"/g, "")
      : `product_template.${format}`;

    link.download = fileName;
    document.body.appendChild(link);
    link.click();

    // Clean up
    document.body.removeChild(link);
    URL.revokeObjectURL(objectUrl);

    if (liveRegion) {
      liveRegion.textContent = `${format.toUpperCase()} template downloaded successfully`;
    }
  } catch (err) {
    console.error("Error downloading template:", err);
    const errorMsg = err instanceof Error ? err.message : "Failed to download template";
    if (setError) setError(errorMsg);
  }
};

/**
 * Fetches products with accessibility announcements and error handling
 */
export const fetchProducts = async (options: {
  companyId?: string | null;
  query?: string;
  apiBaseUrl?: string;
  onLoadingChange?: (isLoading: boolean) => void;
  onError?: (message: string) => void;
  setProducts?: (products: any[]) => void;
  onAuthError?: () => void;
  statusRegionId?: string;
  errorRegionId?: string;
}): Promise<any[]> => {
  const {
    companyId = localStorage.getItem("selected_company_id"),
    query = "",
    apiBaseUrl = process.env.NEXT_PUBLIC_API_URL || "",
    onLoadingChange,
    onError,
    setProducts,
    onAuthError,
    statusRegionId = "status-announcements",
    errorRegionId = "error-announcements",
  } = options;

  if (!companyId) {
    if (onError) onError("Company ID not found");
    return [];
  }

  try {
    if (onLoadingChange) onLoadingChange(true);

    // Announce loading status
    const liveRegion = document.getElementById(statusRegionId);
    if (liveRegion) {
      liveRegion.textContent = "Loading products...";
    }

    // Get auth token
    const token = typeof window !== "undefined" ? localStorage.getItem("access_token") : null;
    if (!token) {
      if (onAuthError) onAuthError();
      return [];
    }

    // Build the API URL with search parameter
    const searchParam = query.length >= 4 ? `?search=${encodeURIComponent(query)}` : "";
    const url = `${apiBaseUrl}/companies/${companyId}/products${searchParam}`;

    // Make the request
    const res = await fetch(url, {
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
    });

    // Handle errors
    if (!res.ok) throw new Error("Failed to fetch products");

    // Parse response
    const data = await res.json();

    // Update state if callback provided
    if (setProducts) setProducts(data);

    // Announce completion
    if (liveRegion) {
      liveRegion.textContent = `${data.length} products loaded`;
    }

    // Return the data
    return data;
  } catch (err: unknown) {
    const errorMessage = err instanceof Error ? err.message : "Something went wrong";

    // Update error state if callback provided
    if (onError) onError(errorMessage);

    // Announce error via ARIA live region
    const urgentRegion = document.getElementById(errorRegionId);
    if (urgentRegion) {
      urgentRegion.textContent = "Error loading products";
    }

    return [];
  } finally {
    if (onLoadingChange) onLoadingChange(false);
  }
};

export const handleFileUpload = async ({
  file,
  type,
  router,
  setImportNotice,
  setImportErrors,
  setError,
  setDataLoading,
  setProducts,
}: {
  file: File;
  type: "aasx" | "csv";
  router: any;
  setImportNotice: (notice: string | null) => void;
  setImportErrors: (errors: { attr: string; detail: string }[]) => void;
  setError: (error: string) => void;
  setDataLoading: (loading: boolean) => void;
  setProducts: (products: any[]) => void;
}) => {
  const token = localStorage.getItem("access_token");
  const companyId = localStorage.getItem("selected_company_id");
  if (!token || !companyId) return;

  const extension = file.name.split(".").pop()?.toLowerCase();
  if (!extension || !["aasx", "json", "xml", "csv", "xlsx"].includes(extension)) {
    alert("Unsupported file type.");
    return;
  }

  if (file.size > 25 * 1024 * 1024) {
    alert("File size exceeds 25MB limit.");
    return;
  }

  const formData = new FormData();
  formData.append("file", file);

  // Empty file check
  if (["csv", "json", "xml", "aasx"].includes(extension)) {
    const rawText = await file.text();
    const cleaned = rawText.replace(/\s+/g, "");
    if (cleaned.length === 0) {
      setImportNotice("The uploaded file appears to be empty. Nothing was imported.");
      return;
    }

    if (extension === "csv") {
      const nonEmptyLines = rawText
        .split("\n")
        .map(line => line.trim())
        .filter(line => line.length > 0);
      if (nonEmptyLines.length <= 1) {
        setImportNotice(
          "The uploaded file was empty or contained only headers. Nothing was imported."
        );
        return;
      }
    }
  } else if (extension === "xlsx") {
    if (file.size < 500) {
      setImportNotice("The uploaded XLSX file appears to be empty or invalid.");
      return;
    }
  }

  let endpoint = "";
  let redirectPath = "";

  if (["aasx", "json", "xml"].includes(extension)) {
    if (extension === "aasx") {
      endpoint = `/companies/${companyId}/products/import/aas_aasx/`;
    } else if (extension === "json") {
      endpoint = `/companies/${companyId}/products/import/aas_json/`;
    } else if (extension === "xml") {
      endpoint = `/companies/${companyId}/products/import/aas_xml/`;
    }
    redirectPath = "/product-list/product";
  } else {
    endpoint = `/companies/${companyId}/products/import/tabular/`;
    redirectPath = "/product-list/emissions-tree";
  }

  try {
    const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}${endpoint}`, {
      method: "POST",
      headers: { Authorization: `Bearer ${token}` },
      body: formData,
    });

    if (!res.ok) {
      const contentType = res.headers.get("Content-Type");

      if (contentType?.includes("application/json")) {
        const err = await res.json().catch(() => null);

        if (err?.errors && Array.isArray(err.errors)) {
          const isValidationError = err.type === "validation_error";

          if (isValidationError) {
            setImportErrors(err.errors);
          } else {
            setError(err.detail || "Upload failed due to an unknown issue.");
          }
        } else {
          const fallbackMessage =
            typeof err?.detail === "string" && err.detail.trim().length > 0
              ? err.detail
              : "Unexpected error occurred while uploading.";
          setError(fallbackMessage);
        }
      } else {
        // fallback: HTML error (e.g., 500, 403)
        const rawText = await res.text();
        const titleMatch = rawText.match(/<title>(.*?)<\/title>/i);
        const title = titleMatch?.[1] ?? "Unexpected server error";
        setError(`Import failed: ${title}`);
      }

      return;
    }

    if (["aasx", "json", "xml"].includes(extension)) {
      const data = await res.json();
      const productId = data?.id;
      if (productId) {
        router.push(`/product-list/emissions-tree?id=${productId}&cid=${companyId}`);
      } else {
        alert("Missing product ID in response.");
      }
    } else {
      const data = await res.json();

      if (Array.isArray(data) && data.length === 1 && data[0]?.id) {
        const productId = data[0].id;
        router.push(`/product-list/emissions-tree?id=${productId}&cid=${companyId}`);
      } else {
        const importedCount = Array.isArray(data) ? data.length : 0;

        const rawMsg = `Successfully imported ${importedCount} product(s). Any duplicates were skipped.`;
        const userFriendlyMsg = translateImportError(rawMsg);

        setImportNotice(userFriendlyMsg);
        setImportErrors([]);
        await fetchProducts({
          companyId,
          onLoadingChange: setDataLoading,
          onError: setError,
          setProducts,
          onAuthError: () => router.push("/login"),
        });
      }
    }
  } catch (err) {
    console.error("Upload failed:", err);
    alert("Unexpected upload error.");
  }
};
