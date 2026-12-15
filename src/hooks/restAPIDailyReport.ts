
export interface PaymentSummary {
    cash: number;
    transfer_bank: number;
    qris: number;
    shopee: number;
}

export interface DailySalesVariant {
    variant_id: number;
    variant_name: string;
    weight_grams: number;
    total_sold: number;
    total_transactions: number;
    gross_sales: number;
    allocated_discount: number;
    net_sales: number;
    sales_by_payment_method: PaymentSummary;
}

export interface DailySalesProduct {
    product_id: number;
    product_name: string;
    total_sold: number;
    total_transactions: number;
    gross_sales: number;
    allocated_discount: number;
    net_sales: number;
    sales_by_payment_method: PaymentSummary;
    variants: DailySalesVariant[];
}

export interface DailySalesSummary {
    total_transactions: number;
    total_products: number;
    total_variants: number;
    total_items_sold: number;
    total_gross_sales: number;
    total_discount: number;
    total_net_sales: number;
    sales_by_payment_method: PaymentSummary;
}

export interface DailyProductSalesResponse {
    status: string;
    meta: {
        report_date: string;
        branch_id: number | null;
        generated_at: string;
    };
    summary: DailySalesSummary;
    data: DailySalesProduct[];
}

const API_BASE_URL =
    import.meta.env.VITE_API_BASE_URL || "http://localhost:8080";

export const getDailyProductSales = async (
    date: string,
    token: string,
    branchId?: number | null
): Promise<DailyProductSalesResponse> => {
    const params = new URLSearchParams({ date });

    if (branchId) {
        params.append("branch_id", String(branchId));
    }

    const response = await fetch(
        `${API_BASE_URL}/api/report/daily-product-sales?${params.toString()}`,
        {
            method: "GET",
            headers: {
                Accept: "application/json",
                Authorization: `Bearer ${token}`,
            },
        }
    );

    const result = await response.json();

    if (!response.ok) {
        throw new Error(
            result.messages?.error ||
            result.message ||
            "Gagal mengambil laporan penjualan."
        );
    }

    return result;
};
