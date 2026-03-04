import React, { useEffect, useState } from 'react';
import api from '../services/api';
import type { Box } from '../types/Box';
import avatarImage from '../icon/blank-profile-picture-973460_1280.webp';
import '../css/Order.css';
// redux 
import { useSelector } from 'react-redux';
import type { RootState } from '../redux/store';

import { useNavigate } from 'react-router-dom';

type OrderLine = {
    id: number | string;
    productId?: number | string;
    productName?: string;
    quantity: number;
    unitPrice: number;
    lineTotal: number;
};
    
const Order: React.FC = () => {
    const [boxes, setBoxes] = useState<Box[]>([]);
    const [loading, setLoading] = useState(true);

    const [cart, setCart] = useState<OrderLine[]>([]);
    let navigate  = useNavigate();
    const user = useSelector((state: RootState) => state.auth.user);

    if(user==null)  {
        navigate ('/login', { });
    }
    useEffect(() => {
        const fetchData = async () => {
            try {
                const data = {}; // adjust payload if backend expects input
                const response = await api.get('/product/list');
                const list: Box[] = response?.data || [];
                setBoxes(list);
            } catch (err) {
                console.error('There was an error fetching products!', err);
            } finally {
                setLoading(false);
            }
        };
        fetchData();
    }, []);

    const addToCart = (product: Box) => {
        setCart(prev => {
            const existingIndex = prev.findIndex(p => p.productId === product.productId || p.productId === product.id);
            if (existingIndex !== -1) {
                const updated = [...prev];
                const item = updated[existingIndex];
                item.quantity = item.quantity + 1;
                item.lineTotal = item.quantity * item.unitPrice;
                return updated;
            }
            const unitPrice = Number((product as any).price ?? (product as any).unitPrice ?? 0) || 0;
            const newLine: OrderLine = {
                id: product.id,
                productId: product.productId ?? product.id,
                productName: product.productName ?? (product as any).name ?? 'Unknown',
                quantity: 1,
                unitPrice,
                lineTotal: unitPrice * 1,
            };
            return [...prev, newLine];
        });
    };

    const updatequantity = (index: number, quantity: number) => {
    // 正则规则：允许空值、正整数、负整数（如需仅正整数，去掉 ^-? 即可）
    const integerReg = /^\d*$/;
    // 仅当输入符合规则时，更新状态（自动过滤非法字符）
    if (integerReg.test(quantity.toString())) {
        setCart(prev => {
            const updated = [...prev];
            updated[index].quantity = quantity;
            updated[index].lineTotal = updated[index].quantity * updated[index].unitPrice;
            return updated;
        });
     }
    };

    const updateUnitPrice = (index: number, price: number) => {
        setCart(prev => {
            const updated = [...prev];
            updated[index].unitPrice = price;
            updated[index].lineTotal = updated[index].quantity * updated[index].unitPrice;
            return updated;
        });
    };

    const removeLine = (index: number) => {
        setCart(prev => prev.filter((_, i) => i !== index));
    };

    const orderTotal = cart.reduce((s, l) => s + l.lineTotal, 0);
    
    const handleSaveOrder = async () => {
        if (cart.length === 0) {
            alert('Cart is empty, please add products first');
            return;
        }

        // ✅ 修改1：创建订单对象数组
        const payload = {
            orderDetails: cart.map(item => ({
                productId: item.productId,
                productName: item.productName,
                quantity: item.quantity,
                unitPrice: item.unitPrice,
                lineTotal: item.quantity * item.unitPrice,
                // 假设 userId 存在于 user 对象中
            })),
            userId: user?.userId || '',
            totalAmount: orderTotal,
            status: "PENDING",
            // 其他必要的订单字段
        };

        try {
            const res = await api.post('/orders/create', payload);

            alert('Order placed successfully');
            setCart([]);
        } catch (err) {
            console.error('save order error', err);
            alert('Failed to place order, please check console');
        }
    };

    return (
        <div className="order-container">
            <div className="product-column">
                <h2>Product List</h2>
                {loading && <div>Loading...</div>}
                {!loading && boxes.length === 0 && <div>No Products</div>}
                <div className="product-grid">
                    {boxes.map(box => (
                        <div className="product-card" key={box.id}>
                            <img src={avatarImage} alt={box.productName} className="product-image" />
                            <div className="product-info">
                                <div className="product-name">{box.productName ?? (box as any).name ?? `#${box.id}`}</div>
                                <div className="product-price">¥{Number((box as any).price ?? 0).toFixed(2)}</div>
                                <button onClick={() => addToCart(box)}>Add to Cart</button>
                            </div>
                        </div>
                    ))}
                </div>
            </div>

            <div className="cart-column">
                <h2>Shopping Cart</h2>
                {cart.length === 0 && <div>Cart is empty</div>}
                {cart.length > 0 && (
                    <table className="cart-table">
                        <thead>
                            <tr>
                                <th>Product</th>
                                <th>Quantity</th>
                                <th>Unit Price</th>
                                <th>Line Total</th>
                                <th></th>
                            </tr>
                        </thead>
                        <tbody>
                            {cart.map((line, idx) => (
                                <tr key={line.id}>
                                    <td>{line.productName}</td>
                                    <td>
                                        <input type="number" min={1} value={line.quantity} onChange={e => updatequantity(idx, Math.max(1, Number(e.target.value) || 1))} />
                                    </td>
                                    <td>
                                        {/* <input type="number" min={0} step="0.01" value={line.unitPrice} onChange={e => updateUnitPrice(idx, Number(e.target.value) || 0)} /> */}
                                        ¥{line.unitPrice}
                                    </td>
                                    <td>¥{line.lineTotal.toFixed(2)}</td>
                                    <td><button onClick={() => removeLine(idx)}>Remove</button></td>
                                </tr>
                            ))}
                        </tbody>
                        <tfoot>
                            <tr>
                                <td colSpan={3} style={{ textAlign: 'right' }}>Total:</td>
                                <td>¥{orderTotal.toFixed(2)}</td>
                                <td></td>
                            </tr>
                        </tfoot>
                    </table>
                )}

                <div style={{ marginTop: 12 }}>
                    <button onClick={handleSaveOrder} disabled={cart.length === 0}>Place Order</button>
                </div>
            </div>
        </div>
    );
};

export default Order;
                        
