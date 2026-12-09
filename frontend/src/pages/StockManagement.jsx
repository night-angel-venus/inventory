import { useState, useEffect } from 'react'
import apiClient from '../api/client'


function StockManagement() {

    // items
    const [items, setItems] = useState([])
    // orders
    const [orders, setOrders] = useState([])

    const [transaction, setTransaction] = useState('IN')

    const [formData, setFormData] = useState({
        item_id: '',
        dr_id: '',
        quantity: ''
    });

    const [message, setMessage] = useState({ type: '', text: '' });


    useEffect(() => {
        fetchItems();
    }, []);


    useEffect(() => {
        fetchOrders(transaction);
        setFormData(prev => ({ ...prev, dr_id: '' }));
    }, [transaction]);


    const fetchItems = async () => {
        try {
            const response = await apiClient.get('/items/');
            setItems(response.data);
            // console.log(response.data);
        } catch (error) {
            console.error('Failed to fetch items:', error)
        }
    }

    const fetchOrders = async (type) => {
        try {
            const response = await apiClient.get(`/dr-orders/?type=${type}`);
            setOrders(response.data)
        } catch (error) {
            console.error("Failed to fecth orders:", error)
        }
    }

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData({ ...formData, [name]: value });
    }

    const handleSubmit = async (e) => {
        e.preventDefault();

        const payload = {
            item_id: Number(formData.item_id),
            dr_id: Number(formData.dr_id),
            quantity: Number(formData.quantity)
        }

        const endpoint = transaction === 'IN' ? '/stock/in' : '/stock/out';


        try {
            await apiClient.post(endpoint, payload);

            setMessage({ type: 'success', text: `Successfully processed Stock ${transaction}!` });

            setFormData({ ...formData, quantity: '' })

            fetchItems();

        } catch (error) {
            const errorDetail = error.response?.data?.detail || 'An error occurred';
            setMessage({ type: 'error', text: errorDetail });
            console.log(error);
        }

    }



    return (
        <div>
            <h1>Stock Management</h1>

            <label>
                <input
                    type="radio"
                    value="IN"
                    checked={transaction === 'IN'}
                    onChange={(e) => setTransaction(e.target.value)}
                />

                Stock In
            </label>

            <label>
                <input
                    type="radio"
                    value="OUT"
                    checked={transaction === 'OUT'}
                    onChange={(e) => setTransaction(e.target.value)}
                />

                Stock Out
            </label>

            {message.text && (
                <div style={{
                    padding: '10px',
                    marginBottom: '15px',
                    backgroundColor: message.type === 'error' ? '#ffebee' : '#e8f5e9',
                    color: message.type === 'error' ? 'red' : 'green',
                    border: `1px solid ${message.type === 'error' ? 'red' : 'green'}`
                }}>
                    <strong>{message.text}</strong>
                </div>
            )}

            <form onSubmit={handleSubmit}>
                <div>
                    <label>Order No.:</label>
                    <select
                        name="dr_id"
                        value={formData.dr_id}
                        onChange={handleChange}>
                        <option value="">
                            Select {transaction === 'IN' ? 'Service Invoice' : 'Delivery Receipt'}
                        </option>

                        {/* Actual Order Nos. */}

                        {orders.map((order) => (
                            <option value={order.id} key={order.id}>
                                {order.order_no}
                            </option>
                        ))}
                    </select>

                    <label>Item:</label>
                    <select
                        name="item_id"
                        value={formData.item_id}
                        onChange={handleChange}>
                        <option value="">
                            Select Item
                        </option>

                        {/* Actual Order Nos. */}

                        {items.map((item) => (
                            <option value={item.id} key={item.id}>
                                {item.name}
                            </option>
                        ))}
                    </select>

                    <input
                        type="number"
                        name="quantity"
                        value={formData.quantity}
                        onChange={handleChange}
                        placeholder="Quantity"
                    />

                    <button type="submit">Submit</button>

                </div>
            </form>
        </div>
    )
}

export default StockManagement