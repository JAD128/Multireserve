import { useState } from "react";
import { Menu, X, Sun, Moon, UserCircle, LogOut } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import { useTheme } from "../../context/ThemeContext";

interface HeaderProps {
  sidebarOpen: boolean;
  setSidebarOpen: (open: boolean) => void;
}

export default function Header({ sidebarOpen, setSidebarOpen }: HeaderProps) {
  const { user, logout } = useAuth();
  const { theme, toggle, colors } = useTheme();
  const navigate = useNavigate();

  const [menuHover, setMenuHover] = useState(false);
  const [themeHover, setThemeHover] = useState(false);
  const [logoutHover, setLogoutHover] = useState(false);

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  return (
    <header
      style={{
        height: "64px",
        backgroundColor: theme === "dark" ? "rgba(15, 15, 15, 0.75)" : "rgba(255, 255, 255, 0.85)",
        backdropFilter: "blur(12px)",
        WebkitBackdropFilter: "blur(12px)",
        borderBottom: `1px solid ${colors.border}`,
        display: "flex",
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        padding: "0 24px",
        position: "relative",
        zIndex: 40,
        boxSizing: "border-box",
        width: "100%",
        transition: "background-color 0.3s ease, border-color 0.3s ease"
      }}
    >
      <div style={{ display: "flex", alignItems: "center", gap: "16px" }}>
        <button
          onClick={() => setSidebarOpen(!sidebarOpen)}
          onMouseEnter={() => setMenuHover(true)}
          onMouseLeave={() => setMenuHover(false)}
          style={{
            background: "none",
            border: "none",
            color: menuHover ? colors.text : colors.textMuted,
            cursor: "pointer",
            transition: "color 0.2s",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            padding: "6px",
            borderRadius: "6px"
          }}
        >
          {sidebarOpen ? <X size={20} /> : <Menu size={20} />}
        </button>

        <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
          <div
            style={{
              width: "32px",
              height: "32px",
              borderRadius: "6px",
              backgroundColor: "#2563eb",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontWeight: 900,
              fontSize: "12px",
              color: "#ffffff",
              boxShadow: "0 4px 12px rgba(37, 99, 235, 0.3)"
            }}
          >
            MR
          </div>
          <div style={{ display: "flex", flexDirection: "column" }}>
            <span style={{ color: colors.text, fontWeight: 700, fontSize: "14px", letterSpacing: "-0.3px", lineHeight: 1, transition: "color 0.3s" }}>
              MultiReserve
            </span>
            <span style={{ fontSize: "10px", color: colors.textMuted, marginTop: "2px" }}>
              Reservas Inteligentes
            </span>
          </div>
        </div>
      </div>

      <div style={{ display: "flex", alignItems: "center", gap: "20px" }}>
        <button
          onClick={toggle}
          onMouseEnter={() => setThemeHover(true)}
          onMouseLeave={() => setThemeHover(false)}
          style={{
            background: "none",
            border: "none",
            color: themeHover ? colors.text : colors.textMuted,
            cursor: "pointer",
            transition: "color 0.2s",
            display: "flex",
            alignItems: "center",
            padding: "6px"
          }}
          title={theme === "dark" ? "Modo claro" : "Modo oscuro"}
        >
          {theme === "dark" ? <Sun size={18} /> : <Moon size={18} />}
        </button>

        <div style={{ width: "1px", backgroundColor: colors.border, height: "20px" }} />

        <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
          <UserCircle size={28} style={{ color: colors.textSecondary }} />
          <div style={{ display: "flex", flexDirection: "column", textAlign: "left" }}>
            <span style={{ color: colors.text, fontSize: "12px", fontWeight: 600, lineHeight: 1, transition: "color 0.3s" }}>
              {user?.fullName || "Administrador"}
            </span>
            <span style={{ color: colors.textMuted, fontSize: "11px", marginTop: "2px" }}>
              {user?.email || "admin@gmail.com"}
            </span>
          </div>

          <span
            style={{
              marginLeft: "6px",
              padding: "2px 8px",
              borderRadius: "4px",
              fontSize: "9px",
              fontWeight: 800,
              backgroundColor: "rgba(37, 99, 235, 0.12)",
              color: "#3b82f6",
              border: "1px solid rgba(37, 99, 235, 0.2)",
              letterSpacing: "0.5px"
            }}
          >
            {user?.role || "ADMIN"}
          </span>
        </div>

        <button
          onClick={handleLogout}
          onMouseEnter={() => setLogoutHover(true)}
          onMouseLeave={() => setLogoutHover(false)}
          style={{
            display: "flex",
            alignItems: "center",
            gap: "6px",
            padding: "6px 12px",
            borderRadius: "6px",
            backgroundColor: logoutHover ? "#dc2626" : "rgba(220, 38, 38, 0.08)",
            border: "1px solid rgba(220, 38, 38, 0.15)",
            color: logoutHover ? "#ffffff" : "#ef4444",
            cursor: "pointer",
            transition: "all 0.2s ease",
            fontSize: "12px",
            fontWeight: 600
          }}
        >
          <LogOut size={14} />
          <span>Salir</span>
        </button>
      </div>
    </header>
  );
}
