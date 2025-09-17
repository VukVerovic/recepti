import { v4 } from "uuid";
import Post from "../models/Post.mjs";
import {
  SNSClient,
  CreateTopicCommand,
  SubscribeCommand,
  ListSubscriptionsByTopicCommand,
  UnsubscribeCommand,
} from "@aws-sdk/client-sns";
import { fromEnv } from "@aws-sdk/credential-providers";
class PostController {
  async createPost(req, res) {
    try {
      const { title, text, author } = req.body;

      const id = v4();
      const snsClient = new SNSClient({
        region: process.env.AWS_REGION,
        credentials: fromEnv(),
      });

      const { TopicArn } = await snsClient.send(
        new CreateTopicCommand({ Name: id })
      );

      const newPost = new Post({
        id,
        title,
        text,
        author,
        arn: TopicArn,
      });
      await newPost.save();
      res.status(201).send({ message: "Post created" });
    } catch (e) {
      res.send(e);
    }
  }

  async getAllPosts(req, res) {
    try {
      const posts = await Post.scan().exec();
      res.send({ posts });
    } catch (e) {
      console.log("Error", e);
      res.status(404).send(e);
    }
  }

  async subscribe(req, res) {
    const { postId, email } = req.body;

    const post = await Post.scan("id").eq(postId).all().exec();
    const arn = post[0].arn;

    const snsClient = new SNSClient({ region: process.env.AWS_REGION });

    const resp = await snsClient.send(
      new ListSubscriptionsByTopicCommand({
        TopicArn: arn,
      })
    );

    const subscribers = resp.Subscriptions;

    const subscribed = subscribers.find(
      (s) => s.Endpoint === email && s.SubscriptionArn !== "PendingConfirmation"
    );

    if (subscribed) {
      return res.send({
        message: "You are already subscribed",
        alreadySubscribed: true,
      });
    }

    const command = new SubscribeCommand({
      TopicArn: arn,
      Protocol: "email",
      Endpoint: email,
    });

    const response = await snsClient.send(command);

    return res.send({
      message: "Please confirm subscription",
      data: response,
    });
  }

  async unsubscribe(req, res) {
    const snsClient = new SNSClient({ region: process.env.AWS_REGION });
    const { postId, email } = req.body;

    //Getting post
    const post = await Post.scan("id").eq(postId).all().exec();

    //Getting subscribers
    const { Subscriptions } = await snsClient.send(
      new ListSubscriptionsByTopicCommand({
        TopicArn: post[0].arn,
      })
    );

    //Find subscriber
    const subscribed = Subscriptions.find(
      (s) => s.Endpoint === email && s.SubscriptionArn !== "PendingConfirmation"
    );

    if (!subscribed) {
      return res.send({
        message: "You are not subscribed to this post. ",
      });
    }

    //unsubscribe
    const result = await snsClient.send(
      new UnsubscribeCommand({ SubscriptionArn: subscribed.SubscriptionArn })
    );
    if (result["$metadata"].httpStatusCode === 200) {
      return res.send({
        message: "Successfully unsubscribed!",
      });
    }
    res.status(500).send({ message: "Failed to unsubscribe" });
  }
}

export default PostController;
