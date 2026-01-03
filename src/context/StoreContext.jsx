import { createContext, useContext, useState, useEffect } from 'react';

const StoreContext = createContext();

export const useStore = () => {
  const context = useContext(StoreContext);
  if (!context) {
    throw new Error('useStore must be used within StoreProvider');
  }
  return context;
};

export const StoreProvider = ({ children }) => {
  const [customers, setCustomers] = useState([]);
  const [activities, setActivities] = useState([]);

  // Load data from localStorage on mount
  useEffect(() => {
    const savedCustomers = localStorage.getItem('customers');
    const savedActivities = localStorage.getItem('activities');
    
    if (savedCustomers) {
      setCustomers(JSON.parse(savedCustomers));
    }
    if (savedActivities) {
      setActivities(JSON.parse(savedActivities));
    }
  }, []);

  // Save to localStorage whenever data changes
  useEffect(() => {
    localStorage.setItem('customers', JSON.stringify(customers));
  }, [customers]);

  useEffect(() => {
    localStorage.setItem('activities', JSON.stringify(activities));
  }, [activities]);

  const addCustomer = (customer) => {
    const newCustomer = {
      id: Date.now().toString(),
      ...customer,
      createdAt: new Date().toISOString(),
    };
    setCustomers([...customers, newCustomer]);
    addActivity('New Customer', customer.name, null, null);
    return newCustomer.id;
  };

  const updateCustomer = (id, updates) => {
    setCustomers(customers.map(c => c.id === id ? { ...c, ...updates } : c));
  };

  const deleteCustomer = (id) => {
    setCustomers(customers.filter(c => c.id !== id));
  };

  const addFruit = (customerId, fruit) => {
    const customer = customers.find(c => c.id === customerId);
    if (!customer) return;

    const newFruit = {
      id: Date.now().toString(),
      ...fruit,
      createdAt: new Date().toISOString(),
      transactions: [],
      payments: [],
    };

    const updatedCustomer = {
      ...customer,
      fruits: [...(customer.fruits || []), newFruit],
    };

    setCustomers(customers.map(c => c.id === customerId ? updatedCustomer : c));
    addActivity('New Arrival', customer.name, fruit.name, fruit.totalBoxes);
    return newFruit.id;
  };

  const updateFruit = (customerId, fruitId, updates) => {
    const customer = customers.find(c => c.id === customerId);
    if (!customer) return;

    const updatedFruits = customer.fruits.map(f =>
      f.id === fruitId ? { ...f, ...updates } : f
    );

    setCustomers(customers.map(c =>
      c.id === customerId ? { ...c, fruits: updatedFruits } : c
    ));
  };

  const deleteFruit = (customerId, fruitId) => {
    const customer = customers.find(c => c.id === customerId);
    if (!customer) return;

    const updatedFruits = customer.fruits.filter(f => f.id !== fruitId);
    setCustomers(customers.map(c =>
      c.id === customerId ? { ...c, fruits: updatedFruits } : c
    ));
  };

  const withdrawBoxes = (customerId, fruitId, boxes, months) => {
    const customer = customers.find(c => c.id === customerId);
    if (!customer) return;

    const fruit = customer.fruits.find(f => f.id === fruitId);
    if (!fruit) return;

    const newCurrent = Math.max(0, fruit.currentBoxes - boxes);
    const rent = boxes * fruit.rentPerBox * months;

    const transaction = {
      id: Date.now().toString(),
      date: new Date().toISOString(),
      boxes,
      months,
      rent,
      type: 'withdrawal',
    };

    const updatedFruit = {
      ...fruit,
      currentBoxes: newCurrent,
      transactions: [...fruit.transactions, transaction],
    };

    const updatedFruits = customer.fruits.map(f =>
      f.id === fruitId ? updatedFruit : f
    );

    setCustomers(customers.map(c =>
      c.id === customerId ? { ...c, fruits: updatedFruits } : c
    ));

    addActivity('Withdrawal', customer.name, fruit.name, boxes);
  };

  const addPayment = (customerId, fruitId, amount) => {
    const customer = customers.find(c => c.id === customerId);
    if (!customer) return;

    const fruit = customer.fruits.find(f => f.id === fruitId);
    if (!fruit) return;

    const payment = {
      id: Date.now().toString(),
      date: new Date().toISOString(),
      amount: parseFloat(amount),
    };

    const updatedFruit = {
      ...fruit,
      payments: [...fruit.payments, payment],
    };

    const updatedFruits = customer.fruits.map(f =>
      f.id === fruitId ? updatedFruit : f
    );

    setCustomers(customers.map(c =>
      c.id === customerId ? { ...c, fruits: updatedFruits } : c
    ));
  };

  const addActivity = (activity, customer, fruit, boxes) => {
    const newActivity = {
      id: Date.now().toString(),
      time: new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' }),
      date: new Date().toISOString(),
      activity,
      customer,
      fruit,
      boxes: boxes || 0,
    };
    setActivities([newActivity, ...activities]);
  };

  // Calculate pending rent for a fruit
  const calculatePendingRent = (fruit) => {
    if (!fruit || fruit.currentBoxes === 0) return 0;

    const arrivalDate = new Date(fruit.createdAt);
    const now = new Date();
    const monthsStored = Math.max(1, Math.ceil((now - arrivalDate) / (1000 * 60 * 60 * 24 * 30)));

    const totalRent = fruit.currentBoxes * fruit.rentPerBox * monthsStored;
    const totalPaid = fruit.payments.reduce((sum, p) => sum + p.amount, 0);

    return Math.max(0, totalRent - totalPaid);
  };

  // Calculate total rent for a fruit
  const calculateTotalRent = (fruit) => {
    if (!fruit) return 0;

    const arrivalDate = new Date(fruit.createdAt);
    const now = new Date();
    const monthsStored = Math.max(1, Math.ceil((now - arrivalDate) / (1000 * 60 * 60 * 24 * 30)));

    return fruit.currentBoxes * fruit.rentPerBox * monthsStored;
  };

  // Get all pending rent collections
  const getPendingRentCollections = () => {
    const collections = [];
    customers.forEach(customer => {
      customer.fruits?.forEach(fruit => {
        const pendingRent = calculatePendingRent(fruit);
        if (pendingRent > 0) {
          const arrivalDate = new Date(fruit.createdAt);
          const now = new Date();
          const monthsStored = Math.max(1, Math.ceil((now - arrivalDate) / (1000 * 60 * 60 * 24 * 30)));

          collections.push({
            customerId: customer.id,
            customerName: customer.name,
            fruitId: fruit.id,
            fruitName: fruit.name,
            boxes: fruit.currentBoxes,
            monthsStored,
            rentPerBox: fruit.rentPerBox,
            totalRent: pendingRent,
          });
        }
      });
    });
    return collections;
  };

  // Get today's activities
  const getTodaysActivities = () => {
    const today = new Date().toDateString();
    return activities.filter(a => new Date(a.date).toDateString() === today);
  };

  // Get dashboard stats
  const getDashboardStats = () => {
    const totalCustomers = customers.length;
    const pendingRent = getPendingRentCollections().reduce((sum, c) => sum + c.totalRent, 0);
    const totalBoxesStored = customers.reduce((sum, c) =>
      sum + (c.fruits?.reduce((fSum, f) => fSum + f.currentBoxes, 0) || 0), 0
    );
    const fruitTypes = new Set();
    customers.forEach(c => c.fruits?.forEach(f => fruitTypes.add(f.name)));
    const fruitTypesStored = fruitTypes.size;

    return {
      totalCustomers,
      pendingRent,
      totalBoxesStored,
      fruitTypesStored,
    };
  };

  // Get fruit-wise box counts
  const getFruitWiseBoxes = () => {
    const fruitMap = {};
    customers.forEach(customer => {
      customer.fruits?.forEach(fruit => {
        if (fruitMap[fruit.name]) {
          fruitMap[fruit.name] += fruit.currentBoxes;
        } else {
          fruitMap[fruit.name] = fruit.currentBoxes;
        }
      });
    });
    return Object.entries(fruitMap).map(([name, boxes]) => ({ name, boxes }));
  };

  const value = {
    customers,
    activities,
    addCustomer,
    updateCustomer,
    deleteCustomer,
    addFruit,
    updateFruit,
    deleteFruit,
    withdrawBoxes,
    addPayment,
    calculatePendingRent,
    calculateTotalRent,
    getPendingRentCollections,
    getTodaysActivities,
    getDashboardStats,
    getFruitWiseBoxes,
  };

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
};

