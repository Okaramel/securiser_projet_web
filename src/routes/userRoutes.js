import express from "express";
import { getUsers, getMyUser } from "../controllers/userController.js";
import { authMiddleware, requirePermission } from "../middleware/authMiddleware.js";

const router = express.Router();

router.get("/users", authMiddleware, requirePermission('can_get_users'), getUsers);

router.get("/my-user", authMiddleware, requirePermission('can_get_my_user'), getMyUser);

export default router;