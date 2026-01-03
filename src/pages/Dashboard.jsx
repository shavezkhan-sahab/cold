import { Link } from 'react-router-dom';
import { useStore } from '../context/StoreContext';
import { useState, useEffect } from 'react';

const Dashboard = () => {
  const { getDashboardStats, getTodaysActivities, getPendingRentCollections, getFruitWiseBoxes } = useStore();
  const [stats, setStats] = useState({
    totalCustomers: 0,
    pendingRent: 0,
    totalBoxesStored: 0,
    fruitTypesStored: 0,
  });
  const [activities, setActivities] = useState([]);
  const [pendingRent, setPendingRent] = useState([]);
  const [fruitWiseBoxes, setFruitWiseBoxes] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadDashboardData();
  }, []);

  const loadDashboardData = async () => {
    try {
      setLoading(true);
      const [statsData, activitiesData, pendingRentData, fruitWiseData] = await Promise.all([
        getDashboardStats(),
        Promise.resolve(getTodaysActivities()),
        getPendingRentCollections(),
        getFruitWiseBoxes(),
      ]);
      setStats(statsData);
      setActivities(activitiesData);
      setPendingRent(pendingRentData);
      setFruitWiseBoxes(fruitWiseData);
    } catch (error) {
      console.error('Error loading dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

  const maxBoxes = Math.max(...fruitWiseBoxes.map(f => f.boxes), 1);

  const today = new Date();
  const formattedDate = today.toLocaleDateString('en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric'
  });

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 p-4 flex items-center justify-center">
        <div className="text-xl">Loading dashboard...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 p-4">
      <div className="max-w-7xl mx-auto">
        <Link to="/" className="text-blue-600 hover:underline mb-4 inline-block">
          ← Back
        </Link>

        <h1 className="text-3xl font-bold text-center mb-8">Admin Dashboard</h1>

        {/* Summary Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
          <div className="bg-white rounded-lg shadow-md p-6 text-center">
            <div className="text-4xl font-bold text-gray-800 mb-2">{stats.totalCustomers}</div>
            <div className="text-gray-600">Total Customers</div>
          </div>
          <div className="bg-white rounded-lg shadow-md p-6 text-center">
            <div className="text-4xl font-bold text-gray-800 mb-2">₹{stats.pendingRent.toFixed(2)}</div>
            <div className="text-gray-600">Pending Rent</div>
          </div>
          <div className="bg-white rounded-lg shadow-md p-6 text-center">
            <div className="text-4xl font-bold text-gray-800 mb-2">{stats.totalBoxesStored}</div>
            <div className="text-gray-600">Total Boxes Stored</div>
          </div>
          <div className="bg-white rounded-lg shadow-md p-6 text-center">
            <div className="text-4xl font-bold text-gray-800 mb-2">{stats.fruitTypesStored}</div>
            <div className="text-gray-600">Fruit Types Stored</div>
          </div>
        </div>

        {/* Today's Activity */}
        <div className="bg-white rounded-lg shadow-md mb-8">
          <div className="bg-blue-100 rounded-t-lg p-4 flex items-center">
            <svg className="w-5 h-5 mr-2 text-blue-600" fill="currentColor" viewBox="0 0 20 20">
              <path fillRule="evenodd" d="M6 2a1 1 0 00-1 1v1H4a2 2 0 00-2 2v10a2 2 0 002 2h12a2 2 0 002-2V6a2 2 0 00-2-2h-1V3a1 1 0 10-2 0v1H7V3a1 1 0 00-1-1zm0 5a1 1 0 000 2h8a1 1 0 100-2H6z" clipRule="evenodd" />
            </svg>
            <h2 className="text-xl font-semibold text-blue-600">
              Today's Activity - {formattedDate}
            </h2>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Time</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Activity</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Customer</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Fruit</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Boxes</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {activities.length > 0 ? (
                  activities.map((activity) => (
                    <tr key={activity._id}>
                      <td className="px-4 py-3 text-sm text-gray-900">{activity.time}</td>
                      <td className="px-4 py-3 text-sm text-gray-900">{activity.activity}</td>
                      <td className="px-4 py-3 text-sm text-gray-900">{activity.customer}</td>
                      <td className="px-4 py-3 text-sm text-gray-900">{activity.fruit || '-'}</td>
                      <td className="px-4 py-3 text-sm text-gray-900">{activity.boxes}</td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan="5" className="px-4 py-8 text-center text-gray-500">
                      No activities today
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Pending Rent Collection */}
        <div className="bg-white rounded-lg shadow-md mb-8">
          <div className="bg-blue-100 rounded-t-lg p-4 flex items-center">
            <svg className="w-5 h-5 mr-2 text-blue-600" fill="currentColor" viewBox="0 0 20 20">
              <path d="M8 16.5a1.5 1.5 0 11-3 0 1.5 1.5 0 013 0zM15 16.5a1.5 1.5 0 11-3 0 1.5 1.5 0 013 0z" />
              <path d="M3 4a1 1 0 00-1 1v10a1 1 0 001 1h1.05a2.5 2.5 0 014.9 0H10a1 1 0 001-1V5a1 1 0 00-1-1H3zM14 7a1 1 0 00-1 1v6.05A2.5 2.5 0 0115.95 16H17a1 1 0 001-1v-5a1 1 0 00-.293-.707l-2-2A1 1 0 0015 7h-1z" />
            </svg>
            <h2 className="text-xl font-semibold text-blue-600">Pending Rent Collection</h2>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Customer</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Fruit</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Boxes</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Months Stored</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Rent/Box</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Total Rent</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {pendingRent.length > 0 ? (
                  pendingRent.map((rent, index) => (
                    <tr key={index}>
                      <td className="px-4 py-3 text-sm text-gray-900">{rent.customerName}</td>
                      <td className="px-4 py-3 text-sm text-gray-900">{rent.fruitName}</td>
                      <td className="px-4 py-3 text-sm text-gray-900">{rent.boxes}</td>
                      <td className="px-4 py-3 text-sm text-gray-900">{rent.monthsStored}</td>
                      <td className="px-4 py-3 text-sm text-gray-900">₹{rent.rentPerBox}</td>
                      <td className="px-4 py-3 text-sm text-gray-900">₹{rent.totalRent.toFixed(2)}</td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan="6" className="px-4 py-8 text-center text-gray-500">
                      No pending rent
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Fruit-wise Total Boxes Stored Chart */}
        {fruitWiseBoxes.length > 0 && (
          <div className="bg-white rounded-lg shadow-md">
            <div className="bg-blue-100 rounded-t-lg p-4 flex items-center">
              <svg className="w-5 h-5 mr-2 text-blue-600" fill="currentColor" viewBox="0 0 20 20">
                <path d="M2 11a1 1 0 011-1h2a1 1 0 011 1v5a1 1 0 01-1 1H3a1 1 0 01-1-1v-5zM8 7a1 1 0 011-1h2a1 1 0 011 1v9a1 1 0 01-1 1H9a1 1 0 01-1-1V7zM14 4a1 1 0 011-1h2a1 1 0 011 1v12a1 1 0 01-1 1h-2a1 1 0 01-1-1V4z" />
              </svg>
              <h2 className="text-xl font-semibold text-blue-600">Fruit-wise Total Boxes Stored</h2>
            </div>
            <div className="p-6">
              <div className="flex items-end justify-center space-x-8 h-64">
                {fruitWiseBoxes.map((fruit) => {
                  const height = (fruit.boxes / maxBoxes) * 100;
                  return (
                    <div key={fruit.name} className="flex flex-col items-center">
                      <div className="w-16 flex flex-col justify-end" style={{ height: '200px' }}>
                        <div
                          className="bg-blue-600 w-full rounded-t transition-all"
                          style={{ height: `${Math.max(height, 5)}%` }}
                        ></div>
                      </div>
                      <div className="mt-2 text-sm font-medium text-gray-700">{fruit.name}</div>
                      <div className="text-xs text-gray-500">{fruit.boxes}</div>
                    </div>
                  );
                })}
              </div>
              <div className="mt-4 text-center">
                <div className="text-sm text-gray-600">Box Count</div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default Dashboard;
