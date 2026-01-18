import { Router } from "express";
import {
  getDashboardStats,
  getAnalytics,
  getQuickStats,
} from "../controllers/dashboardController.js";
import adminAuth from "../middleware/adminAuth.js";
import sellerAuth from "../middleware/sellerAuth.js";
import { getSellerDashboardStats } from "../controllers/dashboardController.js";

const router = Router();

const routeValue = "/api/dashboard/";

// Admin dashboard routes
router.get(`${routeValue}stats`, adminAuth, getDashboardStats);
router.get(`${routeValue}analytics`, adminAuth, getAnalytics);
router.get(`${routeValue}quick-stats`, adminAuth, getQuickStats);

// Seller dashboard routes
router.get(`${routeValue}seller-stats`, sellerAuth, getSellerDashboardStats);

export default router;
