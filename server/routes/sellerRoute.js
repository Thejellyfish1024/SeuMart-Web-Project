import { Router } from "express";
import {
  getSellers,
  removeSeller,
  sellerLogin,
  sellerRegister,
  updateSeller,
} from "../controllers/sellerController.js";
import adminAuth from "../middleware/adminAuth.js";

const router = Router();

const routeValue = "/api/seller/";

// Public routes
router.post(`${routeValue}register`, sellerRegister);
router.post(`${routeValue}login`, sellerLogin);

// Admin-protected routes
router.get(`${routeValue}sellers`, adminAuth, getSellers);
router.post(`${routeValue}remove`, adminAuth, removeSeller);
router.put(`${routeValue}update/:id`, adminAuth, updateSeller);

export default router;
