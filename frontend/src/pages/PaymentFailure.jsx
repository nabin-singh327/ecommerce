import { Link } from "react-router-dom";

export default function PaymentFailure() {
  return (
    <div className="max-w-md mx-auto px-4 py-20 text-center">
      <div className="text-5xl mb-4">❌</div>
      <h1 className="text-2xl font-bold text-gray-900">Payment failed</h1>
      <p className="text-gray-500 mt-2">
        Something went wrong with your eSewa payment. Your cart has been kept so you can try again.
      </p>
      <Link
        to="/cart"
        className="inline-block mt-6 px-5 py-2.5 rounded-md bg-brand-500 text-white font-medium hover:bg-brand-600"
      >
        Back to Cart
      </Link>
    </div>
  );
}
