import { useState } from "react";
import {
  LayoutDashboard,
  Users,
  Store,
  Layers,
  CalendarCheck,
  BarChart3,
  LogOut,
  PlusCircle,
} from "lucide-react";
import { useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import { useTheme } from "../../context/ThemeContext";

interface SidebarProps {
  isOpen: boolean;
}

export default function Sidebar({ isOpen }: SidebarProps) {
  const { user, logout } = useAuth();
  const { colors } = useTheme();
  const navigate = useNavigate();
  const location = useLocation();

  const [hoveredPath, setHoveredPath] = useState<string | null>(null);
  const [logoutHover, setLogoutHover] = useState(false);

  if (!user) return null;

  const menuConfig = {
    ADMIN: [
      { name: "Panel de Control", path: "/admin/dashboard", icon: <LayoutDashboard size={18} /> },
      { name: "Usuarios", path: "/admin/users", icon: <Users size={18} /> },
      { name: "Negocios", path: "/admin/businesses", icon: <Store size={18} /> },
      { name: "Recursos", path: "/admin/resources", icon: <Layers size={18} /> },
      { name: "Reservas", path: "/admin/reservations", icon: <CalendarCheck size={18} /> },
      { name: "Reportes", path: "/admin/reports", icon: <BarChart3 size={18} /> },
    ],
    EMPLOYEE: [
      { name: "Panel de Control", path: "/employee/dashboard", icon: <LayoutDashboard size={18} /> },
      { name: "Recursos", path: "/employee/resources", icon: <Layers size={18} /> },
      { name: "Reservas", path: "/employee/reservations", icon: <CalendarCheck size={18} /> },
      { name: "Nueva Reserva", path: "/employee/create-reservation", icon: <PlusCircle size={18} /> },
    ],
    CLIENT: [
      { name: "Catálogo", path: "/client/catalog", icon: <Store size={18} /> },
      { name: "Mis Reservas", path: "/client/my-reservations", icon: <CalendarCheck size={18} /> },
    ],
  };

  const menu = menuConfig[user.role as keyof typeof menuConfig] || [];

  const getRoleBadgeStyles = (role: string) => {
    switch (role) {
      case "ADMIN":
        return { backgroundColor: "rgba(239, 68, 68, 0.1)", color: "#f87171", border: "1px solid rgba(239, 68, 68, 0.2)" };
      case "EMPLOYEE":
        return { backgroundColor: "rgba(245, 158, 11, 0.1)", color: "#fbbf24", border: "1px solid rgba(245, 158, 11, 0.2)" };
      default:
        return { backgroundColor: "rgba(16, 185, 129, 0.1)", color: "#34d399", border: "1px solid rgba(16, 185, 129, 0.2)" };
    }
  };

  const bg = colors.sidebarBg || "#111111";

  return (
    <aside
      style={{
        backgroundColor: bg,
        borderRight: `1px solid ${colors.border}`,
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        transition: "width 0.3s cubic-bezier(0.4, 0, 0.2, 1), background-color 0.3s ease",
        overflow: "hidden",
        width: isOpen ? "260px" : "0px",
        height: "100%",
        boxSizing: "border-box",
        flexShrink: 0
      }}
    >
      <div>
        <div style={{ padding: "24px", borderBottom: `1px solid ${colors.border}`, boxSizing: "border-box" }}>
          <h1 style={{ fontSize: "22px", fontWeight: 900, color: "#2563eb", margin: 0, letterSpacing: "-0.5px" }}>
            Multi<span style={{ color: colors.text, fontWeight: 300, fontSize: "18px" }}>reserve</span>
          </h1>

          <div
            style={{
              marginTop: "12px",
              display: "inline-flex",
              padding: "3px 10px",
              borderRadius: "9999px",
              fontSize: "10px",
              fontWeight: 700,
              letterSpacing: "0.5px",
              textTransform: "uppercase",
              ...getRoleBadgeStyles(user.role)
            }}
          >
            {user.role}
          </div>
        </div>

        <nav style={{ padding: "12px", display: "flex", flexDirection: "column", gap: "4px", boxSizing: "border-box" }}>
          {menu.map((item) => {
            const active = location.pathname === item.path;
            const isHovered = hoveredPath === item.path;

            return (
              <button
                key={item.path}
                onClick={() => navigate(item.path)}
                onMouseEnter={() => setHoveredPath(item.path)}
                onMouseLeave={() => setHoveredPath(null)}
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: "12px",
                  padding: "12px 16px",
                  borderRadius: "8px",
                  border: "none",
                  cursor: "pointer",
                  width: "100%",
                  textAlign: "left",
                  fontSize: "14px",
                  fontWeight: active ? 600 : 500,
                  transition: "all 0.2s ease",
                  boxSizing: "border-box",
                  backgroundColor: active
                    ? "#2563eb"
                    : isHovered
                    ? colors.border
                    : "transparent",
                  color: active ? "#ffffff" : isHovered ? colors.text : colors.textMuted,
                  boxShadow: active ? "0 4px 14px rgba(37, 99, 235, 0.3)" : "none"
                }}
              >
                <div style={{
                  display: "flex",
                  alignItems: "center",
                  color: active ? "#ffffff" : isHovered ? "#2563eb" : colors.textMuted,
                  transition: "color 0.2s ease"
                }}>
                  {item.icon}
                </div>
                <span style={{ whiteSpace: "nowrap" }}>{item.name}</span>
              </button>
            );
          })}
        </nav>
      </div>

      <div style={{ borderTop: `1px solid ${colors.border}`, padding: "12px", boxSizing: "border-box" }}>
        <button
          onClick={() => {
            logout();
            navigate("/login");
          }}
          onMouseEnter={() => setLogoutHover(true)}
          onMouseLeave={() => setLogoutHover(false)}
          style={{
            width: "100%",
            display: "flex",
            alignItems: "center",
            gap: "12px",
            padding: "12px 16px",
            borderRadius: "8px",
            border: "none",
            cursor: "pointer",
            fontSize: "14px",
            fontWeight: 500,
            transition: "all 0.2s ease",
            boxSizing: "border-box",
            backgroundColor: logoutHover ? "rgba(239, 68, 68, 0.1)" : "transparent",
            color: logoutHover ? "#ef4444" : colors.textMuted
          }}
        >
          <div style={{ display: "flex", alignItems: "center" }}>
            <LogOut size={18} />
          </div>
          <span style={{ whiteSpace: "nowrap" }}>Cerrar sesión</span>
        </button>

        <p style={{ textAlign: "center", fontSize: "10px", color: colors.textMuted, marginTop: "16px", marginBottom: "4px", fontFamily: "monospace", letterSpacing: "0.5px" }}>
          MultiReserve v1.0
        </p>
      </div>
    </aside>
  );
}
