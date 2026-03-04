export type OrderQueryDTO = {
  userId?: number;
  status?: string;
  paymentStatus?: string;
  productName?: string;
  // BigDecimal -> number (若需精度可用 string)
  minAmount?: number;
  maxAmount?: number;
  // LocalDateTime -> string | Date
  startTime?: string | Date;
  endTime?: string | Date;
  sortField?: 'orderNo' | 'createTime' | 'totalAmount' | string;
  sortOrder?: 'ASC' | 'DESC' | string;
  pageNum?: number;
  pageSize?: number;
  role?: string;
  loginUserId?: number; // 可选：当前登录用户ID（如果需要后端根据用户权限过滤数据）
};