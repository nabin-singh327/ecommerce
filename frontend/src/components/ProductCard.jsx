import { useDispatch } from "react-redux";
import { addToCart } from "../redux/cartSlice";

export default function ProductCard({ product }) {
  const dispatch = useDispatch();

  return (
    <div className="bg-white rounded-xl border border-gray-200 overflow-hidden hover:shadow-md transition-shadow flex flex-col">
      <div className="h-44 bg-gray-100 overflow-hidden">
        {product.image ? (
          <img src={product.image} alt={product.name} className="w-full h-full object-cover" />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-gray-400 text-sm">
            No image
          </div>
        )}
      </div>
      <div className="p-4 flex flex-col flex-1">
        <h3 className="font-semibold text-gray-900">{product.name}</h3>
        <p className="text-sm text-gray-500 mt-1 line-clamp-2 flex-1">{product.description}</p>
        <div className="flex items-center justify-between mt-3">
          <span className="font-bold text-brand-600">Rs. {product.price}</span>
          <button
            onClick={() => dispatch(addToCart(product))}
            disabled={!product.isAvailable}
            className="px-3 py-1.5 text-sm rounded-md bg-brand-500 text-white hover:bg-brand-600 disabled:bg-gray-300 disabled:cursor-not-allowed transition-colors"
          >
            {product.isAvailable ? "Add to cart" : "Unavailable"}
          </button>
        </div>
      </div>
    </div>
  );
}
