export interface BillRecord {
  id: string;
  type: 'water' | 'electricity';
  year: number;
  month: number;
  usage: number; // 度數
  amount: number; // 金額
  fileName: string;
  uploadedAt: number;
}

export interface OCRResult {
  type: 'water' | 'electricity';
  year: number;
  month: number;
  usage: number;
  amount: number;
}
