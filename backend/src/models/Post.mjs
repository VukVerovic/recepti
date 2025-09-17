import dynamoose from "../config/dbconfig.mjs";

const local = process.env.LOCAL;
const config = { create: Boolean(local), waitForActive: Boolean(local) };

const schema = new dynamoose.Schema({
  id: String,
  title: String,
  text: String,
  author: String,
  arn: String,
  createdAt: { type: Date, default: Date.now },
});

const Post = dynamoose.model("Post", schema, config);

export default Post;
