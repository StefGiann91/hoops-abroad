"use client";
import { useState } from "react";

export default function Signup() {
  const [msg, setMsg] = useState("");
  return (
    <section className="band signup" id="signup">
      <div className="wrap">
        <div>
          <h2>One email a week, before the games</h2>
          <p>Which games to watch, one club to know, and one prospect to watch. The podcast comes next.</p>
        </div>
        <form className="sub" noValidate onSubmit={(e) => {
          e.preventDefault();
          const v = String(new FormData(e.currentTarget).get("email") || "").trim();
          setMsg(/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v) ? "Thanks! Sign-up isn't connected to a newsletter service yet, so nothing was saved." : "Please enter a valid email address.");
        }}>
          <label htmlFor="email" className="skip">Email address</label>
          <input id="email" name="email" type="email" placeholder="you@example.com" autoComplete="email" required />
          <button className="btn dark" type="submit">Sign me up</button>
          <p className="msg" role="status">{msg}</p>
        </form>
      </div>
    </section>
  );
}
