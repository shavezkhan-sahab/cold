import { useParams, Link } from 'react-router-dom';
import { useStore } from '../context/StoreContext';
import { useAuth } from '../context/AuthContext';
import { fruitAPI } from '../services/api';
import { useState, useEffect } from 'react';

const CustomerDetail = () => {
  const { id } = useParams();
  const { user } = useAuth();
  const { customers, deleteFruit, updateCustomer, calculateTotalRent, calculatePendingRent } = useStore();
  const [isEditing, setIsEditing] = useState(false);
  const [editData, setEditData] = useState({ name: '', phone: '', email: '', address: '' });
  const [fruits, setFruits] = useState([]);
  const [loading, setLoading] = useState(true);
  
  const isAdmin = user?.role === 'admin';

  const customer = customers.find(c => c._id === id);

  useEffect(() => {
    if (id) {
      loadFruits();
    }
  }, [id]);

  // Reload fruits when customer data changes (e.g., after adding fruit)
  useEffect(() => {
    if (id && customers.length > 0) {
      loadFruits();
    }
  }, [customers.length]);

  const loadFruits = async () => {
    try {
      setLoading(true);
      const data = await fruitAPI.getByCustomer(id);
      setFruits(data || []);
    } catch (error) {
      console.error('Error loading fruits:', error);
      setFruits([]);
      // Show error message to user
      if (error.message) {
        console.error('Fruit loading error:', error.message);
      }
    } finally {
      setLoading(false);
    }
  };

  if (!customer) {
    return (
      <div className="min-h-screen bg-gray-50 p-4">
        <div className="max-w-4xl mx-auto">
          <Link to="/customers" className="text-blue-600 hover:underline mb-4 inline-block">
            ← Back
          </Link>
          <p className="text-center text-gray-500">Customer not found</p>
        </div>
      </div>
    );
  }

  const handleEdit = () => {
    setEditData({
      name: customer.name,
      phone: customer.phone,
      email: customer.email || '',
      address: customer.address || '',
    });
    setIsEditing(true);
  };

  const handleSave = async () => {
    try {
      await updateCustomer(id, editData);
      setIsEditing(false);
    } catch (error) {
      alert('Error updating customer: ' + error.message);
    }
  };

  const handleDeleteFruit = async (fruitId) => {
    if (window.confirm('Are you sure you want to delete this fruit?')) {
      try {
        await deleteFruit(id, fruitId);
        await loadFruits();
      } catch (error) {
        alert('Error deleting fruit: ' + error.message);
      }
    }
  };

  const totalRent = fruits.reduce((sum, f) => sum + calculateTotalRent(f), 0);
  const totalPaid = fruits.reduce((sum, f) =>
    sum + (f.payments?.reduce((pSum, p) => pSum + p.amount, 0) || 0), 0
  );
  const netDue = totalRent - totalPaid;

  return (
    <div className="min-h-screen bg-gray-50 p-4">
      <div className="max-w-4xl mx-auto">
        <Link to="/customers" className="text-blue-600 hover:underline mb-4 inline-block">
          ← Back
        </Link>

        <div className="bg-white rounded-lg shadow-md p-6 mb-6">
          <div className="flex items-start justify-between mb-4">
            <div className="flex items-center space-x-4">
              <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center">
                <span className="text-blue-600 font-bold text-2xl">
                  {customer.name.charAt(0).toUpperCase()}
                </span>
              </div>
              <div>
                {isEditing ? (
                  <div className="space-y-2">
                    <input
                      type="text"
                      value={editData.name}
                      onChange={(e) => setEditData({ ...editData, name: e.target.value })}
                      className="px-2 py-1 border rounded"
                    />
                    <input
                      type="tel"
                      value={editData.phone}
                      onChange={(e) => setEditData({ ...editData, phone: e.target.value })}
                      className="px-2 py-1 border rounded block"
                    />
                    <input
                      type="email"
                      value={editData.email}
                      onChange={(e) => setEditData({ ...editData, email: e.target.value })}
                      className="px-2 py-1 border rounded block"
                      placeholder="Email"
                    />
                    <input
                      type="text"
                      value={editData.address}
                      onChange={(e) => setEditData({ ...editData, address: e.target.value })}
                      className="px-2 py-1 border rounded block"
                    />
                    <button
                      onClick={handleSave}
                      className="bg-blue-500 text-white px-3 py-1 rounded text-sm"
                    >
                      Save
                    </button>
                  </div>
                ) : (
                  <>
                    <p className="text-lg font-semibold">Name: {customer.name}</p>
                    <p className="text-gray-600">Phone: {customer.phone}</p>
                    {customer.email && <p className="text-gray-600">Email: {customer.email}</p>}
                    <p className="text-gray-600">Address: {customer.address || 'N/A'}</p>
                  </>
                )}
              </div>
            </div>
            {!isEditing && (
              <button
                onClick={handleEdit}
                className="text-blue-600 hover:text-blue-800"
              >
                <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                  <path d="M13.586 3.586a2 2 0 112.828 2.828l-.793.793-2.828-2.828.793-.793zM11.379 5.793L3 14.172V17h2.828l8.38-8.379-2.83-2.828z" />
                </svg>
              </button>
            )}
          </div>

          <div className="mt-4 space-y-2">
            <p className="text-green-600 font-semibold">Total Rent: ₹{totalRent.toFixed(2)}</p>
            <p className="text-green-600 font-semibold">Amount Paid: ₹{totalPaid.toFixed(2)}</p>
            <p className="text-red-600 font-semibold">Net Due: ₹{netDue.toFixed(2)}</p>
          </div>
        </div>

        <div className="flex space-x-4 mb-6 items-center">
          <div className="bg-green-100 text-green-800 px-4 py-2 rounded-lg font-semibold">
            Total Fruits: {fruits.length}
          </div>
          {isAdmin && (
            <Link
              to={`/customers/${id}/fruits/new`}
              className="bg-blue-600 text-white px-6 py-2 rounded-lg font-semibold hover:bg-blue-700 transition shadow-md"
            >
              + Add Fruit
            </Link>
          )}
        </div>

        <div className="flex items-center justify-between mb-4">
          <h3 className="text-xl font-bold text-green-600">Available Fruits</h3>
          {isAdmin && (
            <button
              onClick={loadFruits}
              className="text-blue-600 hover:text-blue-800 text-sm font-semibold"
            >
              ↻ Refresh
            </button>
          )}
        </div>

        {loading ? (
          <div className="text-center py-8 text-gray-500">Loading fruits...</div>
        ) : (
          <div className="space-y-4">
            {fruits && fruits.length > 0 ? (
              fruits.map((fruit) => (
                <div
                  key={fruit._id}
                  className="bg-white rounded-lg shadow-md p-4 flex items-center justify-between"
                >
                  <div className="flex-1">
                    <Link
                      to={`/customers/${id}/fruits/${fruit._id}`}
                      className="text-blue-600 hover:underline font-semibold text-lg"
                    >
                      Fruit: {fruit.name}
                    </Link>
                    <div className="mt-2 grid grid-cols-2 md:grid-cols-4 gap-2 text-sm">
                      <p className="text-gray-600">
                        Chamber: <span className="text-blue-600 font-semibold">{fruit.chamber || 'N/A'}</span>
                      </p>
                      <p className="text-gray-600">
                        Total: <span className="font-semibold">{fruit.totalBoxes}</span>
                      </p>
                      <p className="text-gray-600">
                        Current: <span className="font-semibold">{fruit.currentBoxes}</span>
                      </p>
                      <p className="text-gray-600">
                        Rent/Box: <span className="font-semibold">₹{fruit.rentPerBox}</span>
                      </p>
                    </div>
                  </div>
                  {isAdmin && (
                    <button
                      onClick={() => handleDeleteFruit(fruit._id)}
                      className="bg-red-500 text-white px-4 py-2 rounded-lg hover:bg-red-600 transition ml-4"
                    >
                      Delete
                    </button>
                  )}
                </div>
              ))
            ) : (
              <div className="text-center py-8 text-gray-500 bg-white rounded-lg shadow-md p-6">
                <p className="text-lg mb-2">No fruits added yet.</p>
                {isAdmin && (
                  <p className="text-sm text-gray-400">Click "+ Add Fruit" button above to add your first fruit!</p>
                )}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default CustomerDetail;
