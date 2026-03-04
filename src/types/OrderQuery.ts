import type { OrderQueryDTO } from "./OrderQueryDTO";

export const defaultOrderQuery: Required<Pick<OrderQueryDTO, 'pageNum' | 'pageSize'>> = {
  pageNum: 1,
  pageSize: 10,
};

// 工厂函数（推荐，简单、可序列化）
export function createOrderQuery(params: Partial<OrderQueryDTO> = {}): OrderQueryDTO {
  return {
    ...defaultOrderQuery,
    ...params,
  };
}

// 可选：类版构造器（当你想在实例上有方法时使用）
export class OrderQuery implements OrderQueryDTO {
  userId?: number;
  status?: string;
  paymentStatus?: string;
  productName?: string;
  minAmount?: number;
  maxAmount?: number;
  startTime?: string | Date;
  endTime?: string | Date;
  sortField?: 'orderNo' | 'createTime' | 'totalAmount' | string;
  sortOrder?: 'ASC' | 'DESC' | string;
  pageNum: number;
  pageSize: number;
  role?: string;
  loginUserId?: number;
  
  constructor(params: Partial<OrderQueryDTO> = {}) {
    const base = { ...defaultOrderQuery, ...params };
    this.userId = base.userId;
    this.status = base.status;
    this.paymentStatus = base.paymentStatus;
    this.productName = base.productName;
    this.minAmount = base.minAmount;
    this.maxAmount = base.maxAmount;
    this.startTime = base.startTime;
    this.endTime = base.endTime;
    this.sortField = base.sortField;
    this.sortOrder = base.sortOrder;
    this.pageNum = base.pageNum!;
    this.pageSize = base.pageSize!;
    this.role = base.role;
    this.loginUserId = base.loginUserId;

  }

  // 示例方法：转成查询参数（字符串）
  toQueryParams(): Record<string, string> {
    const params: Record<string, string> = {};
    if (this.userId != null) params.userId = String(this.userId);
    if (this.status) params.status = this.status;
    if (this.paymentStatus) params.paymentStatus = this.paymentStatus;
    if (this.productName) params.productName = this.productName;
    if (this.minAmount != null) params.minAmount = String(this.minAmount);
    if (this.maxAmount != null) params.maxAmount = String(this.maxAmount);
    if (this.startTime) params.startTime = (this.startTime instanceof Date) ? this.startTime.toISOString() : String(this.startTime);
    if (this.endTime) params.endTime = (this.endTime instanceof Date) ? this.endTime.toISOString() : String(this.endTime);
    if (this.sortField) params.sortField = this.sortField;
    if (this.sortOrder) params.sortOrder = this.sortOrder;
    params.pageNum = String(this.pageNum);
    params.pageSize = String(this.pageSize);
    if (this.role) params.role = this.role;
    if (this.loginUserId != null) params.loginUserId = String(this.loginUserId);
    return params;
  }
}