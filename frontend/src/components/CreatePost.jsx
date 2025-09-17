import { useRef } from "react";

export default function CreatePost({ onCreate }) {
  const titleReference = useRef();
  const textReference = useRef();

  function submit(e) {
    e.preventDefault();
    const title = titleReference.current.value;
    const text = textReference.current.value;
    if (!title.trim() || !text.trim()) return;
    onCreate({ title, text });
    titleReference.current.value = "";
    textReference.current.value = "";
  }

  return (
    <form onSubmit={submit}>
      <div className="row" style={{ marginBottom: 8 }}>
        <input
          className="inp"
          placeholder="Title…"
          ref={titleReference}
          required
        />
      </div>
      <div style={{ marginBottom: 8 }}>
        <textarea placeholder="Text…" ref={textReference} required />
      </div>
      <button className="btn" type="submit">
        Create
      </button>
    </form>
  );
}
