
import {
    IonPage,
    IonHeader,
    IonToolbar,
    IonTitle,
    IonContent,
    IonButtons,
    IonMenuButton,
    IonButton,
    IonIcon,
    IonGrid,
    IonRow,
    IonCol,
    IonCard,
    IonCardHeader,
    IonCardTitle,
    IonCardContent,
    IonSpinner,
    IonText,
    IonChip,
    IonAccordion,
    IonAccordionGroup,
    IonItem,
    IonLabel,
    IonRefresher,
    IonRefresherContent,
    IonToast,
    IonInput,
    IonBadge,
} from "@ionic/react";

import {
    refresh,
    cashOutline,
    walletOutline,
    statsChartOutline,
    cubeOutline,
    searchOutline,
} from "ionicons/icons";

import { useEffect, useState } from "react";

import { useAuth } from "../../hooks/useAuthCookie";

import {
    getDailyProductSales,
    DailyProductSalesResponse,
    DailySalesProduct,
    DailySalesVariant,
    PaymentSummary,
} from "../../hooks/restAPIDailyReport";

import "./DailyProductSales.css";
import { formatRupiah } from "../../utils/currency";

const PAYMENT_METHODS: {
    key: keyof PaymentSummary;
    label: string;
    className: string;
}[] = [
        { key: "cash", label: "Cash", className: "cash" },
        {
            key: "transfer_bank",
            label: "Transfer Bank",
            className: "transfer",
        },
        { key: "qris", label: "QRIS", className: "qris" },
        { key: "shopee", label: "Shopee", className: "shopee" },
    ];

const rupiahFormat = (value: number | undefined | null) => {
    return new Intl.NumberFormat("id-ID", {
        style: "currency",
        currency: "IDR",
        maximumFractionDigits: 0,
    }).format(Number(value || 0));
};

const getToday = () => {
    const now = new Date();
    const offset = now.getTimezoneOffset();

    return new Date(now.getTime() - offset * 60000)
        .toISOString()
        .slice(0, 10);
};

const formatDate = (date: string) => {
    if (!date) return "-";

    return new Date(`${date}T00:00:00`).toLocaleDateString("id-ID", {
        day: "numeric",
        month: "long",
        year: "numeric",
    });
};


