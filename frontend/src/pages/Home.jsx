import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../api/axios";
import ProductCard from "../components/ProductCard";

export default function Home() {
  const [featured, setFeatured] = useState([]);

  useEffect(() => {
    api
      .get("/products")
      .then((res) => setFeatured(res.data.slice(0, 4)))
      .catch(() => setFeatured([]));
  }, []);

  return (
    <div>
      <section className="bg-gradient-to-br from-brand-50 to-white">
        <div className="max-w-6xl mx-auto px-4 py-20 text-center">
          <h1 className="text-4xl md:text-5xl font-bold text-gray-900">
            Fresh food, delivered fast.
          </h1>
          <p className="mt-4 text-gray-600 max-w-xl mx-auto">
            Browse our menu, add your favorites to the cart, and pay securely with eSewa.
          </p>
          <Link
            to="/menu"
            className="inline-block mt-8 px-6 py-3 rounded-md bg-brand-500 text-white font-medium hover:bg-brand-600 transition-colors"
          >
            View Menu
          </Link>
        </div>
      </section>

      {featured.length > 0 && (
        <section className="max-w-6xl mx-auto px-4 py-14">
          <h2 className="text-2xl font-bold text-gray-900 mb-6">Popular right now</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {featured.map((product) => (
              <ProductCard key={product._id} product={product} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
