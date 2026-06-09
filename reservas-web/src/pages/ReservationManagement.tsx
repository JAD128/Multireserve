import { useState, useEffect } from "react";
import api from "../api/axios"; 
import toast from "react-hot-toast";
import { useTheme } from "../context/ThemeContext";
import { 
  CalendarCheck, 
  Search, 
  Eye, 
  Clock, 
  User,
  Mail,
  Building,
  Layers,
  Calendar,
  ShieldCheck,
  X,
} from "lucide-react";

// Sincronizado exactamente con las propiedades de ReservationResponse.java
interface Reservation {
  id: number;
  customerName: string | null;
  userName: string | null;
  resourceType: string | null; // e.g., SPORTS_FIELD, RESTAURANT_TABLE
  resourceName: string;
  businessId: number;
  businessName: string | null;
  reservationDate: string; // YYYY-MM-DD
  startTime: string;       // HH:mm:ss o HH:mm
  endTime: string;         // HH:mm:ss o HH:mm
  amount: number | null;   // Mapeado desde Double de Java
  status: "CONFIRMED" | "PENDING" | "CANCELLED" | "COMPLETED";
  userId: number | null;
  userEmail: string | null;
  createdAt: string | null; // Instant de Java (ISO String)
  updatedAt: string | null; // Instant de Java (ISO String)
}

