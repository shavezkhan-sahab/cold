import { useParams, Link } from 'react-router-dom';
import { fruitAPI } from '../services/api';
import { useState, useEffect } from 'react';

const RentBill = () => {
  const { customerId, fruitId } = useParams();
  const [billData, setBillData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadBill();
  }, [fruitId]);

  const loadBill = async () => {
    try {
      setLoading(true);
      const data = await fruitAPI.getBill(fruitId);
      setBillData(data);
    } catch (error) {
      console.error('Error loading bill:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 p-4">
        <div className="max-w-4xl mx-auto">
          <Link to={`/customers/${customerId}/fruits/${fruitId}`} className="text-purple-600 hover:underline mb-4 inline-block">
            ← Back
          </Link>
          <p className="text-center text-gray-500">Loading bill...</p>
        </div>
      </div>
    );
  }

  if (!billData) {
    return (
      <div className="min-h-screen bg-gray-50 p-4">
        <div className="max-w-4xl mx-auto">
          <Link to={`/customers/${customerId}/fruits/${fruitId}`} className="text-purple-600 hover:underline mb-4 inline-block">
            ← Back
          </Link>
          <p className="text-center text-gray-500">Bill not found</p>
        </div>
      </div>
    );
  }

  const { fruit, customer, totalRent, pendingRent, totalPaid, monthsStored } = billData;
  const arrivalDate = new Date(fruit.createdAt);

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-100 via-blue-100 to-pink-100 p-4">
      <div className="max-w-4xl mx-auto">
        <Link to={`/customers/${customerId}/fruits/${fruitId}`} className="text-purple-600 hover:underline mb-4 inline-block">
          ← Back
        </Link>

        <h1 className="text-3xl font-bold text-purple-600 text-center mb-8">Fruit Chamber Rent Bill</h1>

        <div className="bg-white rounded-lg shadow-lg p-6 space-y-6">
          {/* Customer Details */}
          <div>
            <h2 className="text-xl font-bold text-gray-800 mb-4">CUSTOMER DETAILS</h2>
            <div className="space-y-2">
              <div>
                <span className="font-semibold">CUSTOMER NAME:</span> {customer.name}
              </div>
              <div>
                <span className="font-semibold">PHONE NUMBER:</span> {customer.phone}
              </div>
            </div>
          </div>

          {/* Payment History */}
          <div>
            <h2 className="text-xl font-bold text-gray-800 mb-4">PAYMENT HISTORY</h2>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">DATE & TIME</th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">AMOUNT PAID</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200">
                  {fruit.payments && fruit.payments.length > 0 ? (
                    <>
                      {fruit.payments.map((payment) => (
                        <tr key={payment._id || payment.id}>
                          <td className="px-4 py-3 text-sm text-gray-900">
                            {new Date(payment.date).toLocaleDateString('en-GB', { day: '2-digit', month: '2-digit', year: 'numeric' })} {new Date(payment.date).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })}
                          </td>
                          <td className="px-4 py-3 text-sm text-gray-900">Rs.{payment.amount.toFixed(2)}</td>
                        </tr>
                      ))}
                      <tr className="bg-green-50">
                        <td className="px-4 py-3 font-semibold text-green-700">TOTAL AMOUNT PAID</td>
                        <td className="px-4 py-3 font-semibold text-green-700">Rs.{totalPaid.toFixed(2)}</td>
                      </tr>
                    </>
                  ) : (
                    <tr>
                      <td colSpan="2" className="px-4 py-8 text-center text-gray-500">
                        No payments recorded
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>

          {/* Fruit Storage Details */}
          <div>
            <h2 className="text-xl font-bold text-gray-800 mb-4">FRUIT STORAGE DETAILS</h2>
            <div className="space-y-2">
              <div>
                <span className="font-semibold">FRUIT NAME:</span> {fruit.name}
              </div>
              <div>
                <span className="font-semibold">ARRIVAL DATE & TIME:</span>{' '}
                {arrivalDate.toLocaleDateString('en-GB', { day: '2-digit', month: '2-digit', year: 'numeric' })} {arrivalDate.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })}
              </div>
              <div>
                <span className="font-semibold">TOTAL BOXES STORED:</span> {fruit.totalBoxes}
              </div>
              <div>
                <span className="font-semibold">RENT PER BOX PER MONTH:</span> Rs.{fruit.rentPerBox}
              </div>
              <div>
                <span className="font-semibold">CURRENT BOXES (STORED):</span> {fruit.currentBoxes}
              </div>
            </div>
          </div>

          {/* Box Withdrawal History */}
          <div>
            <h2 className="text-xl font-bold text-gray-800 mb-4">BOX WITHDRAWAL HISTORY</h2>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">DATE & TIME</th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">BOXES WITHDRAWN</th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">RENT</th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">MONTHS</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200">
                  {fruit.transactions && fruit.transactions.length > 0 ? (
                    fruit.transactions.map((tx) => (
                      <tr key={tx._id || tx.id}>
                        <td className="px-4 py-3 text-sm text-gray-900">
                          {new Date(tx.date).toLocaleDateString('en-GB', { day: '2-digit', month: '2-digit', year: 'numeric' })} {new Date(tx.date).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })}
                        </td>
                        <td className="px-4 py-3 text-sm text-gray-900">{tx.boxes}</td>
                        <td className="px-4 py-3 text-sm text-gray-900">₹{tx.rent.toFixed(2)}</td>
                        <td className="px-4 py-3 text-sm text-gray-900">{tx.months}</td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan="4" className="px-4 py-8 text-center text-gray-500">
                        No withdrawals recorded
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default RentBill;
