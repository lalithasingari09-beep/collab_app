import React, { useEffect, useState } from "react";
import axios from "axios";

export default function Docs(){
  const [docs, setDocs] = useState([]);
  const [title, setTitle] = useState("");
  const token = localStorage.getItem("token");

  useEffect(()=>{ fetchList(); }, []);

  async function fetchList(){
    const { data } = await axios.get(`${import.meta.env.VITE_API || 'http://localhost:4000'}/api/docs`, { headers: { Authorization: `Bearer ${token}` }});
    setDocs(data);
  }

  async function createDoc(e){
    e.preventDefault();
    await axios.post(`${import.meta.env.VITE_API || 'http://localhost:4000'}/api/docs`, { title }, { headers: { Authorization: `Bearer ${token}` }});
    setTitle("");
    fetchList();
  }

  return (
    <div style={{padding:20}}>
      <h2>Documents</h2>
      <form onSubmit={createDoc}>
        <input placeholder="title" value={title} onChange={e=>setTitle(e.target.value)} />
        <button>Create</button>
      </form>
      <ul>
        {docs.map(d=> <li key={d.id}><a href={`/docs/${d.id}`}>{d.title || d.id}</a></li>)}
      </ul>
    </div>
  );
}
