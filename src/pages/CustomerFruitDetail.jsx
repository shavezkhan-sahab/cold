import { useParams, Link } from 'react-router-dom';
import { customerAuthAPI } from '../services/api';
import { useState, useEffect } from 'react';

const CustomerFruitDetail = () => {
  const { id } = useParams();
  const [fruit, setFruit] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadFruit();
  }, [id]);

  const loadFruit = async () => {
    try {
      setLoading(true);
      const data = await customerAuthAPI.getMyFruitById(id);
      setFruit(data);
    } catch (error) {
      console.error('Error loading fruit:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 p-4">
        <div className="max-w-4xl mx-auto">
          <Link to="/customer/dashboard" className="text-blue-600 hover:underline mb-4 inline-block">
            ← Back
          </Link>
          <p className="text-center text-gray-500">Loading...</p>
        </div>
      </div>
    );
  }

  if (!fruit) {
    return (
      <div className="min-h-screen bg-gray-50 p-4">
        <div className="max-w-4xl mx-auto">
          <Link to="/customer/dashboard" className="text-blue-600 hover:underline mb-4 inline-block">
            ← Back
          </Link>
          <p className="text-center text-gray-500">Fruit not found</p>
        </div>
      </div>
    );
  }

  const arrivalDate = new Date(fruit.createdAt);
  const now = new Date();
  const diffTime = Math.abs(now - arrivalDate);
  const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24));
  const months = Math.floor(diffDays / 30);
  const days = diffDays % 30;
  const duration = `${months}m ${days}d`;

  // Calculate rent
  const calculateTotalRent = (fruit) => {
    if (!fruit) return 0;
    const arrivalDate = new Date(fruit.createdAt);
    const now = new Date();
    const monthsStored = Math.max(1, Math.ceil((now - arrivalDate) / (1000 * 60 * 60 * 24 * 30)));
    return fruit.currentBoxes * fruit.rentPerBox * monthsStored;
  };

  const calculatePendingRent = (fruit) => {
    if (!fruit || fruit.currentBoxes === 0) return 0;
    const arrivalDate = new Date(fruit.createdAt);
    const now = new Date();
    const monthsStored = Math.max(1, Math.ceil((now - arrivalDate) / (1000 * 60 * 60 * 24 * 30)));
    const totalRent = fruit.currentBoxes * fruit.rentPerBox * monthsStored;
    const totalPaid = fruit.payments?.reduce((sum, p) => sum + p.amount, 0) || 0;
    return Math.max(0, totalRent - totalPaid);
  };

  const totalRent = calculateTotalRent(fruit);
  const pendingRent = calculatePendingRent(fruit);
  const totalPaid = fruit.payments?.reduce((sum, p) => sum + p.amount, 0) || 0;

  return (
    <div className="min-h-screen bg-gray-50 p-4">
      <div className="max-w-4xl mx-auto">
        <Link to="/customer/dashboard" className="text-blue-600 hover:underline mb-4 inline-block">
          ← Back to Dashboard
        </Link>

        <div className="bg-white rounded-lg shadow-md p-6">
          <h1 className="text-3xl font-bold mb-6">{fruit.name} Storage Details</h1>

          <div className="bg-blue-50 rounded-lg p-6 mb-6">
            <div className="grid grid-cols-2 md:grid-cols-3 gap-4 mb-4">
              <div>
                <div className="text-sm text-gray-600">TOTAL BOXES:</div>
                <div className="text-lg font-bold">{fruit.totalBoxes}</div>
              </div>
              <div>
                <div className="text-sm text-gray-600">CURRENT BOXES:</div>
                <div className="text-lg font-bold">{fruit.currentBoxes}</div>
              </div>
              <div>
                <div className="text-sm text-gray-600">DURATION:</div>
                <div className="text-lg font-bold">{duration}</div>
              </div>
              <div>
                <div className="text-sm text-gray-600">RATE PER BOX:</div>
                <div className="text-lg font-bold">₹{fruit.rentPerBox}</div>
              </div>
              <div>
                <div className="text-sm text-gray-600">TOTAL RENT:</div>
                <div className="text-lg font-bold">₹{totalRent.toFixed(2)}</div>
              </div>
              <div>
                <div className="text-sm text-gray-600">PENDING:</div>
                <div className="text-lg font-bold text-red-600">₹{pendingRent.toFixed(2)}</div>
              </div>
            </div>
          </div>

          <div className="mb-6">
            <h3 className="text-lg font-semibold mb-4">Transaction History</h3>
            
            {fruit.transactions && fruit.transactions.length > 0 && (
              <div className="mb-4">
                <h4 className="text-sm font-semibold text-gray-700 mb-2">Box Withdrawals:</h4>
                {fruit.transactions.map((tx) => (
                  <div key={tx._id || tx.id} className="bg-gray-50 p-3 rounded mb-2">
                    <p className="text-sm">
                      {tx.boxes} boxes removed on {new Date(tx.date).toLocaleDateString('en-GB', { day: '2-digit', month: '2-digit', year: 'numeric' })} {new Date(tx.date).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })}
                    </p>
                    <p className="text-sm text-gray-600">
                      Rent: ₹{tx.rent.toFixed(2)} for {tx.months} month{tx.months > 1 ? 's' : ''}
                    </p>
                  </div>
                ))}
              </div>
            )}

            {fruit.payments && fruit.payments.length > 0 && (
              <div>
                <h4 className="text-sm font-semibold text-gray-700 mb-2">Payments Received:</h4>
                {fruit.payments.map((payment) => (
                  <div key={payment._id || payment.id} className="bg-green-50 p-3 rounded mb-2">
                    <p className="text-sm">
                      Payment: ₹{payment.amount.toFixed(2)} on {new Date(payment.date).toLocaleDateString('en-GB', { day: '2-digit', month: '2-digit', year: 'numeric' })} {new Date(payment.date).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })}
                    </p>
                  </div>
                ))}
              </div>
            )}

            {(!fruit.transactions || fruit.transactions.length === 0) && 
             (!fruit.payments || fruit.payments.length === 0) && (
              <p className="text-gray-500 text-center py-4">No transactions yet</p>
            )}
          </div>

          <Link
            to={`/customer/fruits/${id}/bill`}
            className="block w-full bg-blue-600 text-white py-3 px-6 rounded-lg text-center font-semibold hover:bg-blue-700 transition"
          >
            View Full Bill
          </Link>
        </div>
      </div>
    </div>
  );
};

export default CustomerFruitDetail;

