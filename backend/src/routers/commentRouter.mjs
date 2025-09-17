import { Router } from "express";
import CommentController from "../controllers/CommentController.mjs";

const router = Router();
const controller = new CommentController();

router.get("/post", controller.getAllCommentsByPost.bind(controller));
router.post("/create", controller.create.bind(controller));

export default router;
