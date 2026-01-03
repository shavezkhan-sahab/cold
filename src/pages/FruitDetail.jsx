import { useParams, Link, useNavigate } from 'react-router-dom';
import { useStore } from '../context/StoreContext';
import { fruitAPI } from '../services/api';
import { useState, useEffect } from 'react';

const FruitDetail = () => {
  const { customerId, fruitId } = useParams();
  const navigate = useNavigate();
  const { withdrawBoxes, addPayment, deleteFruit, calculatePendingRent, calculateTotalRent } = useStore();
  const [fruit, setFruit] = useState(null);
  const [loading, setLoading] = useState(true);
  const [showWithdrawModal, setShowWithdrawModal] = useState(false);
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [withdrawData, setWithdrawData] = useState({ boxes: '', months: '1' });
  const [paymentAmount, setPaymentAmount] = useState('');

  useEffect(() => {
    loadFruit();
  }, [fruitId]);

  const loadFruit = async () => {
    try {
      setLoading(true);
      const data = await fruitAPI.getById(fruitId);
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
          <Link to={`/customers/${customerId}`} className="text-blue-600 hover:underline mb-4 inline-block">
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
          <Link to={`/customers/${customerId}`} className="text-blue-600 hover:underline mb-4 inline-block">
            ← Back
          </Link>
          <p className="text-center text-gray-500">Fruit not found</p>
        </div>
      </div>
    );
  }

  const handleWithdraw = async () => {
    if (withdrawData.boxes && parseInt(withdrawData.boxes) > 0) {
      try {
        await withdrawBoxes(customerId, fruitId, parseInt(withdrawData.boxes), parseInt(withdrawData.months));
        setShowWithdrawModal(false);
        setWithdrawData({ boxes: '', months: '1' });
        await loadFruit();
      } catch (error) {
        alert('Error withdrawing boxes: ' + error.message);
      }
    }
  };

  const handlePayment = async () => {
    if (paymentAmount && parseFloat(paymentAmount) > 0) {
      try {
        await addPayment(customerId, fruitId, paymentAmount);
        setShowPaymentModal(false);
        setPaymentAmount('');
        await loadFruit();
      } catch (error) {
        alert('Error adding payment: ' + error.message);
      }
    }
  };

  const handleDelete = async () => {
    if (window.confirm('Are you sure you want to delete this fruit entry?')) {
      try {
        await deleteFruit(customerId, fruitId);
        navigate(`/customers/${customerId}`);
      } catch (error) {
        alert('Error deleting fruit: ' + error.message);
      }
    }
  };

  const arrivalDate = new Date(fruit.createdAt);
  const now = new Date();
  const diffTime = Math.abs(now - arrivalDate);
  const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24));
  const months = Math.floor(diffDays / 30);
  const days = diffDays % 30;
  const duration = `${months}m ${days}d`;

  const totalRent = calculateTotalRent(fruit);
  const pendingRent = calculatePendingRent(fruit);
  const totalPaid = fruit.payments?.reduce((sum, p) => sum + p.amount, 0) || 0;

  return (
    <div className="min-h-screen bg-gray-50 p-4">
      <div className="max-w-4xl mx-auto">
        <div className="bg-blue-600 text-white p-4 rounded-t-lg flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <Link to={`/customers/${customerId}`} className="text-white hover:underline">
              ← Back
            </Link>
            <button className="bg-blue-700 px-3 py-1 rounded">≡ Menu</button>
          </div>
          <h1 className="text-xl font-bold">{fruit.name}</h1>
          <div className="bg-green-600 px-4 py-1 rounded">
            Total: ₹{pendingRent.toFixed(2)}
          </div>
        </div>

        <div className="bg-white rounded-b-lg shadow-md p-6">
          <Link
            to={`/customers/${customerId}/fruits/new`}
            className="block w-full bg-green-600 text-white py-3 px-6 rounded-lg text-center font-semibold hover:bg-green-700 transition mb-6"
          >
            + Add New Box
          </Link>

          <div className="bg-blue-50 rounded-lg p-4 mb-4">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-semibold text-blue-600">
                {fruit.chamber || '1'} {arrivalDate.toLocaleDateString('en-GB', { day: '2-digit', month: '2-digit', year: 'numeric' })} - {arrivalDate.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })}
              </h2>
              <div className="flex space-x-2">
                <Link
                  to={`/customers/${customerId}/fruits/${fruitId}/bill`}
                  className="bg-blue-500 text-white px-4 py-2 rounded text-sm hover:bg-blue-600"
                >
                  Bill
                </Link>
                <button
                  onClick={() => setShowWithdrawModal(true)}
                  className="bg-red-500 text-white px-4 py-2 rounded text-sm hover:bg-red-600"
                >
                  Remove
                </button>
                <button
                  onClick={() => setShowPaymentModal(true)}
                  className="bg-green-500 text-white px-4 py-2 rounded text-sm hover:bg-green-600"
                >
                  Pay
                </button>
              </div>
            </div>

            <div className="grid grid-cols-3 gap-4 mb-4">
              <div>
                <div className="text-sm text-gray-600">TOTAL:</div>
                <div className="text-lg font-bold">{fruit.totalBoxes}</div>
              </div>
              <div>
                <div className="text-sm text-gray-600">CURRENT:</div>
                <div className="text-lg font-bold">{fruit.currentBoxes}</div>
              </div>
              <div>
                <div className="text-sm text-gray-600">DURATION:</div>
                <div className="text-lg font-bold">{duration}</div>
              </div>
              <div>
                <div className="text-sm text-gray-600">RATE:</div>
                <div className="text-lg font-bold">₹{fruit.rentPerBox}</div>
              </div>
              <div>
                <div className="text-sm text-gray-600">STORE:</div>
                <div className="text-lg font-bold">₹{totalRent.toFixed(2)}</div>
              </div>
              <div>
                <div className="text-sm text-gray-600">DUE:</div>
                <div className="text-lg font-bold text-red-600">₹{pendingRent.toFixed(2)}</div>
              </div>
            </div>

            <div className="mt-4">
              <h3 className="font-semibold mb-2">TRANSACTION HISTORY</h3>
              
              {fruit.transactions && fruit.transactions.length > 0 && (
                <div className="mb-4">
                  <h4 className="text-sm font-semibold text-gray-700 mb-2">Removed Boxes:</h4>
                  {fruit.transactions.map((tx) => (
                    <div key={tx._id || tx.id} className="bg-gray-50 p-3 rounded mb-2 flex justify-between items-center">
                      <div>
                        <p className="text-sm">
                          {tx.boxes} boxes removed on {new Date(tx.date).toLocaleDateString('en-GB', { day: '2-digit', month: '2-digit', year: 'numeric' })} {new Date(tx.date).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })}
                        </p>
                        <p className="text-sm text-gray-600">
                          Rent: ₹{tx.rent.toFixed(2)} for {tx.months} month{tx.months > 1 ? 's' : ''}
                        </p>
                      </div>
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
            </div>

            <button
              onClick={handleDelete}
              className="mt-4 w-full bg-red-500 text-white py-2 px-4 rounded-lg hover:bg-red-600 transition"
            >
              Delete Entity
            </button>
          </div>
        </div>
      </div>

      {/* Withdraw Modal */}
      {showWithdrawModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 max-w-md w-full mx-4">
            <h3 className="text-xl font-bold mb-4">Withdraw Boxes</h3>
            <div className="space-y-4">
              <div>
                <label className="block text-gray-700 font-semibold mb-2">Number of Boxes</label>
                <input
                  type="number"
                  value={withdrawData.boxes}
                  onChange={(e) => setWithdrawData({ ...withdrawData, boxes: e.target.value })}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg"
                  max={fruit.currentBoxes}
                />
              </div>
              <div>
                <label className="block text-gray-700 font-semibold mb-2">Months Stored</label>
                <input
                  type="number"
                  value={withdrawData.months}
                  onChange={(e) => setWithdrawData({ ...withdrawData, months: e.target.value })}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg"
                  min="1"
                />
              </div>
            </div>
            <div className="flex space-x-4 mt-6">
              <button
                onClick={handleWithdraw}
                className="flex-1 bg-blue-600 text-white py-2 px-4 rounded-lg hover:bg-blue-700"
              >
                Confirm
              </button>
              <button
                onClick={() => setShowWithdrawModal(false)}
                className="flex-1 bg-gray-300 text-gray-700 py-2 px-4 rounded-lg hover:bg-gray-400"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Payment Modal */}
      {showPaymentModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 max-w-md w-full mx-4">
            <h3 className="text-xl font-bold mb-4">Add Payment</h3>
            <div>
              <label className="block text-gray-700 font-semibold mb-2">Amount (₹)</label>
              <input
                type="number"
                value={paymentAmount}
                onChange={(e) => setPaymentAmount(e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg"
                placeholder="Enter amount"
              />
            </div>
            <div className="flex space-x-4 mt-6">
              <button
                onClick={handlePayment}
                className="flex-1 bg-green-600 text-white py-2 px-4 rounded-lg hover:bg-green-700"
              >
                Add Payment
              </button>
              <button
                onClick={() => setShowPaymentModal(false)}
                className="flex-1 bg-gray-300 text-gray-700 py-2 px-4 rounded-lg hover:bg-gray-400"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default FruitDetail;
