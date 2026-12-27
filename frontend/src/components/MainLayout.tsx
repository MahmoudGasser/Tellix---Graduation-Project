// src/components/MainLayout.tsx
import { Outlet } from "react-router-dom";
import "../index.css";

export default function MainLayout() {
  return (
    <>
      <Outlet /> {}
    </>
  );
}