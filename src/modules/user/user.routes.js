import { Router } from 'express';
import * as userController from "./user.controller.js";
import validBodyRequest from './../../common/middlewares/valid-body.middlewares.js';
import { verifyUser,restrictTo } from './../../common/middlewares/auth.middlewares.js';
import { updateRoleSchema,updateProfileSchema ,createUserSchema,blockUserSchema} from './user.schema.js';

const userRoutes = Router();

// * Kiểm tra user đã đăng nhập
userRoutes.use(verifyUser);
userRoutes.get("/profile/me", userController.getProfileController);
userRoutes.patch(
  "/profile/update",
  validBodyRequest(updateProfileSchema),
  userController.updateProfileController,
);

// * Kiểm tra user phải có quyền superAdmin
userRoutes.use(restrictTo(["superAdmin"]));
userRoutes.post(
  "/",
  validBodyRequest(createUserSchema),
  userController.createUser,
);
userRoutes.get("/:userId", userController.getUser);
userRoutes.get("/", userController.getAllUsersController);
userRoutes.patch(
  "/role/:userId",
  validBodyRequest(updateRoleSchema),
  userController.updateRole,
);
userRoutes.patch(
  "/block/:userId",
  validBodyRequest(blockUserSchema),
  userController.blockUserController,
);

export default userRoutes;
