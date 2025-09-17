import { useRef } from "react";
export default function Login({ onLogin }) {
  const emailRef = useRef();

  function submit(e) {
    e.preventDefault();
    const trimmed = emailRef.current.value;
    if (!trimmed) return;
    onLogin(trimmed);
  }

  return (
    <div className="card">
      <form onSubmit={submit} className="row">
        <input
          className="inp"
          type="email"
          placeholder="Insert email…"
          ref={emailRef}
          required
        />
        <button className="btn" type="submit">
          Next
        </button>
      </form>
    </div>
  );
}
