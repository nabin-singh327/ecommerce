import crypto from "crypto";
import axios from "axios";
import Order from "../models/Order.js";
import { getEsewaConfig, generateEsewaSignature, decodeEsewaResponse } from "../config/esewa.js";

// Step 1: Frontend sends cart items + delivery info here.
// We create a "pending" order in our DB, then return the exact form fields
// the frontend needs to auto-submit a POST form to eSewa.
export const initiateEsewaPayment = async (req, res) => {
  try {
    const { items, deliveryAddress, phone } = req.body;

    if (!items || items.length === 0) {
      return res.status(400).json({ message: "Cart is empty" });
    }

    const totalAmount = items.reduce((sum, item) => sum + item.price * item.quantity, 0);
    const transactionUuid = `${Date.now()}-${crypto.randomUUID()}`;
    const esewaConfig = getEsewaConfig();

    const order = await Order.create({
      user: req.user._id,
      items,
      totalAmount,
      transactionUuid,
      paymentMethod: "esewa",
      paymentStatus: "pending",
      deliveryAddress,
      phone,
    });

    const signature = generateEsewaSignature({
      total_amount: totalAmount,
      transaction_uuid: transactionUuid,
      product_code: esewaConfig.merchantCode,
    });

    const formFields = {
      amount: totalAmount,
      tax_amount: 0,
      total_amount: totalAmount,
      transaction_uuid: transactionUuid,
      product_code: esewaConfig.merchantCode,
      product_service_charge: 0,
      product_delivery_charge: 0,
      success_url: `${process.env.SERVER_URL}/api/payment/esewa/success`,
      failure_url: `${process.env.SERVER_URL}/api/payment/esewa/failure`,
      signed_field_names: "total_amount,transaction_uuid,product_code",
      signature,
    };

    res.status(200).json({
      paymentUrl: esewaConfig.paymentUrl,
      formFields,
      orderId: order._id,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Step 2: eSewa redirects the user's browser here (GET) with ?data=<base64>.
// We decode it, then double check with eSewa's status-check API (never trust
// the redirect alone — it's client-controlled), then update our order and
// bounce the browser to the frontend result page.
export const esewaSuccessCallback = async (req, res) => {
  const frontendUrl = process.env.CLIENT_URL;
  try {
    const decoded = decodeEsewaResponse(req.query.data);
    const { transaction_uuid, total_amount, status } = decoded;

    const order = await Order.findOne({ transactionUuid: transaction_uuid });
    if (!order) {
      return res.redirect(`${frontendUrl}/payment/failure?reason=order_not_found`);
    }

    if (status !== "COMPLETE") {
      order.paymentStatus = "failed";
      await order.save();
      return res.redirect(`${frontendUrl}/payment/failure?orderId=${order._id}`);
    }

    // Verify against eSewa's official status check endpoint
    const esewaConfig = getEsewaConfig();
    const verifyRes = await axios.get(esewaConfig.statusCheckUrl, {
      params: {
        product_code: esewaConfig.merchantCode,
        total_amount,
        transaction_uuid,
      },
    });

    if (verifyRes.data?.status === "COMPLETE") {
      order.paymentStatus = "paid";
      await order.save();
      return res.redirect(`${frontendUrl}/payment/success?orderId=${order._id}`);
    }

    order.paymentStatus = "failed";
    await order.save();
    return res.redirect(`${frontendUrl}/payment/failure?orderId=${order._id}`);
  } catch (error) {
    console.error("eSewa success callback error:", error.message);
    return res.redirect(`${frontendUrl}/payment/failure?reason=server_error`);
  }
};

export const esewaFailureCallback = async (req, res) => {
  const frontendUrl = process.env.CLIENT_URL;
  return res.redirect(`${frontendUrl}/payment/failure`);
};
