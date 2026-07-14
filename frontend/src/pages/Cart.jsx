import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import {
  removeFromCart,
  increaseQuantity,
  decreaseQuantity,
} from "../redux/cartSlice";
import api from "../api/axios";

export default function Cart() {
  const { items } = useSelector((state) => state.cart);
  const { user } = useSelector((state) => state.auth);
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const [address, setAddress] = useState("");
  const [phone, setPhone] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const total = items.reduce((sum, item) => sum + item.price * item.quantity, 0);

  // Builds a hidden HTML form and submits it, which is how eSewa's ePay v2
  // expects the checkout request (a real browser POST, not a fetch/XHR).
  const submitToEsewa = (paymentUrl, formFields) => {
    const form = document.createElement("form");
    form.method = "POST";
    form.action = paymentUrl;

    Object.entries(formFields).forEach(([key, value]) => {
      const input = document.createElement("input");
      input.type = "hidden";
      input.name = key;
      input.value = value;
      form.appendChild(input);
    });

    document.body.appendChild(form);
    form.submit();
  };

  const handleCheckout = async () => {
    if (!user) {
      navigate("/login");
      return;
    }
    if (!address || !phone) {
      setError("Please enter delivery address and phone number.");
      return;
    }

    setError("");
    setLoading(true);
    try {
      const res = await api.post("/payment/esewa/initiate", {
        items: items.map((item) => ({
          product: item._id,
          name: item.name,
          price: item.price,
          quantity: item.quantity,
        })),
        deliveryAddress: address,
        phone,
      });
      submitToEsewa(res.data.paymentUrl, res.data.formFields);
    } catch (err) {
      setError(err.response?.data?.message || "Could not start payment. Try again.");
      setLoading(false);
    }
  };

  if (items.length === 0) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-16 text-center text-gray-500">
        Your cart is empty.
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto px-4 py-10">
      <h1 className="text-2xl font-bold text-gray-900 mb-6">Your Cart</h1>

      <div className="space-y-4">
        {items.map((item) => (
          <div
            key={item._id}
            className="flex items-center justify-between border border-gray-200 rounded-lg p-4"
          >
            <div>
              <p className="font-medium text-gray-900">{item.name}</p>
              <p className="text-sm text-gray-500">Rs. {item.price} each</p>
            </div>
            <div className="flex items-center gap-3">
              <button
                onClick={() => dispatch(decreaseQuantity(item._id))}
                className="w-7 h-7 rounded-full bg-gray-100 hover:bg-gray-200"
              >
                -
              </button>
              <span>{item.quantity}</span>
              <button
                onClick={() => dispatch(increaseQuantity(item._id))}
                className="w-7 h-7 rounded-full bg-gray-100 hover:bg-gray-200"
              >
                +
              </button>
              <button
                onClick={() => dispatch(removeFromCart(item._id))}
                className="text-sm text-red-500 hover:text-red-600 ml-2"
              >
                Remove
              </button>
            </div>
          </div>
        ))}
      </div>

      <div className="mt-8 border-t border-gray-200 pt-6 space-y-4">
        <div className="flex justify-between text-lg font-bold text-gray-900">
          <span>Total</span>
          <span>Rs. {total}</span>
        </div>

        <input
          type="text"
          placeholder="Delivery address"
          value={address}
          onChange={(e) => setAddress(e.target.value)}
          className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-brand-500"
        />
        <input
          type="tel"
          placeholder="Phone number"
          value={phone}
          onChange={(e) => setPhone(e.target.value)}
          className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-brand-500"
        />

        {error && <p className="text-sm text-red-500">{error}</p>}

        <button
          onClick={handleCheckout}
          disabled={loading}
          className="w-full py-3 rounded-md bg-green-600 text-white font-medium hover:bg-green-700 disabled:opacity-60 transition-colors"
        >
          {loading ? "Redirecting to eSewa..." : "Pay with eSewa"}
        </button>
      </div>
    </div>
  );
}
