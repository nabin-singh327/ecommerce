import { useEffect } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { useDispatch } from "react-redux";
import { clearCart } from "../redux/cartSlice";

export default function PaymentSuccess() {
  const [params] = useSearchParams();
  const orderId = params.get("orderId");
  const dispatch = useDispatch();

  useEffect(() => {
    dispatch(clearCart());
  }, [dispatch]);

  return (
    <div className="max-w-md mx-auto px-4 py-20 text-center">
      <div className="text-5xl mb-4">✅</div>
      <h1 className="text-2xl font-bold text-gray-900">Payment successful</h1>
      <p className="text-gray-500 mt-2">
        Your order {orderId ? `#${orderId.slice(-6)}` : ""} has been placed and paid via eSewa.
      </p>
      <Link
        to="/"
        className="inline-block mt-6 px-5 py-2.5 rounded-md bg-brand-500 text-white font-medium hover:bg-brand-600"
      >
        Back to Home
      </Link>
    </div>
  );
}
