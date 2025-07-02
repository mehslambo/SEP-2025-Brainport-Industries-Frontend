import { FC } from "react";
import Card from "../../../components/ui/Card";
import Button from "../../../components/ui/Button";
import { Edit, Trash, FileDown, Sparkles } from "lucide-react";
import { Product } from "@/lib/api/productApi";
import * as Helpers from "../../helpers";

interface ProductDetailsCardProps {
  product: Product;
  isDeleting: boolean;
  onExport: (product: Product, event: React.MouseEvent) => void;
  onAIAdvice: (productId: string, productName: string, event: React.MouseEvent) => void;
  onEdit: (productId: string, event: React.MouseEvent) => void;
  onDelete: (product: Product, event: React.MouseEvent) => void;
}

export const ProductDetailsCard: FC<ProductDetailsCardProps> = ({
  product,
  isDeleting,
  onExport,
  onAIAdvice,
  onEdit,
  onDelete,
}) => {
  return (
    <Card className="mb-6" as="section" aria-labelledby="product-details-heading">
      <div className="flex justify-between items-center mb-4">
        <h2 id="product-details-heading" className="text-xl font-semibold">
          Product Details
        </h2>
      </div>
      <div className="flex flex-col md:flex-row gap-6">
        {/* Two-column detail section for product information */}
        <div className="flex-1 flex flex-col md:flex-row gap-8">
          {/* Left column - basic product information */}
          <div className="flex-1 space-y-2">
            <div>
              <span className="font-semibold">Supplier:</span>
              <span className="ml-1">{product.supplier_name || "—"}</span>
            </div>
            <div>
              <span className="font-semibold">Manufacturer:</span>
              <span className="ml-1">{product.manufacturer_name || "—"}</span>
            </div>
            <div>
              <span className="font-semibold"><abbr title="Stock Keeping Unit">SKU</abbr>:</span>
              <span className="ml-1">{product.sku || "—"}</span>
            </div>
            <div>
              <span className="font-semibold">Public:</span>
              <span className="ml-1">{product.is_public ? "Yes" : "No"}</span>
            </div>
            <div className="md:col-span-2">
              <span className="font-semibold">Description:</span>
              <span className="ml-1">{product.description}</span>
            </div>
          </div>

          {/* Right column - emissions metrics */}
          <div className="flex-1 space-y-2">
            <div>
              <span className="font-semibold">Total emissions:</span>
              <span className="ml-1" aria-label={`${product.emission_total} kilograms CO2 equivalent`}>
                {product.emission_total} kg CO₂-eq
              </span>
            </div>
            <div>
              <span className="font-semibold">Biogenic emissions:</span>
              <span className="ml-1" aria-label={`${product.emission_total_biogenic} kilograms CO2 equivalent biogenic`}>
                {product.emission_total_biogenic} kg CO₂-eq
              </span>
            </div>
            <div>
              <span className="font-semibold">Non-biogenic emissions:</span>
              <span className="ml-1" aria-label={`${product.emission_total_non_biogenic} kilograms CO2 equivalent non-biogenic`}>
                {product.emission_total_non_biogenic} kg CO₂-eq
              </span>
            </div>
          </div>
        </div>

        {/* Action buttons for product operations */}
        <div className="flex flex-row md:flex-col justify-start gap-2 md:min-w-[120px]">
          {/* Export button - allows downloading product data */}
          <Button
            variant="outline"
            size="sm"
            className="flex items-center gap-1 text-xs hover:cursor-pointer w-full"
            onClick={e => onExport(product, e)}
            aria-label={`Export data for ${product.name}`}
          >
            <FileDown className="w-3 h-3" aria-hidden="true" />
            <span>Export</span>
          </Button>

          {/* Ask AI button - triggers AI recommendation flow */}
          <Button
            variant="outline"
            size="sm"
            className="group flex items-center gap-1 text-xs hover:bg-gradient-to-r from-purple-500 to-blue-500 hover:text-white hover:cursor-pointer w-full"
            onClick={e => onAIAdvice(product.id, product?.name ?? "", e)}
            aria-label={`Get AI recommendations for ${product.name}`}
          >
            <Sparkles className="w-3 h-3 text-purple-500 group-hover:text-white" aria-hidden="true" />
            Ask AI
          </Button>

          {/* Edit button - navigates to product edit page */}
          <Button
            size="sm"
            className="flex items-center gap-1 text-xs !bg-blue-500 !border-blue-500 !text-white hover:cursor-pointer w-full"
            onClick={e => onEdit(product.id, e)}
            aria-label={`Edit ${product.name}`}
          >
            <Edit className="w-4 h-4" aria-hidden="true" />
            Edit
          </Button>

          {/* Delete button - initiates product deletion flow */}
          <Button
            size="sm"
            className="flex items-center gap-1 text-xs !bg-red-500 !border-red-500 !text-white hover:cursor-pointer w-full"
            onClick={e => onDelete(product, e)}
            disabled={isDeleting}
            aria-label={`Delete ${product.name}`}
          >
            <Trash className="w-4 h-4" aria-hidden="true" />
            Delete
          </Button>
        </div>
      </div>
    </Card>
  );
};