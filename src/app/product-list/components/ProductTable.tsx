import { Trash, Edit, Sparkles, FileDown, Info, Boxes } from "lucide-react";
import Link from "next/link";
import Button from "@/app/components/ui/Button";
import { TableRow } from "@/app/components/ui/tableRow";
import { Product } from "@/lib/api/productApi";

/**
 * Props interface for the ProductTable component
 * @interface ProductTableProps
 * @property {Product[]} products - The full list of products (for pagination and counts)
 * @property {Product[]} paginatedProducts - The products to display on the current page
 * @property {boolean} dataLoading - Whether product data is currently loading
 * @property {string | null} error - Error message, if any
 * @property {number} currentPage - The current page number
 * @property {number} rowsPerPage - Number of rows to display per page
 * @property {boolean} isDeleting - Whether a delete operation is in progress
 * @property {string} searchQuery - The current search query string
 * @property {(id: string) => void} onProductClick - Handler for clicking a product row
 * @property {(product: Product, e: React.MouseEvent) => void} onExportClick - Handler for export button click
 * @property {(id: string) => void} onAIButtonClick - Handler for AI recommendation button click
 * @property {(id: string) => void} onEdit - Handler for edit button click
 * @property {(id: string) => void} onDelete - Handler for delete button click
 * @property {(page: number) => void} onPageChange - Handler for changing the page
 * @property {(rows: number) => void} onRowsPerPageChange - Handler for changing rows per page
 */
interface ProductTableProps {
  products: Product[];
  paginatedProducts: Product[];
  dataLoading: boolean;
  error: string | null;
  currentPage: number;
  rowsPerPage: number;
  isDeleting: boolean;
  searchQuery: string;
  // Event handlers
  onProductClick: (id: string) => void;
  onExportClick: (product: Product, e: React.MouseEvent) => void;
  onAIButtonClick: (id: string) => void;
  onEdit: (id: string) => void;
  onDelete: (id: string) => void;
  onPageChange: (page: number) => void;
  onRowsPerPageChange: (rows: number) => void;
}

/**
 * ProductTable component displays a paginated, searchable, and interactive table of products.
 * It supports desktop/tablet and mobile layouts, and provides actions for exporting, AI recommendations, editing, and deleting products.
 * 
 * Features include:
 * - Responsive design with desktop table and mobile card layouts
 * - Pagination controls with configurable rows per page
 * - Search functionality with minimum character requirements
 * - Loading and error states
 * - Action buttons for each product (export, AI, edit, delete)
 * - Empty states with helpful messaging
 * - Accessibility features with proper ARIA labels
 *
 * @param {ProductTableProps} props - The props for the ProductTable component.
 * @param {Product[]} props.products - The full list of products (for pagination and counts).
 * @param {Product[]} props.paginatedProducts - The products to display on the current page.
 * @param {boolean} props.dataLoading - Whether product data is currently loading.
 * @param {string | null} props.error - Error message, if any.
 * @param {number} props.currentPage - The current page number.
 * @param {number} props.rowsPerPage - Number of rows to display per page.
 * @param {boolean} props.isDeleting - Whether a delete operation is in progress.
 * @param {string} props.searchQuery - The current search query string.
 * @param {(id: string) => void} props.onProductClick - Handler for clicking a product row.
 * @param {(product: Product, e: React.MouseEvent) => void} props.onExportClick - Handler for export button click.
 * @param {(id: string) => void} props.onAIButtonClick - Handler for AI recommendation button click.
 * @param {(id: string) => void} props.onEdit - Handler for edit button click.
 * @param {(id: string) => void} props.onDelete - Handler for delete button click.
 * @param {(page: number) => void} props.onPageChange - Handler for changing the page.
 * @param {(rows: number) => void} props.onRowsPerPageChange - Handler for changing rows per page.
 */
