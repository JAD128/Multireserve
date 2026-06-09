import { useReservations } from "../hooks/useReservations";
import { useTheme } from "../context/ThemeContext";
import { Calendar, Clock, Layers, AlertCircle, CalendarX, XCircle } from "lucide-react";
import { formatDate } from "../utils/formatDate";
import { formatCurrency } from "../utils/formatCurrency";
import { getStatusBadgeStyle, getStatusText, type ReservationStatus } from "../utils/statusColor";
import toast from "react-hot-toast";
import { useState } from "react";
import ConfirmModal from "../components/ConfirmModal";

export default function ClientReservations() {
  const { reservations, loading, updateReservationStatus } = useReservations();
  const { colors } = useTheme();
  const [cancelTarget, setCancelTarget] = useState<number | null>(null);

  const handleCancel = async (id: number) => {
    setCancelTarget(id);
  };

  const executeCancel = async () => {
    if (!cancelTarget) return;
    try {
      await updateReservationStatus(cancelTarget, "CANCELLED");
      toast.success("Reserva cancelada con éxito");
    } catch {
      toast.error("Error al cancelar la reserva");
    } finally {
      setCancelTarget(null);
    }
  };

  if (loading) {
    return (
      <div style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", minHeight: "60vh", gap: "16px" }}>
        <style>{`@keyframes spin{0%{transform:rotate(0deg)}100%{transform:rotate(360deg)}}`}</style>
        <div style={{ width: "40px", height: "40px", borderRadius: "50%", border: "3px solid rgba(37, 99, 235, 0.1)", borderTopColor: "#2563eb", animation: "spin 0.8s linear infinite" }} />
        <span style={{ fontSize: "14px", color: colors.textMuted, fontWeight: 500 }}>Cargando tus reservas...</span>
      </div>
    );
  }

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "28px", width: "100%", boxSizing: "border-box", transition: "background-color 0.3s ease, color 0.3s ease" }}>
      <div style={{ display: "flex", flexDirection: "column", gap: "6px" }}>
        <h1 style={{ fontSize: "28px", fontWeight: 800, color: colors.text, margin: 0, letterSpacing: "-0.5px" }}>
          Mis Reservas
        </h1>
        <p style={{ fontSize: "14px", color: colors.textMuted, margin: 0 }}>
          Monitorea el estado de tus solicitudes de reserva, horarios y detalles de asistencia.
        </p>
      </div>

      {(!reservations || reservations.length === 0) ? (
        <div style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", padding: "60px 20px", gap: "12px", backgroundColor: colors.bgCard, border: `1px solid ${colors.border}`, borderRadius: "16px", maxWidth: "500px", margin: "0 auto" }}>
          <CalendarX size={44} style={{ color: colors.textMuted }} />
          <p style={{ fontSize: "16px", fontWeight: 700, color: colors.textMuted, margin: 0 }}>Aún no tienes reservas</p>
          <p style={{ fontSize: "13px", color: colors.textMuted, margin: 0, textAlign: "center" }}>
            Explora nuestro catálogo de establecimientos y agenda tu primer recurso en pocos clics.
          </p>
        </div>
      ) : (
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(340px, 1fr))", gap: "20px" }}>
          {reservations.map((res) => (
            <div
              key={res.id}
              style={{ backgroundColor: colors.bgCard, border: `1px solid ${colors.border}`, borderRadius: "16px", padding: "24px", display: "flex", flexDirection: "column", gap: "16px", transition: "border-color 0.2s, background-color 0.3s ease, color 0.3s ease" }}
              onMouseEnter={(e) => { e.currentTarget.style.borderColor = colors.borderHover; }}
              onMouseLeave={(e) => { e.currentTarget.style.borderColor = colors.border; }}
            >
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: "16px" }}>
                <div style={{ display: "flex", flexDirection: "column", gap: "4px" }}>
                  <h2 style={{ fontSize: "18px", fontWeight: 700, color: colors.text, margin: 0 }}>{res.businessName || "Establecimiento"}</h2>
                  <span style={{ fontSize: "12px", color: colors.textMuted }}>{res.userName || "Nariño"}</span>
                </div>
                <span style={{
                  fontSize: "10px",
                  fontWeight: 700,
                  textTransform: "uppercase",
                  letterSpacing: "0.5px",
                  padding: "3px 10px",
                  borderRadius: "9999px",
                  whiteSpace: "nowrap",
                  ...getStatusBadgeStyle(res.status as ReservationStatus)
                }}>
                  {getStatusText(res.status as ReservationStatus)}
                </span>
              </div>

              <div style={{ backgroundColor: "rgba(0, 0, 0, 0.3)", border: `1px solid ${colors.border}`, borderRadius: "12px", padding: "16px", display: "flex", flexDirection: "column", gap: "12px" }}>
                <div style={{ display: "flex", alignItems: "center", gap: "8px", fontSize: "14px", fontWeight: 500, color: colors.textSecondary }}>
                  <Layers size={16} style={{ color: "#3b82f6" }} />
                  <span>{res.resourceName}</span>
                  <span style={{ fontSize: "11px", padding: "2px 8px", borderRadius: "4px", backgroundColor: colors.border, color: colors.textMuted, fontWeight: 400 }}>
                    {res.resourceType === "COURT" ? "Cancha" : res.resourceType === "TABLE" ? "Mesa" : "Salón"}
                  </span>
                </div>
                <div style={{ paddingTop: "12px", borderTop: `1px solid ${colors.border}`, display: "grid", gridTemplateColumns: "1fr 1fr", gap: "12px", fontSize: "13px", color: colors.textMuted, fontWeight: 500 }}>
                  <div style={{ display: "flex", alignItems: "center", gap: "6px" }}>
                    <Calendar size={14} style={{ color: colors.textMuted }} />
                    <span>{formatDate(res.reservationDate)}</span>
                  </div>
                  <div style={{ display: "flex", alignItems: "center", gap: "6px" }}>
                    <Clock size={14} style={{ color: colors.textMuted }} />
                    <span>{res.startTime} - {res.endTime}</span>
                  </div>
                </div>
              </div>

              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", paddingTop: "4px", fontSize: "13px", fontWeight: 500 }}>
                <span style={{ color: colors.textMuted }}>
                  Valor total: <span style={{ color: colors.text, fontWeight: 700 }}>{formatCurrency(res.amount || 0)}</span>
                </span>

                {res.status === "PENDING" ? (
                  <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                    <div style={{ display: "flex", alignItems: "center", gap: "4px", color: "#eab308", fontWeight: 600, fontSize: "11px" }}>
                      <AlertCircle size={12} />
                      <span>Espera confirmación</span>
                    </div>
                    <button
                      onClick={() => handleCancel(res.id)}
                      style={{ padding: "6px", backgroundColor: "rgba(0, 0, 0, 0.4)", border: `1px solid ${colors.border}`, borderRadius: "8px", color: colors.textMuted, cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center" }}
                      title="Cancelar reserva"
                    >
                      <XCircle size={14} />
                    </button>
                  </div>
                ) : res.status === "CONFIRMED" ? (
                  <span style={{ color: "#10b981", fontWeight: 600, fontSize: "11px" }}>Aprobada</span>
                ) : res.status === "COMPLETED" ? (
                  <span style={{ color: "#3b82f6", fontWeight: 600, fontSize: "11px" }}>Completada</span>
                ) : res.status === "CANCELLED" ? (
                  <span style={{ color: "#f87171", fontWeight: 600, fontSize: "11px" }}>Cancelada</span>
                ) : null}
              </div>
            </div>
          ))}
        </div>
      )}

      <ConfirmModal
        open={cancelTarget !== null}
        title="Cancelar reserva"
        message="¿Estás seguro de que deseas cancelar esta reserva?"
        confirmLabel="Cancelar reserva"
        confirmColor="#ef4444"
        onConfirm={executeCancel}
        onCancel={() => setCancelTarget(null)}
      />
    </div>
  );
}
