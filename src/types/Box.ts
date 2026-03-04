export type Box = {
  id: number | string;
  orderNo?: string;
  userId?: number;
  successMessage?: string;
  showChinese?: boolean;
  [key: string]: any;
};