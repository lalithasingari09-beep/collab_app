import React, { useEffect, useRef, useState } from "react";
import * as Y from "yjs";
import { WebsocketProvider } from "y-websocket";
import { QuillBinding } from "y-quill";
import Quill from "quill";
import axios from "axios";
import "quill/dist/quill.snow.css";

export default function EditorPage(){
  const editorRef = useRef(null);
  const [chat, setChat] = useState([]);
  const [msg, setMsg] = useState("");
  const token = localStorage.getItem("token");
  const docId = window.location.pathname.split("/").pop();

  useEffect(()=>{
    const ydoc = new Y.Doc();
    const wsUrl = (import.meta.env.VITE_WS || "ws://localhost:4000") + "/ws";
    const provider = new WebsocketProvider(wsUrl, `document-${docId}`, ydoc, { params: { token }});
    const ytext = ydoc.getText("quill");
    const quill = new Quill(editorRef.current, { theme: "snow" });
    const binding = new QuillBinding(ytext, quill, provider.awareness);
    provider.awareness.setLocalStateField("user", {
      name: token ? JSON.parse(atob(token.split('.')[1])).username : 'anon',
      color: "#" + Math.floor(Math.random()*16777215).toString(16)
    });
    return ()=>{ provider.disconnect(); ydoc.destroy(); };
  }, [docId]);

  useEffect(()=>{ (async ()=>{
    const { data } = await axios.get(`${import.meta.env.VITE_API || 'http://localhost:4000'}/api/docs/${docId}/chat`, { headers: { Authorization: `Bearer ${token}` }});
    setChat(data);
  })(); }, []);

  async function sendChat(e){
    e.preventDefault();
    if(!msg) return;
    await axios.post(`${import.meta.env.VITE_API || 'http://localhost:4000'}/api/docs/${docId}/chat`, { message: msg }, { headers: { Authorization: `Bearer ${token}` }});
    setChat(prev => [...prev, { sender: JSON.parse(atob(token.split('.')[1])).username, message: msg, created_at: new Date().toISOString() }]);
    setMsg("");
  }

  return (
    <div style={{display:"flex", gap:20, padding:20}}>
      <div style={{flex:1}}>
        <div ref={editorRef} style={{height:"70vh", border:"1px solid #ddd"}} />
      </div>
      <div style={{width:320}}>
        <h3>Chat</h3>
        <div style={{height:"60vh", overflow:"auto", border:"1px solid #eee", padding:8}}>
          {chat.map((c,i)=> <div key={i}><b>{c.sender}</b>: {c.message}</div>)}
        </div>
        <form onSubmit={sendChat}>
          <input value={msg} onChange={e=>setMsg(e.target.value)} />
          <button>Send</button>
        </form>
      </div>
    </div>
  );
}
