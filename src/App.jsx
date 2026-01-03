import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { StoreProvider } from './context/StoreContext';
import ProtectedRoute from './components/ProtectedRoute';
import Login from './pages/Login';
import Register from './pages/Register';
import CustomerRegister from './pages/CustomerRegister';
import Home from './pages/Home';
import CustomerDashboard from './pages/CustomerDashboard';
import CustomerFruitDetail from './pages/CustomerFruitDetail';
import CustomerRentBill from './pages/CustomerRentBill';
import CustomerList from './pages/CustomerList';
import AddCustomer from './pages/AddCustomer';
import CustomerDetail from './pages/CustomerDetail';
import Dashboard from './pages/Dashboard';
import FruitDetail from './pages/FruitDetail';
import RentBill from './pages/RentBill';
import AddFruit from './pages/AddFruit';

function App() {
  return (
    <AuthProvider>
      <StoreProvider>
        <Router>
          <Routes>
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />
            <Route path="/customer/register" element={<CustomerRegister />} />
            <Route
              path="/"
              element={
                <ProtectedRoute>
                  <Home />
                </ProtectedRoute>
              }
            />
            <Route
              path="/customer/dashboard"
              element={
                <ProtectedRoute>
                  <CustomerDashboard />
                </ProtectedRoute>
              }
            />
            <Route
              path="/customer/fruits/:id"
              element={
                <ProtectedRoute>
                  <CustomerFruitDetail />
                </ProtectedRoute>
              }
            />
            <Route
              path="/customer/fruits/:id/bill"
              element={
                <ProtectedRoute>
                  <CustomerRentBill />
                </ProtectedRoute>
              }
            />
            <Route
              path="/dashboard"
              element={
                <ProtectedRoute>
                  <Dashboard />
                </ProtectedRoute>
              }
            />
            <Route
              path="/customers"
              element={
                <ProtectedRoute>
                  <CustomerList />
                </ProtectedRoute>
              }
            />
            <Route
              path="/customers/new"
              element={
                <ProtectedRoute>
                  <AddCustomer />
                </ProtectedRoute>
              }
            />
            <Route
              path="/customers/:id"
              element={
                <ProtectedRoute>
                  <CustomerDetail />
                </ProtectedRoute>
              }
            />
            <Route
              path="/customers/:customerId/fruits/new"
              element={
                <ProtectedRoute>
                  <AddFruit />
                </ProtectedRoute>
              }
            />
            <Route
              path="/customers/:customerId/fruits/:fruitId"
              element={
                <ProtectedRoute>
                  <FruitDetail />
                </ProtectedRoute>
              }
            />
            <Route
              path="/customers/:customerId/fruits/:fruitId/bill"
              element={
                <ProtectedRoute>
                  <RentBill />
                </ProtectedRoute>
              }
            />
          </Routes>
        </Router>
      </StoreProvider>
    </AuthProvider>
  );
}

export default App;
