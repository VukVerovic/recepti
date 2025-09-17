import dynamoose from "../config/dbconfig.mjs";

const local = process.env.LOCAL;
const config = { create: Boolean(local), waitForActive: Boolean(local) };

const schema = new dynamoose.Schema({
  id: String,
  text: String,
  author: String,
  postId: String,
  createdAt: { type: Date, default: Date.now },
});

const Comment = dynamoose.model("Comment", schema, config);

export default Comment;
