import express from "express";
import {
  initiateEsewaPayment,
  esewaSuccessCallback,
  esewaFailureCallback,
} from "../controllers/payment.controller.js";
import { protect } from "../middleware/auth.middleware.js";

const router = express.Router();

router.post("/esewa/initiate", protect, initiateEsewaPayment);
// These two are hit directly by eSewa's redirect (GET), not by your frontend fetch calls
router.get("/esewa/success", esewaSuccessCallback);
router.get("/esewa/failure", esewaFailureCallback);

export default router;
