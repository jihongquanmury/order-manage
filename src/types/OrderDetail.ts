// types/OrderDetail.ts
export interface OrderDetail {
    id?: number;
    productId: string;
    productName: string;
    quantity: number;
    unitPrice: number;
    lineTotal: number;
    stock: number; // 新增
    
}