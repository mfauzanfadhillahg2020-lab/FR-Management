export interface Transaction {
  id: string;
  description: string;
  fauzanPendapatan: number;
  fauzanPengeluaran: number;
  riskaPendapatan: number;
  riskaPengeluaran: number;
  aset: number;
  createdAt: any;
  createdBy: string;
}

export interface FinanceSummary {
  totalFauzanPendapatan: number;
  totalFauzanPengeluaran: number;
  totalRiskaPendapatan: number;
  totalRiskaPengeluaran: number;
  totalAset: number;
  saldoKas: number;
}
