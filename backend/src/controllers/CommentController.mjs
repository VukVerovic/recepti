import Comment from "../models/Comment.mjs";
import Post from "../models/Post.mjs";
import { v4 } from "uuid";
import { SNSClient, PublishCommand } from "@aws-sdk/client-sns";

class CommentController {
  getAllCommentsByPost = async (req, res) => {
    try {
      const postId = (req.query.postId ?? "").toString().trim();
      if (!postId) {
        return res.status(400).json({ error: "Missing query param: postId" });
      }

      const comments = await Comment.scan("postId").eq(postId).all().exec();
      res.status(200).json({ comments });
    } catch (error) {
      res.status(500).json({ error: "Greška pri preuzimanju projekcija" });
    }
  };

  create = async (req, res) => {
    try {
      const { text, author, postId } = req.body;
      const newComment = new Comment({
        id: v4(),
        text,
        author,
        postId,
      });
      const data = await newComment.save();

      //prepare client
      const snsClient = new SNSClient({ region: process.env.AWS_REGION });

      //find the corresponding post
      const [post, ..._] = await Post.scan("id").eq(postId).all().exec();

      const command = {
        TopicArn: post.arn,
        Message: JSON.stringify({
          post: post.title,
          commentAuthor: author,
          text,
        }),
        Subject: "New comment",
      };

      //send notifications
      const result = await snsClient.send(new PublishCommand(command));

      res.status(201).json({
        message: "Comment created",
        data,
      });
    } catch (error) {
      res.status(500).json({ error: "Greška pri kreiranju projekcije" });
    }
  };
}

export default CommentController;
