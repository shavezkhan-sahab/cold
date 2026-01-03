import { useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { useStore } from '../context/StoreContext';

const AddFruit = () => {
  const { customerId } = useParams();
  const navigate = useNavigate();
  const { customers, addFruit } = useStore();
  const [formData, setFormData] = useState({
    name: '',
    totalBoxes: '',
    currentBoxes: '',
    rentPerBox: '30',
    chamber: '1',
  });

  const customer = customers.find(c => c._id === customerId);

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

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (formData.name && formData.totalBoxes && formData.rentPerBox) {
      try {
        const fruitData = {
          name: formData.name,
          totalBoxes: parseInt(formData.totalBoxes),
          currentBoxes: parseInt(formData.currentBoxes || formData.totalBoxes),
          rentPerBox: parseFloat(formData.rentPerBox),
          chamber: formData.chamber,
        };
        await addFruit(customerId, fruitData);
        navigate(`/customers/${customerId}`);
      } catch (error) {
        alert('Error adding fruit: ' + error.message);
      }
    } else {
      alert('Please fill in all required fields');
    }
  };

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  return (
    <div className="min-h-screen bg-gray-50 p-4">
      <div className="max-w-2xl mx-auto">
        <Link to={`/customers/${customerId}`} className="text-blue-600 hover:underline mb-4 inline-block">
          ← Back
        </Link>

        <div className="bg-white rounded-lg shadow-md p-6">
          <h2 className="text-2xl font-bold text-blue-600 mb-6 text-center">
            Add New Fruit for {customer.name}
          </h2>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-gray-700 font-semibold mb-2">Fruit Name</label>
              <input
                type="text"
                name="name"
                value={formData.name}
                onChange={handleChange}
                placeholder="e.g., Apple, Mango"
                required
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            <div>
              <label className="block text-gray-700 font-semibold mb-2">Total Boxes</label>
              <input
                type="number"
                name="totalBoxes"
                value={formData.totalBoxes}
                onChange={handleChange}
                placeholder="Total number of boxes"
                required
                min="1"
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            <div>
              <label className="block text-gray-700 font-semibold mb-2">Current Boxes (defaults to total if empty)</label>
              <input
                type="number"
                name="currentBoxes"
                value={formData.currentBoxes}
                onChange={handleChange}
                placeholder="Current boxes stored"
                min="0"
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            <div>
              <label className="block text-gray-700 font-semibold mb-2">Rent Per Box Per Month (₹)</label>
              <input
                type="number"
                name="rentPerBox"
                value={formData.rentPerBox}
                onChange={handleChange}
                placeholder="30"
                required
                min="0"
                step="0.01"
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            <div>
              <label className="block text-gray-700 font-semibold mb-2">Chamber Number</label>
              <input
                type="text"
                name="chamber"
                value={formData.chamber}
                onChange={handleChange}
                placeholder="Chamber number"
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            <button
              type="submit"
              className="w-full bg-blue-600 text-white py-3 px-6 rounded-lg font-semibold hover:bg-blue-700 transition"
            >
              Add Fruit
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};

export default AddFruit;

