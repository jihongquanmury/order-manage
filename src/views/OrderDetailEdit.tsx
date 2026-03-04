// OrderDetailEdit.tsx
import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { Link } from 'react-router-dom';
import { useParams, useNavigate } from 'react-router-dom';
import type { Order } from '../types/Order';
import type { OrderDetail } from '../types/OrderDetail';
import api from '../services/api';
import '../css/OrderDetailEdit.css';
// Menu.tsx
import { useSelector } from 'react-redux';
import type { RootState } from '../redux/store';

const OrderDetailEdit = () => {

    const tab = 'order';
    const [role, setRole] = useState('');
    const { orderId } = useParams<{ orderId: string }>();
    const navigate = useNavigate();
    const [saveLoading, setSaveLoading] = useState(true);
    const [payLoading, setPayLoading] = useState(true);
    const [shipLoading, setShipLoading] = useState(true);
    const [deliverLoading, setDeliverLoading] = useState(true);
    const [activeTab, setActiveTab] = useState<'order' | 'details'>('order');

    const user = useSelector((state: RootState) => state.auth.user);
    console.log('user is :', user);

    useEffect(() => {
        setRole(user?.role || '');
    }, [user]);

    const isAdmin = role === 'ADMIN';

    // Order data state
    const [order, setOrder] = useState<Order>({
        id: 0,
        orderNo: '',
        userId: '',
        status: 'PENDING',
        paymentStatus: 'UNPAID',
        totalAmount: 0,
        createTime: '',
        updateTime: ''
    });

    // OrderDetails data state
    const [orderDetails, setOrderDetails] = useState<OrderDetail[]>([
        { 
            //id: Date.now(), 
            productId: '', 
            productName: '', 
            quantity: 1, 
            unitPrice: 0, 
            lineTotal: 0,
            stock: 0
        }
    ]);
    
    // Product options for dropdown
    const [productOptions, setProductOptions] = useState<Array<{
        id: string;
        name: string;
        price: number;
        stock: number;
    }>>([]);
    
    // Status options
    const statusOptions = ['PENDING', 'PAID', 'SHIPPED', 'CANCELLED', 'DELIVERED'];
    const paymentStatusOptions = ['UNPAID', 'PAYING', 'PAID', 'FAILED'];

    // load order and products data on component mount
    useEffect(() => {
        const fetchData = async () => {
            try {
                setSaveLoading(true);
                setPayLoading(true);
                setShipLoading(true);
                setDeliverLoading(true);
                
                // if editing existing order, load its data --- IGNORE ---
                if (orderId && orderId !== 'new') {
                    const orderResponse = await api.get(`/orders/${orderId}`);
                    console.log('orderResponse:', orderResponse);

                    if (orderResponse.data) {
                        setOrder(orderResponse.data);
                        console.log('order.status:', order.status);
                        // load order details --- IGNORE ---
                        const detailsResponse = await api.get(`/order-details/order/${orderId}`);
                        if (detailsResponse.data && detailsResponse.data.length > 0) {
                            setOrderDetails(detailsResponse.data);
                        }
                    }
                }

                // load product list
                const productResponse = await api.get('/product/list');
                if (productResponse.data) {
                    setProductOptions(productResponse.data.map((p: any) => ({
                        id: String(p.id),
                        name: String(p.name),
                        price: Number(p.price || 0),
                        stock: Number(p.stock || 0)
                    })));
                }
                
            } catch (err) {
                console.error('Error loading data:', err);
            } finally {
                setSaveLoading(false);
                setPayLoading(false);
                setShipLoading(false);
                setDeliverLoading(false);
            }
        };
        
        fetchData();
    }, [orderId]);

    // manage Order field changes
    const handleOrderChange = (field: keyof Order, value: string | number) => {
        setOrder(prev => ({
            ...prev,
            [field]: value
        }));
    };

    // manage OrderDetail field changes
    const handleDetailChange = (index: number, field: keyof OrderDetail, value: string | number) => {
        const newDetails = [...orderDetails];
        
        if (field === 'productId') {
            const product = productOptions.find(p => p.id === value);
            if (product) {

                newDetails[index].productId = product.id;
                newDetails[index].productName = product.name;
                newDetails[index].unitPrice = product.price;
                newDetails[index].stock = product.stock;
                // Recalculate line total
                newDetails[index].lineTotal = newDetails[index].quantity * product.price;
            }
        } else if (field === 'quantity') {
            const integerReg = /^\d*$/;
            if (integerReg.test(value.toString())) {
                const qty = Number(value);
                newDetails[index].quantity = qty;
                newDetails[index].lineTotal = qty * newDetails[index].unitPrice;
            }
        } else if (field === 'unitPrice') {
            const price = Number(value);
            newDetails[index].unitPrice = price;
            newDetails[index].lineTotal = price * newDetails[index].quantity;
        } else if (field === 'stock') {
            const stock = Number(value);
            newDetails[index].stock = stock;
        } else {
            (newDetails[index] as any)[field] = value;
        }
        
        setOrderDetails(newDetails);

        // Update order total amount
        updateTotalAmount(newDetails);
    };

    // Calculate and update order total amount
    const updateTotalAmount = (details: OrderDetail[]) => {
        const total = details.reduce((sum, item) => sum + (item.lineTotal || 0), 0);
        setOrder(prev => ({
            ...prev,
            totalAmount: total
        }));
    };

    // Add new OrderDetail row
    const addDetailRow = () => {
        const newDetail: OrderDetail = {
            //id: Date.now(),
            productId: '',
            productName: '',
            quantity: 1,
            unitPrice: 0,
            lineTotal: 0,
            stock: 0
        };
        setOrderDetails([...orderDetails, newDetail]);
    };

    // Remove OrderDetail row
    const removeDetailRow = (index: number) => {
        if (orderDetails.length > 1) {
            const newDetails = [...orderDetails];
            newDetails.splice(index, 1);
            setOrderDetails(newDetails);
            updateTotalAmount(newDetails);
        }
    };

    // Save order
    const handleSaveOrder = async () => {
        try {
            setSaveLoading(true);
            
            // Recalculate line totals and overall total to ensure we send the latest values
            const recalculatedDetails = orderDetails.map(d => {
                const qty = Number(d.quantity) || 0;
                const price = Number(d.unitPrice) || 0;
                const lineTotal = qty * price;
                return {
                    ...d,
                    quantity: qty,
                    unitPrice: price,
                    lineTotal
                };
            });

            const total = recalculatedDetails.reduce((sum, item) => sum + (item.lineTotal || 0), 0);

            // update local state so UI reflects the recalculated values immediately
            setOrder(prev => ({
                ...prev,
                totalAmount: total
            }));
            setOrderDetails(recalculatedDetails);

            const orderData = {
                order: {
                    ...order,
                    totalAmount: total
                },
                orderDetails: recalculatedDetails
            };

            if (orderId && orderId !== 'new') {
                // Update existing order
                
                const response = await api.put(`/orders/${orderId}`, orderData);

                setOrderDetails(response.data.orderDetails);

                alert('订单更新成功！');
            } else {
                // Create new order
                // await api.post('/orders', orderData);
                // alert('order created successfully!');
            }
            
            // return to order list page
            //navigate('/menu?tab=OrderList');
            
        } catch (err) {
            console.error('Save order failed:', err);
            alert('Save failed, please try again!');
        } finally {
            setSaveLoading(false);
        }
    };

    // Handle order payment
    const handlePayOrder = async () => {
        try {
            setPayLoading(true);

            // 1. Save order first to ensure data is up-to-date
            await handleSaveOrder();

            // 2. Prepare payment data
            const paymentData = {
                orderId: orderId,
                status: 'PAID',  // Change order status to paid
                paymentStatus: 'PAID',  // Change payment status to paid
                userId: user?.userId,
                paymentTime: new Date().toISOString(),  // Payment time
                // Additional payment-related information can be added
                // paymentMethod: 'ALIPAY',  // Payment method
                // transactionId: 'TXN123456',  // Transaction ID
            };

            // 3. Call payment API

            const response = await api.post(`/orders/${orderId}/pay`, paymentData);

            // 4. Update local state
            setOrder(prev => ({
                ...prev,
                status: 'PAID',
                paymentStatus: 'PAID',
                updateTime: new Date().toISOString()
            }));

            // 5. Notice user
            alert('Payment successful! Order status has been updated to paid.');

            // 6. Return to order list
            navigate('/menu?tab=OrderList');
            
        } catch (err: any) {
            console.error('Payment failed:', err);

            // More detailed error handling
            if (err.response?.status === 400) {
                alert(`Payment failed: ${err.response.data.message || 'Invalid request parameters'}`);
            } else if (err.response?.status === 404) {
                alert('Payment failed: Order not found');
            } else if (err.response?.status === 409) {
                alert('Payment failed: Order status does not allow payment');
            } else {
                alert(`Payment failed: ${err.message || 'Network error, please try again'}`);
            }
        } finally {
            setPayLoading(false);
        }
    };
    // Handle order shipping
    const handleShipOrder = async () => {
        try {
            setShipLoading(true);

            // 2. Prepare shipping data
            const shipData = {
                orderId: orderId,
                status: 'SHIPPED',  // Change order status to shipped
                userId: user?.userId,
                shipTime: new Date().toISOString(),  // Shipping time
            };

            // 3. Call shipping API
            const response = await api.post(`/orders/${orderId}/ship`, shipData);

            // 4. Update local state
            setOrder(prev => ({
                ...prev,
                status: 'SHIPPED',
                updateTime: new Date().toISOString()
            }));

            // 5. Notice user
            alert('Shipping successful! Order status has been updated to shipped.');

        } catch (err: any) {
            console.error('Shipping failed:', err);

            // More detailed error handling
            if (err.response?.status === 400) {
                alert(`Shipping failed: ${err.response.data.message || 'Invalid request parameters'}`);
            } else if (err.response?.status === 404) {
                alert('Shipping failed: Order not found');
            } else if (err.response?.status === 409) {
                alert('Shipping failed: Order status does not allow shipping');
            } else {
                alert(`Shipping failed: ${err.message || 'Network error, please try again   '}`);
            }
        } finally {
            setShipLoading(false);
        }
    };

    // Handle order delivery
    const handleDeliverOrder = async () => {
        try {
            setDeliverLoading(true);
            


            // 2. prepare delivery data
            const deliveredData = {
                orderId: orderId,
                status: 'DELIVERED',  // order status changed to delivered
                userId: user?.userId,
                paymentTime: new Date().toISOString(),  // payment time
                // Additional payment-related information can be added
                // paymentMethod: 'ALIPAY',  // payment method
                // transactionId: 'TXN123456',  // transaction ID
            };

            // 3. Call delivery API

            const response = await api.post(`/orders/${orderId}/deliver`, deliveredData);


            // 4. Update local state    
            setOrder(prev => ({
                ...prev,
                status: 'DELIVERED',
                updateTime: new Date().toISOString()
            }));

            // 5. Notify user
            alert('Delivery successful! Order status has been updated to delivered.');

            // 6. Return to order list
            navigate('/menu?tab=OrderList');
            
        } catch (err: any) {
            console.error('Delivery failed:', err);

            // More detailed error handling
            if (err.response?.status === 400) {
                alert(`Delivery failed: ${err.response.data.message || 'Invalid request parameters'}`);
            } else if (err.response?.status === 404) {
                alert('Delivery failed: Order not found');
            } else if (err.response?.status === 409) {
                alert('Delivery failed: Order status does not allow delivery');
            } else {
                alert(`Delivery failed: ${err.message || 'Network error, please try again'}`);
            }
        } finally {
            setDeliverLoading(false);
        }
    };
    // Handle cancel edit
    const handleCancel = () => {
        if (window.confirm('Are you sure you want to cancel editing? Unsaved changes will be lost.')) {
            navigate('/menu?tab=OrderList');
        }
    };

    return (
        <div style={{ padding: '20px' }}>
            <div className="header">
                <h1>{orderId === 'new' ? 'Create New Order' : 'Edit Order'}</h1>
                <div style={{ marginBottom: '20px' }}>
                    <button 
                        type="button" 
                        onClick={() => setActiveTab('order')}
                        style={{
                            padding: '10px 20px',
                            marginRight: '10px',
                            backgroundColor: activeTab === 'order' ? '#4CAF50' : '#f0f0f0',
                            color: activeTab === 'order' ? 'white' : 'black',
                            border: 'none',
                            cursor: 'pointer'
                        }}
                    >
                        Order Information
                    </button>
                    <button 
                        type="button" 
                        onClick={() => setActiveTab('details')}
                        style={{
                            padding: '10px 20px',
                           backgroundColor: activeTab === 'details' ? '#4CAF50' : '#f0f0f0',
                            color: activeTab === 'details' ? 'white' : 'black',
                            border: 'none',
                            cursor: 'pointer'
                         }}
                    >
                        Order Details ({orderDetails.length})
                    </button>
                </div>
            </div>

            {activeTab === 'order' && (
                <div className="centered-container">
                    <table className='aligned-table'>
                        <thead>
                            <tr>
                                <th colSpan={2}>order basic information</th>
                            </tr>
                        </thead>
                        <tbody>
                            <tr>
                                <td>
                                    <label>Order No:</label>
                                    <input 
                                        type="text" 
                                        name="orderNo" 
                                        value={order.orderNo}
                                        onChange={(e) => handleOrderChange('orderNo', e.target.value)}
                                        style={{ width: '200px' }}
                                        readOnly={orderId !== 'new'}
                                        disabled
                                    />
                                </td>
                                <td>
                                    <label>User ID:</label>
                                    <input 
                                        type="text" 
                                        name="userId" 
                                        value={order.userId}
                                        onChange={(e) => handleOrderChange('userId', e.target.value)}
                                        style={{ width: '200px' }}
                                        readOnly
                                        disabled
                                    />
                                </td>
                            </tr>
                            <tr>
                                <td>
                                    <label>Order Status:</label>
                                    <select 
                                        value={order.status} 
                                        onChange={(e) => handleOrderChange('status', e.target.value)}
                                        
                                        style={{ width: '200px' }}
                                        disabled   // disabled to prevent manual change, status should be changed through specific actions (pay, ship, deliver)

                                    >
                                        <option value="">--select status--</option>
                                        {statusOptions.map(status => (
                                            <option key={status} value={status}>{status}</option>
                                        ))}
                                    </select>
                                </td>
                                <td>
                                    <label>Payment Status:</label>
                                    <select 
                                        value={order.paymentStatus} 
                                        onChange={(e) => handleOrderChange('paymentStatus', e.target.value)}
                                        style={{ width: '200px' }}
                                        disabled   // disabled to prevent manual change, status should be changed through specific actions (pay, ship, deliver)
                                    >
                                        <option value="">--Select Payment Status--</option>
                                        {paymentStatusOptions.map(status => (
                                            <option key={status} value={status}>{status}</option>
                                        ))}
                                    </select>
                                </td>
                            </tr>
                            <tr>
                                <td>
                                    <label>order total:</label>
                                    <input 
                                        type="number" 
                                        name="totalAmount" 
                                        value={order.totalAmount}
                                        readOnly
                                        style={{ 
                                            width: '200px', 
                                            backgroundColor: '#f0f0f0',
                                            fontWeight: 'bold'
                                        }}
                                        disabled
                                    />
                                </td>
                                <td>
                                    <label>Creation Time:</label>
                                    <input 
                                        type="text" 
                                        name="createTime" 
                                        value={order.createTime || 'N/A'}
                                        readOnly
                                        style={{ width: '200px', backgroundColor: '#f0f0f0' }}
                                        disabled
                                    />
                                </td>
                            </tr>
                        </tbody>
                    </table>
                </div>
            )}

            {activeTab === 'details' && (
                <div>
                    <div style={{ marginBottom: '20px', textAlign: 'right' }}>
                        <button 
                            type="button" 
                            onClick={addDetailRow}
                            hidden={isAdmin||order.status !== 'PENDING'}  // admin and non-pending orders cannot be edited, so hide add button
                            style={{
                                padding: '8px 16px',
                                backgroundColor: '#4CAF50',
                                color: 'white',
                                border: 'none',
                                cursor: 'pointer'
                            }}
                        >
                            + add product
                        </button>
                    </div>

                    <div className="centered-container">
                        <table className='aligned-table' style={{ width: '100%' }}>
                            <thead>
                                <tr>
                                    <th>Serial No.</th>
                                    <th>Product</th>
                                    <th>Quantity</th>
                                    <th>Unit Price</th>
                                    <th>Subtotal</th>
                                    <th>Stock</th>
                                    <th>Action</th>
                                </tr>
                            </thead>
                            <tbody>
                                {orderDetails.map((detail, index) => (
                                    <tr key={detail.id || index}>
                                        <td>{index + 1}</td>
                                        <td>
                                            <select 
                                                value={detail.productId}
                                                onChange={(e) => handleDetailChange(index, 'productId', e.target.value)}
                                                style={{ width: '250px' }}
                                                disabled={isAdmin || order.status !== 'PENDING'}   // 新增readOnly属性，实现只读效果
                                            >
                                                <option value="">--select product--</option>
                                                {productOptions.map(product => (
                                                    <option key={product.id} value={product.id}>
                                                        {product.name} (¥{product.price})
                                                    </option>
                                                ))}
                                            </select>
                                            <input 
                                                type="text" 
                                                value={detail.productName}
                                                placeholder="product name"
                                                readOnly
                                                style={{ width: '150px', marginLeft: '10px', backgroundColor: '#f0f0f0' }}
                                            />
                                        </td>
                                        <td>
                                            <input 
                                                type="number" 
                                                min="1"
                                                value={detail.quantity}
                                                onChange={(e) => handleDetailChange(index, 'quantity', Number(e.target.value))}
                                                readOnly={isAdmin || order.status !== 'PENDING'} 
                                                style={{ width: '80px' }}
                                            />
                                        </td>
                                        <td>
                                            <input 
                                                type="number" 
                                                min="0"
                                                step="0.01"
                                                value={detail.unitPrice}
                                                onChange={(e) => handleDetailChange(index, 'unitPrice', Number(e.target.value))}
                                                style={{ width: '100px' }}
                                                readOnly
                                            />
                                        </td>
                                        <td>
                                            <input 
                                                type="number" 
                                                value={detail.lineTotal}
                                                readOnly
                                                style={{ 
                                                    width: '100px', 
                                                    backgroundColor: '#f0f0f0',
                                                    fontWeight: 'bold'
                                                }}
                                            />
                                        </td>
                                        <td>
                                            <input 
                                                type="number" 
                                                value={detail.stock}
                                                readOnly
                                                onChange={(e) => handleDetailChange(index, 'stock', Number(e.target.value))}
                                                style={{ width: '80px' }}
                                            />
                                        </td>
                                        <td>
                                            {orderDetails.length > 1 && (
                                                <button 
                                                    type="button" 
                                                    onClick={() => removeDetailRow(index)}
                                                    hidden={isAdmin || order.status !== 'PENDING'}
                                                    style={{
                                                        padding: '4px 8px',
                                                        backgroundColor: '#f44336',
                                                        color: 'white',
                                                        border: 'none',
                                                        cursor: 'pointer'
                                                    }}
                                                >
                                                    delete
                                                </button>
                                            )}
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                            <tfoot>
                                <tr>
                                    <td colSpan={4} style={{ textAlign: 'right', fontWeight: 'bold' }}>
                                        Order Total:
                                    </td>
                                    <td>
                                        <input 
                                            type="number" 
                                            value={order.totalAmount}
                                            readOnly
                                            style={{ 
                                                width: '100px', 
                                                backgroundColor: '#f0f0f0',
                                                fontWeight: 'bold',
                                                color: '#f44336'
                                            }}
                                        />
                                    </td>
                                    <td></td>
                                </tr>
                            </tfoot>
                        </table>
                    </div>
                </div>
            )}

            <div style={{ marginTop: '30px', textAlign: 'center' }}>
                <button 
                    type="button" 
                    onClick={handleSaveOrder}
                    disabled={saveLoading}
                    hidden={isAdmin||order.status !== 'PENDING'}  // only admin can see the ship button
                    style={{
                        padding: '10px 30px',
                        marginRight: '20px',
                        backgroundColor: '#4CAF50',
                        color: 'white',
                        border: 'none',
                        cursor: saveLoading ? 'not-allowed' : 'pointer',
                        opacity: saveLoading ? 0.7 : 1
                    }}
                >
                    {saveLoading ? 'saving...' : 'save order'}
                </button>
                <button 
                    type="button" 
                    onClick={handleCancel}
                    hidden={isAdmin||order.status !== 'PENDING'}  // only admin can see the ship button
                    style={{
                        padding: '10px 30px',
                        backgroundColor: '#9e9e9e',
                        color: 'white',
                        border: 'none',
                        cursor: 'pointer',
                        marginRight: '20px',
                    }}
                >
                    Cancel Order
                </button>
                <button 
                    type="button" 
                    onClick={handlePayOrder}
                    disabled={payLoading||user?.role !== 'USER'}  // only user can pay, and order must be in pending status
                    hidden={isAdmin||order.status !== 'PENDING'}  // only admin can see the ship button
                    // visible={user?.role === 'ADMIN'}  // only admin can see the pay button
                    style={{
                        padding: '10px 30px',
                        marginRight: '20px',
                        backgroundColor: '#4CAF50',
                        color: 'white',
                        border: 'none',
                        cursor: payLoading ? 'not-allowed' : 'pointer',
                        opacity: payLoading ? 0.7 : 1
                    }}
                >
                    {payLoading ? 'paying...' : 'pay order'}
                </button>
                <button 
                    type="button" 
                    onClick={handleShipOrder}
                    disabled={shipLoading}  // only admin can ship, and order must be in paid status
                    hidden={!isAdmin||order.status !== 'PAID'}  // only admin can see the ship button
                    style={{
                        padding: '10px 30px',
                        marginRight: '20px',
                        backgroundColor: '#4CAF50',
                        color: 'white',
                        border: 'none',
                        cursor: shipLoading ? 'not-allowed' : 'pointer',
                        opacity: shipLoading ? 0.7 : 1
                    }}
                >
                    {shipLoading ? 'shipping...' : 'ship order'}
                </button>
                <button className='deliver-button'
                    type="button" 
                    onClick={handleDeliverOrder}
                    disabled={deliverLoading}  // only admin can deliver
                    hidden={!isAdmin||order.status !== 'SHIPPED'}  // only admin can see the deliver button
                    style={{
                        cursor: deliverLoading ? 'not-allowed' : 'pointer',
                        opacity: deliverLoading ? 0.7 : 1
                    }}
                >
                    {deliverLoading ? 'delivering...' : 'deliver order'}
                </button>
            </div>
        </div>
    );
};

export default OrderDetailEdit;