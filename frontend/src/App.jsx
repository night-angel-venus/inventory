import { useState, useEffect } from 'react'
import apiClient from './api/client'
import { Routes, Route, Link } from 'react-router-dom';
import Dashboard from './pages/Dashboard';
import Items from './pages/Items';
import Orders from './pages/Orders';
import Stock from './pages/Stock';
import StockManagement from './pages/StockManagement';

function App() {
  const [items, setItems] = useState([])

  useEffect(() => {
    apiClient.get('/items')
    .then(response => setItems(response.data))
    .catch(error => console.error("Error fetching:", error));
  }, []);

  return (
    <div>
     <nav>
        <ul>
          <li><Link to="/">Dashboard</Link></li>
          <li><Link to="/items">Item Registry</Link></li>
          <li><Link to="/dr-orders">DR Orders</Link></li>
          <li><Link to="/stock">Stock In/Out</Link></li>
        </ul>
     </nav>


     <main>
        <Routes>
          <Route path="/" element={<Dashboard/>}/>
          <Route path="/items" element={<Items/>}/>
          <Route path="/orders" element={<Orders/>}/>
          <Route path="/stock" element={<StockManagement/>}/>
        </Routes>
     </main>
    </div>
  )
}

export default App
