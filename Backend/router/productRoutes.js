import express from "express";
import { createProduct ,fetchAllProducts,updateProduct,deleteProduct,fetchSingleProduct,postProductReview,fetchAIFilteredProducts} 
from "../controllers/productController.js";
import { isAuthenticatedUser,authorizedRoles } from "../controllers/authMiddleware.js";

const router=express.Router();

router.post("/admin/product/create",isAuthenticatedUser,createProduct);
router.get("/",fetchAllProducts);
router.put(
  "/admin/update/:productId",
  isAuthenticatedUser,
  authorizedRoles("Admin"),
  updateProduct
);
router.delete(
  "/admin/delete/:productId",
  isAuthenticatedUser,
  authorizedRoles("Admin"),
  deleteProduct
);
router.get("/singleProduct/:productId", fetchSingleProduct);
router.put("/post-new/review/:productId", isAuthenticatedUser, postProductReview);

router.post("/ai-search", isAuthenticatedUser, fetchAIFilteredProducts);
//router.post("/ai-search", isAuthenticatedUser, fetchAIFilteredProducts);
export default router;