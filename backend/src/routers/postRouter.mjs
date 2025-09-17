import { Router } from "express";
import PostController from "../controllers/PostController.mjs";

const router = Router();
const controller = new PostController();

router.get("/all", controller.getAllPosts.bind(controller));
router.post("/create", controller.createPost.bind(controller));
router.patch("/subscribe", controller.subscribe.bind(controller));
router.patch("/unsubscribe", controller.unsubscribe.bind(controller));

export default router;
