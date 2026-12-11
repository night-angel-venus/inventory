import { Routes, Route, BrowserRouter } from 'react-router-dom';
import Dashboard from './pages/Dashboard';
import Items from './pages/Items';
import Orders from './pages/Orders';
import StockManagement from './pages/StockManagement';
import Login from './pages/Login';
import Layout from './components/Layout';
import ProtectedRoute from './components/ProtectedRoute';

function App() {
  return (
    
      <Routes>
        {/* Public Route - Matches the redirect in ProtectedRoute */}
        <Route path="/login" element={<Login />} />

        {/* Protected Routes */}
        <Route element={<ProtectedRoute />}>
          <Route element={<Layout />}>
            <Route path="/dashboard" element={<Dashboard />} />
            <Route path="/stock" element={<StockManagement />} />
            <Route path="/orders" element={<Orders />} />
            <Route path="/items" element={<Items />} />
          </Route>
        </Route>
      </Routes>
  
  );
}

export default App;