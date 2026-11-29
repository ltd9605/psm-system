import express from "express";
import * as customerController from "./customer.controller.js";
import { authenticate, selfOnly, selfOrAdmin } from "../middlewares/auth.middleware.js";
import { adminOnly } from "../middlewares/employee.middleware.js";

const router = express.Router();

router.get("/", authenticate, adminOnly, customerController.getCustomers);
router.get("/:id", authenticate, selfOrAdmin, customerController.getCustomerById);
router.post("/", authenticate, adminOnly, customerController.createCustomer);
router.patch("/:id", authenticate, selfOrAdmin, customerController.updateCustomer);
router.put("/:id", authenticate, selfOrAdmin, customerController.updateCustomer);
router.delete(
  "/:id",
  authenticate,
  adminOnly,
  customerController.deleteCustomer,
); // Admin only

router.post("/:id/cart", authenticate, selfOnly, customerController.addProductToCart);
router.put(
  "/:id/cart/:productId",
  authenticate,
  selfOnly,
  customerController.updateCartItem,
);
router.delete(
  "/:id/cart/:productId",
  authenticate,
  selfOnly,
  customerController.removeCartItem,
);
router.get("/:id/cart", authenticate, selfOnly, customerController.getCart);
router.post("/:id/checkout", authenticate, selfOnly, customerController.checkout);
router.put(
  "/:id/orders/:orderId/cancel",
  authenticate,
  selfOnly,
  customerController.cancelOrder,
);
router.get("/:id/orders", authenticate, selfOnly, customerController.getOrders);
router.get(
  "/:id/orders/:orderId",
  authenticate,
  selfOnly,
  customerController.getOrderById,
);

export default router;
