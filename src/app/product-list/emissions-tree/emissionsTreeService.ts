import { Dispatch, SetStateAction } from "react";
import { ReadonlyURLSearchParams } from "next/navigation";
import { auditLogApi, LogItem } from "@/lib/api/auditLogApi";
import { productApi, EmissionTrace, Product } from "@/lib/api/productApi";

interface FetchEmissionsTreeDataParams {
  searchParams: ReadonlyURLSearchParams;
  productId: string | null;
  setDataLoading: Dispatch<SetStateAction<boolean>>;
  setError: Dispatch<SetStateAction<string>>;
  setCompanyId: Dispatch<SetStateAction<string | null>>;
  setEmissions: Dispatch<SetStateAction<EmissionTrace | null>>;
  setProduct: Dispatch<SetStateAction<Product | null>>;
  setLogItems: Dispatch<SetStateAction<LogItem[]>>;
}

export const fetchEmissionsTreeData = async ({
  searchParams,
  productId,
  setDataLoading,
  setError,
  setCompanyId,
  setEmissions,
  setProduct,
  setLogItems
}: FetchEmissionsTreeDataParams): Promise<void> => {
  try {
    setDataLoading(true);
    const token = localStorage.getItem("access_token");

    if (!token) {
      setError("No authentication token found");
      setDataLoading(false);
      return;
    }

    let companyId = searchParams.get("cid");

    if (!companyId) {
      companyId = localStorage.getItem("selected_company_id");
    }

    setCompanyId(companyId);

    // Load emission traces
    if (companyId && productId) {
      try {
        const emissionData = await productApi.getProductEmissionTrace(companyId, productId);
        setEmissions(emissionData);
      } catch (err) {
        console.error("Error fetching emission traces:", err);
        setError("Failed to load emission traces");
      }
    }

    // Load product data
    if (companyId && productId) {
      try {
        const productData = await productApi.getProduct(companyId, productId);
        setProduct(productData);
      } catch (err) {
        console.error("Error fetching product data:", err);
        setError("Failed to fetch product data");
      }
    }

    // Load audit log items
    if (companyId && productId) {
      try {
        const auditLogItems = await auditLogApi.getProductAuditLogs(
          parseInt(companyId),
          parseInt(productId)
        );
        setLogItems(auditLogItems);
      } catch (err) {
        console.error("Error fetching audit logs:", err);
      }
    }
  } catch (err: unknown) {
    if (err instanceof Error) {
      setError(err.message);
    } else {
      setError("Something went wrong");
    }
  } finally {
    setDataLoading(false);
  }
};