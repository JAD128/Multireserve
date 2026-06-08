import { useEffect, useState } from "react";
import { DollarSign, Users, Clock, Tag, Layers, Inbox } from "lucide-react";
import api from "../../api/axios";
import type { Resource } from "../../hooks/useResources";

export default function EmployeeResources() {
  const [resources, setResources] = useState<Resource[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      try {
        setLoading(true);
        const res = await api.get("/resources");
        setResources(res.data);
      } catch {
        console.error("Error al cargar recursos");
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  if (loading) {
    return (
      <div style={{ display: "flex", alignItems: "center", justifyContent: "center", minHeight: "60vh" }}>
        <style>{`@keyframes spin{0%{transform:rotate(0deg)}100%{transform:rotate(360deg)}}`}</style>
        <div style={{ width: "40px", height: "40px", borderRadius: "50%", border: "3px solid rgba(37, 99, 235, 0.1)", borderTopColor: "#2563eb", animation: "spin 0.8s linear infinite" }} />
      </div>
    );
  }

  const activeResources = resources.filter((r) => (r as any).status === "ACTIVE" || (r as any).status === undefined);

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "28px", width: "100%", boxSizing: "border-box" }}>
      <div style={{ display: "flex", flexDirection: "column", gap: "6px" }}>
        <h1 style={{ fontSize: "28px", fontWeight: 800, color: "#ffffff", margin: 0, letterSpacing: "-0.5px", display: "flex", alignItems: "center", gap: "10px" }}>
          <Layers size={24} style={{ color: "#8b5cf6" }} />
          Recursos Disponibles
          <span style={{ fontSize: "10px", fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.5px", padding: "3px 10px", borderRadius: "9999px", backgroundColor: "rgba(59, 130, 246, 0.1)", color: "#60a5fa", border: "1px solid rgba(59, 130, 246, 0.2)", marginLeft: "8px" }}>Colaborador</span>
        </h1>
        <p style={{ fontSize: "14px", color: "#a1a1aa", margin: 0 }}>
          Visualiza todos los recursos registrados en la plataforma.
        </p>
      </div>

      {activeResources.length === 0 ? (
        <div style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", padding: "60px 20px", gap: "12px", backgroundColor: "rgba(23, 23, 23, 0.4)", border: "1px solid rgba(255, 255, 255, 0.04)", borderRadius: "16px" }}>
          <Inbox size={44} style={{ color: "#52525b" }} />
          <p style={{ fontSize: "16px", fontWeight: 700, color: "#a1a1aa", margin: 0 }}>Sin recursos</p>
          <p style={{ fontSize: "13px", color: "#71717a", margin: 0 }}>No hay recursos disponibles actualmente.</p>
        </div>
      ) : (
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(320px, 1fr))", gap: "24px", width: "100%", boxSizing: "border-box" }}>
          {activeResources.map((resource) => (
            <div
              key={resource.id}
              style={{
                backgroundColor: "#131314",
                borderRadius: "16px",
                border: "1px solid rgba(255, 255, 255, 0.03)",
                overflow: "hidden",
                display: "flex",
                flexDirection: "column",
                transition: "border-color 0.2s ease"
              }}
            >
              <div style={{ width: "100%", height: "160px", backgroundColor: "#1c1c1e", overflow: "hidden" }}>
                {(resource as any).imageUrl ? (
                  <img src={(resource as any).imageUrl} alt={resource.name} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
                ) : (
                  <div style={{ width: "100%", height: "100%", display: "flex", alignItems: "center", justifyContent: "center", color: "#52525b", fontSize: "11px", fontWeight: 600 }}>
                    SIN IMAGEN
                  </div>
                )}
              </div>
              <div style={{ padding: "20px", display: "flex", flexDirection: "column", gap: "12px" }}>
                <h3 style={{ fontSize: "18px", fontWeight: 700, color: "#ffffff", margin: 0 }}>{resource.name}</h3>
                <div style={{ display: "flex", flexDirection: "column", gap: "8px", fontSize: "13px", color: "#a1a1aa" }}>
                  <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                    <Tag size={14} style={{ color: "#3b82f6" }} />
                    <span>{resource.type === "COURT" ? "Cancha" : resource.type === "TABLE" ? "Mesa" : resource.type === "ROOM" ? "Salón" : resource.type}</span>
                  </div>
                  <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                    <Users size={14} style={{ color: "#8b5cf6" }} />
                    <span>Capacidad: {resource.capacity || "N/A"}</span>
                  </div>
                  <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                    <DollarSign size={14} style={{ color: "#10b981" }} />
                    <span style={{ color: "#ffffff", fontWeight: 700 }}>${resource.pricePerHour.toLocaleString()} / hora</span>
                  </div>
                  {(resource as any).openingHour && (resource as any).closingHour && (
                    <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                      <Clock size={14} style={{ color: "#f59e0b" }} />
                      <span>{(resource as any).openingHour} - {(resource as any).closingHour}</span>
                    </div>
                  )}
                </div>
                {(resource as any).description && (
                  <p style={{ fontSize: "12px", color: "#71717a", margin: "4px 0 0 0", lineHeight: "1.4" }}>{(resource as any).description}</p>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
