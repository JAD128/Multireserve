import { useState, useMemo } from "react";
import { useReservations } from "../hooks/useReservations";
import {
  Check,
  X,
  Clock,
  CheckCircle2,
  XCircle,
  Calendar,
  User,
  Layers,
  Inbox,
  CalendarCheck,
  AlertCircle,
  Eye,
  Building,
  Mail
} from "lucide-react";
import toast from "react-hot-toast";
import { formatDate } from "../utils/formatDate";
import { formatCurrency } from "../utils/formatCurrency";
import { getStatusBadgeStyle, getStatusText, type ReservationStatus } from "../utils/statusColor";

function KpiCard({ title, value, icon, glowColor }: { title: string; value: number; icon: React.ReactNode; glowColor: string }) {
  return (
    <div style={{ backgroundColor: "rgba(23, 23, 23, 0.75)", backdropFilter: "blur(12px)", WebkitBackdropFilter: "blur(12px)", border: "1px solid rgba(255, 255, 255, 0.04)", borderRadius: "12px", padding: "20px", display: "flex", flexDirection: "column", gap: "12px", boxShadow: "0 10px 30px -10px rgba(0,0,0,0.7)", position: "relative", overflow: "hidden", boxSizing: "border-box" }}>
      <div style={{ position: "absolute", top: "-20px", right: "-20px", width: "60px", height: "60px", backgroundColor: glowColor, filter: "blur(35px)", opacity: 0.35, pointerEvents: "none" }} />
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <span style={{ fontSize: "13px", fontWeight: 600, color: "#a1a1aa", letterSpacing: "0.2px" }}>{title}</span>
        <div style={{ color: glowColor, display: "flex", alignItems: "center" }}>{icon}</div>
      </div>
      <div style={{ fontSize: "28px", fontWeight: 700, color: "#ffffff", letterSpacing: "-0.5px" }}>{value}</div>
    </div>
  );
}

interface DetailReservation {
  id: number;
  customerName?: string;
  userName?: string;
  userEmail?: string;
  businessName?: string;
  resourceName: string;
  resourceType: string;
  reservationDate: string;
  startTime: string;
  endTime: string;
  status: string;
  amount?: number;
  pricePaid?: number;
}

