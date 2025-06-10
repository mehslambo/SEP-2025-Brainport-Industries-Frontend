import { bomApi } from "@/lib/api/bomApi";
import { companyApi, Company } from "@/lib/api/companyApi";
import { productApi, Product } from "@/lib/api/productApi";
import { Material } from "@/app/product-list/product/tabs/bill-of-materials/index";

// ── Fetch companies for step 1 ──────────────────────────────
export const fetchCompanies = async (
  setIsLoading: (a: boolean) => void,
  setCompanies: (a: Company[]) => void,
  search = ""
) => {
  setIsLoading(true);
  try {
    const searchParam = search.length >= 4 ? `?search=${encodeURIComponent(search)}` : "";

    const data = await companyApi.searchAllCompanies(searchParam);
    setCompanies(data);
  } catch (error) {
    console.error("Error fetching companies:", error);
    setCompanies([]);
  } finally {
    setIsLoading(false);
  }
};

// ── Fetch products for selected company ─────────────────────
export const fetchProducts = async (
  setIsLoading: (a: boolean) => void,
  setProducts: (a: Product[]) => void,
  companyId: string,
  search = ""
) => {
  if (!companyId) return;
  setIsLoading(true);
  try {
    const searchParam = search.length >= 4 ? `?search=${encodeURIComponent(search)}` : "";

    const data = await productApi.searchProducts(companyId, searchParam);
    setProducts(data);
  } catch (error) {
    console.error("Error fetching products:", error);
    setProducts([]);
  } finally {
    setIsLoading(false);
  }
};

// ── Update quantity for a material ─────────────────────────
export const handleUpdateQuantity = async (
  newQuantity: string,
  editingMaterial: Material,
  company_pk: number,
  productId: () => number,
  materials: Material[],
  setMaterials: (a: Material[]) => void,
  setIsEditModalOpen: (a: boolean) => void,
  setEditingMaterial: (a: Material | null) => void,
  onFieldChange: () => void
) => {
  const parsedQuantity = parseFloat(newQuantity);
  if (isNaN(parsedQuantity) || parsedQuantity <= 0) {
    alert("Please enter a valid quantity greater than 0");
    return;
  }

  if (!editingMaterial) {
    return;
  }

  try {
    await bomApi.updateLineItem(company_pk, productId(), editingMaterial.id, {
      quantity: parsedQuantity,
      line_item_product_id: undefined,
    });

    const updatedMaterials = materials.map(material => {
      if (material.id === editingMaterial.id) {
        return {
          ...material,
          quantity: parsedQuantity,
          emission_total: parseFloat(
            ((material.emission_total / material.quantity) * parsedQuantity).toFixed(2)
          ),
        };
      }
      return material;
    });

    setMaterials(updatedMaterials);
    setIsEditModalOpen(false);
    setEditingMaterial(null);
    onFieldChange();
  } catch (error) {
    console.error("Error updating material:", error);
  }
};