export default function ReservationManagement() {
  const { colors } = useTheme();
  const [reservations, setReservations] = useState<Reservation[]>([]);
  const [loading, setLoading] = useState(true);

  // Estados de interacción
  const [searchTerm, setSearchTerm] = useState("");
  const [focusedRow, setFocusedRow] = useState<number | null>(null);
  const [actionHover, setActionHover] = useState<{row: number, btn: string} | null>(null);
  
  // Estado para controlar el Modal del Ojo
  const [selectedReservation, setSelectedReservation] = useState<Reservation | null>(null);

  // Carga inicial sincronizada con la API
  const fetchReservations = async () => {
    try {
      setLoading(true);
      const response = await api.get<Reservation[]>("/reservations");
      setReservations(Array.isArray(response.data) ? response.data : []);
    } catch (err: any) {
      console.error("Error al cargar reservas:", err);
      toast.error("No se pudieron sincronizar las reservas del servidor");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchReservations();
  }, []);

  // Actualización de estado persistente y segura
  const [filterStatus, setFilterStatus] = useState<string>("ALL");

  // Filtrado reactivo multivariable
  const filteredReservations = reservations.filter(r => {
    if (filterStatus !== "ALL" && r.status !== filterStatus) return false;
    const client = (r.customerName || r.userName || "").toLowerCase();
    const resource = (r.resourceName || "").toLowerCase();
    const business = (r.businessName || "").toLowerCase();
    const term = searchTerm.toLowerCase();

    return client.includes(term) || resource.includes(term) || business.includes(term);
  });

  const getStatusConfig = (status: string) => {
    switch (status) {
      case "CONFIRMED":
        return { text: "Confirmada", color: "#34d399", bg: "rgba(16, 185, 129, 0.1)", border: "1px solid rgba(16, 185, 129, 0.15)" };
      case "PENDING":
        return { text: "Pendiente", color: "#fbbf24", bg: "rgba(245, 158, 11, 0.1)", border: "1px solid rgba(245, 158, 11, 0.15)" };
      case "COMPLETED":
        return { text: "Completada", color: "#818cf8", bg: "rgba(99, 102, 241, 0.1)", border: "1px solid rgba(99, 102, 241, 0.15)" };
      default:
        return { text: "Cancelada", color: "#f87171", bg: "rgba(239, 68, 68, 0.1)", border: "1px solid rgba(239, 68, 68, 0.15)" };
    }
  };

  // Helper para limpiar formatos de horas (HH:mm)
  const formatTime = (timeStr: string | null) => {
    if (!timeStr) return "--:--";
    return timeStr.substring(0, 5);
  };

  // Helper para convertir los Instant de auditoría de Java a algo legible local
  const formatInstant = (instantStr: string | null) => {
    if (!instantStr) return "No disponible";
    try {
      const date = new Date(instantStr);
      return date.toLocaleString("es-CO", {
        dateStyle: "medium",
        timeStyle: "short"
      });
    } catch {
      return instantStr;
    }
  };

  if (loading) {
    return (
      <div style={{ display: "flex", justifyContent: "center", alignItems: "center", minHeight: "50vh" }}>
        <div className="animate-spin rounded-full h-10 w-10 border-t-2 border-b-2 border-blue-500"></div>
      </div>
    );
  }

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "28px", width: "100%", boxSizing: "border-box", position: "relative", transition: "background-color 0.3s ease, color 0.3s ease" }}>
      
      {/* ─── ENCABEZADO ─── */}
      <div style={{ display: "flex", flexDirection: "column", gap: "6px" }}>
        <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
          <CalendarCheck size={24} style={{ color: "#2563eb" }} />
          <            h1 style={{ fontSize: "28px", fontWeight: 800, color: colors.text, margin: 0, letterSpacing: "-0.5px" }}>
            Gestión de Reservas
          </h1>
        </div>
        <p style={{ fontSize: "14px", color: colors.textMuted, margin: 0 }}>
          Monitorea las solicitudes de cupos de tus clientes, aprueba transacciones pendientes y gestiona el calendario general.
        </p>
      </div>

      {/* ─── BARRA DE BÚSQUEDA ─── */}
      <div style={{ backgroundColor: colors.bgCard, border: `1px solid ${colors.border}`, borderRadius: "12px", padding: "16px", display: "flex", gap: "12px", alignItems: "center", boxSizing: "border-box" }}>
        <div style={{ position: "relative", flex: 1, display: "flex", alignItems: "center" }}>
          <Search size={18} style={{ position: "absolute", left: "14px", color: colors.textMuted }} />
          <input
            type="text"
            placeholder="Buscar por cliente, recurso o establecimiento..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            style={{ width: "100%", backgroundColor: colors.bgInput, border: `1px solid ${colors.border}`, borderRadius: "8px", padding: "12px 12px 12px 42px", color: colors.text, fontSize: "14px", outline: "none", boxSizing: "border-box" }}
          />
        </div>
      </div>

      {/* ─── FILTROS POR ESTADO ─── */}
      <div style={{ display: "flex", gap: "8px", flexWrap: "wrap" }}>
        {["ALL", "PENDING", "CONFIRMED", "COMPLETED", "CANCELLED"].map((s) => {
          const active = filterStatus === s;
          const labels: Record<string, string> = { ALL: "Todas", PENDING: "Pendientes", CONFIRMED: "Confirmadas", COMPLETED: "Completadas", CANCELLED: "Canceladas" };
          return (
            <button
              key={s}
              onClick={() => setFilterStatus(s)}
              style={{
                padding: "8px 16px",
                borderRadius: "9999px",
                border: active ? "1px solid rgba(37, 99, 235, 0.4)" : `1px solid ${colors.border}`,
                backgroundColor: active ? "rgba(37, 99, 235, 0.15)" : colors.bgInput,
                color: active ? "#60a5fa" : colors.textMuted,
                fontSize: "13px",
                fontWeight: 600,
                cursor: "pointer",
                transition: "all 0.15s",
              }}
            >
              {labels[s]}
            </button>
          );
        })}
      </div>

      {/* ─── TABLA DE RESERVAS ─── */}
      <div style={{ backgroundColor: colors.bgCard, backdropFilter: "blur(12px)", WebkitBackdropFilter: "blur(12px)", border: `1px solid ${colors.border}`, borderRadius: "16px", overflow: "hidden", boxShadow: "0 20px 40px -15px rgba(0,0,0,0.7)", boxSizing: "border-box", width: "100%" }}>
        <div style={{ overflowX: "auto", width: "100%" }}>
          <table style={{ width: "100%", borderCollapse: "collapse", textAlign: "left", fontSize: "14px" }}>
            <thead>
              <tr style={{ backgroundColor: colors.bgCard, borderBottom: `1px solid ${colors.border}` }}>
                <th style={{ padding: "16px 20px", color: colors.textMuted, fontWeight: 600 }}>Cliente</th>
                <th style={{ padding: "16px 20px", color: colors.textMuted, fontWeight: 600 }}>Recurso / Negocio</th>
                <th style={{ padding: "16px 20px", color: colors.textMuted, fontWeight: 600 }}>Horario</th>
                <th style={{ padding: "16px 20px", color: colors.textMuted, fontWeight: 600, textAlign: "right" }}>Total</th>
                <th style={{ padding: "16px 20px", color: colors.textMuted, fontWeight: 600, textAlign: "center" }}>Estado</th>
                <th style={{ padding: "16px 20px", color: colors.textMuted, fontWeight: 600, textAlign: "center" }}>Acciones rápidas</th>
              </tr>
            </thead>
            <tbody>
              {filteredReservations.length > 0 ? (
                filteredReservations.map((res) => {
                  const isRowFocused = focusedRow === res.id;
                  const statusStyles = getStatusConfig(res.status);
                  const hasPrice = res.amount !== null && res.amount > 0;
                  const finalClientName = res.customerName || res.userName || "Cliente Registrado";

                  return (
                    <tr 
                      key={res.id}
                      onMouseEnter={() => setFocusedRow(res.id)}
                      onMouseLeave={() => setFocusedRow(null)}
                      style={{ borderBottom: `1px solid ${colors.border}`, backgroundColor: isRowFocused ? colors.bgInput : "transparent", transition: "background-color 0.15s ease" }}
                    >
                      {/* Cliente */}
                      <td style={{ padding: "16px 20px" }}>
                        <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
                          <div style={{ width: "32px", height: "32px", borderRadius: "50%", backgroundColor: colors.border, display: "flex", alignItems: "center", justifyContent: "center", color: colors.textMuted }}>
                            <User size={14} />
                          </div>
                          <span style={{ color: colors.text, fontWeight: 600 }}>{finalClientName}</span>
                        </div>
                      </td>

                      {/* Recurso / Negocio */}
                      <td style={{ padding: "16px 20px" }}>
                        <div style={{ display: "flex", flexDirection: "column" }}>
                          <span style={{ color: colors.textSecondary, fontWeight: 500 }}>{res.resourceName || "Recurso"}</span>
                          <span style={{ color: colors.textMuted, fontSize: "12px", marginTop: "2px" }}>{res.businessName || "Establecimiento"}</span>
                        </div>
                      </td>

                      {/* Horario */}
                      <td style={{ padding: "16px 20px" }}>
                        <div style={{ display: "flex", alignItems: "center", gap: "8px", color: colors.textSecondary }}>
                          <Clock size={14} style={{ color: "#2563eb" }} />
                          <div style={{ display: "flex", flexDirection: "column" }}>
                            <span>{`${formatTime(res.startTime)} - ${formatTime(res.endTime)}`}</span>
                            <span style={{ fontSize: "11px", color: colors.textMuted, marginTop: "1px" }}>{res.reservationDate}</span>
                          </div>
                        </div>
                      </td>

                      {/* Total */}
                      <td style={{ padding: "16px 20px", textAlign: "right", fontWeight: 700, color: hasPrice ? "#34d399" : colors.textMuted }}>
                        {hasPrice ? `$${res.amount!.toLocaleString()}` : "Gratis"}
                      </td>

                      {/* Estado */}
                      <td style={{ padding: "16px 20px", textAlign: "center" }}>
                        <span style={{ padding: "4px 10px", borderRadius: "9999px", fontSize: "11px", fontWeight: 700, letterSpacing: "0.3px", backgroundColor: statusStyles.bg, color: statusStyles.color, border: statusStyles.border, display: "inline-flex", alignItems: "center", gap: "6px" }}>
                          <span style={{ width: "6px", height: "6px", borderRadius: "50%", backgroundColor: statusStyles.color }} />
                          {statusStyles.text}
                        </span>
                      </td>

                      {/* Acciones */}
                      <td style={{ padding: "16px 20px" }}>
                        <div style={{ display: "flex", gap: "6px", justifyContent: "center" }}>
                          <button
                            onClick={() => setSelectedReservation(res)}
                            onMouseEnter={() => setActionHover({ row: res.id, btn: "view" })}
                            onMouseLeave={() => setActionHover(null)}
                            style={{ background: "none", border: `1px solid ${colors.border}`, cursor: "pointer", padding: "6px", borderRadius: "6px", backgroundColor: actionHover?.row === res.id && actionHover?.btn === "view" ? colors.border : colors.bgInput, color: colors.textMuted, transition: "all 0.15s" }}
                            title="Ver detalles completos"
                          >
                            <Eye size={14} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              ) : (
                <tr>
                  <td colSpan={6} style={{ padding: "32px", textAlign: "center", color: colors.textMuted }}>
                    No se encontraron registros de reservas.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* ─── MODAL PREMIUM DE DETALLES DE AUDITORÍA (EYE COMPONENT) ─── */}
      {selectedReservation && (
        <div style={{ position: "fixed", top: 0, left: 0, width: "100vw", height: "100vh", backgroundColor: "rgba(0, 0, 0, 0.75)", backdropFilter: "blur(8px)", WebkitBackdropFilter: "blur(8px)", display: "flex", justifyContent: "center", alignItems: "center", zIndex: 9999, padding: "20px", boxSizing: "border-box" }}>
          <div style={{ backgroundColor: colors.bgInput, border: `1px solid ${colors.border}`, borderRadius: "16px", width: "100%", maxWidth: "550px", boxShadow: "0 25px 50px -12px rgba(0,0,0,0.8)", overflow: "hidden", display: "flex", flexDirection: "column", transition: "background-color 0.3s ease, color 0.3s ease" }}>
            
            {/* Header del Modal */}
            <div style={{ padding: "20px", borderBottom: `1px solid ${colors.border}`, display: "flex", justifyContent: "space-between", alignItems: "center", backgroundColor: colors.bgInput }}>
              <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                <ShieldCheck size={20} style={{ color: "#2563eb" }} />
                <h2 style={{ margin: 0, fontSize: "18px", fontWeight: 700, color: colors.text }}>
                  Auditoría de Reserva #{selectedReservation.id}
                </h2>
              </div>
              <button 
                onClick={() => setSelectedReservation(null)}
                style={{ background: "none", border: "none", color: colors.textMuted, cursor: "pointer", padding: "4px", borderRadius: "5px", display: "flex", alignItems: "center", justifyContent: "center" }}
                onMouseEnter={(e) => (e.currentTarget.style.color = colors.text)}
                onMouseLeave={(e) => (e.currentTarget.style.color = colors.textMuted)}
              >
                <X size={18} />
              </button>
            </div>

            {/* Cuerpo del Modal */}
            <div style={{ padding: "24px", display: "flex", flexDirection: "column", gap: "24px", overflowY: "auto", maxHeight: "65vh" }}>
              
              {/* Sección Cliente */}
              <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
                <span style={{ fontSize: "11px", fontWeight: 700, color: colors.textMuted, letterSpacing: "0.5px", textTransform: "uppercase" }}>Información del Solicitante</span>
                <div style={{ backgroundColor: colors.bgInput, padding: "16px", borderRadius: "8px", border: `1px solid ${colors.border}`, display: "flex", flexDirection: "column", gap: "10px" }}>
                  <div style={{ display: "flex", alignItems: "center", gap: "10px", fontSize: "14px", color: colors.text }}>
                    <User size={16} style={{ color: colors.textMuted }} />
                    <span style={{ fontWeight: 600 }}>{selectedReservation.customerName || selectedReservation.userName || "No registrado"}</span>
                    <span style={{ fontSize: "12px", color: colors.textMuted }}>(ID Usuario: {selectedReservation.userId || "N/A"})</span>
                  </div>
                  <div style={{ display: "flex", alignItems: "center", gap: "10px", fontSize: "13px", color: colors.textMuted }}>
                    <Mail size={16} style={{ color: colors.textMuted }} />
                    <span>{selectedReservation.userEmail || "Sin correo electrónico asignado"}</span>
                  </div>
                </div>
              </div>

              {/* Sección Establecimiento y Recurso */}
              <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
                <span style={{ fontSize: "11px", fontWeight: 700, color: colors.textMuted, letterSpacing: "0.5px", textTransform: "uppercase" }}>Destino del Cupo</span>
                <div style={{ backgroundColor: colors.bgInput, padding: "16px", borderRadius: "8px", border: `1px solid ${colors.border}`, display: "grid", gridTemplateColumns: "1fr 1fr", gap: "16px" }}>
                  <div style={{ display: "flex", flexDirection: "column", gap: "4px" }}>
                    <div style={{ display: "flex", alignItems: "center", gap: "6px", fontSize: "12px", color: colors.textMuted }}>
                      <Building size={14} /> <span>Establecimiento</span>
                    </div>
                    <span style={{ color: colors.text, fontWeight: 600, fontSize: "14px" }}>{selectedReservation.businessName}</span>
                    <span style={{ fontSize: "11px", color: colors.textMuted }}>ID Negocio: {selectedReservation.businessId}</span>
                  </div>
                  <div style={{ display: "flex", flexDirection: "column", gap: "4px" }}>
                    <div style={{ display: "flex", alignItems: "center", gap: "6px", fontSize: "12px", color: colors.textMuted }}>
                      <Layers size={14} /> <span>Recurso / Tipo</span>
                    </div>
                    <span style={{ color: colors.text, fontWeight: 600, fontSize: "14px" }}>{selectedReservation.resourceName}</span>
                    <span style={{ fontSize: "11px", color: "#2563eb", fontWeight: 500 }}>{selectedReservation.resourceType || "GENERAL"}</span>
                  </div>
                </div>
              </div>

              {/* Tiempos y Estado */}
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "16px" }}>
                <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
                  <span style={{ fontSize: "11px", fontWeight: 700, color: colors.textMuted, letterSpacing: "0.5px", textTransform: "uppercase" }}>Fecha y Horario</span>
                  <div style={{ backgroundColor: colors.bgInput, padding: "16px", borderRadius: "8px", border: `1px solid ${colors.border}`, display: "flex", flexDirection: "column", gap: "8px", fontSize: "13px", color: colors.textSecondary }}>
                    <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                      <Calendar size={14} style={{ color: colors.textMuted }} />
                      <span>{selectedReservation.reservationDate}</span>
                    </div>
                    <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                      <Clock size={14} style={{ color: colors.textMuted }} />
                      <span>{`${formatTime(selectedReservation.startTime)} a ${formatTime(selectedReservation.endTime)}`}</span>
                    </div>
                  </div>
                </div>

                <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
                  <span style={{ fontSize: "11px", fontWeight: 700, color: colors.textMuted, letterSpacing: "0.5px", textTransform: "uppercase" }}>Estado Transaccional</span>
                  <div style={{ backgroundColor: colors.bgInput, padding: "16px", borderRadius: "8px", border: `1px solid ${colors.border}`, display: "flex", flexDirection: "column", justifyContent: "center", height: "100%", boxSizing: "border-box" }}>
                    <span style={{ padding: "6px 12px", borderRadius: "6px", fontSize: "12px", fontWeight: 700, textAlign: "center", backgroundColor: getStatusConfig(selectedReservation.status).bg, color: getStatusConfig(selectedReservation.status).color, border: getStatusConfig(selectedReservation.status).border }}>
                      {getStatusConfig(selectedReservation.status).text.toUpperCase()}
                    </span>
                  </div>
                </div>
              </div>

              {/* Fechas de Sistema (Auditoría Técnica) */}
              <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
                <span style={{ fontSize: "11px", fontWeight: 700, color: colors.textMuted, letterSpacing: "0.5px", textTransform: "uppercase" }}>Registro de Auditoría Técnica</span>
                <div style={{ backgroundColor: colors.bgInput, padding: "16px", borderRadius: "8px", border: `1px solid ${colors.border}`, display: "grid", gridTemplateColumns: "1fr 1fr", gap: "12px", fontSize: "12px", color: colors.textMuted }}>
                  <div>Creación: <span style={{ color: colors.textSecondary, fontWeight: 500 }}>{formatInstant(selectedReservation.createdAt)}</span></div>
                  <div>Última Modif: <span style={{ color: colors.textSecondary, fontWeight: 500 }}>{formatInstant(selectedReservation.updatedAt)}</span></div>
                </div>
              </div>

            </div>

            {/* Footer / Botones del Modal */}
            <div style={{ padding: "16px 20px", borderTop: `1px solid ${colors.border}`, display: "flex", gap: "10px", justifyContent: "flex-end", backgroundColor: colors.bgInput }}>
              <button
                onClick={() => setSelectedReservation(null)}
                style={{ backgroundColor: colors.border, border: "none", color: colors.text, padding: "8px 14px", borderRadius: "6px", fontSize: "13px", fontWeight: 600, cursor: "pointer" }}
                onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = colors.borderHover)}
                onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = colors.border)}
              >
                Cerrar
              </button>
            </div>

          </div>
        </div>
      )}
    </div>
  );
}