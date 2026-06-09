import { useState } from "react";
import { Navigate, Outlet } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { useTheme } from "../context/ThemeContext";
import Header from "../components/layout/Header";
import Sidebar from "../components/layout/Sidebar";

export default function MainLayout() {
  const { user } = useAuth();
  const { colors, theme } = useTheme();
  const [sidebarOpen, setSidebarOpen] = useState(true);

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  const bg = theme === "dark" ? "#09090b" : "#f5f5f5";
  const scrollTrack = theme === "dark" ? "#09090b" : "#e5e5e5";
  const scrollThumb = theme === "dark" ? "#27272a" : "#d4d4d4";
  const scrollThumbHover = theme === "dark" ? "#3f3f46" : "#a3a3a3";

  return (
    <div
      style={{
        height: "100vh",
        width: "100vw",
        display: "flex",
        backgroundColor: bg,
        color: colors.text,
        overflow: "hidden",
        userSelect: "none",
        fontFamily: "sans-serif",
        boxSizing: "border-box",
        transition: "background-color 0.3s ease, color 0.3s ease"
      }}
    >
      <style>{`
        .view-scrollbar::-webkit-scrollbar {
          width: 8px;
          height: 8px;
        }
        .view-scrollbar::-webkit-scrollbar-track {
          background: ${scrollTrack};
        }
        .view-scrollbar::-webkit-scrollbar-thumb {
          background: ${scrollThumb};
          border-radius: 9999px;
        }
        .view-scrollbar::-webkit-scrollbar-thumb:hover {
          background: ${scrollThumbHover};
        }

        .layout-content {
          flex: 1;
          max-width: 1280px;
          width: 100%;
          margin-left: auto;
          margin-right: auto;
          padding: 32px;
          box-sizing: border-box;
          display: flex;
          flex-direction: column;
          gap: 24px;
        }
        @media (max-width: 767px) {
          .layout-content {
            padding: 24px 16px;
          }
        }
      `}</style>

      <Sidebar isOpen={sidebarOpen} />

      <div
        style={{
          flex: 1,
          display: "flex",
          flexDirection: "column",
          minWidth: 0,
          height: "100%",
          overflow: "hidden",
          position: "relative",
          backgroundColor: bg,
          transition: "background-color 0.3s ease"
        }}
      >
        <Header sidebarOpen={sidebarOpen} setSidebarOpen={setSidebarOpen} />

        <main
          className="view-scrollbar"
          style={{
            flex: 1,
            overflowY: "auto",
            width: "100%",
            backgroundColor: bg,
            display: "flex",
            flexDirection: "column",
            transition: "background-color 0.3s ease"
          }}
        >
          <div className="layout-content">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  );
}
