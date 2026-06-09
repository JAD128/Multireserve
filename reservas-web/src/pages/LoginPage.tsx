import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import toast from "react-hot-toast";
import { useAuth } from "../context/AuthContext";
import { useTheme } from "../context/ThemeContext";
import { Eye, EyeOff } from "lucide-react";

export default function LoginPage() {
  const navigate = useNavigate();
  const { login } = useAuth();
  const { colors } = useTheme();

  // Estados del Formulario
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [rememberMe, setRememberMe] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (!email || !password) {
      toast.error("Por favor, rellena todos los campos.");
      return;
    }

    try {
      setLoading(true);
      
      // ✅ Sincronizado con tu AuthContext actualizado (envía el objeto DTO)
      const userData = await login({ email, password });
      
      toast.success("¡Bienvenido de nuevo!");

      if (userData?.role === "ADMIN") {
        navigate("/admin/dashboard");
      } else if (userData?.role === "EMPLOYEE") {
        navigate("/employee/dashboard");
      } else {
        navigate("/client/catalog");
      }
    } catch (error) {
      console.error(error);
      toast.error("Credenciales incorrectas. Revisa tu correo y contraseña.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div 
      style={{
        minHeight: "100vh",
        width: "100vw",
        position: "relative",
        display: "flex",
        flexDirection: "column",
        justifyContent: "center",
        alignItems: "center",
        backgroundColor: colors.bg,
        fontFamily: "sans-serif",
        overflowX: "hidden",
        transition: "background-color 0.3s ease",
        backgroundImage: `linear-gradient(to bottom, rgba(0, 0, 0, 0.75), rgba(0, 0, 0, 0.85)), url('https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?q=80&w=1600&auto=format&fit=crop')`,
        backgroundSize: "cover",
        backgroundPosition: "center",
        backgroundRepeat: "no-repeat",
        boxSizing: "border-box",
        padding: "40px 20px"
      }}
    >
      {/* CAPA DE OSCURECIMIENTO EXTRA */}
      <div style={{ position: "absolute", inset: 0, backgroundColor: "rgba(0, 0, 0, 0.4)", zIndex: 1, pointerEvents: "none" }} />

      {/* HEADER: Logo superior izquierdo */}
      <header style={{ position: "absolute", top: "24px", left: "40px", zIndex: 10 }}>
        <span style={{ fontSize: "28px", fontWeight: 900, color: "#2563eb", letterSpacing: "-1px", textTransform: "uppercase" }}>
          Multi<span style={{ color: colors.text, fontWeight: 300, fontSize: "22px", letterSpacing: "0px", textTransform: "lowercase" }}>reserve</span>
        </span>
      </header>

      {/* TARJETA CENTRADA: Formulario Estilo Netflix */}
      <main 
        style={{ 
          position: "relative", 
          zIndex: 10, 
          width: "100%", 
          maxWidth: "450px", 
          backgroundColor: colors.bgCard, 
          borderRadius: "8px", 
          padding: "50px 68px", 
          boxSizing: "border-box",
          boxShadow: "0 25px 50px -12px rgba(0, 0, 0, 0.5)",
          marginTop: "40px",
          marginBottom: "40px",
          transition: "background-color 0.3s ease"
        }}
      >
        <h2 style={{ fontSize: "32px", fontWeight: 700, color: colors.text, margin: "0 0 28px 0", letterSpacing: "-0.5px" }}>
          Iniciar sesión
        </h2>

        <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
          
          {/* Input Email */}
          <div style={{ position: "relative" }}>
            <input
              type="email"
              placeholder="Correo electrónico"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              style={{
                width: "100%",
                backgroundColor: colors.bgInput,
                color: colors.text,
                border: "none",
                borderRadius: "4px",
                padding: "14px 20px",
                fontSize: "16px",
                fontWeight: 500,
                boxSizing: "border-box",
                outline: "none",
                transition: "background-color 0.3s ease, color 0.3s ease"
              }}
              disabled={loading}
              required
            />
          </div>

          {/* Input Contraseña */}
          <div style={{ position: "relative" }}>
            <input
              type={showPassword ? "text" : "password"}
              placeholder="Contraseña"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              style={{
                width: "100%",
                backgroundColor: colors.bgInput,
                color: colors.text,
                border: "none",
                borderRadius: "4px",
                padding: "14px 48px 14px 20px",
                fontSize: "16px",
                fontWeight: 500,
                boxSizing: "border-box",
                outline: "none",
                transition: "background-color 0.3s ease, color 0.3s ease"
              }}
              disabled={loading}
              required
            />
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              style={{
                position: "absolute",
                right: "16px",
                top: "50%",
                transform: "translateY(-50%)",
                background: "none",
                border: "none",
                color: colors.textMuted,
                cursor: "pointer",
                display: "flex",
                alignItems: "center"
              }}
            >
              {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
            </button>
          </div>

          {/* Checkbox Recordarme */}
          <div style={{ display: "flex", alignItems: "center", gap: "8px", fontSize: "14px", color: colors.textMuted, padding: "0 4px" }}>
            <input 
              type="checkbox" 
              id="rememberMe"
              checked={rememberMe} 
              onChange={(e) => setRememberMe(e.target.checked)}
              style={{ cursor: "pointer", accentColor: "#2563eb" }}
            />
            <label htmlFor="rememberMe" style={{ cursor: "pointer", userSelect: "none" }}>Recordarme</label>
          </div>

          {/* Botón de Inicio de Sesión */}
          <button
            type="submit"
            disabled={loading}
            style={{
              width: "100%",
              backgroundColor: "#2563eb",
              color: colors.text,
              border: "none",
              borderRadius: "4px",
              padding: "14px",
              fontSize: "16px",
              fontWeight: 600,
              cursor: loading ? "not-allowed" : "pointer",
              transition: "background-color 0.2s",
              marginTop: "12px",
              boxShadow: "0 4px 12px rgba(37, 99, 235, 0.2)"
            }}
          >
            {loading ? "Iniciando sesión..." : "Iniciar sesión"}
          </button>
        </form>

        {/* Footer interno */}
        <div style={{ marginTop: "40px", fontSize: "14px", color: colors.textMuted }}>
          <p style={{ margin: "0" }}>
            ¿Primera vez en MultiReserve?{" "}
            <Link 
              to="/register" 
              style={{ color: colors.text, textDecoration: "none", fontWeight: 500 }}
              onMouseEnter={(e) => (e.currentTarget.style.textDecoration = "underline")}
              onMouseLeave={(e) => (e.currentTarget.style.textDecoration = "none")}
            >
              Suscríbete ahora
            </Link>
          </p>
        </div>
      </main>

      {/* FOOTER GENERAL */}
      <footer 
        style={{ 
          position: "absolute", 
          bottom: 0, 
          width: "100%", 
          backgroundColor: colors.bgCard, 
          borderTop: `1px solid ${colors.border}`, 
          padding: "16px 0", 
          textAlign: "center", 
          fontSize: "12px", 
          color: colors.textMuted,
          zIndex: 10,
          transition: "background-color 0.3s ease"
        }}
      >
        MultiReserve Corporation &copy; {new Date().getFullYear()} - Todos los derechos reservados.
      </footer>
    </div>
  );
}