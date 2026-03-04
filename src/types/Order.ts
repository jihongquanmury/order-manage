// types/Order.ts
export interface Order {
    id: number;
    orderNo: string;
    userId: string;
    status: string;
    paymentStatus: string;
    totalAmount: number;
    createTime: string;
    updateTime: string;
}