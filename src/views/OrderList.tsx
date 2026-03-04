import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { Link } from 'react-router-dom'; 
import { useNavigate } from 'react-router-dom';
import type { Box } from '../types/Box';
import type { OrderQueryDTO } from '../types/OrderQueryDTO';
import avatarImage from '../icon/blank-profile-picture-973460_1280.webp';
import '../css/OrderList.css'; // Import the CSS fil
import DataTable from '../components/DataTable';
import type { Column } from '../components/DataTable';

import { useSelector } from 'react-redux';
import type { RootState } from '../redux/store';
import api from '../services/api'
import type { User } from '../types/User';




const OrderList = () => {
    const [boxes, setBoxes] = useState<Box[]>([]);
    const [loading, setLoading] = useState(true);
    const navigate = useNavigate(); 
    // OrderQueryDTO form state
    const [qUserId, setQUserId] = useState<string>('');
    const [qStatus, setQStatus] = useState<string>('');
    const [qPaymentStatus, setQPaymentStatus] = useState<string>('');
    const [qProductName, setQProductName] = useState<string>('');
    const [qMinAmount, setQMinAmount] = useState<string>('');
    const [qMaxAmount, setQMaxAmount] = useState<string>('');
    const [qStartTime, setQStartTime] = useState<string>('');
    const [qEndTime, setQEndTime] = useState<string>('');
    const [qSortField, setQSortField] = useState<string>('createTime');
    const [qSortOrder, setQSortOrder] = useState<'ASC' | 'DESC'>('DESC');
    const [qPageNum, setQPageNum] = useState<number>(1);
    const [qPageSize, setQPageSize] = useState<number>(10);
    const [qRole, setQRole] = useState<string>('');
    const [qLoginUserId, setQLoginUserId] = useState<number>(0);




    // productOptions must be state to trigger re-render when fetched
    const [productOptions, setProductOptions] = useState<string[]>([]);
    // Get logged in user from Redux store
    const user = useSelector((state: RootState) => state.auth.user);
    // 状态选项
    const statusOptions = ['PENDING', 'PAID', 'SHIPPED', 'CANCELLED', 'DELIVERED'];
    const paymentStatusOptions = ['UNPAID', 'PAYING', 'PAID', 'FAILED'];

    console.log('user', user);

    useEffect(() => {

        if (user) {
            setQRole(user.role || '');
            setQLoginUserId(user.userId || 0);
        }        

 
        const dto = buildQueryDTO(user);
        const fetchData =  async () => {
            try {
                const response = await api.post('/orders/query',dto);
                console.log('Fetched orders:', response.data);
                setBoxes(response.data || []);
            } catch (err) {
                console.error('There was an error!', err);
            } finally {
                setLoading(false);
            }
        };
        const fetchProduct =  async () => {
            try {
                const response = await api.get('/product/list');
                const dataArr: any[] = response.data || [];
                const opts: string[] = Array.from(new Set(dataArr.map((p) => String(p.name)).filter(Boolean)));
                setProductOptions(opts);

            } catch (err) {
                console.error('There was an error!', err);
            } finally {
                setLoading(false);
            }
        };
        if(user) {
            fetchData();
            fetchProduct();
        }
        }, [user]);

        // const handleEdit = async (row: Box) => {
        //     try {
        //         const response = await axios.post(`http://localhost:8091/api/updateVocabulary/${row.id}`, '');
        //         setBoxes((prev) => prev.map(b => b.id === row.id ? { ...b, ...response.data, successMessage: 'Vocabulary updated successfully!' } : b));
        //         setTimeout(() => setBoxes((prev) => prev.map(b => b.id === row.id ? { ...b, successMessage: '' } : b)), 3000);
        //     } catch (err) {
        //         console.error(err);
        //     }
        // };
    const handleEdit = (row: Box) => {
        navigate(`/orders/${row.id}/edit`);
    };
    const columns: Column<Box>[] = [
        { key: 'id', title: 'id' },
        { key: 'orderNo', title: 'orderNo' },
        { key: 'userId', title: 'userId' },
        { key: 'status', title: 'status' },
        { key: 'totalAmount', title: 'totalAmount' },
    ];

//    const productOptions = Array.from(new Set(boxes.map(b => b.productName).filter(Boolean)));

    // Build a product catalog from boxes (dedupe by productId)
    const productCatalog = boxes.reduce((acc: { id?: number; name?: string; unitPrice?: number }[], b) => {
        if (!b.productId) return acc;
        if (acc.find(p => p.id === b.productId)) return acc;
        acc.push({ id: b.productId as number, name: b.productName, unitPrice: (b as any).price ?? 0 });
        return acc;
    }, [] as { id?: number; name?: string; unitPrice?: number }[]);

    type OrderLine = { id: number; productId?: number; productName?: string; unitPrice: number; qty: number; lineTotal: number };
    const [orderLines, setOrderLines] = useState<OrderLine[]>([]);

    const addEmptyLine = () => {
        setOrderLines(prev => [...prev, { id: Date.now(), productId: undefined, productName: undefined, unitPrice: 0, qty: 1, lineTotal: 0 }]);
    };

    const removeLine = (id: number) => {
        setOrderLines(prev => prev.filter(l => l.id !== id));
    };

    const updateLineProduct = (lineId: number, productId?: number) => {
        const prod = productCatalog.find(p => p.id === productId);
        setOrderLines(prev => prev.map(l => {
            if (l.id !== lineId) return l;
            const unit = prod?.unitPrice ?? 0;
            const name = prod?.name ?? '';
            const qty = l.qty || 1;
            const total = unit * qty;
            return { ...l, productId, productName: name, unitPrice: unit, lineTotal: total };
        }));
    };

    const updateLineQty = (lineId: number, qty: number) => {
        setOrderLines(prev => prev.map(l => l.id === lineId ? { ...l, qty, lineTotal: l.unitPrice * qty } : l));
    };

    const updateLineUnitPrice = (lineId: number, unitPrice: number) => {
        setOrderLines(prev => prev.map(l => l.id === lineId ? { ...l, unitPrice, lineTotal: unitPrice * l.qty } : l));
    };

    const orderTotal = orderLines.reduce((s, l) => s + (l.lineTotal || 0), 0);

    const handleSaveOrder = async () => {
        const payload = {
            lines: orderLines.map(l => ({ productId: l.productId, qty: l.qty, unitPrice: l.unitPrice })),
            totalAmount: orderTotal,
        };
        try {
            const resp = await api.post('/orders/create', payload);
          
            // clear order
            setOrderLines([]);
        } catch (err) {
            console.error('Save order failed', err);
        }
    };

    const buildQueryDTO = (currentUser: any ): OrderQueryDTO => {
        const dto: OrderQueryDTO = {};
        if (qUserId) dto.userId = Number(qUserId);
        if (qStatus) dto.status = qStatus;
        if (qPaymentStatus) dto.paymentStatus = qPaymentStatus;
        if (qProductName) dto.productName = qProductName;
        if (qMinAmount) dto.minAmount = Number(qMinAmount);
        if (qMaxAmount) dto.maxAmount = Number(qMaxAmount);
        if (qStartTime) dto.startTime = qStartTime;
        if (qEndTime) dto.endTime = qEndTime;
        if (qSortField) dto.sortField = qSortField;
        if (qSortOrder) dto.sortOrder = qSortOrder;
        dto.pageNum = qPageNum;
        dto.pageSize = qPageSize;
        if (currentUser?.role) dto.role = currentUser.role;  // 直接使用传入的 user
        if (currentUser?.userId) dto.loginUserId = currentUser.userId;
        return dto;
    };

    const handleSearch = async () => {
        const dto = buildQueryDTO(user);
        setLoading(true);
        try {
            const response = await api.post('/orders/query', dto);
            setBoxes(response.data || []);
        } catch (err) {
            console.error('Search error', err);
        } finally {
            setLoading(false);
        }
    };

    return (
            <div>
                <div>
                    <div className="centered-container1">
                        <table className='aligned-table'>
                            <thead>
                                <tr>
                                    <th>ProductName</th>
                                    <th>UserName</th>
                                </tr>
                            </thead>
                            <tbody>
                                <tr>
                                    <td>
                                        <label>ProductName :</label>
                                        <select value={qProductName} onChange={(e) => setQProductName(e.target.value)}>
                                            <option value="">--All--</option>
                                            {productOptions.map((p) => (
                                                <option key={p} value={p}>{p}</option>
                                            ))}
                                        </select>
                                    </td>
                                    <td>
                                        <label>UserId :</label>
                                        <input type="text" name="userId" value={qUserId} onChange={(e) => setQUserId(e.target.value)} />
                                    </td>
                                </tr>
                                <tr>
                                    <td>
                                        <label>Status :</label>
                                        <select  name="status" value={qStatus} onChange={(e) => setQStatus(e.target.value)}> 
                                        <option value="">--select status--</option>
                                        {statusOptions.map(status => (
                                            <option key={status} value={status}>{status}</option>
                                        ))}
                                        </select>
                                    </td>
                                    <td>
                                        <label>PaymentStatus :</label>
                                        <select name="paymentStatus" value={qPaymentStatus} onChange={(e) => setQPaymentStatus(e.target.value)} >
                                        <option value="">--Select Payment Status--</option>
                                        {paymentStatusOptions.map(status => (
                                            <option key={status} value={status}>{status}</option>
                                        ))}
                                        </select>
                                    </td>
                                </tr>
                                <tr>
                                    <td>
                                        <label>Min Amount :</label>
                                        <input type="number" name="minAmount" value={qMinAmount} onChange={(e) => setQMinAmount(e.target.value)} placeholder="min" />
                                    </td>
                                    <td>
                                        <label>Max Amount :</label>
                                        <input type="number" name="maxAmount" value={qMaxAmount} onChange={(e) => setQMaxAmount(e.target.value)} placeholder="max" />
                                    </td>
                                </tr>
                                <tr>
                                    <td>
                                        <label>Start Time :</label>
                                        <input type="datetime-local" name="startTime" value={qStartTime} onChange={(e) => setQStartTime(e.target.value)} />
                                    </td>
                                    <td>
                                        <label>End Time :</label>
                                        <input type="datetime-local" name="endTime" value={qEndTime} onChange={(e) => setQEndTime(e.target.value)} />
                                    </td>
                                </tr>
                                <tr>
                                    <td>
                                        <label>Sort Field :</label>
                                        <select value={qSortField} onChange={(e) => setQSortField(e.target.value)}>
                                            <option value="createTime">createTime</option>
                                            <option value="orderNo">orderNo</option>
                                            <option value="totalAmount">totalAmount</option>
                                        </select>
                                    </td>
                                    <td>
                                        <label>Sort Order :</label>
                                        <select value={qSortOrder} onChange={(e) => setQSortOrder(e.target.value as 'ASC' | 'DESC')}>
                                            <option value="DESC">DESC</option>
                                            <option value="ASC">ASC</option>
                                        </select>
                                    </td>
                                </tr>
                                <tr>
                                    <td>
                                        <button type="button" onClick={handleSearch}>Search</button>
                                    </td>
                                    <td>
                                        <button type="button" onClick={() => {
                                            setQUserId(''); setQStatus(''); setQPaymentStatus(''); setQProductName('');
                                            setQMinAmount(''); setQMaxAmount(''); setQStartTime(''); setQEndTime('');
                                            setQSortField('createTime'); setQSortOrder('DESC'); setQPageNum(1); setQPageSize(10);
                                            setQRole('');
                                        }}>Reset</button>
                                    </td>
                                </tr>
                            </tbody>
                        </table>
                    </div>
                </div>
{/*fff  */}     <br />
                <br />
                <div>
                    <div className="header">
                        <h1>Order List</h1>
                    </div>    
                    <div>
                        <DataTable<Box>
                            columns={columns}
                            data={boxes}
                            loading={loading}
                            rowKey="id"
                            onEdit={handleEdit}
                            pageSize={5}
                        />
                    </div>

                </div>
            </div>
        );
};

export default OrderList;
