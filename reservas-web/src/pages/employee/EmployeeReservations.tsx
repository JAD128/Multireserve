import { useState, useMemo } from "react";
import { useReservations } from "../../hooks/useReservations";
import { useTheme } from "../../context/ThemeContext";
import {
  Check, X, CheckCheck, User, Layers, Search, Inbox, CalendarCheck, Clock,
  Eye, AlertCircle, CheckCircle2, Building, Mail
} from "lucide-react";
import toast from "react-hot-toast";
import { formatDate } from "../../utils/formatDate";
import { formatCurrency } from "../../utils/formatCurrency";
import { getStatusBadgeStyle, getStatusText, type ReservationStatus } from "../../utils/statusColor";

const getStatusStyle = (status: string) => {
  switch (status) {
    case "CONFIRMED": return { bg: "rgba(16,185,129,0.1)", color: "#34d399", border: "1px solid rgba(16,185,129,0.15)" };
    case "PENDING": return { bg: "rgba(245,158,11,0.1)", color: "#fbbf24", border: "1px solid rgba(245,158,11,0.15)" };
    case "COMPLETED": return { bg: "rgba(59,130,246,0.1)", color: "#60a5fa", border: "1px solid rgba(59,130,246,0.15)" };
    default: return { bg: "rgba(239,68,68,0.1)", color: "#f87171", border: "1px solid rgba(239,68,68,0.15)" };
  }
};

function KpiCard({ title, value, icon, glowColor }: { title: string; value: number; icon: React.ReactNode; glowColor: string }) {
  const { colors } = useTheme();
  return (
    <div style={{ backgroundColor: colors.bgCard, backdropFilter: "blur(12px)", WebkitBackdropFilter: "blur(12px)", border: `1px solid ${colors.border}`, borderRadius: "12px", padding: "20px", display: "flex", flexDirection: "column", gap: "12px", boxShadow: "0 10px 30px -10px rgba(0,0,0,0.7)", position: "relative", overflow: "hidden", boxSizing: "border-box" }}>
      <div style={{ position: "absolute", top: "-20px", right: "-20px", width: "60px", height: "60px", backgroundColor: glowColor, filter: "blur(35px)", opacity: 0.35, pointerEvents: "none" }} />
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <span style={{ fontSize: "13px", fontWeight: 600, color: colors.textMuted, letterSpacing: "0.2px" }}>{title}</span>
        <div style={{ color: glowColor, display: "flex", alignItems: "center" }}>{icon}</div>
      </div>
      <div style={{ fontSize: "28px", fontWeight: 700, color: colors.text, letterSpacing: "-0.5px" }}>{value}</div>
    </div>
  );
}

