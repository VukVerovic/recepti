import { useEffect, useState } from "react";
import "./style/app.css";
import Login from "./components/Login";
import CreatePost from "./components/CreatePost";
import PostsList from "./components/PostsList";

const URL = import.meta.env.VITE_URL;

export default function App() {
  const [userEmail, setUserEmail] = useState("");
  const [posts, setPosts] = useState([]);

  const getAllPosts = async () => {
    try {
      const res = await fetch(`${URL}/post/all`, { method: "GET" });
      if (!res.ok) {
        setPosts([]);
        return;
      }

      const data = await res.json();

      const fetched = Array.isArray(data.posts) ? data.posts : [];
      fetched.sort((a, b) => {
        const ta = new Date(a.createdAt).getTime();
        const tb = new Date(b.createdAt).getTime();
        return tb - ta;
      });

      setPosts(fetched);
    } catch (e) {
      setPosts([]);
    }
  };

  useEffect(() => {
    const saved = localStorage.getItem("user");
    if (saved) setUserEmail(saved);
    getAllPosts();
  }, []);

  function handleLogin(email) {
    const trimmedEmail = email.trim();
    setUserEmail(trimmedEmail);
    localStorage.setItem("user", trimmedEmail);
  }

  function handleLogout() {
    setUserEmail("");
    localStorage.removeItem("user");
  }

  // POST /posts/create
  async function createPost({ title, text }) {
    if (!userEmail) return;
    try {
      const response = await fetch(`${URL}/post/create`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          title,
          text,
          author: userEmail,
        }),
      });
      if (!response.ok) {
        alert("failed to create post");
        return;
      }
      const data = await response.json();
      getAllPosts();
    } catch (e) {
      alert("Creating post failed.");
    }
  }

  return (
    <div className="wrap">
      {!userEmail ? (
        <>
          <h1 className="h1">Stud-reddit</h1>
          <div className="sub">Login with your email only.</div>
          <Login onLogin={handleLogin} />
        </>
      ) : (
        <>
          <div className="card">
            <div
              className="row"
              style={{ justifyContent: "space-between", alignItems: "center" }}
            >
              <div>
                <h1 className="h1">Stud-reddit</h1>
                <div className="muted">
                  Logged in: <strong>{userEmail}</strong>
                </div>
              </div>
              <button className="btn" onClick={handleLogout}>
                Logout
              </button>
            </div>
          </div>

          <div className="card">
            <h3 style={{ marginTop: 0 }}>Create post</h3>
            <CreatePost onCreate={createPost} />
          </div>

          {posts.length === 0 ? (
            <div className="card muted">No posts.</div>
          ) : (
            <PostsList posts={posts} currentUser={userEmail} />
          )}
        </>
      )}
    </div>
  );
}
