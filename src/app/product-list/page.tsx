"use client";

import Card from "../components/ui/Card";
import Button from "../components/ui/Button";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "../context/AuthContext";
import LoadingSkeleton from "../components/ui/LoadingSkeleton";
import ExportModal from "../components/ui/ExportModal";
import { Product } from "@/lib/api/productApi";
import { useRef } from "react";
import { ChevronDown } from "lucide-react";
import ImportErrorCard from "../components/ui/ImportErrorCard";
import * as Helpers from "./helpers";
import AIAdviceModal from "./components/AIAdviceModal";
import DeleteProductModal from "./components/DeleteProductModal";
import ProductTable from "./components/ProductTable";

// Set page title
if (typeof document !== "undefined") {
  document.title = "Products - CarbonInsight";
}

// Component
export default function ProductListPage() {
  const router = useRouter();
  const { isLoading, requireAuth } = useAuth();

  // Require authentication
  requireAuth();

  // State
  const [companyId, setCompanyId] = useState<string | null>(null);
  const [products, setProducts] = useState<Product[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [rowsPerPage, setRowsPerPage] = useState(15);
  const [dataLoading, setDataLoading] = useState(false);
  const [initializing, setInitializing] = useState(true);
  const [error, setError] = useState("");
  const [importErrors, setImportErrors] = useState<{ attr: string; detail: string }[]>([]);
  const [mounted, setMounted] = useState(false);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  // UI modes
  const [editMode, setEditMode] = useState(false); // AI-selection toggle

  // Export
  const [showExportModal, setShowExportModal] = useState(false);
  const [selectedProductForExport, setSelectedProductForExport] = useState<Product | null>(null);

  // Import
  const [importNotice, setImportNotice] = useState<string | null>(null);
  const aasxInputRef = useRef<HTMLInputElement>(null);
  const csvInputRef = useRef<HTMLInputElement>(null);
  const [showImportDropdown, setShowImportDropdown] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  // AI advice flow
  const [pendingProductId, setPendingProductId] = useState<string | null>(null);
  const [pendingProductName, setPendingProductName] = useState<string>("");
  const [aiModalStep, setAiModalStep] = useState<"confirm" | "loading" | "result" | null>(null);
  const [aiAdvice, setAiAdvice] = useState<string | null>(null);
  const [userPromptInput, setUserPromptInput] = useState<string>("");

  // Deletion confirmation state
  const [toDeleteProduct, setToDeleteProduct] = useState<Product | null>(null);
  const [confirmInput, setConfirmInput] = useState("");
  const [isDeleting, setIsDeleting] = useState(false);
  const [deleteSuccess, setDeleteSuccess] = useState(false);
  const [deleteError, setDeleteError] = useState("");

  // Ensure component is mounted
  useEffect(() => {
    setMounted(true);
  }, []);

  // External Click Detection Logic
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setShowImportDropdown(false);
      }
    };

    if (showImportDropdown) {
      document.addEventListener("mousedown", handleClickOutside);
    }

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [showImportDropdown]);

  // --- Per-row AI button click ---
  const handleAIButtonClick = (productId: string) => {
    const product = products.find(p => p.id === productId);
    setPendingProductId(productId);
    setPendingProductName(product?.name ?? "");
    setAiModalStep("confirm");
  };

  // Init
  useEffect(() => {
    if (typeof window === "undefined" || !mounted) return;

    const id = localStorage.getItem("selected_company_id");
    if (!id) {
      router.push("/list-companies");
    } else {
      setCompanyId(id);
    }
    setInitializing(false);
  }, [router, mounted]);

  useEffect(() => {
    if (companyId && mounted) {
      Helpers.fetchProducts({
        companyId,
        onLoadingChange: setDataLoading,
        onError: setError,
        setProducts,
        onAuthError: () => router.push("/login"),
      });
    }
  }, [companyId, mounted]);

  // Debounced search
  useEffect(() => {
    if (!mounted) return;

    const t = setTimeout(() => {
      if (!companyId) return;

      if (searchQuery.length === 0 || searchQuery.length >= 4) {
        Helpers.fetchProducts({
          companyId,
          query: searchQuery,
          onLoadingChange: setDataLoading,
          onError: setError,
          setProducts,
          onAuthError: () => router.push("/login"),
        });
        setCurrentPage(1);
      } else {
        setProducts([]);
      }
    }, 300);

    return () => clearTimeout(t);
  }, [searchQuery, companyId, mounted]);

  // CRUD actions
  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>, type: "aasx" | "csv") => {
    if (e.target.files?.[0]) {
      Helpers.handleFileUpload({
        file: e.target.files[0],
        type,
        router,
        setImportNotice,
        setImportErrors,
        setError,
        setDataLoading,
        setProducts,
      });
    }
  };

  // Opens the "type-to-confirm" modal
  const handleDelete = (id: string) => {
    const prod = products.find(p => p.id === id) ?? null;
    setToDeleteProduct(prod);
    setConfirmInput("");
  };

  const handleEdit = (id: string) => {
    router.push(`/product-list/product?product_id=${id}`);
  };

  // Export workflow with announcement
  const handleExportClick = (product: Product, e: React.MouseEvent) => {
    e.stopPropagation();
    setSelectedProductForExport(product);
    setShowExportModal(true);
  };

  const handleExportModalClose = () => {
    setShowExportModal(false);
    setSelectedProductForExport(null);
  };

  // Row click
  const handleProductClick = (id: string) => {
    if (editMode) {
      const product = products.find(p => p.id === id);
      setPendingProductId(id);
      setPendingProductName(product?.name ?? "");
      setAiModalStep("confirm");
    } else {
      router.push(`/product-list/emissions-tree/?id=${id}`);
    }
  };

  // Pagination & slicing
  const paginatedProducts = products.slice(
    (currentPage - 1) * rowsPerPage,
    currentPage * rowsPerPage
  );

  // Early UI states
  if (isLoading || !mounted) {
    return (
      <div className="py-12 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <LoadingSkeleton />
      </div>
    );
  }

  if (initializing) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-gray-600"></div>
        <span className="ml-4 text-gray-600">Loading company information...</span>
      </div>
    );
  }

  // Render
  return (
    <div className="py-12 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      {/* Header  */}
      <div className="mb-4">
        <h1 className="text-3xl font-bold mb-2">Products</h1>

        {dataLoading && (
          <div className="flex items-center text-sm text-gray-500 mb-2">
            <div className="animate-spin rounded-full h-4 w-4 border-t-2 border-b-2 border-gray-500 mr-2"></div>
            Loading product data...
          </div>
        )}

        <p className="text-gray-500 dark:text-gray-400">
          Manage your products and calculate their carbon footprint
        </p>
      </div>

      {/* Search + Add Product */}
      <div className="mb-4 flex items-center gap-2 relative" ref={dropdownRef}>
        <div className="flex-grow min-h-[44px] max-h-[44px] h-[44px]">
          {" "}
          {/* This is the same height as the button class */}
          <label htmlFor="product-search" className="sr-only">
            Search products by name, SKU, or manufacturer
          </label>
          <input
            id="product-search"
            type="text"
            placeholder="Search by product, SKU or manufacturer name... (At least 4 characters)"
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
            aria-describedby="search-help"
            className="w-full h-full border border-gray-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
          <span id="search-help" className="sr-only">
            Enter at least 4 characters to search
          </span>
        </div>
        {/* Add Product Button */}
        <Button onClick={() => router.push(`/product-list/product`)} className="text-md truncate">
          Add Product
        </Button>
        {/* Upload Dropdown */}
        <Button
          onClick={() => setShowImportDropdown(prev => !prev)}
          className="text-md"
          aria-haspopup="true"
          aria-expanded={showImportDropdown}
          aria-label="Import product data"
        >
          <ChevronDown className="w-4 h-4" />
        </Button>

        <input
          type="file"
          ref={aasxInputRef}
          accept=".aasx,.json,.xml"
          className="hidden"
          onChange={e => handleInputChange(e, "aasx")}
        />

        <input
          type="file"
          ref={csvInputRef}
          accept=".csv,.xlsx"
          className="hidden"
          onChange={e => handleInputChange(e, "csv")}
        />
        {/* Dropdown Menu */}
        {showImportDropdown && (
          <Card className="absolute right-0 top-full z-10 mt-2 w-64 bg-white rounded-md shadow-lg">
            <div className="space-y-2">
              <button
                onClick={() => aasxInputRef.current?.click()}
                className="text-left w-full hover:bg-gray-100 dark:hover:bg-gray-700 rounded"
              >
                Import from AAS AASX/JSON/XML
                <span className="block text-gray-400 text-xs mt-1">Max file size: 25MB</span>
              </button>
              <button
                onClick={() => csvInputRef.current?.click()}
                className="text-left w-full hover:bg-gray-100 dark:hover:bg-gray-700 rounded"
              >
                Import from CSV/XLSX
                <span className="block text-gray-400 text-xs mt-1">Max file size: 25MB</span>
              </button>
              <button
                onClick={() => Helpers.handleTemplateDownload("csv", { setError })}
                className="text-left w-full hover:bg-gray-100 dark:hover:bg-gray-700 rounded"
              >
                Download CSV Template
                <span className="block text-gray-400 text-xs mt-1">
                  Get started with a blank template
                </span>
              </button>
              <button
                onClick={() => Helpers.handleTemplateDownload("xlsx", { setError })}
                className="text-left w-full hover:bg-gray-100 dark:hover:bg-gray-700 rounded"
              >
                Download XLSX Template
                <span className="block text-gray-400 text-xs mt-1">
                  Get started with a blank template
                </span>
              </button>
            </div>
          </Card>
        )}
      </div>

      {/* Success message */}
      {successMessage && (
        <div
          className="mb-4 p-3 bg-green-100 text-green-800 rounded-md"
          role="alert"
          aria-live="polite"
        >
          {successMessage}
        </div>
      )}

      {error && (
        <div
          className="mb-4 p-3 bg-red-100 text-red-800 rounded-md"
          role="alert"
          aria-live="assertive"
        >
          {error}
        </div>
      )}

      {importNotice && (
        <div className="mb-4 p-3 bg-blue-50 border-l-4 border-blue-500 text-sm text-blue-900 rounded-md">
          <p className="font-bold text-blue-700 mb-1">ℹ️ Import Notice</p>
          <p>{importNotice}</p>
        </div>
      )}

      {importErrors.length > 0 && (
        <div className="mb-6 space-y-4">
          {Object.entries(
            importErrors.reduce(
              (acc, err) => {
                const row = err.attr.match(/^(\d+)/)?.[1] ?? "unknown";
                if (!acc[row]) acc[row] = [];
                acc[row].push(err);
                return acc;
              },
              {} as Record<string, { attr: string; detail: string }[]>
            )
          ).map(([row, errors]) => (
            <ImportErrorCard key={row} row={row} errors={errors} />
          ))}
        </div>
      )}

      {/* Table card */}
      <Card className="p-4">
        <ProductTable
          products={products}
          paginatedProducts={paginatedProducts}
          dataLoading={dataLoading}
          error={error}
          currentPage={currentPage}
          rowsPerPage={rowsPerPage}
          editMode={editMode}
          isDeleting={isDeleting}
          searchQuery={searchQuery}
          onProductClick={handleProductClick}
          onExportClick={handleExportClick}
          onAIButtonClick={handleAIButtonClick}
          onEdit={handleEdit}
          onDelete={handleDelete}
          onPageChange={page => setCurrentPage(page)}
          onRowsPerPageChange={rows => {
            setRowsPerPage(rows);
            setCurrentPage(1);
          }}
        />
      </Card>

      {/* Export modal */}
      {showExportModal && selectedProductForExport && companyId && (
        <ExportModal
          isOpen={showExportModal}
          onClose={handleExportModalClose}
          product={selectedProductForExport}
          companyId={companyId}
        />
      )}

      {/* AI modal (confirm → loading → result) */}
      <AIAdviceModal
        isOpen={aiModalStep !== null}
        onClose={() => {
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
        onRequestAdvice={async prompt => {
          if (pendingProductId !== null) {
            await Helpers.handleRequestProductAdvice({
              productId: pendingProductId,
              prompt,
              productName: pendingProductName,
              setAiModalStep,
              setAiAdvice,
              setPendingProductName,
            });
          }
        }}
      />

      {/* Delete Confirmation Modal */}
      <DeleteProductModal
        isOpen={!!toDeleteProduct}
        toDeleteProduct={toDeleteProduct}
        deleteSuccess={deleteSuccess}
        deleteError={deleteError}
        isDeleting={isDeleting}
        setIsDeleting={setIsDeleting}
        setDeleteSuccess={setDeleteSuccess}
        setDeleteError={setDeleteError}
        setToDeleteProduct={setToDeleteProduct}
        setConfirmInput={setConfirmInput}
        onModalClose={() => {
          if (deleteSuccess) {
            // Filter out the deleted product from the products array
            if (toDeleteProduct) {
              setProducts(products.filter(p => p.id !== toDeleteProduct.id));
            }
            // Reset modal states
            setToDeleteProduct(null);
            setDeleteSuccess(false);
            setDeleteError("");
            setConfirmInput("");
          } else {
            setToDeleteProduct(null);
            setConfirmInput("");
            setDeleteError("");
          }
        }}
      />
    </div>
  );
}