export default function EmployeePanel() {
  const { reservations, loading, updateReservationStatus } = useReservations();
  const [filterStatus, setFilterStatus] = useState<string>("ALL");
  const [selectedReservation, setSelectedReservation] = useState<DetailReservation | null>(null);

  const kpis = useMemo(() => {
    const total = reservations.length;
    const pending = reservations.filter(r => r.status === "PENDING").length;
    const confirmed = reservations.filter(r => r.status === "CONFIRMED").length;
    const completed = reservations.filter(r => r.status === "COMPLETED").length;
    return { total, pending, confirmed, completed };
  }, [reservations]);

  const monthlyStats = useMemo(() => {
    const months = ["Ene", "Feb", "Mar", "Abr", "May", "Jun", "Jul", "Ago", "Sep", "Oct", "Nov", "Dic"];
    const counts = new Array(12).fill(0);
    const now = new Date();
    const currentYear = now.getFullYear();

    reservations.forEach(r => {
      const d = new Date(r.reservationDate);
      if (d.getFullYear() === currentYear) {
        counts[d.getMonth()]++;
      }
    });

    const maxVal = Math.max(...counts, 1);
    return months.map((month, i) => ({
      month,
      count: counts[i],
      pct: `${Math.max((counts[i] / maxVal) * 100, 6)}%`,
    }));
  }, [reservations]);

  if (loading) {
    return (
      <div style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", minHeight: "60vh", gap: "16px" }}>
        <style>{`@keyframes spin{0%{transform:rotate(0deg)}100%{transform:rotate(360deg)}}`}</style>
        <div style={{ width: "40px", height: "40px", borderRadius: "50%", border: "3px solid rgba(37, 99, 235, 0.1)", borderTopColor: "#2563eb", animation: "spin 0.8s linear infinite" }} />
        <span style={{ fontSize: "14px", color: "#a1a1aa", fontWeight: 500 }}>Cargando panel de gestión...</span>
      </div>
    );
  }

  const filteredReservations = reservations.filter((res: any) => {
    if (filterStatus === "ALL") return true;
    return res.status === filterStatus;
  });

  const handleAction = async (id: number, status: "CONFIRMED" | "CANCELLED" | "COMPLETED") => {
    try {
      await updateReservationStatus(id, status);
      const msg = status === "CONFIRMED" ? "Reserva aprobada con éxito" : status === "COMPLETED" ? "Reserva marcada como completada" : "Reserva cancelada";
      toast.success(msg);
    } catch {
      toast.error("Error al actualizar el estado de la reserva");
    }
  };

  return (
    <><div style={{ display: "flex", flexDirection: "column", gap: "28px", width: "100%", boxSizing: "border-box" }}>
      <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", gap: "16px", flexWrap: "wrap" }}>
        <div style={{ display: "flex", flexDirection: "column", gap: "6px" }}>
          <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
            <CalendarCheck size={24} style={{ color: "#2563eb" }} />
            <h1 style={{ fontSize: "28px", fontWeight: 800, color: "#ffffff", margin: 0, letterSpacing: "-0.5px" }}>
              Panel de Control
              <span style={{ fontSize: "10px", fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.5px", padding: "3px 10px", borderRadius: "9999px", backgroundColor: "rgba(59, 130, 246, 0.1)", color: "#60a5fa", border: "1px solid rgba(59, 130, 246, 0.2)", marginLeft: "10px", verticalAlign: "middle" }}>Colaborador</span>
            </h1>
          </div>
          <p style={{ fontSize: "14px", color: "#a1a1aa", margin: 0 }}>Gestiona, aprueba o rechaza las solicitudes de reserva en tiempo real.</p>
        </div>
        <div style={{ display: "flex", backgroundColor: "#111111", padding: "4px", borderRadius: "8px", border: "1px solid rgba(255, 255, 255, 0.04)", alignSelf: "flex-start" }}>
          {["ALL", "PENDING", "CONFIRMED", "COMPLETED", "CANCELLED"].map((s) => (
            <button key={s} onClick={() => setFilterStatus(s)}
              style={{
                padding: "6px 14px", borderRadius: "6px", border: "none", cursor: "pointer", fontSize: "11px", fontWeight: 700,
                textTransform: "uppercase", letterSpacing: "0.3px", whiteSpace: "nowrap",
                backgroundColor: filterStatus === s ? "#2563eb" : "transparent",
                color: filterStatus === s ? "#ffffff" : "#71717a", transition: "all 0.15s"
              }}
            >
               {s === "ALL" ? "Todas" : s === "PENDING" ? "Pendientes" : s === "CONFIRMED" ? "Aprobadas" : s === "COMPLETED" ? "Completadas" : "Canceladas"}
            </button>
          ))}
        </div>
      </div>

      {/* ─── KPIs ─── */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", gap: "16px", width: "100%" }}>
        <KpiCard title="Total Reservas" value={kpis.total} icon={<CalendarCheck size={18} />} glowColor="#6366f1" />
        <KpiCard title="Pendientes" value={kpis.pending} icon={<AlertCircle size={18} />} glowColor="#f59e0b" />
        <KpiCard title="Confirmadas" value={kpis.confirmed} icon={<CheckCircle2 size={18} />} glowColor="#06b6d4" />
        <KpiCard title="Completadas" value={kpis.completed} icon={<CheckCircle2 size={18} />} glowColor="#10b981" />
      </div>

      {/* ─── GRÁFICO DE FLUJO MENSUAL ─── */}
      <div style={{ backgroundColor: "rgba(23, 23, 23, 0.5)", backdropFilter: "blur(8px)", WebkitBackdropFilter: "blur(8px)", border: "1px solid rgba(255, 255, 255, 0.03)", borderRadius: "16px", padding: "24px", boxShadow: "0 20px 40px -15px rgba(0,0,0,0.8)", boxSizing: "border-box" }}>
        <h3 style={{ fontSize: "18px", fontWeight: 700, color: "#ffffff", margin: "0 0 20px 0", letterSpacing: "-0.3px" }}>
          Flujo Mensual de Reservas
        </h3>
        <div style={{ display: "flex", alignItems: "flex-end", justifyContent: "space-between", height: "180px", padding: "24px 12px 0", backgroundColor: "rgba(0,0,0,0.2)", borderRadius: "12px", border: "1px solid rgba(255,255,255,0.04)", gap: "4px" }}>
          {monthlyStats.map((item, index) => (
            <div key={index} style={{ display: "flex", flexDirection: "column", alignItems: "center", flex: 1, height: "100%", justifyContent: "flex-end", position: "relative" }}>
              <div style={{ width: "28px", height: item.pct, borderRadius: "6px 6px 0 0", background: "linear-gradient(180deg, #3b82f6, #1d4ed8)", transition: "height 0.6s ease", cursor: "pointer", boxShadow: "0 0 16px rgba(59,130,246,0.15)", position: "relative" }}>
                <div style={{ position: "absolute", top: "-28px", left: "50%", transform: "translateX(-50%)", backgroundColor: "#18181b", color: "#fff", fontSize: "11px", fontWeight: 600, padding: "2px 8px", borderRadius: "4px", border: "1px solid rgba(255,255,255,0.06)", whiteSpace: "nowrap", opacity: 0, transition: "opacity 0.15s", pointerEvents: "none" }}
                  className="chart-tooltip"
                >{item.count} {item.count === 1 ? "reserva" : "reservas"}</div>
              </div>
              <span style={{ fontSize: "11px", color: "#71717a", fontWeight: 500, marginTop: "8px" }}>{item.month}</span>
            </div>
          ))}
        </div>
      </div>

      <style>{`.chart-tooltip { opacity: 0 !important; } div:hover > .chart-tooltip { opacity: 1 !important; }`}</style>

      {filteredReservations.length === 0 ? (
        <div style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", padding: "60px 20px", gap: "12px", backgroundColor: "rgba(23, 23, 23, 0.4)", border: "1px solid rgba(255, 255, 255, 0.04)", borderRadius: "16px" }}>
          <Inbox size={44} style={{ color: "#52525b" }} />
          <p style={{ fontSize: "16px", fontWeight: 700, color: "#a1a1aa", margin: 0 }}>No hay registros</p>
          <p style={{ fontSize: "13px", color: "#71717a", margin: 0, textAlign: "center" }}>No se encontraron solicitudes que coincidan con el estado seleccionado.</p>
        </div>
      ) : (
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(340px, 1fr))", gap: "20px" }}>
          {filteredReservations.map((res: any) => (
            <div key={res.id}
              style={{ backgroundColor: "rgba(23, 23, 23, 0.6)", border: "1px solid rgba(255, 255, 255, 0.04)", borderRadius: "16px", padding: "24px", display: "flex", flexDirection: "column", gap: "16px", transition: "border-color 0.2s" }}
              onMouseEnter={(e) => { e.currentTarget.style.borderColor = "rgba(255, 255, 255, 0.1)"; }}
              onMouseLeave={(e) => { e.currentTarget.style.borderColor = "rgba(255, 255, 255, 0.04)"; }}
            >
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: "16px" }}>
                <div style={{ display: "flex", flexDirection: "column", gap: "4px" }}>
                  <div style={{ display: "flex", alignItems: "center", gap: "8px", fontSize: "14px", fontWeight: 700, color: "#ffffff" }}>
                    <User size={14} style={{ color: "#71717a" }} />
                    <span>{res.customerName || res.userName || "Cliente Registrado"}</span>
                  </div>
                  <span style={{ fontSize: "11px", color: "#71717a", fontFamily: "monospace" }}>Reserva ID: #{res.id}</span>
                </div>
                <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                  <button onClick={() => setSelectedReservation(res)}
                    style={{ background: "none", border: "1px solid rgba(255,255,255,0.06)", cursor: "pointer", padding: "6px", borderRadius: "6px", color: "#a1a1aa", transition: "all 0.15s", display: "flex", alignItems: "center", justifyContent: "center" }}
                    onMouseEnter={(e) => { e.currentTarget.style.backgroundColor = "rgba(255,255,255,0.04)"; e.currentTarget.style.color = "#ffffff"; }}
                    onMouseLeave={(e) => { e.currentTarget.style.backgroundColor = "transparent"; e.currentTarget.style.color = "#a1a1aa"; }}
                    title="Ver detalle"
                  >
                    <Eye size={14} />
                  </button>
                  <span style={{ fontSize: "10px", fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.5px", padding: "3px 10px", borderRadius: "9999px", whiteSpace: "nowrap", ...getStatusBadgeStyle(res.status as ReservationStatus) }}>
                    {getStatusText(res.status as ReservationStatus)}
                  </span>
                </div>
              </div>

              <div style={{ backgroundColor: "rgba(0, 0, 0, 0.3)", border: "1px solid rgba(255, 255, 255, 0.04)", borderRadius: "12px", padding: "16px", display: "flex", flexDirection: "column", gap: "12px" }}>
                <div style={{ display: "flex", alignItems: "center", gap: "8px", fontSize: "14px", fontWeight: 500, color: "#e4e4e7" }}>
                  <Layers size={16} style={{ color: "#3b82f6" }} />
                  <span>{res.resourceName}</span>
                  <span style={{ fontSize: "11px", padding: "2px 8px", borderRadius: "4px", backgroundColor: "rgba(255, 255, 255, 0.04)", color: "#a1a1aa", fontWeight: 400 }}>
                    {res.resourceType === "COURT" ? "Cancha" : res.resourceType === "TABLE" ? "Mesa" : "Salón"}
                  </span>
                </div>
                <div style={{ paddingTop: "12px", borderTop: "1px solid rgba(255, 255, 255, 0.04)", display: "grid", gridTemplateColumns: "1fr 1fr", gap: "12px", fontSize: "13px", color: "#a1a1aa", fontWeight: 500 }}>
                  <div style={{ display: "flex", alignItems: "center", gap: "6px" }}>
                    <Calendar size={14} style={{ color: "#52525b" }} />
                    <span>{formatDate(res.reservationDate || res.date)}</span>
                  </div>
                  <div style={{ display: "flex", alignItems: "center", gap: "6px" }}>
                    <Clock size={14} style={{ color: "#52525b" }} />
                    <span>{res.startTime} - {res.endTime}</span>
                  </div>
                </div>
              </div>

              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", paddingTop: "4px", borderTop: "1px solid rgba(255, 255, 255, 0.04)", fontSize: "13px", fontWeight: 500 }}>
                <span style={{ color: "#a1a1aa" }}>
                  Monto: <span style={{ color: "#ffffff", fontWeight: 700 }}>{formatCurrency(res.amount || res.pricePaid || 0)}</span>
                </span>
                {res.status === "PENDING" ? (
                  <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                    <button onClick={() => handleAction(res.id, "CANCELLED")}
                      style={{ padding: "8px", backgroundColor: "rgba(239, 68, 68, 0.04)", border: "1px solid rgba(239, 68, 68, 0.2)", borderRadius: "8px", color: "#f87171", cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center" }}
                      title="Rechazar solicitud"
                    >
                      <X size={14} />
                    </button>
                    <button onClick={() => handleAction(res.id, "CONFIRMED")}
                      style={{ display: "flex", alignItems: "center", gap: "6px", padding: "8px 16px", backgroundColor: "#2563eb", border: "none", borderRadius: "8px", color: "#ffffff", fontWeight: 700, fontSize: "12px", cursor: "pointer" }}
                    >
                      <Check size={14} />
                      Aprobar
                    </button>
                  </div>
                ) : res.status === "CONFIRMED" ? (
                  <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                    <button onClick={() => handleAction(res.id, "COMPLETED")}
                      style={{ display: "flex", alignItems: "center", gap: "6px", padding: "8px 16px", backgroundColor: "#059669", border: "none", borderRadius: "8px", color: "#ffffff", fontWeight: 700, fontSize: "12px", cursor: "pointer" }}
                    >
                      <Check size={14} />
                      Completar
                    </button>
                  </div>
                ) : res.status === "COMPLETED" ? (
                  <div style={{ display: "flex", alignItems: "center", gap: "4px", fontSize: "11px", fontWeight: 600 }}>
                    <CheckCircle2 size={12} style={{ color: "#60a5fa" }} />
                    <span style={{ color: "#60a5fa" }}>Completada</span>
                  </div>
                ) : (
                  <div style={{ display: "flex", alignItems: "center", gap: "4px", fontSize: "11px", fontWeight: 600 }}>
                    <XCircle size={12} style={{ color: "#f87171" }} />
                    <span style={{ color: "#f87171" }}>Cancelada</span>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>

      {/* ─── MODAL DE DETALLE ─── */}
      {selectedReservation && (
        <div style={{ position: "fixed", top: 0, left: 0, width: "100vw", height: "100vh", backgroundColor: "rgba(0, 0, 0, 0.75)", backdropFilter: "blur(8px)", WebkitBackdropFilter: "blur(8px)", display: "flex", justifyContent: "center", alignItems: "center", zIndex: 9999, padding: "20px", boxSizing: "border-box" }}>
          <div style={{ backgroundColor: "#141414", border: "1px solid rgba(255, 255, 255, 0.08)", borderRadius: "16px", width: "100%", maxWidth: "500px", boxShadow: "0 25px 50px -12px rgba(0,0,0,0.8)", overflow: "hidden", display: "flex", flexDirection: "column" }}>
            <div style={{ padding: "20px", borderBottom: "1px solid rgba(255, 255, 255, 0.05)", display: "flex", justifyContent: "space-between", alignItems: "center", backgroundColor: "#1a1a1a" }}>
              <h2 style={{ margin: 0, fontSize: "18px", fontWeight: 700, color: "#ffffff" }}>Detalle de Reserva #{selectedReservation.id}</h2>
              <button onClick={() => setSelectedReservation(null)} style={{ background: "none", border: "none", color: "#a1a1aa", cursor: "pointer", padding: "4px", borderRadius: "5px", display: "flex", alignItems: "center", justifyContent: "center" }}
                onMouseEnter={(e) => (e.currentTarget.style.color = "#ffffff")}
                onMouseLeave={(e) => (e.currentTarget.style.color = "#a1a1aa")}
              >
                <X size={18} />
              </button>
            </div>
            <div style={{ padding: "24px", display: "flex", flexDirection: "column", gap: "20px", overflowY: "auto", maxHeight: "65vh" }}>
              <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
                <span style={{ fontSize: "11px", fontWeight: 700, color: "#71717a", letterSpacing: "0.5px", textTransform: "uppercase" }}>Cliente</span>
                <div style={{ backgroundColor: "rgba(255,255,255,0.02)", padding: "12px", borderRadius: "8px", border: "1px solid rgba(255,255,255,0.03)", display: "flex", flexDirection: "column", gap: "6px" }}>
                  <div style={{ display: "flex", alignItems: "center", gap: "8px", fontSize: "14px", color: "#ffffff" }}>
                    <User size={14} style={{ color: "#a1a1aa" }} />
                    <span style={{ fontWeight: 600 }}>{selectedReservation.customerName || selectedReservation.userName || "No registrado"}</span>
                  </div>
                  <div style={{ display: "flex", alignItems: "center", gap: "8px", fontSize: "13px", color: "#a1a1aa" }}>
                    <Mail size={14} style={{ color: "#71717a" }} />
                    <span>{selectedReservation.userEmail || "Sin correo"}</span>
                  </div>
                </div>
              </div>
              <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
                <span style={{ fontSize: "11px", fontWeight: 700, color: "#71717a", letterSpacing: "0.5px", textTransform: "uppercase" }}>Destino</span>
                <div style={{ backgroundColor: "rgba(255,255,255,0.02)", padding: "12px", borderRadius: "8px", border: "1px solid rgba(255,255,255,0.03)", display: "grid", gridTemplateColumns: "1fr 1fr", gap: "12px" }}>
                  <div style={{ display: "flex", flexDirection: "column", gap: "2px" }}>
                    <div style={{ display: "flex", alignItems: "center", gap: "6px", fontSize: "12px", color: "#a1a1aa" }}>
                      <Building size={12} /> <span>Negocio</span>
                    </div>
                    <span style={{ color: "#ffffff", fontWeight: 600, fontSize: "14px" }}>{selectedReservation.businessName}</span>
                  </div>
                  <div style={{ display: "flex", flexDirection: "column", gap: "2px" }}>
                    <div style={{ display: "flex", alignItems: "center", gap: "6px", fontSize: "12px", color: "#a1a1aa" }}>
                      <Layers size={12} /> <span>Recurso</span>
                    </div>
                    <span style={{ color: "#ffffff", fontWeight: 600, fontSize: "14px" }}>{selectedReservation.resourceName}</span>
                    <span style={{ fontSize: "11px", color: "#2563eb", fontWeight: 500 }}>{selectedReservation.resourceType === "COURT" ? "Cancha" : selectedReservation.resourceType === "TABLE" ? "Mesa" : selectedReservation.resourceType === "ROOM" ? "Salón" : selectedReservation.resourceType}</span>
                  </div>
                </div>
              </div>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "16px" }}>
                <div style={{ display: "flex", flexDirection: "column", gap: "6px" }}>
                  <span style={{ fontSize: "11px", fontWeight: 700, color: "#71717a", letterSpacing: "0.5px", textTransform: "uppercase" }}>Fecha y Horario</span>
                  <div style={{ backgroundColor: "rgba(255,255,255,0.02)", padding: "12px", borderRadius: "8px", border: "1px solid rgba(255,255,255,0.03)", display: "flex", flexDirection: "column", gap: "4px", fontSize: "13px", color: "#e4e4e7" }}>
                    <span>{selectedReservation.reservationDate}</span>
                    <span>{selectedReservation.startTime} - {selectedReservation.endTime}</span>
                  </div>
                </div>
                <div style={{ display: "flex", flexDirection: "column", gap: "6px" }}>
                  <span style={{ fontSize: "11px", fontWeight: 700, color: "#71717a", letterSpacing: "0.5px", textTransform: "uppercase" }}>Estado</span>
                  <div style={{ backgroundColor: "rgba(255,255,255,0.02)", padding: "12px", borderRadius: "8px", border: "1px solid rgba(255,255,255,0.03)", display: "flex", alignItems: "center", justifyContent: "center", height: "100%", boxSizing: "border-box" }}>
                    <span style={{ padding: "6px 12px", borderRadius: "6px", fontSize: "12px", fontWeight: 700, textAlign: "center", ...getStatusBadgeStyle(selectedReservation.status as ReservationStatus) }}>
                      {getStatusText(selectedReservation.status as ReservationStatus).toUpperCase()}
                    </span>
                  </div>
                </div>
              </div>
              <div style={{ display: "flex", flexDirection: "column", gap: "6px" }}>
                <span style={{ fontSize: "11px", fontWeight: 700, color: "#71717a", letterSpacing: "0.5px", textTransform: "uppercase" }}>Monto</span>
                <div style={{ backgroundColor: "rgba(255,255,255,0.02)", padding: "12px", borderRadius: "8px", border: "1px solid rgba(255,255,255,0.03)" }}>
                  <span style={{ color: "#34d399", fontWeight: 700, fontSize: "16px" }}>{formatCurrency(selectedReservation.amount || selectedReservation.pricePaid || 0)}</span>
                </div>
              </div>
            </div>
            <div style={{ padding: "16px 20px", borderTop: "1px solid rgba(255, 255, 255, 0.05)", display: "flex", gap: "10px", justifyContent: "flex-end", backgroundColor: "#1a1a1a" }}>
              <button onClick={() => setSelectedReservation(null)} style={{ backgroundColor: "#27272a", border: "none", color: "#ffffff", padding: "8px 14px", borderRadius: "6px", fontSize: "13px", fontWeight: 600, cursor: "pointer" }}
                onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = "#3f3f46")}
                onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = "#27272a")}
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
