import express from 'express';
import { 
  getCoffees, 
  getCoffeeById, 
  voteCoffee, 
  addCoffee, 
  updateCoffee, 
  deleteCoffee 
} from '../controllers/coffeeController.js';
import { 
  getReviewsByCoffee, 
  addReview 
} from '../controllers/reviewController.js';

const router = express.Router();

// IMPORTANT: Static routes must be before dynamic /:id routes
router.get('/', getCoffees);
router.post('/add', addCoffee);          // Must be before /:id

// Dynamic routes
router.get('/:id', getCoffeeById);
router.put('/:id', updateCoffee);
router.delete('/:id', deleteCoffee);
router.post('/:id/vote', voteCoffee);

// Nested reviews
router.get('/:coffee_id/reviews', getReviewsByCoffee);
router.post('/:coffee_id/rate', addReview);

export default router;
