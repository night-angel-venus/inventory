import { useState, useEffect } from "react"
import apiClient from "../api/client"


function Dashboard() {

  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const response = await apiClient.get('/dashboard/');
        setData(response.data);
      } catch (error) {
        console.error("Error: ", error)
      } finally {
        setLoading(false); // Ensures loading stops even if it fails
      }
    }

    fetchData();
  }, []);



  if (loading) return <p>Loading dashboard...</p>;
  if (!data) return <p>Failed to load data.</p>;


  return (
    <div>
      <h1>Dashboard</h1>


      <div>
        <h1>Total Office Stock: {data.total_current_stock}</h1>
        <h1>{new Date().getFullYear()}</h1>
        <h1>Stocked in: {data.total_in_this_year}</h1>
        <h1>Stocked out: {data.total_out_this_year}</h1>

        <h1>This Month</h1>
        <h1>Stocked in: {data.total_in_this_month}</h1>
        <h1>Stocked out: {data.total_out_this_month}</h1>
      </div>


      <div>
        <h1>Most Recent Orders</h1>

        {
          data.most_recent_orders.map((order) => (
            <div key={order.id}>
              <h1>{order.order_no}</h1>
              <h1>{order.date}</h1>
              <h1>{order.type}</h1>
            </div>
          ))
        }
      </div>

    </div>
  )
}

export default Dashboard