export default function EmployeeReservations() {
  const { colors } = useTheme();
  const { reservations, loading, updateReservationStatus } = useReservations();
  const [filterStatus, setFilterStatus] = useState<string>("ALL");
  const [searchTerm, setSearchTerm] = useState("");
  const [actionHover, setActionHover] = useState<{ row: number; btn: string } | null>(null);
  const [selectedReservation, setSelectedReservation] = useState<any | null>(null);

  const kpis = useMemo(() => {
    const total = reservations.length;
    const pending = reservations.filter(r => r.status === "PENDING").length;
    const confirmed = reservations.filter(r => r.status === "CONFIRMED").length;
    const completed = reservations.filter(r => r.status === "COMPLETED").length;
    return { total, pending, confirmed, completed };
  }, [reservations]);

  const filtered = reservations.filter((res) => {
    const matchStatus = filterStatus === "ALL" || res.status === filterStatus;
    const matchSearch = !searchTerm || 
      res.customerName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      res.resourceName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      res.businessName?.toLowerCase().includes(searchTerm.toLowerCase());
    return matchStatus && matchSearch;
  });

  const handleAction = async (id: number, status: "CONFIRMED" | "CANCELLED" | "COMPLETED") => {
    try {
      await updateReservationStatus(id, status);
      const messages: Record<string, string> = {
        CONFIRMED: "Reserva confirmada",
        CANCELLED: "Reserva cancelada",
        COMPLETED: "Reserva marcada como completada"
      };
      toast.success(messages[status]);
    } catch {
      toast.error("Error al actualizar el estado");
    }
  };

  if (loading) {
    return (
      <div style={{ display: "flex", alignItems: "center", justifyContent: "center", minHeight: "60vh" }}>
        <style>{`@keyframes spin{0%{transform:rotate(0deg)}100%{transform:rotate(360deg)}}`}</style>
        <div style={{ width: "40px", height: "40px", borderRadius: "50%", border: "3px solid rgba(37, 99, 235, 0.1)", borderTopColor: "#2563eb", animation: "spin 0.8s linear infinite" }} />
      </div>
    );
  }

  return (
    <><div style={{ display: "flex", flexDirection: "column", gap: "28px", width: "100%", boxSizing: "border-box" }}>
      <div style={{ display: "flex", flexDirection: "column", gap: "6px" }}>
        <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
          <CalendarCheck size={24} style={{ color: "#2563eb" }} />
          <h1 style={{ fontSize: "28px", fontWeight: 800, color: colors.text, margin: 0, letterSpacing: "-0.5px" }}>
            Gestión de Reservas
            <span style={{ fontSize: "10px", fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.5px", padding: "3px 10px", borderRadius: "9999px", backgroundColor: "rgba(59, 130, 246, 0.1)", color: "#60a5fa", border: "1px solid rgba(59, 130, 246, 0.2)", marginLeft: "10px", verticalAlign: "middle" }}>Local</span>
          </h1>
        </div>
        <p style={{ fontSize: "14px", color: colors.textMuted, margin: 0 }}>
          Administra todas las reservas de tu establecimiento. Confirma, completa o rechaza solicitudes.
        </p>
      </div>

      {/* ─── KPIs ─── */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", gap: "16px", width: "100%" }}>
        <KpiCard title="Total Reservas" value={kpis.total} icon={<CalendarCheck size={18} />} glowColor="#6366f1" />
        <KpiCard title="Pendientes" value={kpis.pending} icon={<AlertCircle size={18} />} glowColor="#f59e0b" />
        <KpiCard title="Confirmadas" value={kpis.confirmed} icon={<CheckCircle2 size={18} />} glowColor="#06b6d4" />
        <KpiCard title="Completadas" value={kpis.completed} icon={<CheckCircle2 size={18} />} glowColor="#10b981" />
      </div>

      <div style={{ backgroundColor: colors.bgCard, border: `1px solid ${colors.border}`, borderRadius: "12px", padding: "16px", display: "flex", gap: "12px", alignItems: "center", flexWrap: "wrap", boxSizing: "border-box" }}>
        <div style={{ position: "relative", flex: 1, minWidth: "200px", display: "flex", alignItems: "center" }}>
          <Search size={18} style={{ position: "absolute", left: "14px", color: colors.textMuted }} />
          <input
            type="text"
            placeholder="Buscar por cliente, recurso..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            style={{ width: "100%", backgroundColor: colors.bgInput, border: `1px solid ${colors.border}`, borderRadius: "8px", padding: "12px 12px 12px 42px", color: colors.text, fontSize: "14px", outline: "none", boxSizing: "border-box" }}
          />
        </div>
        <div style={{ display: "flex", gap: "4px", backgroundColor: colors.bgInput, padding: "4px", borderRadius: "8px", border: `1px solid ${colors.border}` }}>
          {["ALL", "PENDING", "CONFIRMED", "COMPLETED", "CANCELLED"].map((s) => (
            <button
              key={s}
              onClick={() => setFilterStatus(s)}
              style={{
                padding: "6px 12px",
                borderRadius: "6px",
                border: "none",
                cursor: "pointer",
                fontSize: "11px",
                fontWeight: 700,
                textTransform: "uppercase",
                letterSpacing: "0.3px",
                backgroundColor: filterStatus === s ? "#2563eb" : "transparent",
                color: filterStatus === s ? "#ffffff" : colors.textMuted,
                transition: "all 0.15s",
                whiteSpace: "nowrap"
              }}
            >
               {s === "ALL" ? "Todas" : s === "PENDING" ? "Pendientes" : s === "CONFIRMED" ? "Confirmadas" : s === "COMPLETED" ? "Completadas" : "Canceladas"}
            </button>
          ))}
        </div>
      </div>

      {filtered.length === 0 ? (
        <div style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", padding: "60px 20px", gap: "12px", backgroundColor: colors.bgCard, border: `1px solid ${colors.border}`, borderRadius: "16px" }}>
          <Inbox size={44} style={{ color: colors.textMuted }} />
          <p style={{ fontSize: "16px", fontWeight: 700, color: colors.textMuted, margin: 0 }}>Sin reservas</p>
          <p style={{ fontSize: "13px", color: colors.textMuted, margin: 0, textAlign: "center" }}>No hay reservas que coincidan con los filtros actuales.</p>
        </div>
      ) : (
        <div style={{ backgroundColor: colors.bgCard, backdropFilter: "blur(12px)", WebkitBackdropFilter: "blur(12px)", border: `1px solid ${colors.border}`, borderRadius: "16px", overflow: "hidden", boxShadow: "0 20px 40px -15px rgba(0,0,0,0.7)", boxSizing: "border-box", width: "100%" }}>
          <div style={{ overflowX: "auto", width: "100%" }}>
            <table style={{ width: "100%", borderCollapse: "collapse", textAlign: "left", fontSize: "14px" }}>
              <thead>
                <tr style={{ backgroundColor: colors.bgInput, borderBottom: `1px solid ${colors.border}` }}>
                  <th style={{ padding: "16px 20px", color: colors.textMuted, fontWeight: 600 }}>Cliente</th>
                  <th style={{ padding: "16px 20px", color: colors.textMuted, fontWeight: 600 }}>Recurso</th>
                  <th style={{ padding: "16px 20px", color: colors.textMuted, fontWeight: 600 }}>Fecha / Horario</th>
                  <th style={{ padding: "16px 20px", color: colors.textMuted, fontWeight: 600, textAlign: "right" }}>Monto</th>
                  <th style={{ padding: "16px 20px", color: colors.textMuted, fontWeight: 600, textAlign: "center" }}>Estado</th>
                  <th style={{ padding: "16px 20px", color: colors.textMuted, fontWeight: 600, textAlign: "center" }}>Acciones</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((res) => (
                  <tr key={res.id} style={{ borderBottom: `1px solid ${colors.border}`, transition: "background-color 0.15s ease" }}
                    onMouseEnter={(e) => { e.currentTarget.style.backgroundColor = colors.bgInput; }}
                    onMouseLeave={(e) => { e.currentTarget.style.backgroundColor = "transparent"; }}
                  >
                    <td style={{ padding: "16px 20px" }}>
                      <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
                        <div style={{ width: "32px", height: "32px", borderRadius: "50%", backgroundColor: colors.bgInput, display: "flex", alignItems: "center", justifyContent: "center", color: colors.textMuted }}>
                          <User size={14} />
                        </div>
                        <div>
                          <span style={{ color: colors.text, fontWeight: 600 }}>{res.customerName || "Cliente"}</span>
                          <span style={{ fontSize: "10px", color: colors.textMuted, display: "block", marginTop: "1px", fontFamily: "monospace" }}>#{res.id}</span>
                        </div>
                      </div>
                    </td>
                    <td style={{ padding: "16px 20px" }}>
                      <div style={{ display: "flex", alignItems: "center", gap: "6px" }}>
                        <Layers size={14} style={{ color: "#3b82f6" }} />
                        <span style={{ color: colors.textSecondary, fontWeight: 500 }}>{res.resourceName}</span>
                      </div>
                    </td>
                    <td style={{ padding: "16px 20px" }}>
                      <div style={{ display: "flex", alignItems: "center", gap: "8px", color: colors.textSecondary }}>
                        <Clock size={14} style={{ color: "#2563eb" }} />
                        <div>
                          <span>{formatDate(res.reservationDate)}</span>
                          <span style={{ fontSize: "11px", color: colors.textMuted, display: "block", marginTop: "1px" }}>{res.startTime} - {res.endTime}</span>
                        </div>
                      </div>
                    </td>
                    <td style={{ padding: "16px 20px", textAlign: "right", fontWeight: 700, color: res.amount ? "#34d399" : colors.textMuted }}>
                      {formatCurrency(res.amount || 0)}
                    </td>
                    <td style={{ padding: "16px 20px", textAlign: "center" }}>
                      <span style={{ padding: "4px 10px", borderRadius: "9999px", fontSize: "11px", fontWeight: 700, letterSpacing: "0.3px", display: "inline-flex", alignItems: "center", gap: "6px", backgroundColor: getStatusStyle(res.status).bg, color: getStatusStyle(res.status).color, border: getStatusStyle(res.status).border }}>
                        <span style={{ width: "6px", height: "6px", borderRadius: "50%", backgroundColor: getStatusStyle(res.status).color }} />
                        {getStatusText(res.status)}
                      </span>
                    </td>
                    <td style={{ padding: "16px 20px" }}>
                      <div style={{ display: "flex", gap: "6px", justifyContent: "center", alignItems: "center" }}>
                        <button
                          onClick={() => setSelectedReservation(res)}
                          style={{ background: "none", border: `1px solid ${colors.border}`, cursor: "pointer", padding: "6px", borderRadius: "6px", color: colors.textMuted, transition: "all 0.15s", display: "flex", alignItems: "center", justifyContent: "center" }}
                          onMouseEnter={(e) => { e.currentTarget.style.backgroundColor = colors.border; e.currentTarget.style.color = colors.text; }}
                          onMouseLeave={(e) => { e.currentTarget.style.backgroundColor = "transparent"; e.currentTarget.style.color = colors.textMuted; }}
                          title="Ver detalle"
                        >
                          <Eye size={14} />
                        </button>
                        {res.status === "PENDING" && (
                          <>
                            <button
                              onClick={() => handleAction(res.id, "CANCELLED")}
                              onMouseEnter={() => setActionHover({ row: res.id, btn: "reject" })}
                              onMouseLeave={() => setActionHover(null)}
                              style={{ background: "none", border: "1px solid rgba(239, 68, 68, 0.2)", cursor: "pointer", padding: "6px", borderRadius: "6px", backgroundColor: actionHover?.row === res.id && actionHover?.btn === "reject" ? "rgba(239, 68, 68, 0.15)" : "rgba(239, 68, 68, 0.04)", color: "#f87171", transition: "all 0.15s" }}
                              title="Rechazar"
                            >
                              <X size={14} />
                            </button>
                            <button
                              onClick={() => handleAction(res.id, "CONFIRMED")}
                              style={{ background: "#2563eb", border: "none", cursor: "pointer", padding: "6px 14px", borderRadius: "6px", color: "#ffffff", fontSize: "12px", fontWeight: 600, display: "flex", alignItems: "center", gap: "4px", transition: "all 0.15s" }}
                              onMouseEnter={(e) => { e.currentTarget.style.backgroundColor = "#1d4ed8"; }}
                              onMouseLeave={(e) => { e.currentTarget.style.backgroundColor = "#2563eb"; }}
                            >
                              <Check size={14} />
                              Aprobar
                            </button>
                          </>
                        )}
                        {res.status === "CONFIRMED" && (
                          <button
                            onClick={() => handleAction(res.id, "COMPLETED")}
                            style={{ background: "#059669", border: "none", cursor: "pointer", padding: "6px 14px", borderRadius: "6px", color: "#ffffff", fontSize: "12px", fontWeight: 600, display: "flex", alignItems: "center", gap: "4px", transition: "all 0.15s" }}
                            onMouseEnter={(e) => { e.currentTarget.style.backgroundColor = "#047857"; }}
                            onMouseLeave={(e) => { e.currentTarget.style.backgroundColor = "#059669"; }}
                          >
                            <CheckCheck size={14} />
                            Completar
                          </button>
                        )}
                        {res.status === "COMPLETED" && (
                          <span style={{ fontSize: "12px", color: "#60a5fa", fontWeight: 600, padding: "6px 14px" }}>Finalizada</span>
                        )}
                        {res.status === "CANCELLED" && (
                          <span style={{ fontSize: "12px", color: "#f87171", fontWeight: 600, padding: "6px 14px" }}>Cancelada</span>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>

      {/* ─── MODAL DE DETALLE ─── */}
      {selectedReservation && (
        <div style={{ position: "fixed", top: 0, left: 0, width: "100vw", height: "100vh", backgroundColor: "rgba(0, 0, 0, 0.75)", backdropFilter: "blur(8px)", WebkitBackdropFilter: "blur(8px)", display: "flex", justifyContent: "center", alignItems: "center", zIndex: 9999, padding: "20px", boxSizing: "border-box" }}>
          <div style={{ backgroundColor: colors.bgInput, border: `1px solid ${colors.border}`, borderRadius: "16px", width: "100%", maxWidth: "500px", boxShadow: "0 25px 50px -12px rgba(0,0,0,0.8)", overflow: "hidden", display: "flex", flexDirection: "column" }}>
            <div style={{ padding: "20px", borderBottom: `1px solid ${colors.border}`, display: "flex", justifyContent: "space-between", alignItems: "center", backgroundColor: colors.bgInput }}>
              <h2 style={{ margin: 0, fontSize: "18px", fontWeight: 700, color: colors.text }}>Detalle de Reserva #{selectedReservation.id}</h2>
              <button onClick={() => setSelectedReservation(null)} style={{ background: "none", border: "none", color: colors.textMuted, cursor: "pointer", padding: "4px", borderRadius: "5px", display: "flex", alignItems: "center", justifyContent: "center" }}
                onMouseEnter={(e) => (e.currentTarget.style.color = colors.text)}
                onMouseLeave={(e) => (e.currentTarget.style.color = colors.textMuted)}
              >
                <X size={18} />
              </button>
            </div>
            <div style={{ padding: "24px", display: "flex", flexDirection: "column", gap: "20px", overflowY: "auto", maxHeight: "65vh" }}>
              <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
                <span style={{ fontSize: "11px", fontWeight: 700, color: colors.textMuted, letterSpacing: "0.5px", textTransform: "uppercase" }}>Cliente</span>
                <div style={{ backgroundColor: colors.bgInput, padding: "12px", borderRadius: "8px", border: `1px solid ${colors.border}`, display: "flex", flexDirection: "column", gap: "6px" }}>
                  <div style={{ display: "flex", alignItems: "center", gap: "8px", fontSize: "14px", color: colors.text }}>
                    <User size={14} style={{ color: colors.textMuted }} />
                    <span style={{ fontWeight: 600 }}>{selectedReservation.customerName || "No registrado"}</span>
                  </div>
                  <div style={{ display: "flex", alignItems: "center", gap: "8px", fontSize: "13px", color: colors.textMuted }}>
                    <Mail size={14} style={{ color: colors.textMuted }} />
                    <span>{selectedReservation.userEmail || "Sin correo"}</span>
                  </div>
                </div>
              </div>
              <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
                <span style={{ fontSize: "11px", fontWeight: 700, color: colors.textMuted, letterSpacing: "0.5px", textTransform: "uppercase" }}>Destino</span>
                <div style={{ backgroundColor: colors.bgInput, padding: "12px", borderRadius: "8px", border: `1px solid ${colors.border}`, display: "grid", gridTemplateColumns: "1fr 1fr", gap: "12px" }}>
                  <div style={{ display: "flex", flexDirection: "column", gap: "2px" }}>
                    <div style={{ display: "flex", alignItems: "center", gap: "6px", fontSize: "12px", color: colors.textMuted }}>
                      <Building size={12} /> <span>Negocio</span>
                    </div>
                    <span style={{ color: colors.text, fontWeight: 600, fontSize: "14px" }}>{selectedReservation.businessName}</span>
                  </div>
                  <div style={{ display: "flex", flexDirection: "column", gap: "2px" }}>
                    <div style={{ display: "flex", alignItems: "center", gap: "6px", fontSize: "12px", color: colors.textMuted }}>
                      <Layers size={12} /> <span>Recurso</span>
                    </div>
                    <span style={{ color: colors.text, fontWeight: 600, fontSize: "14px" }}>{selectedReservation.resourceName}</span>
                    <span style={{ fontSize: "11px", color: "#2563eb", fontWeight: 500 }}>{selectedReservation.resourceType === "COURT" ? "Cancha" : selectedReservation.resourceType === "TABLE" ? "Mesa" : selectedReservation.resourceType === "ROOM" ? "Salón" : selectedReservation.resourceType}</span>
                  </div>
                </div>
              </div>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "16px" }}>
                <div style={{ display: "flex", flexDirection: "column", gap: "6px" }}>
                  <span style={{ fontSize: "11px", fontWeight: 700, color: colors.textMuted, letterSpacing: "0.5px", textTransform: "uppercase" }}>Fecha y Horario</span>
                  <div style={{ backgroundColor: colors.bgInput, padding: "12px", borderRadius: "8px", border: `1px solid ${colors.border}`, display: "flex", flexDirection: "column", gap: "4px", fontSize: "13px", color: colors.textSecondary }}>
                    <span>{selectedReservation.reservationDate}</span>
                    <span>{selectedReservation.startTime} - {selectedReservation.endTime}</span>
                  </div>
                </div>
                <div style={{ display: "flex", flexDirection: "column", gap: "6px" }}>
                  <span style={{ fontSize: "11px", fontWeight: 700, color: colors.textMuted, letterSpacing: "0.5px", textTransform: "uppercase" }}>Estado</span>
                  <div style={{ backgroundColor: colors.bgInput, padding: "12px", borderRadius: "8px", border: `1px solid ${colors.border}`, display: "flex", alignItems: "center", justifyContent: "center", height: "100%", boxSizing: "border-box" }}>
                    <span style={{ padding: "6px 12px", borderRadius: "6px", fontSize: "12px", fontWeight: 700, textAlign: "center", ...getStatusBadgeStyle(selectedReservation.status as ReservationStatus) }}>
                      {getStatusText(selectedReservation.status as ReservationStatus).toUpperCase()}
                    </span>
                  </div>
                </div>
              </div>
              <div style={{ display: "flex", flexDirection: "column", gap: "6px" }}>
                <span style={{ fontSize: "11px", fontWeight: 700, color: colors.textMuted, letterSpacing: "0.5px", textTransform: "uppercase" }}>Monto</span>
                <div style={{ backgroundColor: colors.bgInput, padding: "12px", borderRadius: "8px", border: `1px solid ${colors.border}` }}>
                  <span style={{ color: "#34d399", fontWeight: 700, fontSize: "16px" }}>{formatCurrency(selectedReservation.amount || 0)}</span>
                </div>
              </div>
            </div>
            <div style={{ padding: "16px 20px", borderTop: `1px solid ${colors.border}`, display: "flex", gap: "10px", justifyContent: "flex-end", backgroundColor: colors.bgInput }}>
              <button onClick={() => setSelectedReservation(null)} style={{ backgroundColor: colors.border, border: "none", color: colors.text, padding: "8px 14px", borderRadius: "6px", fontSize: "13px", fontWeight: 600, cursor: "pointer" }}
                onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = colors.borderHover)}
                onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = colors.border)}
              >
                Cerrar
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
