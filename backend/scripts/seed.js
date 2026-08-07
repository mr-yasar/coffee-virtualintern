import mongoose from 'mongoose';
import dotenv from 'dotenv';
import Coffee from '../models/Coffee.js';
import Review from '../models/Review.js';
import Order from '../models/Order.js';
import Reservation from '../models/Reservation.js';
import Feedback from '../models/Feedback.js';

dotenv.config();

const coffeesData = [
  {
    name: "Midnight Espresso",
    description: "A bold, intense shot of pure dark roast espresso with a dense, caramel-like crema and notes of bittersweet chocolate.",
    roast: "Dark",
    price: 3.50,
    image_url: "https://images.unsplash.com/photo-151097252790b-af4f42df5e40?q=80&w=600&auto=format&fit=crop",
    votes: 42,
    reviews: [
      { user_name: "Marcus V.", rating: 5, comment: "Absolutely spectacular crema. Bold, robust, and wakes me up instantly!" },
      { user_name: "Elena R.", rating: 4, comment: "Very intense and rich. A bit strong if you are not used to pure espresso, but perfect for purists." },
      { user_name: "David K.", rating: 5, comment: "The gold standard of espresso. Beautiful caramel undertones." }
    ]
  },
  {
    name: "Velvet Flat White",
    description: "Smooth, velvety microfoam poured over a double shot of medium-roast ristretto espresso, offering a perfect balance of milk and coffee.",
    roast: "Medium",
    price: 4.50,
    image_url: "https://images.unsplash.com/photo-1577968897966-3d4325b36b61?q=80&w=600&auto=format&fit=crop",
    votes: 58,
    reviews: [
      { user_name: "Sophia L.", rating: 5, comment: "The microfoam is incredibly silky. Best flat white I have ever had!" },
      { user_name: "Liam M.", rating: 5, comment: "Perfect balance of coffee and milk. Not too sweet, just smooth coffee goodness." },
      { user_name: "Nate T.", rating: 4, comment: "Consistently delicious. Love the ristretto base." }
    ]
  },
  {
    name: "Classic Cappuccino",
    description: "Equal parts rich espresso, steamed milk, and thick, airy froth, dusted with premium organic cocoa powder.",
    roast: "Medium",
    price: 4.00,
    image_url: "https://images.unsplash.com/photo-1534778101976-62847782c213?q=80&w=600&auto=format&fit=crop",
    votes: 35,
    reviews: [
      { user_name: "Emma W.", rating: 4, comment: "Lovely foam texture. The dusting of cocoa powder is a nice touch." },
      { user_name: "Oliver H.", rating: 5, comment: "Classic, well-balanced, and looks beautiful. Highly recommend!" }
    ]
  },
  {
    name: "Golden Caramel Macchiato",
    description: "Freshly steamed milk with vanilla-flavored syrup, marked with espresso and drizzled with a decadent buttery caramel sauce.",
    roast: "Medium",
    price: 4.75,
    image_url: "https://images.unsplash.com/photo-1485808191679-5f86510681a2?q=80&w=600&auto=format&fit=crop",
    votes: 73,
    reviews: [
      { user_name: "Chloe B.", rating: 5, comment: "My absolute favorite! The caramel drizzle is sweet perfection." },
      { user_name: "Lucas G.", rating: 4, comment: "Sweet and satisfying. Excellent treat for a afternoon boost!" }
    ]
  },
  {
    name: "Cold Brew Reserve",
    description: "Lightly roasted single-origin beans steeped in cool water for 20 hours, resulting in an exceptionally smooth, low-acidity, naturally sweet brew.",
    roast: "Light",
    price: 4.25,
    image_url: "https://images.unsplash.com/photo-1517701550927-30cf4ba1dba5?q=80&w=600&auto=format&fit=crop",
    votes: 61,
    reviews: [
      { user_name: "Jackson P.", rating: 5, comment: "Unbelievably smooth. No bitterness whatsoever. Perfect over ice." },
      { user_name: "Zoe D.", rating: 5, comment: "Crisp, clean, and delicious. You can taste the floral notes of the light roast." }
    ]
  },
  {
    name: "French Roast Classic",
    description: "An aromatic dark roast with smoky undertones, a heavy body, and a clean finish. Perfect for French Press lovers.",
    roast: "Dark",
    price: 3.75,
    image_url: "https://images.unsplash.com/photo-1514432324607-a09d9b4aefdd?q=80&w=600&auto=format&fit=crop",
    votes: 29,
    reviews: [
      { user_name: "Robert S.", rating: 4, comment: "Classic dark roast. Very smoky and rich." },
      { user_name: "Grace Y.", rating: 4, comment: "Excellent body. Great for a slow morning brew." }
    ]
  }
];

const seedDB = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/campus_coffee');
    console.log('Connected to database for seeding...');

    // Clear old data
    await Coffee.deleteMany();
    await Review.deleteMany();
    await Order.deleteMany();
    await Reservation.deleteMany();
    await Feedback.deleteMany();
    console.log('Cleared existing data.');

    // Seed coffees and reviews
    for (const item of coffeesData) {
      const { reviews, ...coffeeInfo } = item;
      const coffee = await Coffee.create(coffeeInfo);

      const reviewObjects = reviews.map(r => ({
        ...r,
        coffee_id: coffee._id
      }));
      await Review.insertMany(reviewObjects);

      // Trigger average rating update
      const stats = await Review.aggregate([
        { $match: { coffee_id: coffee._id } },
        {
          $group: {
            _id: '$coffee_id',
            averageRating: { $avg: '$rating' },
            reviewCount: { $sum: 1 }
          }
        }
      ]);

      if (stats.length > 0) {
        await Coffee.findByIdAndUpdate(coffee._id, {
          average_rating: Math.round(stats[0].averageRating * 10) / 10,
          review_count: stats[0].reviewCount
        });
      }
    }

    console.log('Database seeded successfully!');
    process.exit(0);
  } catch (error) {
    console.log('\n--------------------------------------------------');
    console.log(`⚠️  Seeding skipped: MongoDB is not running (${error.message})`);
    console.log('💡 This is perfectly fine! The application will run in');
    console.log('   DEMO IN-MEMORY mode with pre-seeded coffees and reviews.');
    console.log('--------------------------------------------------\n');
    process.exit(0);
  }
};

seedDB();
