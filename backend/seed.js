// Run with: node seed.js
// Populates a few sample products so /menu isn't empty during development.
import dotenv from "dotenv";
import connectDB from "./config/db.js";
import Product from "./models/Product.js";

dotenv.config();

const sampleProducts = [
  {
    name: "Chicken Momo",
    description: "Steamed dumplings filled with spiced minced chicken.",
    price: 180,
    category: "Momo",
    image: "",
    stock: 50,
  },
  {
    name: "Veg Momo",
    description: "Steamed dumplings filled with fresh vegetables.",
    price: 150,
    category: "Momo",
    image: "",
    stock: 50,
  },
  {
    name: "Jhol Momo",
    description: "Momo served in a tangy, spicy sesame-tomato broth.",
    price: 200,
    category: "Momo",
    image: "",
    stock: 40,
  },
  {
    name: "Cold Coffee",
    description: "Chilled coffee blended with milk and ice.",
    price: 120,
    category: "Beverages",
    image: "",
    stock: 60,
  },
];

const run = async () => {
  await connectDB();
  await Product.deleteMany({});
  await Product.insertMany(sampleProducts);
  console.log("Sample products inserted.");
  process.exit(0);
};

run();
