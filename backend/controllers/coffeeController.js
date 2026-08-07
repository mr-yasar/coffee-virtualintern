import Coffee from '../models/Coffee.js';
import { mockStore } from '../config/mockStore.js';

// Helper to generate a random mock ID
const generateId = () => Math.random().toString(36).substr(2, 9);

// @desc    Get all coffees (with filtering, sorting, searching)
// @route   GET /api/coffees
// @access  Public
export const getCoffees = async (req, res) => {
  try {
    const { roast, sort_by, search } = req.query;

    if (!global.dbConnected) {
      let list = [...mockStore.coffees];

      // Filter by roast
      if (roast && roast !== 'All') {
        list = list.filter(c => c.roast === roast);
      }

      // Search by name or description
      if (search) {
        const query = search.toLowerCase();
        list = list.filter(c => 
          c.name.toLowerCase().includes(query) || 
          c.description.toLowerCase().includes(query)
        );
      }

      // Sort coffees
      if (sort_by === 'votes') {
        list.sort((a, b) => b.votes - a.votes);
      } else if (sort_by === 'rating') {
        list.sort((a, b) => b.average_rating - a.average_rating);
      } else if (sort_by === 'name') {
        list.sort((a, b) => a.name.localeCompare(b.name));
      } else {
        list.sort((a, b) => b.votes - a.votes);
      }

      return res.json(list);
    }

    // MongoDB Mode
    let query = {};
    if (roast && roast !== 'All') {
      query.roast = roast;
    }
    if (search) {
      query.$or = [
        { name: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } }
      ];
    }

    let result = Coffee.find(query);
    if (sort_by === 'votes') {
      result = result.sort({ votes: -1 });
    } else if (sort_by === 'rating') {
      result = result.sort({ average_rating: -1 });
    } else if (sort_by === 'name') {
      result = result.sort({ name: 1 });
    } else {
      result = result.sort({ votes: -1 });
    }

    const coffees = await result;
    res.json(coffees);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// @desc    Get a single coffee details
// @route   GET /api/coffees/:id
// @access  Public
export const getCoffeeById = async (req, res) => {
  try {
    const { id } = req.params;

    if (!global.dbConnected) {
      const coffee = mockStore.coffees.find(c => c._id === id);
      if (!coffee) {
        return res.status(404).json({ error: 'Coffee not found' });
      }
      return res.json(coffee);
    }

    const coffee = await Coffee.findById(id);
    if (!coffee) {
      return res.status(404).json({ error: 'Coffee not found' });
    }
    res.json(coffee);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// @desc    Vote for a coffee
// @route   POST /api/coffees/:id/vote
// @access  Public
export const voteCoffee = async (req, res) => {
  try {
    const { id } = req.params;

    if (!global.dbConnected) {
      const coffee = mockStore.coffees.find(c => c._id === id);
      if (!coffee) {
        return res.status(404).json({ error: 'Coffee not found' });
      }
      coffee.votes += 1;
      return res.json({
        success: true,
        votes: coffee.votes,
        message: `Voted for ${coffee.name}!`
      });
    }

    const coffee = await Coffee.findById(id);
    if (!coffee) {
      return res.status(404).json({ error: 'Coffee not found' });
    }

    coffee.votes += 1;
    await coffee.save();

    res.json({
      success: true,
      votes: coffee.votes,
      message: `Voted for ${coffee.name}!`
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// @desc    Add new coffee blend
// @route   POST /api/coffees/add
// @access  Private (Admin)
export const addCoffee = async (req, res) => {
  try {
    const { name, description, roast, price, image_choice } = req.body;

    if (!name || !price) {
      return res.status(400).json({ error: 'Name and price are required' });
    }

    const imageMap = {
      'espresso': 'https://images.unsplash.com/photo-151097252790b-af4f42df5e40?q=80&w=600&auto=format&fit=crop',
      'cappuccino': 'https://images.unsplash.com/photo-1534778101976-62847782c213?q=80&w=600&auto=format&fit=crop',
      'flat_white': 'https://images.unsplash.com/photo-1577968897966-3d4325b36b61?q=80&w=600&auto=format&fit=crop',
      'macchiato': 'https://images.unsplash.com/photo-1485808191679-5f86510681a2?q=80&w=600&auto=format&fit=crop',
      'cold_brew': 'https://images.unsplash.com/photo-1517701550927-30cf4ba1dba5?q=80&w=600&auto=format&fit=crop',
      'french_roast': 'https://images.unsplash.com/photo-1514432324607-a09d9b4aefdd?q=80&w=600&auto=format&fit=crop',
      'default': 'https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?q=80&w=600&auto=format&fit=crop'
    };

    const image_url = imageMap[image_choice] || imageMap['default'];

    if (!global.dbConnected) {
      const existing = mockStore.coffees.find(c => c.name.toLowerCase() === name.toLowerCase());
      if (existing) {
        return res.status(400).json({ error: `A coffee named "${name}" already exists` });
      }

      const newCoffee = {
        _id: `mock-coffee-${generateId()}`,
        name,
        description,
        roast,
        price: parseFloat(price),
        image_url,
        votes: 0,
        average_rating: 0.0,
        review_count: 0,
        available: true
      };

      mockStore.coffees.push(newCoffee);

      return res.status(201).json({
        success: true,
        coffee: newCoffee,
        message: `Successfully added "${name}" to the menu!`
      });
    }

    const existing = await Coffee.findOne({ name: { $regex: new RegExp(`^${name}$`, 'i') } });
    if (existing) {
      return res.status(400).json({ error: `A coffee named "${name}" already exists` });
    }

    const newCoffee = new Coffee({
      name,
      description,
      roast,
      price,
      image_url,
      votes: 0
    });

    await newCoffee.save();

    res.status(201).json({
      success: true,
      coffee: newCoffee,
      message: `Successfully added "${name}" to the menu!`
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// @desc    Update coffee details
// @route   PUT /api/coffees/:id
// @access  Private (Admin)
export const updateCoffee = async (req, res) => {
  try {
    const { name, description, roast, price, available } = req.body;
    const { id } = req.params;

    if (!global.dbConnected) {
      const coffeeIndex = mockStore.coffees.findIndex(c => c._id === id);
      if (coffeeIndex === -1) {
        return res.status(404).json({ error: 'Coffee not found' });
      }
      
      const coffee = mockStore.coffees[coffeeIndex];
      if (name) coffee.name = name;
      if (description !== undefined) coffee.description = description;
      if (roast) coffee.roast = roast;
      if (price !== undefined) coffee.price = parseFloat(price);
      if (available !== undefined) coffee.available = available;

      return res.json({
        success: true,
        coffee,
        message: `Successfully updated "${coffee.name}"!`
      });
    }

    const coffee = await Coffee.findById(id);
    if (!coffee) {
      return res.status(404).json({ error: 'Coffee not found' });
    }

    if (name) coffee.name = name;
    if (description !== undefined) coffee.description = description;
    if (roast) coffee.roast = roast;
    if (price !== undefined) coffee.price = price;
    if (available !== undefined) coffee.available = available;

    await coffee.save();

    res.json({
      success: true,
      coffee,
      message: `Successfully updated "${coffee.name}"!`
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// @desc    Delete coffee
// @route   DELETE /api/coffees/:id
// @access  Private (Admin)
export const deleteCoffee = async (req, res) => {
  try {
    const { id } = req.params;

    if (!global.dbConnected) {
      const coffeeIndex = mockStore.coffees.findIndex(c => c._id === id);
      if (coffeeIndex === -1) {
        return res.status(404).json({ error: 'Coffee not found' });
      }
      const coffee = mockStore.coffees[coffeeIndex];
      mockStore.coffees.splice(coffeeIndex, 1);
      // Clean up reviews associated
      mockStore.reviews = mockStore.reviews.filter(r => r.coffee_id !== id);

      return res.json({
        success: true,
        message: `Successfully deleted "${coffee.name}" from the menu!`
      });
    }

    const coffee = await Coffee.findByIdAndDelete(id);
    if (!coffee) {
      return res.status(404).json({ error: 'Coffee not found' });
    }
    res.json({
      success: true,
      message: `Successfully deleted "${coffee.name}" from the menu!`
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};
