import { apiRequest } from "./apiClient";

type Status = "Pending" | "Accepted" | "Rejected";

interface product {
    id: number;
    supplier: number;
    emmision_total: number;
    name: string;
    description: string;
    manufacturer: string;
    sku: string;
    is_public: boolean;
}

export interface LineItem {
    id: number;
    quantity: number;
    line_item_product: product;
    parent_product: product;
    calculate_emissions: unknown; // Uhh idk abt this one.
    product_sharing_request_status: Status;
}

export interface CreateLineItemData {
    quantity: number;
    line_item_id: number;
}

export interface UpdateLineItemData {
    quantity?: number;
    line_item_id?: number;
}

export const bomApi = {
    getAllLineItems: (company_id: number, product_id: number) => 
        apiRequest<LineItem[]>(`/companies/${company_id}/products/${product_id}/bom/`, {
            method: "GET"
        }),

    createNewLineItem: (company_id: number, product_id: number, data: CreateLineItemData) => 
        apiRequest<LineItem>(`/companies/${company_id}/products/${product_id}/bom/`, {
            method: "POST",
            body: data as unknown as Record<string, unknown>
        }),

    getLineItem: (company_id: number, product_id: number, line_item_id: number) => 
        apiRequest<LineItem>(`/companies/${company_id}/products/${product_id}/bom/${line_item_id}/`, {
            method: "GET",
        }),

    updateLineItem: (company_id: number, product_id: number, line_item_id: number, data: UpdateLineItemData) => {
        if (data.line_item_id != null && data.quantity != null) {
            return apiRequest(`/companies/${company_id}/products/${product_id}/bom/${line_item_id}/`, {
                method: "PUT",
                body: data as unknown as Record<string, unknown>
            })
        } else {
            return apiRequest(`/companies/${company_id}/products/${product_id}/bom/${line_item_id}/`, {
                method: "PATCH",
                body: data as unknown as Record<string, unknown>
            })
        }
    },

    deleteLineItem: (company_id: number, product_id: number, line_item_id: number) => 
        apiRequest(`/companies/${company_id}/products/${product_id}/bom/${line_item_id}/`, {
            method: "DELETE",
        }),
};
