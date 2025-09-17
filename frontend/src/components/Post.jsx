import { useEffect, useState, useRef } from "react";
const URL = import.meta.env.VITE_URL;

function inferMailLinks(email) {
  if (!email || !email.includes("@")) return [];
  const domain = email.split("@")[1].toLowerCase();

  // Najčešći provajderi
  if (domain === "gmail.com")
    return [
      { label: "Go to Gmail", url: "https://mail.google.com/mail/u/0/#inbox" },
    ];
  if (["outlook.com", "hotmail.com", "live.com", "msn.com"].includes(domain))
    return [
      { label: "Go to Outlook.com", url: "https://outlook.live.com/mail/" },
    ];
  if (domain === "yahoo.com")
    return [{ label: "Go to Yahoo Mail", url: "https://mail.yahoo.com/" }];
  if (domain === "proton.me" || domain === "protonmail.com")
    return [
      { label: "Go to Proton Mail", url: "https://mail.proton.me/u/0/inbox" },
    ];
  if (["icloud.com", "me.com", "mac.com"].includes(domain))
    return [{ label: "Go to iCloud Mail", url: "https://www.icloud.com/mail" }];
  if (domain.startsWith("yandex."))
    return [{ label: "Go to Yandex Mail", url: "https://mail.yandex.com/" }];
}

export default function Post({ post, currentUser, onToggleSubscribe }) {
  const commentTextRef = useRef();
  const [comments, setComments] = useState([]);
  const [showConfirmDialog, setShowConfirmDialog] = useState(false);
  const [mailLinks, setMailLinks] = useState([]);
  const isSubscribed =
    !!currentUser && (post.subscribers || []).includes(currentUser);

  async function add(e) {
    e.preventDefault();
    const commentText = commentTextRef.current.value;

    const response = await fetch(`${URL}/comment/create`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        text: commentText,
        author: currentUser,
        postId: post.id,
      }),
    });
    const data = await response.json();
    commentTextRef.current.value = "";
    getAllCommentsForPost();
  }

  async function getAllCommentsForPost() {
    const qs = new URLSearchParams({ postId: post.id }).toString();
    const response = await fetch(`${URL}/comment/post?${qs}`);
    const data = await response.json();

    const sorted = (data.comments || []).sort((a, b) => {
      const ta = new Date(a.createdAt).getTime();
      const tb = new Date(b.createdAt).getTime();
      return ta - tb; // ASC (najstariji prvi)
    });

    setComments(sorted);
  }

  async function subscribe() {
    if (!currentUser) return;
    const response = await fetch(`${URL}/post/subscribe`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        postId: post.id,
        email: currentUser,
      }),
    });

    const data = await response.json();
    if (data.alreadySubscribed) {
      alert("You are already subscribed");
      return;
    }

    const justSubscribed = !isSubscribed; // optimistički
    if (response.ok && justSubscribed) {
      const links = inferMailLinks(currentUser);
      setMailLinks(links);
      setShowConfirmDialog(true);
    }

    // Obavesti roditelja da osveži post/subscribere ako imaš taj prop
    if (typeof onToggleSubscribe === "function") {
      onToggleSubscribe(post.id);
    }
  }

  async function unsubscribe() {
    const response = await fetch(`${URL}/post/unsubscribe`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        postId: post.id,
        email: currentUser,
      }),
    });

    const data = await response.json();
    alert(data.message);
  }

  useEffect(() => {
    getAllCommentsForPost();
  }, []);

  return (
    <div className="card">
      <div></div>
      <h3 className="post-title">{post.title}</h3>
      <div style={{ whiteSpace: "pre-wrap" }}>{post.text}</div>

      <div className="muted" style={{ marginTop: 6 }}>
        Owner: {post.author}
      </div>

      <div className="row" style={{ marginTop: 8 }}>
        <button className="btn" onClick={subscribe}>
          {"🔔"}
        </button>
        <button className="btn" onClick={unsubscribe}>
          {"🔕"}
        </button>
      </div>

      <div className="divider" />

      <div style={{ marginBottom: 8, fontWeight: 600 }}>Comments</div>
      {comments?.length ? (
        comments.map((c) => (
          <div key={c.id} className="comment">
            <div style={{ whiteSpace: "pre-wrap" }}>{c.text}</div>
            <div className="muted">by {c.author}</div>
          </div>
        ))
      ) : (
        <div className="muted">No comments yet.</div>
      )}

      <form onSubmit={add} style={{ marginTop: 10 }}>
        <div className="row">
          <input
            className="inp"
            placeholder={currentUser ? "Add a comment…" : "Log in to comment"}
            ref={commentTextRef}
            disabled={!currentUser}
            required
          />
          <button className="btn" disabled={!currentUser}>
            Add
          </button>
        </div>
      </form>

      {/* Modal dijalog */}
      {showConfirmDialog && (
        <div
          style={{
            position: "fixed",
            inset: 0,
            background: "rgba(0,0,0,0.4)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            zIndex: 9999,
            padding: 16,
          }}
          onClick={() => setShowConfirmDialog(false)}
        >
          <div
            className="card"
            style={{
              maxWidth: 520,
              width: "100%",
              background: "white",
              padding: 20,
              boxShadow: "0 10px 30px rgba(0,0,0,0.2)",
            }}
            onClick={(e) => e.stopPropagation()}
          >
            <h3 style={{ marginTop: 0 }}>Check your email and confirm...</h3>

            {mailLinks?.length ? (
              <div
                className="row"
                style={{ gap: 8, flexWrap: "wrap", marginTop: 12 }}
              >
                {mailLinks.map((l) => (
                  <a
                    key={l.url}
                    href={l.url}
                    target="_blank"
                    rel="noreferrer"
                    className="btn"
                  >
                    {l.label}
                  </a>
                ))}
              </div>
            ) : (
              <div className="muted" style={{ marginTop: 12 }}>
                Open your mail and check for confirmation link.
              </div>
            )}

            <div
              className="row"
              style={{ justifyContent: "flex-end", marginTop: 16 }}
            >
              <button
                className="btn"
                onClick={() => setShowConfirmDialog(false)}
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
