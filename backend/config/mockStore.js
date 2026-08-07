// In-Memory Database Fallback Store for Demo Mode

export const mockStore = {
  coffees: [
    {
      _id: "mock-coffee-1",
      name: "Midnight Espresso",
      description: "A bold, intense shot of pure dark roast espresso with a dense, caramel-like crema and notes of bittersweet chocolate.",
      roast: "Dark",
      price: 3.50,
      image_url: "https://images.unsplash.com/photo-151097252790b-af4f42df5e40?q=80&w=600&auto=format&fit=crop",
      votes: 42,
      average_rating: 4.7,
      review_count: 3,
      available: true
    },
    {
      _id: "mock-coffee-2",
      name: "Velvet Flat White",
      description: "Smooth, velvety microfoam poured over a double shot of medium-roast ristretto espresso, offering a perfect balance of milk and coffee.",
      roast: "Medium",
      price: 4.50,
      image_url: "https://images.unsplash.com/photo-1577968897966-3d4325b36b61?q=80&w=600&auto=format&fit=crop",
      votes: 58,
      average_rating: 4.7,
      review_count: 3,
      available: true
    },
    {
      _id: "mock-coffee-3",
      name: "Classic Cappuccino",
      description: "Equal parts rich espresso, steamed milk, and thick, airy froth, dusted with premium organic cocoa powder.",
      roast: "Medium",
      price: 4.00,
      image_url: "https://images.unsplash.com/photo-1534778101976-62847782c213?q=80&w=600&auto=format&fit=crop",
      votes: 35,
      average_rating: 4.5,
      review_count: 2,
      available: true
    },
    {
      _id: "mock-coffee-4",
      name: "Golden Caramel Macchiato",
      description: "Freshly steamed milk with vanilla-flavored syrup, marked with espresso and drizzled with a decadent buttery caramel sauce.",
      roast: "Medium",
      price: 4.75,
      image_url: "https://images.unsplash.com/photo-1485808191679-5f86510681a2?q=80&w=600&auto=format&fit=crop",
      votes: 73,
      average_rating: 4.5,
      review_count: 2,
      available: true
    },
    {
      _id: "mock-coffee-5",
      name: "Cold Brew Reserve",
      description: "Lightly roasted single-origin beans steeped in cool water for 20 hours, resulting in an exceptionally smooth, low-acidity, naturally sweet brew.",
      roast: "Light",
      price: 4.25,
      image_url: "https://images.unsplash.com/photo-1517701550927-30cf4ba1dba5?q=80&w=600&auto=format&fit=crop",
      votes: 61,
      average_rating: 5.0,
      review_count: 2,
      available: true
    },
    {
      _id: "mock-coffee-6",
      name: "French Roast Classic",
      description: "An aromatic dark roast with smoky undertones, a heavy body, and a clean finish. Perfect for French Press lovers.",
      roast: "Dark",
      price: 3.75,
      image_url: "https://images.unsplash.com/photo-1514432324607-a09d9b4aefdd?q=80&w=600&auto=format&fit=crop",
      votes: 29,
      average_rating: 4.0,
      review_count: 2,
      available: true
    }
  ],
  reviews: [
    {
      _id: "mock-rev-1",
      coffee_id: "mock-coffee-1",
      user_name: "Marcus V.",
      rating: 5,
      comment: "Absolutely spectacular crema. Bold, robust, and wakes me up instantly!",
      createdAt: new Date("2026-08-01")
    },
    {
      _id: "mock-rev-2",
      coffee_id: "mock-coffee-1",
      user_name: "Elena R.",
      rating: 4,
      comment: "Very intense and rich. A bit strong if you are not used to pure espresso, but perfect for purists.",
      createdAt: new Date("2026-08-02")
    },
    {
      _id: "mock-rev-3",
      coffee_id: "mock-coffee-1",
      user_name: "David K.",
      rating: 5,
      comment: "The gold standard of espresso. Beautiful caramel undertones.",
      createdAt: new Date("2026-08-03")
    },
    {
      _id: "mock-rev-4",
      coffee_id: "mock-coffee-2",
      user_name: "Sophia L.",
      rating: 5,
      comment: "The microfoam is incredibly silky. Best flat white I have ever had!",
      createdAt: new Date("2026-08-02")
    },
    {
      _id: "mock-rev-5",
      coffee_id: "mock-coffee-2",
      user_name: "Liam M.",
      rating: 5,
      comment: "Perfect balance of coffee and milk. Not too sweet, just smooth coffee goodness.",
      createdAt: new Date("2026-08-04")
    },
    {
      _id: "mock-rev-6",
      coffee_id: "mock-coffee-2",
      user_name: "Nate T.",
      rating: 4,
      comment: "Consistently delicious. Love the ristretto base.",
      createdAt: new Date("2026-08-05")
    }
  ],
  orders: [],
  reservations: [],
  feedback: []
};
