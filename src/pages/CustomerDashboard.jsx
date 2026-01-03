import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { customerAuthAPI } from '../services/api';
import { useState, useEffect } from 'react';

const CustomerDashboard = () => {
  const { user, logout } = useAuth();
  const [summary, setSummary] = useState(null);
  const [fruits, setFruits] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      setLoading(true);
      const [summaryData, fruitsData] = await Promise.all([
        customerAuthAPI.getSummary(),
        customerAuthAPI.getMyFruits(),
      ]);
      setSummary(summaryData);
      setFruits(fruitsData);
    } catch (error) {
      console.error('Error loading customer data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    logout();
    window.location.href = '/login';
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 p-4 flex items-center justify-center">
        <div className="text-xl">Loading...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-blue-600 text-white p-4 flex justify-between items-center">
        <h1 className="text-2xl font-bold">Fruit Chamber App - Customer Portal</h1>
        <div className="flex items-center space-x-4">
          <span className="text-sm">Welcome, {user?.name}</span>
          <button
            onClick={handleLogout}
            className="bg-blue-700 px-4 py-2 rounded hover:bg-blue-800 text-sm"
          >
            Logout
          </button>
        </div>
      </header>

      <div className="max-w-6xl mx-auto p-4">
        {/* Summary Cards */}
        {summary && (
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8 mt-8">
            <div className="bg-white rounded-lg shadow-md p-6 text-center">
              <div className="text-4xl font-bold text-gray-800 mb-2">{summary.totalFruits}</div>
              <div className="text-gray-600">Total Fruits</div>
            </div>
            <div className="bg-white rounded-lg shadow-md p-6 text-center">
              <div className="text-4xl font-bold text-gray-800 mb-2">{summary.totalBoxes}</div>
              <div className="text-gray-600">Total Boxes</div>
            </div>
            <div className="bg-white rounded-lg shadow-md p-6 text-center">
              <div className="text-4xl font-bold text-gray-800 mb-2">₹{summary.totalRent.toFixed(2)}</div>
              <div className="text-gray-600">Total Rent</div>
            </div>
            <div className="bg-white rounded-lg shadow-md p-6 text-center">
              <div className="text-4xl font-bold text-red-600 mb-2">₹{summary.pendingRent.toFixed(2)}</div>
              <div className="text-gray-600">Pending Rent</div>
            </div>
          </div>
        )}

        {/* Customer Info */}
        {summary?.customer && (
          <div className="bg-white rounded-lg shadow-md p-6 mb-6">
            <h2 className="text-xl font-bold mb-4">My Information</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <p className="text-gray-600">Name: <span className="font-semibold">{summary.customer.name}</span></p>
              </div>
              <div>
                <p className="text-gray-600">Phone: <span className="font-semibold">{summary.customer.phone}</span></p>
              </div>
              {summary.customer.email && (
                <div>
                  <p className="text-gray-600">Email: <span className="font-semibold">{summary.customer.email}</span></p>
                </div>
              )}
              {summary.customer.address && (
                <div>
                  <p className="text-gray-600">Address: <span className="font-semibold">{summary.customer.address}</span></p>
                </div>
              )}
            </div>
          </div>
        )}

        {/* My Fruits */}
        <div className="bg-white rounded-lg shadow-md">
          <div className="p-6 border-b">
            <h2 className="text-xl font-bold">My Fruit Storage</h2>
          </div>
          <div className="p-6">
            {fruits.length > 0 ? (
              <div className="space-y-4">
                {fruits.map((fruit) => (
                  <div
                    key={fruit._id}
                    className="border rounded-lg p-4 hover:shadow-md transition"
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex-1">
                        <Link
                          to={`/customer/fruits/${fruit._id}`}
                          className="text-xl font-semibold text-blue-600 hover:underline"
                        >
                          {fruit.name}
                        </Link>
                        <div className="mt-2 grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                          <div>
                            <span className="text-gray-600">Total Boxes:</span>{' '}
                            <span className="font-semibold">{fruit.totalBoxes}</span>
                          </div>
                          <div>
                            <span className="text-gray-600">Current Boxes:</span>{' '}
                            <span className="font-semibold">{fruit.currentBoxes}</span>
                          </div>
                          <div>
                            <span className="text-gray-600">Chamber:</span>{' '}
                            <span className="font-semibold">{fruit.chamber || 'N/A'}</span>
                          </div>
                          <div>
                            <span className="text-gray-600">Rent/Box:</span>{' '}
                            <span className="font-semibold">₹{fruit.rentPerBox}</span>
                          </div>
                        </div>
                      </div>
                      <Link
                        to={`/customer/fruits/${fruit._id}/bill`}
                        className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition ml-4"
                      >
                        View Bill
                      </Link>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-8 text-gray-500">
                No fruits stored yet.
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default CustomerDashboard;

