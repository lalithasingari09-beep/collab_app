import React from "react";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import Login from "./Login";
import Docs from "./Docs";
import EditorPage from "./EditorPage";

export default function App(){
  const token = localStorage.getItem("token");
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={<Login/>} />
        <Route path="/docs" element={token ? <Docs/> : <Navigate to='/login'/>} />
        <Route path="/docs/:id" element={token ? <EditorPage/> : <Navigate to='/login'/>} />
        <Route path="*" element={<Navigate to={token ? '/docs' : '/login'} />} />
      </Routes>
    </BrowserRouter>
  );
}
