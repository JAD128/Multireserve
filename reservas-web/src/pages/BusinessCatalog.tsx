import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Search, MapPin, Inbox, Store } from "lucide-react";
import type { Business } from "../types/Business";
import { getActiveBusinesses, searchBusinesses } from "../services/businessService";

import { useTheme } from "../context/ThemeContext";

export default function BusinessCatalog() {
  const navigate = useNavigate();
  const { colors } = useTheme();
  const [businesses, setBusinesses] = useState<Business[]>([]);
  const [search, setSearch] = useState("");
  const [selectedCity, setSelectedCity] = useState("");
  const [loading, setLoading] = useState(true);

  const loadBusinesses = async () => {
    try {
      setLoading(true);
      const data = await getActiveBusinesses();
      setBusinesses(data);
    } catch (error) {
      console.error("Error al cargar negocios:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadBusinesses();
  }, []);

  const uniqueCities = [...new Set(businesses.map((b) => b.city).filter(Boolean))].sort();

  const handleSearch = async () => {
    setLoading(true);
    try {
      const data = search.trim() ? await searchBusinesses(search) : await getActiveBusinesses();
      setBusinesses(data);
    } catch (error) {
      console.error("Error al buscar:", error);
    } finally {
      setLoading(false);
    }
  };

  const displayed = selectedCity
    ? businesses.filter((b) => b.city === selectedCity)
    : businesses;

  if (loading) {
    return (
      <div style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", minHeight: "60vh", gap: "16px" }}>
        <style>{`@keyframes spin{0%{transform:rotate(0deg)}100%{transform:rotate(360deg)}}`}</style>
        <div style={{ width: "40px", height: "40px", borderRadius: "50%", border: "3px solid rgba(37, 99, 235, 0.1)", borderTopColor: "#2563eb", animation: "spin 0.8s linear infinite" }} />
        <span style={{ fontSize: "14px", color: colors.textMuted, fontWeight: 500 }}>Cargando negocios...</span>
      </div>
    );
  }

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "28px", width: "100%", boxSizing: "border-box" }}>
      <div style={{ display: "flex", flexDirection: "column", gap: "6px" }}>
        <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
          <Store size={24} style={{ color: "#2563eb" }} />
          <h1 style={{ fontSize: "28px", fontWeight: 800, color: colors.text, margin: 0, letterSpacing: "-0.5px" }}>
            Catálogo de Negocios
          </h1>
        </div>
        <p style={{ fontSize: "14px", color: colors.textMuted, margin: 0 }}>
          Encuentra el lugar perfecto para tu próxima reserva.
        </p>
      </div>

      <div style={{ display: "flex", gap: "12px", flexWrap: "wrap" }}>
        <div style={{ position: "relative", flex: 1, minWidth: "200px" }}>
          <Search size={18} style={{ position: "absolute", left: "14px", top: "50%", transform: "translateY(-50%)", color: colors.textMuted, pointerEvents: "none" }} />
          <input
            type="text"
            placeholder="Buscar negocio por nombre o categoría..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && handleSearch()}
            style={{ width: "100%", backgroundColor: colors.bgInput, border: `1px solid ${colors.border}`, borderRadius: "8px", padding: "12px 12px 12px 42px", color: colors.text, outline: "none", fontSize: "14px", boxSizing: "border-box" }}
          />
        </div>
        {uniqueCities.length > 0 && (
          <select
            value={selectedCity}
            onChange={(e) => setSelectedCity(e.target.value)}
            style={{ backgroundColor: colors.bgInput, border: `1px solid ${colors.border}`, borderRadius: "8px", padding: "12px 16px", color: colors.text, fontSize: "14px", outline: "none", minWidth: "160px", cursor: "pointer" }}
          >
            <option value="">Todas las ciudades</option>
            {uniqueCities.map((city) => (
              <option key={city} value={city}>{city}</option>
            ))}
          </select>
        )}
        <button
          onClick={handleSearch}
          style={{ display: "flex", alignItems: "center", gap: "8px", padding: "12px 20px", borderRadius: "8px", border: "none", backgroundColor: "#2563eb", color: "#ffffff", fontWeight: 600, cursor: "pointer", fontSize: "14px", whiteSpace: "nowrap" }}
        >
          <Search size={18} />
          Buscar
        </button>
      </div>

      {displayed.length === 0 ? (
        <div style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", padding: "60px 20px", gap: "12px", backgroundColor: colors.bgCard, border: `1px solid ${colors.border}`, borderRadius: "16px" }}>
          <Inbox size={44} style={{ color: colors.textMuted }} />
          <p style={{ fontSize: "16px", fontWeight: 700, color: colors.textMuted, margin: 0 }}>Sin resultados</p>
          <p style={{ fontSize: "13px", color: colors.textMuted, margin: 0, textAlign: "center" }}>
            {selectedCity ? "No se encontraron negocios en esta ciudad." : "No se encontraron negocios con ese criterio."}
          </p>
        </div>
      ) : (
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(340px, 1fr))", gap: "20px" }}>
          {displayed.map((business) => (
            <div
              key={business.id}
              onClick={() => navigate(`/client/catalog/${business.id}`)}
              style={{ backgroundColor: colors.bgCard, border: `1px solid ${colors.border}`, borderRadius: "16px", overflow: "hidden", cursor: "pointer", transition: "all 0.2s, background-color 0.3s ease", display: "flex", flexDirection: "column" }}
              onMouseEnter={(e) => { e.currentTarget.style.borderColor = "rgba(37, 99, 235, 0.4)"; }}
              onMouseLeave={(e) => { e.currentTarget.style.borderColor = colors.border; }}
            >
              <img
                src={business.imageUrl || "https://placehold.co/600x400"}
                alt={business.name}
                style={{ width: "100%", height: "200px", objectFit: "cover", display: "block" }}
              />
              <div style={{ padding: "20px", display: "flex", flexDirection: "column", gap: "12px", flex: 1 }}>
                <div>
                  <span style={{ fontSize: "10px", fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.5px", padding: "3px 10px", borderRadius: "9999px", backgroundColor: "rgba(37, 99, 235, 0.1)", color: "#60a5fa", border: "1px solid rgba(37, 99, 235, 0.2)" }}>
                    {business.category}
                  </span>
                </div>
                <h2 style={{ fontSize: "20px", fontWeight: 700, color: colors.text, margin: 0 }}>{business.name}</h2>
                <p style={{ fontSize: "13px", color: colors.textMuted, margin: 0, lineHeight: 1.5 }}>{business.description}</p>
                <div style={{ marginTop: "auto", paddingTop: "16px", borderTop: `1px solid ${colors.border}`, display: "grid", gridTemplateColumns: "1fr 1fr", gap: "12px", fontSize: "12px", color: colors.textMuted }}>
                  <span>⭐ <span style={{ color: colors.text, fontWeight: 700 }}>{business.rating ?? 0}</span> Calificación</span>
                  <span style={{ display: "flex", alignItems: "center", gap: "4px" }}>
                    <MapPin size={12} style={{ color: colors.textMuted }} />
                    <span style={{ color: colors.text, fontWeight: 700 }}>{business.city}</span>
                  </span>
                  <span style={{ gridColumn: "span 2" }}>
                    🏟 Disponible: <span style={{ color: colors.text, fontWeight: 700 }}>{business.totalResources}</span> recursos
                  </span>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
