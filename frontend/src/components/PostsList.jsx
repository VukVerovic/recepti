import Post from "./Post";

export default function PostsList({ posts, currentUser }) {
  if (!posts?.length) {
    return <div className="card muted">No posts yet.</div>;
  }
  return (
    <>
      {posts.map((p) => (
        <Post key={p.id} post={p} currentUser={currentUser} />
      ))}
    </>
  );
}
