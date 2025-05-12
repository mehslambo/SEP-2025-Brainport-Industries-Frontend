"use client";

import Card from "../components/ui/Card";
import Button from "../components/ui/Button";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { ChevronLeft, ChevronRight, Info } from "lucide-react";

type Product = {
  company_name: string;
  product_name: string;
  sku: string;
  status: "Imported" | "Estimated" | "Pending" | string;
  pcf_calculation_method: string;
  pcf_value: string;
};

export default function ProductListPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [rowsPerPage, setRowsPerPage] = useState(15);
  const companyPk = 2;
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

  const fetchProducts = async (query = "") => {
    try {
      setLoading(true);
      const token = localStorage.getItem("access_token");
      if (!token) {
        router.push("/login");
        return;
      }

      const searchParam = query.length >= 3 ? `?search=${encodeURIComponent(query)}` : "";
      const url = `https://carboninsight.win.tue.nl/api/companies/${companyPk}/products/${searchParam}`;

      const res = await fetch(url, {
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
      });

      if (!res.ok) throw new Error("Failed to fetch products");

      const data = await res.json();
      const transformed: Product[] = data.map((p: Product) => ({
        company_name: p.company_name ?? "Unknown",
        product_name: p.product_name,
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

  useEffect(() => {
    fetchProducts();
  }, [companyPk]);

  useEffect(() => {
    const delayDebounce = setTimeout(() => {
      if (searchQuery.length === 0 || searchQuery.length >= 4) {
        fetchProducts(searchQuery);
        setCurrentPage(1);
      } else {
        setProducts([]);
      }
    }, 300); // debounce

    return () => clearTimeout(delayDebounce);
  }, [searchQuery]);

  const paginatedProducts = products.slice(
    (currentPage - 1) * rowsPerPage,
    currentPage * rowsPerPage
  );

  return (
    <div className="py-12 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      <div className="flex justify-between items-center mb-4">
        <h1 className="text-3xl font-bold">Products</h1>
        <Button className="bg-black text-white rounded-full px-4 py-2 text-xl">+</Button>
      </div>

      {/* Search Bar */}
      <div className="mb-6">
        <input
          type="text"
          placeholder="Search by product, sku or manufacturer name..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
        />
      </div>

      <Card className="p-4">
        {loading ? (
          <p>Loading products...</p>
        ) : error ? (
          <p className="text-red-500">{error}</p>
        ) : (
          <table className="min-w-full text-sm">
            <thead>
              <tr className="text-left border-b">
                <th className="p-2">Company</th>
                <th className="p-2">Product name</th>
                <th className="p-2">SKU</th>
                <th className="p-2">Status</th>
                <th className="p-2">PCF calculation method</th>
                <th className="p-2">PCF</th>
              </tr>
            </thead>
            <tbody>
              {paginatedProducts.map((product, idx) => (
                <tr key={idx} className="border-b hover:bg-gray-50">
                  <td className="p-2">{product.company_name}</td>
                  <td className="p-2">{product.product_name}</td>
                  <td className="p-2">{product.sku}</td>
                  <td className="p-2">
                    <span
                      className={`text-xs font-medium px-2 py-1 rounded ${getStatusColor(product.status)}`}
                    >
                      {product.status}
                    </span>
                  </td>
                  <td className="p-2">{product.pcf_calculation_method}</td>
                  <td className="p-2 flex items-center gap-1">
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
                  setCurrentPage(1); // Reset to first page on change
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
