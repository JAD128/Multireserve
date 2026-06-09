import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useTheme } from "../../context/ThemeContext";
import { ArrowLeft, Save, User, Store as StoreIcon, Layers } from "lucide-react";
import CalendarPicker from "../../components/CalendarPicker";
import TimePicker from "../../components/TimePicker";
import toast from "react-hot-toast";
import api from "../../api/axios";
import { useAuth } from "../../context/AuthContext";
import type { Business } from "../../types/Business";
import type { Resource } from "../../hooks/useResources";

export default function EmployeeCreateReservation() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { colors } = useTheme();
  const [businesses, setBusinesses] = useState<Business[]>([]);
  const [resources, setResources] = useState<Resource[]>([]);
  const [selectedBusinessId, setSelectedBusinessId] = useState(user?.businessId ? String(user.businessId) : "");
  const [selectedResourceId, setSelectedResourceId] = useState("");
  const [customerName, setCustomerName] = useState("");
  const [reservationDate, setReservationDate] = useState("");
  const [startTime, setStartTime] = useState("");
  const [endTime, setEndTime] = useState("");
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const selectedResource = resources.find((r) => r.id === Number(selectedResourceId));

  useEffect(() => {
    const load = async () => {
      try {
        setLoading(true);
        const res = await api.get("/businesses");
        const all = res.data as Business[];
        setBusinesses(all);
        if (user?.businessId && !selectedBusinessId) {
          setSelectedBusinessId(String(user.businessId));
        }
      } catch {
        toast.error("Error al cargar negocios");
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [user, selectedBusinessId]);

  useEffect(() => {
    if (!selectedBusinessId) {
      setResources([]);
      return;
    }
    const load = async () => {
      try {
        const res = await api.get(`/resources/business/${selectedBusinessId}`);
        setResources(res.data.filter((r: Resource) => r.status === "ACTIVE"));
      } catch {
        toast.error("Error al cargar recursos");
      }
    };
    load();
  }, [selectedBusinessId]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedBusinessId || !selectedResourceId || !customerName || !reservationDate || !startTime || !endTime) {
      toast.error("Completa todos los campos");
      return;
    }
    const resource = resources.find((r) => r.id === Number(selectedResourceId));
    if (!resource) return;
    try {
      setSubmitting(true);
      const startParts = startTime.split(":");
      const endParts = endTime.split(":");
      const totalHours = parseInt(endParts[0]) - parseInt(startParts[0]);
      await api.post("/reservations", {
        customerName,
        resourceType: resource.type,
        resourceName: resource.name,
        reservationDate,
        startTime: `${startParts[0]}:${startParts[1]}:00`,
        endTime: `${endParts[0]}:${endParts[1]}:00`,
        amount: totalHours * resource.pricePerHour,
        businessId: Number(selectedBusinessId)
      });
      toast.success("Reserva creada manualmente");
      navigate("/employee/reservations");
    } catch (err: any) {
      toast.error(err.response?.data?.message || "Error al crear reserva");
    } finally {
      setSubmitting(false);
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
    <div style={{ maxWidth: "600px", margin: "0 auto", padding: "20px", color: colors.text, transition: "background-color 0.3s ease, color 0.3s ease" }}>
      <button
        onClick={() => navigate("/employee/reservations")}
        style={{ display: "flex", alignItems: "center", gap: "8px", backgroundColor: "transparent", border: "none", color: colors.textMuted, cursor: "pointer", marginBottom: "20px", fontSize: "14px" }}
      >
        <ArrowLeft size={16} /> Volver a reservas
      </button>

      <div style={{ display: "flex", alignItems: "center", gap: "10px", marginBottom: "24px" }}>
        <Save size={24} style={{ color: "#2563eb" }} />
        <h1 style={{ fontSize: "28px", fontWeight: 800, margin: 0 }}>
          Reserva Manual
          <span style={{ fontSize: "10px", fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.5px", padding: "3px 10px", borderRadius: "9999px", backgroundColor: "rgba(59, 130, 246, 0.1)", color: "#60a5fa", border: "1px solid rgba(59, 130, 246, 0.2)", marginLeft: "10px", verticalAlign: "middle" }}>Colaborador</span>
        </h1>
      </div>
      <p style={{ fontSize: "14px", color: colors.textMuted, margin: "0 0 24px 0" }}>
        Crea una reserva para un cliente que llegó al establecimiento o llamó por teléfono.
      </p>

      <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: "20px", backgroundColor: colors.bgCard, padding: "28px", borderRadius: "16px", border: `1px solid ${colors.border}` }}>
        <div style={{ display: "flex", flexDirection: "column", gap: "6px" }}>
          <label style={{ fontSize: "13px", fontWeight: 600, color: colors.textMuted }}>Nombre del cliente *</label>
          <div style={{ position: "relative", display: "flex", alignItems: "center" }}>
            <User size={16} style={{ position: "absolute", left: "12px", color: colors.textMuted }} />
            <input
              type="text"
              value={customerName}
              onChange={(e) => setCustomerName(e.target.value)}
              placeholder="Ej: Juan Pérez"
              required
              style={{ width: "100%", backgroundColor: colors.bgInput, border: `1px solid ${colors.border}`, borderRadius: "8px", padding: "12px 12px 12px 38px", color: colors.text, outline: "none", fontSize: "14px", boxSizing: "border-box" }}
            />
          </div>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: "6px" }}>
          <label style={{ fontSize: "13px", fontWeight: 600, color: colors.textMuted }}>Negocio *</label>
          <div style={{ position: "relative", display: "flex", alignItems: "center" }}>
            <StoreIcon size={16} style={{ position: "absolute", left: "12px", color: colors.textMuted, zIndex: 1 }} />
            {user?.businessId ? (
              <div style={{ width: "100%", backgroundColor: colors.bgInput, border: `1px solid ${colors.border}`, borderRadius: "8px", padding: "12px 12px 12px 38px", color: colors.textMuted, fontSize: "14px", boxSizing: "border-box" }}>
                {businesses.find(b => b.id === user.businessId)?.name || "Cargando..."}
              </div>
            ) : (
              <select
                value={selectedBusinessId}
                onChange={(e) => { setSelectedBusinessId(e.target.value); setSelectedResourceId(""); }}
                required
                style={{ width: "100%", backgroundColor: colors.bgInput, border: `1px solid ${colors.border}`, borderRadius: "8px", padding: "12px 12px 12px 38px", color: colors.text, outline: "none", fontSize: "14px", cursor: "pointer", boxSizing: "border-box", appearance: "none", WebkitAppearance: "none" }}
              >
                <option value="">Seleccionar negocio</option>
                {businesses.map((b) => (
                  <option key={b.id} value={b.id} style={{ color: "#000" }}>{b.name}</option>
                ))}
              </select>
            )}
          </div>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: "6px" }}>
          <label style={{ fontSize: "13px", fontWeight: 600, color: colors.textMuted }}>Recurso *</label>
          <div style={{ position: "relative", display: "flex", alignItems: "center" }}>
            <Layers size={16} style={{ position: "absolute", left: "12px", color: colors.textMuted, zIndex: 1 }} />
            <select
              value={selectedResourceId}
              onChange={(e) => setSelectedResourceId(e.target.value)}
              required
              disabled={!selectedBusinessId}
              style={{ width: "100%", backgroundColor: colors.bgInput, border: `1px solid ${colors.border}`, borderRadius: "8px", padding: "12px 12px 12px 38px", color: colors.text, outline: "none", fontSize: "14px", cursor: selectedBusinessId ? "pointer" : "not-allowed", boxSizing: "border-box", appearance: "none", WebkitAppearance: "none", opacity: selectedBusinessId ? 1 : 0.5 }}
            >
              <option value="">Seleccionar recurso</option>
              {resources.map((r) => (
                <option key={r.id} value={r.id} style={{ color: "#000" }}>{r.name} - ${r.pricePerHour.toLocaleString()}/h</option>
              ))}
            </select>
          </div>
        </div>

        <h4 style={{ textTransform: "uppercase", fontSize: "11px", letterSpacing: "0.05em", color: colors.textMuted, margin: "10px 0 -8px 0", fontWeight: 700 }}>
          📅 Fecha y Horario
        </h4>

        <div>
          <label style={{ fontSize: "12px", fontWeight: 600, color: colors.textMuted, display: "block", marginBottom: "8px" }}>Fecha *</label>
          <CalendarPicker value={reservationDate} onChange={setReservationDate} min={new Date().toISOString().split("T")[0]} />
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "16px" }}>
          <div style={{ display: "flex", flexDirection: "column", gap: "6px" }}>
            <label style={{ fontSize: "12px", fontWeight: 600, color: colors.textMuted }}>Inicio *</label>
            <TimePicker value={startTime} onChange={setStartTime} required minTime={selectedResource?.openingHour} maxTime={selectedResource?.closingHour} />
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: "6px" }}>
            <label style={{ fontSize: "12px", fontWeight: 600, color: colors.textMuted }}>Fin *</label>
            <TimePicker value={endTime} onChange={setEndTime} required minTime={selectedResource?.openingHour} maxTime={selectedResource?.closingHour} />
          </div>
        </div>

        <div style={{ display: "flex", justifyContent: "end", gap: "12px", marginTop: "10px", paddingTop: "16px", borderTop: `1px solid ${colors.border}` }}>
          <button
            type="button"
            disabled={submitting}
            onClick={() => navigate("/employee/reservations")}
            style={{ padding: "12px 20px", borderRadius: "8px", border: `1px solid ${colors.border}`, backgroundColor: "transparent", color: colors.textMuted, fontWeight: 600, cursor: "pointer", fontSize: "14px" }}
          >
            Cancelar
          </button>
          <button
            type="submit"
            disabled={submitting}
            style={{ display: "flex", alignItems: "center", gap: "8px", padding: "12px 24px", borderRadius: "8px", border: "none", backgroundColor: "#2563eb", color: "#ffffff", fontWeight: 700, cursor: "pointer", fontSize: "14px", opacity: submitting ? 0.6 : 1 }}
          >
            <Save size={16} />
            {submitting ? "Creando..." : "Crear reserva"}
          </button>
        </div>
      </form>
    </div>
  );
}