const DailyProductSales: React.FC = () => {
    const { token, role, branchID } = useAuth();

    const isKasir = role === "kasir";

    const [selectedDate, setSelectedDate] = useState(getToday());

    const [report, setReport] =
        useState<DailyProductSalesResponse | null>(null);

    const [loading, setLoading] = useState(false);

    const [error, setError] = useState<string | null>(null);

    const [search, setSearch] = useState("");

    const [toast, setToast] = useState("");

    // =========================
    // FETCH REPORT
    // =========================

    const fetchReport = async () => {
        if (!token) return;

        setLoading(true);
        setError(null);

        try {
            const response = await getDailyProductSales(
                selectedDate,
                token,
                Number(branchID)
            );
            console.info("response:", response);

            setReport(response);
        } catch (err: any) {
            console.error("Daily Product Sales Error:", err);

            setError(
                err.message || "Gagal memuat laporan penjualan."
            );

            setReport(null);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        if (token && role) {
            fetchReport();
        }
    }, [token, role, selectedDate, branchID]);

    // =========================
    // REFRESH
    // =========================

    const handleRefresh = async (event: CustomEvent) => {
        try {
            await fetchReport();
        } finally {
            event.detail.complete();
        }
    };

    // =========================
    // FILTER PRODUCT
    // =========================

    // const filteredProducts =
    //     report?.data.filter((product) =>
    //         product.product_name
    //             .toLowerCase()
    //             .includes(search.toLowerCase())
    //     ) || [];

    const normalizedSearch = search.trim().toLowerCase();

    const getMatchedVariants = (product: DailySalesProduct) => {
        if (!normalizedSearch) return product.variants;

        return product.variants.filter((variant) =>
            variant.variant_name.toLowerCase().includes(normalizedSearch)
        );
    };

    const filteredProducts =
        report?.data.filter((product) => {
            const productMatch = product.product_name
                .toLowerCase()
                .includes(normalizedSearch);

            const variantMatch = getMatchedVariants(product).length > 0;

            return productMatch || variantMatch;
        }) || [];

    const searchSummary = filteredProducts.reduce(
        (acc, product) => {
            const matchedVariants = getMatchedVariants(product);

            matchedVariants.forEach((variant) => {
                acc.totalItemsSold += Number(variant.total_sold || 0);
                acc.totalVariants += 1;
                acc.totalVariantTransactions += Number(
                    variant.total_transactions || 0
                );
                acc.totalNetSales += Number(variant.net_sales || 0);
            });

            return acc;
        },
        {
            totalItemsSold: 0,
            totalVariants: 0,
            totalVariantTransactions: 0,
            totalNetSales: 0,
        }
    );

    // =========================
    // PAYMENT SUMMARY
    // =========================

    const renderPaymentSummary = (
        payments: PaymentSummary,
        compact = false
    ) => (
        <div
            className={`daily-payment-grid ${compact ? "compact" : ""
                }`}
        >
            {PAYMENT_METHODS.map((method) => (
                <div
                    key={method.key}
                    className={`daily-payment-item ${method.className}`}
                >
                    <span>{method.label}</span>
                    
                        {rupiahFormat(payments?.[method.key])}
                    
                </div>
            ))}
        </div>
    );

    // =========================
    // VARIANT DETAIL
    // =========================

    const renderVariant = (variant: DailySalesVariant) => (
        <IonAccordion
            key={variant.variant_id}
            value={`variant-${variant.variant_id}`}
            className="daily-variant-accordion"
        >
            <IonItem slot="header" lines="none">
                <IonLabel>
                    <h3>{variant.variant_name}</h3>
                    <p>
                        {variant.total_sold} item ·{" "}
                        {variant.total_transactions} transaksi
                    </p>
                </IonLabel>

                <div className="variant-header-price">
                    <strong>{rupiahFormat(variant.net_sales)}</strong>
                    <small>Pendapatan bersih</small>
                </div>
            </IonItem>

            <div slot="content" className="variant-content">
                <div className="sales-detail-grid">
                    <div>
                        <span>Omzet kotor</span>
                        <strong>
                            {rupiahFormat(variant.gross_sales)}
                        </strong>
                    </div>

                    <div>
                        <span>Alokasi diskon</span>
                        <strong className="discount-value">
                            -{rupiahFormat(variant.allocated_discount)}
                        </strong>
                    </div>

                    <div>
                        <span>Penjualan bersih</span>
                        <strong className="net-value">
                            {rupiahFormat(variant.net_sales)}
                        </strong>
                    </div>
                </div>

                <h4 className="payment-section-title">
                    💳 Pembayaran Varian
                </h4>

                {renderPaymentSummary(
                    variant.sales_by_payment_method,
                    true
                )}
            </div>
        </IonAccordion>
    );

    // =========================
    // PRODUCT DETAIL
    // =========================

    const renderProduct = (product: DailySalesProduct) => (
        <IonAccordion
            key={product.product_id}
            value={`product-${product.product_id}`}
            className="daily-product-accordion"
        >
            <IonItem slot="header" lines="none">
                <IonLabel>
                    <h2>{product.product_name}</h2>
                    <p>
                        {product.total_sold} item terjual ·{" "}
                        {product.variants.length} varian
                    </p>
                    <p>
                        {product.total_transactions} transaksi
                    </p>
                </IonLabel>

                <div className="product-header-price">
                    <strong>{rupiahFormat(product.net_sales)}</strong>
                    <small>Pendapatan bersih</small>
                </div>
            </IonItem>

            <div slot="content" className="product-content">
                <div className="product-sales-overview">
                    <div>
                        <span>Omzet kotor</span>
                        <strong>
                            {rupiahFormat(product.gross_sales)}
                        </strong>
                    </div>

                    <div>
                        <span>Alokasi diskon</span>
                        <strong className="discount-value">
                            -{rupiahFormat(product.allocated_discount)}
                        </strong>
                    </div>

                    <div>
                        <span>Penjualan bersih</span>
                        <strong className="net-value">
                            {rupiahFormat(product.net_sales)}
                        </strong>
                    </div>
                </div>

                <h4 className="payment-section-title">
                    💳 Pembayaran Produk
                </h4>

                {renderPaymentSummary(
                    product.sales_by_payment_method,
                    true
                )}

                <div className="variant-list-header">
                    <h4>📦 Detail Varian</h4>
                    <IonBadge color="primary">
                        {product.variants.length} Varian
                    </IonBadge>
                </div>

                <IonAccordionGroup
                    multiple
                    className="daily-variant-group"
                >
                    {product.variants.map(renderVariant)}
                </IonAccordionGroup>
            </div>
        </IonAccordion>
    );

    // =========================
    // RENDER
    // =========================

    return (
        <IonPage>
            <IonHeader>
                <IonToolbar>
                    <IonButtons slot="start">
                        <IonMenuButton />
                    </IonButtons>

                    <IonTitle>Laporan Penjualan</IonTitle>

                    <IonButtons slot="end">
                        <IonButton
                            onClick={fetchReport}
                            disabled={loading}
                        >
                            <IonIcon icon={refresh} />
                        </IonButton>
                    </IonButtons>
                </IonToolbar>
            </IonHeader>

            <IonContent fullscreen>
                <IonRefresher
                    slot="fixed"
                    onIonRefresh={handleRefresh}
                >
                    <IonRefresherContent />
                </IonRefresher>

                <div className="daily-report-container">

                    {/* HEADER */}
                    <div className="daily-report-heading">
                        <h2>📊 Laporan Penjualan Harian</h2>
                        <p>
                            Analisis penjualan berdasarkan produk dan varian.
                        </p>
                    </div>

                    {/* DATE FILTER */}
                    <IonCard className="daily-filter-card">
                        <IonCardContent>
                            <IonItem lines="none">
                                <IonLabel position="stacked">
                                    Pilih Tanggal Laporan
                                </IonLabel>

                                <IonInput
                                    type="date"
                                    value={selectedDate}
                                    max={getToday()}
                                    onIonInput={(event) =>
                                        setSelectedDate(
                                            String(event.detail.value || getToday())
                                        )
                                    }
                                />
                            </IonItem>
                        </IonCardContent>
                    </IonCard>

                    {loading && (
                        <div className="daily-loading">
                            <IonSpinner name="crescent" color="primary" />
                            <p>Memuat laporan penjualan...</p>
                        </div>
                    )}

                    {!loading && error && (
                        <IonCard>
                            <IonCardContent className="ion-text-center">
                                <IonText color="danger">
                                    <p>{error}</p>
                                </IonText>

                                <IonButton onClick={fetchReport}>
                                    Coba Lagi
                                </IonButton>
                            </IonCardContent>
                        </IonCard>
                    )}

                    {!loading && !error && report && (
                        <>
                            {/* REPORT DATE */}
                            <div className="daily-report-date">
                                <IonChip color="primary">
                                    📅 {formatDate(report.meta.report_date)}
                                </IonChip>
                            </div>

                            {/* SUMMARY */}
                            <IonCard className="daily-main-summary">
                                <IonCardContent>
                                    <div className="summary-main-label">
                                        <IonIcon icon={cashOutline} />
                                        <span>TOTAL PENDAPATAN BERSIH</span>
                                    </div>

                                    <h1 className="text-white-50">
                                        {rupiahFormat(
                                            report.summary.total_net_sales
                                        )}
                                    </h1>

                                    <p>
                                        Dari {report.summary.total_transactions} transaksi
                                    </p>

                                    <div className="summary-divider" />

                                    <IonGrid>
                                        <IonRow>
                                            <IonCol size="6">
                                                <div className="summary-stat">
                                                    <span>Omzet Kotor</span>
                                                    <strong>
                                                        {rupiahFormat(
                                                            report.summary.total_gross_sales
                                                        )}
                                                    </strong>
                                                </div>
                                            </IonCol>

                                            <IonCol size="6">
                                                <div className="summary-stat">
                                                    <span>Total Diskon</span>
                                                    <strong className="discount-value">
                                                        {rupiahFormat(
                                                            report.summary.total_discount
                                                        )}
                                                    </strong>
                                                </div>
                                            </IonCol>
                                        </IonRow>
                                    </IonGrid>
                                </IonCardContent>
                            </IonCard>

                            {/* STATISTICS */}
                            <IonGrid className="daily-stat-grid">
                                <IonRow>
                                    <IonCol size="6" sizeMd="3">
                                        <IonCard>
                                            <IonCardContent>
                                                <IonIcon
                                                    icon={statsChartOutline}
                                                    color="primary"
                                                />
                                                <span>Total Transaksi</span>
                                                <strong>
                                                    {report.summary.total_transactions}
                                                </strong>
                                            </IonCardContent>
                                        </IonCard>
                                    </IonCol>

                                    <IonCol size="6" sizeMd="3">
                                        <IonCard>
                                            <IonCardContent>
                                                <IonIcon
                                                    icon={cubeOutline}
                                                    color="success"
                                                />
                                                <span>Produk Terjual</span>
                                                <strong>
                                                    {report.summary.total_items_sold}
                                                </strong>
                                            </IonCardContent>
                                        </IonCard>
                                    </IonCol>

                                    <IonCol size="6" sizeMd="3">
                                        <IonCard>
                                            <IonCardContent>
                                                <IonIcon
                                                    icon={walletOutline}
                                                    color="tertiary"
                                                />
                                                <span>Jenis Produk</span>
                                                <strong>
                                                    {report.summary.total_products}
                                                </strong>
                                            </IonCardContent>
                                        </IonCard>
                                    </IonCol>

                                    <IonCol size="6" sizeMd="3">
                                        <IonCard>
                                            <IonCardContent>
                                                <IonIcon
                                                    icon={cubeOutline}
                                                    color="warning"
                                                />
                                                <span>Total Varian</span>
                                                <strong>
                                                    {report.summary.total_variants}
                                                </strong>
                                            </IonCardContent>
                                        </IonCard>
                                    </IonCol>
                                </IonRow>
                            </IonGrid>

                            {/* PAYMENT SUMMARY */}
                            <IonCard className="daily-payment-card">
                                <IonCardHeader>
                                    <IonCardTitle>
                                        💳 Pendapatan per Metode Pembayaran
                                    </IonCardTitle>
                                </IonCardHeader>

                                <IonCardContent>
                                    {renderPaymentSummary(
                                        report.summary.sales_by_payment_method
                                    )}
                                </IonCardContent>
                            </IonCard>

                            {/* PRODUCT LIST */}
                            <IonCard className="daily-products-card">
                                <IonCardHeader>
                                    <IonCardTitle>
                                        📦 Penjualan per Produk & Varian
                                    </IonCardTitle>

                                    <p>
                                        {report.data.length} produk tercatat pada tanggal ini.
                                    </p>
                                </IonCardHeader>

                                <IonCardContent>
                                    <IonItem className="daily-search" lines="none">
                                        <IonIcon
                                            icon={searchOutline}
                                            slot="start"
                                        />

                                        <IonInput
                                            placeholder="Cari nama produk..."
                                            value={search}
                                            onIonInput={(event) =>
                                                setSearch(
                                                    String(event.detail.value || "")
                                                )
                                            }
                                        />
                                    </IonItem>

                                    {filteredProducts.length > 0 ? (
                                        <>
                                            <IonAccordionGroup
                                                multiple
                                                className="daily-product-group"
                                            >
                                                {filteredProducts.map(renderProduct)}
                                            </IonAccordionGroup>
                                            {search.trim() && filteredProducts.length > 0 && (
                                                <IonAccordionGroup>
                                                    <IonAccordion value="search-summary" className="daily-product-accordion">
                                                        <IonItem slot="header" lines="none">
                                                            <IonLabel>
                                                                <h2>
                                                                    🔎 Ringkasan: {search.trim()}
                                                                </h2>

                                                                <p>
                                                                    {searchSummary.totalItemsSold} item terjual
                                                                    {" - "}
                                                                    {searchSummary.totalVariants} varian
                                                                    {" - "}
                                                                    {searchSummary.totalVariantTransactions} transaksi*
                                                                </p>
                                                            </IonLabel>

                                                            <IonChip color="primary">
                                                                Hasil
                                                            </IonChip>
                                                        </IonItem>

                                                        <div slot="content" className="product-content">
                                                            <div className="product-sales-overview">
                                                                <div>
                                                                    <span>Total Item Terjual</span>
                                                                    <strong>
                                                                        {searchSummary.totalItemsSold}
                                                                    </strong>
                                                                </div>

                                                                <div>
                                                                    <span>Total Varian</span>
                                                                    <strong>
                                                                        {searchSummary.totalVariants}
                                                                    </strong>
                                                                </div>

                                                                <div>
                                                                    <span>Transaksi per Varian*</span>
                                                                    <strong>
                                                                        {searchSummary.totalVariantTransactions}
                                                                    </strong>
                                                                </div>
                                                                <div>
                                                                    <span>Total Pendapatan Bersih</span>
                                                                    <strong>
                                                                        {formatRupiah(searchSummary.totalNetSales)}
                                                                    </strong>
                                                                </div>
                                                            </div>
                                                        </div>
                                                    </IonAccordion>
                                                </IonAccordionGroup>
                                            )}
                                        </>
                                    ) : (
                                        <div className="daily-empty">
                                            <IonText color="medium">
                                                Tidak ada produk yang ditemukan.
                                            </IonText>
                                        </div>
                                    )}
                                </IonCardContent>
                            </IonCard>

                            <div className="daily-generated-info">
                                <small>
                                    Dibuat pada: {report.meta.generated_at}
                                </small>
                            </div>
                        </>
                    )}
                </div>

                <IonToast
                    isOpen={!!toast}
                    message={toast}
                    duration={2500}
                    onDidDismiss={() => setToast("")}
                />
            </IonContent>
        </IonPage>
    );
};

export default DailyProductSales;
