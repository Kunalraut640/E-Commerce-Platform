import express from "express";
import {
  fetchSingleOrder,
  placeNewOrder,
  fetchMyOrders,
  fetchAllOrders,
  updateOrderStatus,
  deleteOrder,
  createOrder,
} from "../controllers/orderController.js";
import {
  isAuthenticatedUser,
  authorizedRoles,
} from "../controllers/authMiddleware.js";

const router = express.Router();

router.post("/new", isAuthenticatedUser, placeNewOrder);
router.get("/orders/me", isAuthenticatedUser, fetchMyOrders);
router.get("/:orderId", isAuthenticatedUser, fetchSingleOrder);

router.get(
  "/admin/getall",
  isAuthenticatedUser,
  authorizedRoles("Admin"),
  fetchAllOrders
);

router.put(
  "/admin/update/:orderId",
  isAuthenticatedUser,
  authorizedRoles("Admin"),
  updateOrderStatus
);

router.delete(
  "/admin/delete/:orderId",
  isAuthenticatedUser,
  authorizedRoles("Admin"),
  deleteOrder
);
//router.post("/order/create", createOrder);
router.post("/order/create", isAuthenticatedUser, placeNewOrder);
export default router;
