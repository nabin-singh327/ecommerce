import crypto from "crypto";

// eSewa ePay v2 integration helpers.
// Docs: https://developer.esewa.com.np/pages/Epay#integration
// Test credentials (already set as defaults in .env.example):
//   product_code (merchant code): EPAYTEST
//   secret key:                   8gBm/:&EnhH.1/q
//   test eSewa ID: 9806800001 / 9806800002 ... , password: Nepal@123, MPIN: 1122, token: 123456

// IMPORTANT: read process.env inside a function, not at module top-level.
// In ESM, all `import`s across the whole app resolve before the entry file's
// own body (e.g. `dotenv.config()`) runs, so a top-level `process.env.X` read
// in a file that's imported early can capture `undefined` even when the env
// var is set correctly in `.env`. Reading lazily avoids that footgun entirely.
export const getEsewaConfig = () => ({
  merchantCode: process.env.ESEWA_MERCHANT_CODE,
  secretKey: process.env.ESEWA_SECRET_KEY,
  paymentUrl: process.env.ESEWA_PAYMENT_URL,
  statusCheckUrl: process.env.ESEWA_STATUS_CHECK_URL,
});

// Generates the HMAC-SHA256 signature eSewa requires on the fields it specifies.
export const generateEsewaSignature = ({ total_amount, transaction_uuid, product_code }) => {
  const { secretKey } = getEsewaConfig();

  if (!secretKey) {
    throw new Error(
      "ESEWA_SECRET_KEY is not set. Check that backend/.env exists and the server was restarted after adding it."
    );
  }

  const message = `total_amount=${total_amount},transaction_uuid=${transaction_uuid},product_code=${product_code}`;
  const hmac = crypto.createHmac("sha256", secretKey);
  hmac.update(message);
  return hmac.digest("base64");
};

// eSewa redirects back with a base64-encoded JSON blob in the `data` query param.
export const decodeEsewaResponse = (base64Data) => {
  const decoded = Buffer.from(base64Data, "base64").toString("utf-8");
  return JSON.parse(decoded);
};
