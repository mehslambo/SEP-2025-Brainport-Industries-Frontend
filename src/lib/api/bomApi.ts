import { apiRequest } from "./apiClient";

type Status = "Pending" | "Accepted" | "Rejected";

export interface LineItem {
    id: number,
    quantity: number,
    line_item_product: normal product,
    parent_product: normal product,
    calculate_emissions: unknown,
    product_sharing_request_status: Status,
}

export const bomApi = {

    getAllLineItems: () => apiRequest(`/companies/${company_id}/products/${product_id}/bom/`),

    createNewLineItem: () => apiRequest(`companies/${company_id}/products/${product_id}/bom/`),

    getLineItem: () => apiRequest(`companies/${company_id}/products/${product_id}/bom/${line_item_id}/`),

    updateLineItem: () => apiRequest(`companies/${company_id}/products/${product_id}/bom/${line_item_id}/`),
    partiallyUpdateLineItem: () => apiRequest(`companies/${company_id}/products/${product_id}/bom/${line_item_id}/`),

    deleteLineItem: () => apiRequest(`companies/${company_id}/products/${product_id}/bom/${line_item_id}/`),
};