export default function ProductTable({
  products,
  paginatedProducts,
  dataLoading,
  error,
  currentPage,
  rowsPerPage,
  isDeleting,
  searchQuery,
  onProductClick,
  onExportClick,
  onAIButtonClick,
  onEdit,
  onDelete,
  onPageChange,
  onRowsPerPageChange,
}: ProductTableProps) {
  return (
    <>
      {/* Show loading spinner if data is loading */}
      {dataLoading ? (
        <div className="flex justify-center items-center py-8" role="status" aria-live="polite">
          <div
            className="animate-spin rounded-full h-6 w-6 border-t-2 border-b-2 border-gray-400"
            aria-hidden="true"
          ></div>
          <span className="ml-3">Loading products...</span>
        </div>
      ) : error ? (
        // Show error message if error exists
        <p className="text-red-500" role="alert">
          {error}
        </p>
      ) : (
        <>
          {/* Desktop and tablet table */}
          <div className="hidden sm:block overflow-x-auto">
            <table className="min-w-full table-auto text-base" role="table">
              <caption className="sr-only">
                Product list showing {paginatedProducts.length} of {products.length} products
              </caption>
              <thead>
                <tr className="text-left border-b">
                  <th scope="col" className="p-2">
                    Manufacturer
                  </th>
                  <th scope="col" className="p-2">
                    Product name
                  </th>
                  <th scope="col" className="p-2">
                    <abbr title="Stock Keeping Unit">SKU</abbr>
                  </th>
                  <th scope="col" className="p-2">
                    <abbr title="Product Carbon Footprint">PCF</abbr>
                  </th>
                  <th scope="col" className="p-2 text-right">
                    Actions
                  </th>
                </tr>
              </thead>

              <tbody className="text-base">
                {/* Render each product as a table row */}
                {paginatedProducts.map(product => (
                  <TableRow
                    key={product.id}
                    onClick={() => onProductClick(product.id)}
                  >
                    <td className="p-2">{product.manufacturer_name}</td>
                    <td className="p-2">{product.name}</td>
                    <td className="p-2">{product.sku}</td>
                    <td className="p-2 flex items-center gap-1">
                      {product.emission_total} kg
                      <Info className="w-4 h-4 text-gray-400" aria-hidden="true" />
                    </td>
                    <td className="p-2">
                      <div className="flex items-center justify-end gap-2">
                        {/* Export button - allows downloading product data */}
                        <Button
                          variant="outline"
                          size="sm"
                          className="flex items-center gap-1 text-xs hover:cursor-pointer"
                          onClick={e => onExportClick(product, e)}
                          aria-label={`Export data for ${product.name}`}
                        >
                          <FileDown className="w-3 h-3" aria-hidden="true" />
                          <span>Export</span>
                        </Button>

                        {/* Ask AI button - provides AI-powered recommendations */}
                        <Button
                          variant="outline"
                          size="sm"
                          className="group flex items-center gap-1 text-xs hover:bg-gradient-to-r from-purple-500 to-blue-500 hover:text-white hover:cursor-pointer"
                          onClick={e => {
                            e.stopPropagation(); // Prevent row click
                            onAIButtonClick(product.id);
                          }}
                          aria-label={`Get AI recommendations for ${product.name}`}
                        >
                          <Sparkles
                            className="w-3 h-3 text-purple-500 group-hover:text-white"
                            aria-hidden="true"
                          />
                          Ask AI
                        </Button>

                        {/* Edit button - opens product editing interface */}
                        <Button
                          size="sm"
                          className="flex items-center gap-1 text-xs !bg-blue-500 !border-blue-500 !text-white hover:cursor-pointer"
                          onClick={e => {
                            e.stopPropagation(); // Prevent row click
                            onEdit(product.id);
                          }}
                          aria-label={`Edit ${product.name}`}
                        >
                          <Edit className="w-4 h-4" aria-hidden="true" />
                        </Button>

                        {/* Delete button - removes product from the system */}
                        <Button
                          size="sm"
                          className="flex items-center gap-1 text-xs !bg-red-500 !border-red-500 !text-white hover:cursor-pointer"
                          onClick={e => {
                            e.stopPropagation(); // Prevent row click
                            onDelete(product.id);
                          }}
                          disabled={isDeleting}
                          aria-label={`Delete ${product.name}`}
                        >
                          <Trash className="w-4 h-4" aria-hidden="true" />
                        </Button>
                      </div>
                    </td>
                  </TableRow>
                ))}

                {/* Empty state for desktop/tablet */}
                {paginatedProducts.length === 0 && !dataLoading && (
                  <tr>
                    <td colSpan={5} className="text-center py-8">
                      {searchQuery.length > 0 && searchQuery.length < 4 ? (
                        <div className="text-gray-500">
                          Please enter at least 4 characters to search.
                        </div>
                      ) : searchQuery.length >= 4 ? (
                        <div className="text-gray-500">
                          No products found matching "{searchQuery}".
                        </div>
                      ) : (
                        <div className="space-y-4">
                          <Boxes className="mx-auto h-12 w-12 text-gray-400" aria-hidden="true" />
                          <div className="text-gray-500">
                            <p className="text-lg font-medium">No products yet</p>
                            <p className="text-sm mt-1">
                              Start by adding your first product to calculate its carbon footprint.
                            </p>
                          </div>
                          <Link href="/product-list/product">
                            <Button className="mt-4">Add Your First Product</Button>
                          </Link>
                        </div>
                      )}
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          {/* Phone only stacked list */}
          <div className="sm:hidden space-y-4">
            {/* Render each product as a card for mobile */}
            {paginatedProducts.map(product => (
              <div
                key={product.id}
                className="border rounded-md p-4 shadow-sm hover:bg-gray-50 dark:hover:bg-gray-700 cursor-pointer"
                onClick={() => onProductClick(product.id)}
                role="button"
                tabIndex={0}
                onKeyDown={e => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    onProductClick(product.id);
                  }
                }}
                aria-label={`View details for ${product.name}`}
              >
                <div className="mb-2">
                  <span className="font-medium text-gray-900 dark:text-gray-100">
                    {product.name}
                  </span>
                </div>
                <div className="text-sm text-gray-600 dark:text-gray-300 space-y-1">
                  <p>Manufacturer: {product.manufacturer_name}</p>
                  <p><abbr title="Stock Keeping Unit">SKU</abbr>: {product.sku}</p>
                  <p>Method: {product.pcf_calculation_method}</p>
                  <p className="flex items-center gap-1">
                    <abbr title="Product Carbon Footprint">PCF</abbr>: {product.emission_total}
                    <Info className="w-3 h-3 text-gray-400" aria-hidden="true" />
                  </p>
                </div>
                <div className="flex justify-end">
                  <div className="grid grid-cols-2 [@media(min-width:480px)]:grid-cols-4 gap-2 mt-3">
                    {/* Export button for mobile */}
                    <Button
                      variant="outline"
                      size="sm"
                      className="group flex items-center gap-1 text-xs transition-colors
                                                            motion-safe:hover:animate-hue
                                                            motion-safe:active:animate-hue-fast hover:cursor-pointer"
                      onClick={e => onExportClick(product, e)}
                      aria-label={`Export data for ${product.name}`}
                    >
                      <FileDown className="w-3 h-3" aria-hidden="true" />
                      <span>Export</span>
                    </Button>

                    {/* Ask AI button for mobile */}
                    <Button
                      variant="outline"
                      size="sm"
                      className="group flex items-center gap-1 text-xs transition-colors
                                                            motion-safe:hover:animate-hue
                                                            motion-safe:active:animate-hue-fast hover:cursor-pointer"
                      onClick={e => {
                        e.stopPropagation(); // Prevent card click
                        onAIButtonClick(product.id);
                      }}
                      aria-label={`Get AI recommendations for ${product.name}`}
                    >
                      <Sparkles className="w-3 h-3 text-purple-500" aria-hidden="true" />
                      <span>Ask&nbsp;AI</span>
                    </Button>

                    {/* Edit button for mobile */}
                    <Button
                      size="sm"
                      className="flex items-center gap-1 text-xs !bg-blue-500 !border-blue-500 !text-white hover:cursor-pointer"
                      onClick={e => {
                        e.stopPropagation(); // Prevent card click
                        onEdit(product.id);
                      }}
                      aria-label={`Edit ${product.name}`}
                    >
                      <Edit className="w-4 h-4 text-white" />
                    </Button>

                    {/* Delete button for mobile */}
                    <Button
                      size="sm"
                      className="flex items-center gap-1 text-xs !bg-red-500 !border-red-500 !text-white hover:cursor-pointer"
                      onClick={e => {
                        e.stopPropagation(); // Prevent card click
                        onDelete(product.id);
                      }}
                      disabled={isDeleting}
                      aria-label={`Delete ${product.name}`}
                    >
                      <Trash className="w-4 h-4 text-white" />
                    </Button>
                  </div>
                </div>
              </div>
            ))}

            {/* Mobile empty-state */}
            {paginatedProducts.length === 0 && !dataLoading && (
              <div className="text-center py-8">
                {searchQuery.length > 0 && searchQuery.length < 4 ? (
                  <p className="text-gray-500">Please enter at least 4 characters to search.</p>
                ) : searchQuery.length >= 4 ? (
                  <p className="text-gray-500">No products found matching "{searchQuery}".</p>
                ) : (
                  <div className="space-y-4">
                    <Boxes className="mx-auto h-12 w-12 text-gray-400" aria-hidden="true" />
                    <div className="text-gray-500">
                      <p className="text-lg font-medium">No products yet</p>
                      <p className="text-sm mt-1">
                        Start by adding your first product to calculate its carbon footprint.
                      </p>
                    </div>
                    <Link href="/product-list/product">
                      <Button className="mt-4">Add Your First Product</Button>
                    </Link>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Pagination controls, only shown if there are products */}
          {products.length > 0 && (
            <nav
              className="flex justify-between items-center mt-4"
              aria-label="Product list pagination"
            >
              <div className="flex items-center gap-2">
                {/* Previous page button */}
                <Button
                  className="px-2 py-1 rounded hover:bg-gray-100 dark:hover:bg-gray-600 transition-colors"
                  onClick={() => onPageChange(Math.max(1, currentPage - 1))}
                  disabled={currentPage === 1}
                  aria-label="Go to previous page"
                >
                  Previous
                </Button>
                <span className="text-sm" aria-current="page" aria-live="polite">
                  Page {currentPage} of {Math.ceil(products.length / rowsPerPage)}
                </span>
                {/* Next page button */}
                <Button
                  className="px-2 py-1 rounded hover:bg-gray-100 dark:hover:bg-gray-600 transition-colors"
                  onClick={() => onPageChange(currentPage + 1)}
                  disabled={currentPage * rowsPerPage >= products.length}
                  aria-label="Go to next page"
                >
                  Next
                </Button>
              </div>
              <div>
                <label htmlFor="rows-per-page" className="text-sm">
                  Rows per page:
                </label>
                {/* Rows per page selector */}
                <select
                  id="rows-per-page"
                  className="border rounded px-2 py-1 text-sm ml-2 bg-white text-gray-900 dark:bg-gray-800 dark:text-gray-100 dark:border-gray-600 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  value={rowsPerPage}
                  onChange={e => {
                    const newValue = Number(e.target.value);
                    onRowsPerPageChange(newValue);
                    onPageChange(1); // Reset to first page when rows per page changes
                  }}
                  aria-label="Select number of rows per page"
                >
                  <option value={15}>15</option>
                  <option value={30}>30</option>
                  <option value={50}>50</option>
                </select>
              </div>
            </nav>
          )}
        </>
      )}
    </>
  );
}
