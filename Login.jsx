import React, { useState } from "react";
import axios from "axios";

export default function Login(){
  const [username, setUsername] = useState("");
  const onSubmit = async (e) => {
    e.preventDefault();
    const { data } = await axios.post(`${import.meta.env.VITE_API || 'http://localhost:4000'}/api/auth/login`, { username });
    localStorage.setItem("token", data.token);
    window.location.href = "/docs";
  };
  return (
    <div style={{padding:20}}>
      <h2>Login</h2>
      <form onSubmit={onSubmit}>
        <input required value={username} onChange={e=>setUsername(e.target.value)} placeholder="username" />
        <button type="submit">Enter</button>
      </form>
    </div>
  );
}
