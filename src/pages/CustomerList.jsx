import { Link } from 'react-router-dom';
import { useStore } from '../context/StoreContext';
import { useState } from 'react';

const CustomerList = () => {
  const { customers, deleteCustomer } = useStore();
  const [searchTerm, setSearchTerm] = useState('');

  const filteredCustomers = customers.filter(customer =>
    customer.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    customer.phone.includes(searchTerm)
  );

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this customer?')) {
      try {
        await deleteCustomer(id);
      } catch (error) {
        alert('Error deleting customer: ' + error.message);
      }
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 p-4">
      <div className="max-w-4xl mx-auto">
        <Link to="/" className="text-blue-600 hover:underline mb-4 inline-block">
          ← Back
        </Link>

        <h1 className="text-3xl font-bold text-center mb-6">
          Total Customers: {customers.length}
        </h1>

        <div className="mb-6">
          <input
            type="text"
            placeholder="Search..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>

        <div className="space-y-4">
            {filteredCustomers.map((customer) => (
              <div
                key={customer._id}
                className="bg-white rounded-lg shadow-md p-4 flex items-center justify-between"
              >
                <div className="flex items-center space-x-4 flex-1">
                  <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center">
                    <span className="text-blue-600 font-bold text-xl">
                      {customer.name.charAt(0).toUpperCase()}
                    </span>
                  </div>
                  <div>
                    <Link
                      to={`/customers/${customer._id}`}
                      className="text-lg font-semibold text-gray-800 hover:text-blue-600"
                    >
                      Name: {customer.name}
                    </Link>
                    <p className="text-gray-600">Phone: {customer.phone}</p>
                  </div>
                </div>
                <button
                  onClick={() => handleDelete(customer._id)}
                  className="bg-red-500 text-white px-4 py-2 rounded-lg hover:bg-red-600 transition"
                >
                  Delete
                </button>
              </div>
            ))}

          {filteredCustomers.length === 0 && (
            <div className="text-center py-8 text-gray-500">
              {searchTerm ? 'No customers found' : 'No customers yet. Add your first customer!'}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default CustomerList;

