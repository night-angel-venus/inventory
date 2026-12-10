import { useState, useEffect } from "react"
import apiClient from "../api/client"

function Orders() {

  const [orders, setOrders] = useState([]);
  const [selectedOrder, setSelectedOrder] = useState(null)

  const [filters, setFilters] = useState({
    keyword: '',
    date: '',
    month: '',
    year: ''
  })

  useEffect(() => {
    fetchOrders();
  }, []);

  const fetchOrders = async() => {
    try {
      
      const params = new URLSearchParams();
    
      if (filters.keyword) params.append('keyword', filters.keyword);
      if (filters.date) params.append('date', filters.date)
      if (filters.month) params.append('date', filters.month)
      if (filters.year) params.append('date', filters.year)

      const response = await apiClient.get(`/dr-orders/?${params.toString()}`);
      setOrders(response.data);
    } catch (error) {
      console.error('Error: ', error)
    }
  }

  const handleChange = (e) => {

    const {name, value} = e.target;
    setFilters({...filters, [name]:value})
  }

  const applyFilters = (e) => {
    e.preventDefault();
    fetchOrders();
  }

  const viewDetails = async (orderId) => {
    try {
      const response = await apiClient.get(`/dr-orders/${orderId}`);
      setSelectedOrder(response.data)
    } catch (error) {
      console.error("Error fetching details", error);
    }
  }


  return (
    <div>
      {/* Filters */}

        <form onSubmit={applyFilters}>
          <h1>Filters</h1>

          <div>

            <input 
            type="text"
            name="keyword"
            value={filters.keyword}
            onChange={handleChange}
            placeholder="Order No."
            />
            <input 
            type="text"
            name="date"
            value={filters.date}
            onChange={handleChange}
            placeholder="Date"
            />
            <input 
            type="text"
            name="month"
            value={filters.month}
            onChange={handleChange}
            placeholder="Month"
            />
            <input 
            type="text"
            name="year"
            value={filters.year}
            onChange={handleChange}
            placeholder="Year"
            />
          </div>

          <button type="submit">Search</button>
          <button type="button" onClick={()=>{
            setFilters({
              keyword: '',
              date: '',
              month:'',
              year: ''
            });

            apiClient.get('/dr-orders').then(response => setOrders(response.data))
          }}>Reset</button>

      </form>

      <main>
        {orders.map((order) => (
          <div key={order.id}>
            <h1>{order.order_no}</h1>
            <h1>{order.date}</h1>
            <h1>{order.type === 'IN' ? "Stock In" : "Stock Out"}</h1>
            <button onClick={() => viewDetails(order.id)}>View Items</button>
          </div>
        ))}


        <div className="ring">

          {
            selectedOrder && (
            <div>
            {selectedOrder.items.map((item, index) => (
              <div key={index}>
              <h1>{item.item_name}: {item.quantity}</h1>
              </div>
            ))
          }
          </div>

          )}

          <button onClick={()=> setSelectedOrder(null)}>
            Close
          </button>
        </div>
      </main>



    </div>
   )
}

export default Orders