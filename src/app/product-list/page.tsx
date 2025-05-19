"use client";

import Card from "../components/ui/Card";
import Button from "../components/ui/Button";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { ChevronLeft, ChevronRight, Info } from "lucide-react";
import Link from "next/link";
import { ViewingMode } from "./product/product-client-page";



type Product = {
  manufacturer: string;
  name: string;
  sku: string;
  status: "Imported" | "Estimated" | "Pending" | string;
  pcf_calculation_method: string;
  pcf_value: string;
};

export default function ProductListPage() {
  const [companyId, setCompanyId] = useState<string | null>(null);
  const [products, setProducts] = useState<Product[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [loading, setLoading] = useState(false);
  const [initializing, setInitializing] = useState(true); // for localStorage check
  const [error, setError] = useState("");
  const [rowsPerPage, setRowsPerPage] = useState(15);
  const router = useRouter();

  const getStatusColor = (status: string) => {
    switch (status) {
      case "Imported":
        return "bg-green-100 text-green-700";
      case "Estimated":
        return "bg-red-100 text-red-700";
      case "Pending":
        return "bg-yellow-100 text-yellow-700";
      default:
        return "bg-gray-100 text-gray-600";
    }
  };

  // Load company ID from localStorage (client-only)
  useEffect(() => {
    if (typeof window !== "undefined") {
      const id = localStorage.getItem("selected_company_id");
      if (!id) {
        router.push("/list-companies");
      } else {
        setCompanyId(id);
      }
      setInitializing(false);
    }
  }, [router]);

  // Fetch products from API
  const fetchProducts = async (query = "") => {
    if (!companyId) return;

    try {
      setLoading(true);
      setError("");

      const token = localStorage.getItem("access_token");
      if (!token) {
        router.push("/login");
        return;
      }

      const searchParam = query.length >= 4 ? `?search=${encodeURIComponent(query)}` : "";
      const url = `https://carboninsight.win.tue.nl/api/companies/${companyId}/products${searchParam}`;

      const res = await fetch(url, {
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
      });

      if (!res.ok) throw new Error("Failed to fetch products");

      const data = await res.json();

      const transformed: Product[] = data.map((p: Product) => ({
        manufacturer: p.manufacturer ?? "Unknown",
        name: p.name,
        sku: p.sku,
        status: p.status,
        pcf_calculation_method: p.pcf_calculation_method,
        pcf_value: p.pcf_value,
      }));

      setProducts(transformed);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setLoading(false);
    }
  };

  // Trigger fetch on companyId init
  useEffect(() => {
    if (companyId) fetchProducts();
  }, [companyId]);

  // Trigger fetch on search
  useEffect(() => {
    const delayDebounce = setTimeout(() => {
      if (!companyId) return;

      if (searchQuery.length === 0 || searchQuery.length >= 4) {
        fetchProducts(searchQuery);
        setCurrentPage(1);
      } else {
        setProducts([]);
      }
    }, 300);

    return () => clearTimeout(delayDebounce);
  }, [searchQuery]);

  const paginatedProducts = products.slice(
    (currentPage - 1) * rowsPerPage,
    currentPage * rowsPerPage
  );

  // Show loading state while checking for company ID
  if (initializing) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-gray-600"></div>
        <span className="ml-4 text-gray-600">Loading company information...</span>
      </div>
    );
  }

  return (
    <div className="py-12 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      <div className="flex justify-between items-center mb-4">
        <h1 className="text-3xl font-bold">Products</h1>
        <Link href={`/product-list/product?mode=${ViewingMode.ADD}`}>
        <Button
          className="bg-black text-white rounded-full px-4 py-2 text-xl"
          //onClick={() => router.push(`/product-list/product/${ViewingMode.ADD}/new`)}
        >
          +
        </Button>
        </Link>
      </div>

      {/* Search Bar */}
      <div className="mb-6">
        <input
          type="text"
          placeholder="Search by product, SKU or manufacturer name..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
        />
      </div>

      <Card className="p-4">
        {loading ? (
          <div className="flex justify-center items-center py-8">
            <div className="animate-spin rounded-full h-6 w-6 border-t-2 border-b-2 border-gray-400"></div>
            <span className="ml-3 text-gray-500">Loading products...</span>
          </div>
        ) : error ? (
          <p className="text-red-500">{error}</p>
        ) : (
          <table className="min-w-full table-auto text-xl">
            <thead>
              <tr className="text-left border-b">
                <th className="py-3 px-6 font-medium text-left">Company</th>
                <th className="py-3 px-6 font-medium text-left">Product name</th>
                <th className="py-3 px-6 font-medium text-left">SKU</th>
                <th className="py-3 px-6 font-medium text-left">Status</th>
                <th className="py-3 px-6 font-medium text-left">PCF calculation method</th>
                <th className="py-3 px-6 font-medium text-left">PCF</th>
              </tr>
            </thead>
            <tbody className="text-xl">
              {paginatedProducts.map((product, idx) => (
                <tr key={idx} className="border-b hover:bg-gray-50">
                  <td className="p-2">{product.manufacturer}</td>
                  <td className="p-2">{product.name}</td>
                  <td className="p-2">{product.sku}</td>
                  <td className="p-2">
                    <span
                      className={`text-xs font-medium px-2 py-1 rounded ${getStatusColor(product.status)}`}
                    >
                      {product.status}
                    </span>
                  </td>
                  <td className="p-2">{product.pcf_calculation_method}</td>
                  <td className="py-3 px-6 whitespace-nowrap text-left">
                    {product.pcf_value}
                    <Info className="w-4 h-4 text-gray-400" />
                  </td>
                </tr>
              ))}
              {paginatedProducts.length === 0 && !loading && (
                <tr>
                  <td colSpan={6} className="text-center text-gray-500 py-4">
                    {searchQuery.length < 4 && searchQuery.length > 0
                      ? "Please enter at least 4 characters to search."
                      : "No products found."}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        )}

        {/* Pagination */}
        {!loading && products.length > 0 && (
          <div className="flex justify-between items-center mt-4">
            <div className="flex items-center gap-2">
              <Button
                className="px-2 py-1 rounded hover:bg-gray-100 transition-colors"
                onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                disabled={currentPage === 1}
              >
                <ChevronLeft className="w-4 h-4" />
              </Button>
              <span className="text-sm">
                {currentPage} / {Math.ceil(products.length / rowsPerPage)}
              </span>
              <Button
                className="px-2 py-1 rounded hover:bg-gray-100 transition-colors"
                onClick={() => setCurrentPage((p) => p + 1)}
                disabled={currentPage * rowsPerPage >= products.length}
              >
                <ChevronRight className="w-4 h-4" />
              </Button>
            </div>
            <div>
              <label className="text-sm">Rows per page:</label>{" "}
              <select
                className="border rounded px-2 py-1 text-sm ml-2"
                value={rowsPerPage}
                onChange={(e) => {
                  setRowsPerPage(Number(e.target.value));
                  setCurrentPage(1);
                }}
              >
                <option value={15}>15</option>
                <option value={30}>30</option>
                <option value={50}>50</option>
              </select>
            </div>
          </div>
        )}
      </Card>
    </div>
  );
}
