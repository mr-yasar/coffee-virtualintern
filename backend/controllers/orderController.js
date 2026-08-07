import Order from '../models/Order.js';
import Coffee from '../models/Coffee.js';
import { mockStore } from '../config/mockStore.js';

const generateId = () => Math.random().toString(36).substr(2, 9);

// @desc    Place a coffee pre-order
// @route   POST /api/orders
// @access  Public
export const createOrder = async (req, res) => {
  try {
    const { customer_name, customer_phone, items, pickup_time, notes } = req.body;

    if (!customer_name || !customer_phone || !items || items.length === 0 || !pickup_time) {
      return res.status(400).json({ error: 'Please provide all required checkout fields' });
    }

    if (!global.dbConnected) {
      let totalPrice = 0;
      const validatedItems = [];

      for (const item of items) {
        const coffee = mockStore.coffees.find(c => c._id === item.coffee_id);
        if (!coffee) {
          return res.status(404).json({ error: `Coffee with ID ${item.coffee_id} not found` });
        }
        if (!coffee.available) {
          return res.status(400).json({ error: `Coffee "${coffee.name}" is currently out of stock` });
        }
        const itemPrice = coffee.price;
        const quantity = parseInt(item.quantity);
        if (isNaN(quantity) || quantity < 1) {
          return res.status(400).json({ error: 'Invalid quantity' });
        }
        totalPrice += itemPrice * quantity;
        validatedItems.push({
          coffee_id: coffee._id,
          name: coffee.name,
          quantity,
          price: itemPrice
        });
      }

      const order = {
        _id: `mock-order-${generateId()}`,
        customer_name,
        customer_phone,
        items: validatedItems,
        total_price: totalPrice,
        pickup_time,
        notes,
        status: 'Pending',
        createdAt: new Date()
      };

      mockStore.orders.push(order);

      // Trigger socket event
      const io = req.app.get('io');
      if (io) {
        io.emit('new_order', order);
      }

      return res.status(201).json({
        success: true,
        order,
        message: 'Pre-order placed successfully! Track your order details below.'
      });
    }

    // MongoDB Mode
    let totalPrice = 0;
    const validatedItems = [];

    for (const item of items) {
      const coffee = await Coffee.findById(item.coffee_id);
      if (!coffee) {
        return res.status(404).json({ error: `Coffee with ID ${item.coffee_id} not found` });
      }
      if (!coffee.available) {
        return res.status(400).json({ error: `Coffee "${coffee.name}" is currently out of stock` });
      }
      const itemPrice = coffee.price;
      const quantity = parseInt(item.quantity);
      if (isNaN(quantity) || quantity < 1) {
        return res.status(400).json({ error: 'Invalid quantity' });
      }
      totalPrice += itemPrice * quantity;
      validatedItems.push({
        coffee_id: coffee._id,
        name: coffee.name,
        quantity,
        price: itemPrice
      });
    }

    const order = new Order({
      customer_name,
      customer_phone,
      items: validatedItems,
      total_price: totalPrice,
      pickup_time,
      notes,
      status: 'Pending'
    });

    await order.save();

    const io = req.app.get('io');
    if (io) {
      io.emit('new_order', order);
    }

    res.status(201).json({
      success: true,
      order,
      message: 'Pre-order placed successfully! Track your order details below.'
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// @desc    Get all orders (Admin)
// @route   GET /api/orders
// @access  Private (Admin)
export const getOrders = async (req, res) => {
  try {
    if (!global.dbConnected) {
      const sortedOrders = [...mockStore.orders].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
      return res.json(sortedOrders);
    }

    const orders = await Order.find().sort({ createdAt: -1 });
    res.json(orders);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// @desc    Get a single order status
// @route   GET /api/orders/:id
// @access  Public
export const getOrderById = async (req, res) => {
  try {
    const { id } = req.params;

    if (!global.dbConnected) {
      const order = mockStore.orders.find(o => o._id === id);
      if (!order) {
        return res.status(404).json({ error: 'Order not found' });
      }
      return res.json(order);
    }

    const order = await Order.findById(id);
    if (!order) {
      return res.status(404).json({ error: 'Order not found' });
    }
    res.json(order);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// @desc    Update order status
// @route   PUT /api/orders/:id/status
// @access  Private (Admin)
export const updateOrderStatus = async (req, res) => {
  try {
    const { status } = req.body;
    const { id } = req.params;

    if (!['Pending', 'Preparing', 'Ready', 'Completed', 'Cancelled'].includes(status)) {
      return res.status(400).json({ error: 'Invalid order status' });
    }

    if (!global.dbConnected) {
      const order = mockStore.orders.find(o => o._id === id);
      if (!order) {
        return res.status(404).json({ error: 'Order not found' });
      }

      order.status = status;

      // Push real-time status update
      const io = req.app.get('io');
      if (io) {
        io.emit(`order_status_${order._id}`, { status });
        io.emit('order_updated', order);
      }

      return res.json({
        success: true,
        order,
        message: `Order status updated to "${status}"!`
      });
    }

    const order = await Order.findById(id);
    if (!order) {
      return res.status(404).json({ error: 'Order not found' });
    }

    order.status = status;
    await order.save();

    const io = req.app.get('io');
    if (io) {
      io.emit(`order_status_${order._id}`, { status });
      io.emit('order_updated', order);
    }

    res.json({
      success: true,
      order,
      message: `Order status updated to "${status}"!`
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};
