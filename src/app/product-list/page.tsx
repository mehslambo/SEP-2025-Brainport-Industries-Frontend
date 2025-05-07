"use client";

// We definitely need this for the register page implementation
import Card from "../components/ui/Card";
import Button from "../components/ui/Button";
import { useState } from "react";
import { Info, ChevronLeft, ChevronRight } from "lucide-react";

type Product = {
  company: string;
  productName: string;
  sku: string;
  status: "Imported" | "Estimated" | "Pending";
  pcfMethod: string;
  pcfValue: string;
};

const sampleData: Product[] = [
  {
    company: "Louis Vuitton",
    productName: "Evan Flores",
    sku: "9177",
    status: "Imported",
    pcfMethod: "LCA",
    pcfValue: "452.85 Kg CO2eq",
  },
  {
    company: "Johnson & Johnson",
    productName: "Arlene Wilson",
    sku: "3064",
    status: "Estimated",
    pcfMethod: "LCA",
    pcfValue: "901.31 Kg CO2eq",
  },
  {
    company: "Starbucks",
    productName: "Jennie Cooper",
    sku: "9195",
    status: "Pending",
    pcfMethod: "ISO ...",
    pcfValue: "641.20 Kg CO2eq",
  },
  {
    company: "The Walt Disney",
    productName: "Philip Steward",
    sku: "3128",
    status: "Estimated",
    pcfMethod: "ISO ...",
    pcfValue: "510.30 Kg CO2eq",
  },
  {
    company: "Mitsubishi",
    productName: "Jorge Black",
    sku: "9982",
    status: "Pending",
    pcfMethod: "LCA",
    pcfValue: "828.90 Kg CO2eq",
  },
  {
    company: "IBM",
    productName: "Gladys Jones",
    sku: "9011",
    status: "Estimated",
    pcfMethod: "LCA",
    pcfValue: "845.59 Kg CO2eq",
  },
];

export default function ProductListPage() {
  const [currentPage, setCurrentPage] = useState(1);
  const rowsPerPage = 15;

  const getStatusColor = (status: string) => {
    switch (status) {
      case "Imported":
        return "bg-green-100 text-green-700";
      case "Estimated":
        return "bg-red-100 text-red-700";
      case "Pending":
        return "bg-yellow-100 text-yellow-700";
      default:
        return "";
    }
  };

  return (
    <div className="py-12 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      <div className="flex justify-between items-center mb-8">
        <h1 className="text-3xl font-bold">Products</h1>
        <Button className="bg-black text-white rounded-full px-4 py-2 text-xl">+</Button>
      </div>

      <Card className="p-4">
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
            {sampleData.slice(0, rowsPerPage).map((product, idx) => (
              <tr key={idx} className="border-b hover:bg-gray-50">
                <td className="p-2">{product.company}</td>
                <td className="p-2">{product.productName}</td>
                <td className="p-2">{product.sku}</td>
                <td className="p-2">
                  <span className={`text-xs font-medium px-2 py-1 rounded ${getStatusColor(product.status)}`}>
                    {product.status}
                  </span>
                </td>
                <td className="p-2">{product.pcfMethod}</td>
                <td className="p-2 flex items-center gap-1">
                  {product.pcfValue}
                  <Info className="w-4 h-4 text-gray-400" />
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        {/* Pagination */}
        <div className="flex justify-between items-center mt-4">
          <div className="flex items-center gap-2">
            <Button
              className="px-2 py-1 rounded hover:bg-gray-100 transition-colors"
              onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
            >
              <ChevronLeft className="w-4 h-4" />
            </Button>
            <span className="text-sm">{currentPage} / 16</span>
            <Button
              className="px-2 py-1 rounded hover:bg-gray-100 transition-colors"
              onClick={() => setCurrentPage((p) => p + 1)}
            >
              <ChevronRight className="w-4 h-4" />
            </Button>
          </div>
          <div>
            <label className="text-sm">Rows per page:</label>{" "}
            <select className="border rounded px-2 py-1 text-sm ml-2">
              <option>15</option>
              <option>30</option>
              <option>50</option>
            </select>
          </div>
        </div>
      </Card>
    </div>
  );
}