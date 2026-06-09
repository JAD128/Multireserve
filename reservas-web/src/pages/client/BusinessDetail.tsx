import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { ArrowLeft, Clock, DollarSign, Users, MapPin, Tag, Inbox } from "lucide-react";
import CalendarPicker from "../../components/CalendarPicker";
import TimePicker from "../../components/TimePicker";
import toast from "react-hot-toast";
import api from "../../api/axios";
import type { Business } from "../../types/Business";
import type { Resource } from "../../hooks/useResources";

import { useAuth } from "../../context/AuthContext";
import { useTheme } from "../../context/ThemeContext";

export default function BusinessDetail() {
  const { user } = useAuth();
  const { colors } = useTheme();
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [business, setBusiness] = useState<Business | null>(null);
  const [resources, setResources] = useState<Resource[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedResource, setSelectedResource] = useState<Resource | null>(null);
  const [reservationDate, setReservationDate] = useState("");
  const [startTime, setStartTime] = useState("");
  const [endTime, setEndTime] = useState("");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!id) return;
    const load = async () => {
      try {
        setLoading(true);
        const [bizRes, resRes] = await Promise.all([
          api.get(`/businesses/${id}`),
          api.get(`/resources/business/${id}`)
        ]);
        setBusiness(bizRes.data);
        setResources(resRes.data.filter((r: Resource) => r.status === "ACTIVE"));
      } catch {
        toast.error("Error al cargar los datos del negocio");
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [id]);

  const handleCreateReservation = async () => {
    if (!selectedResource || !reservationDate || !startTime || !endTime) {
      toast.error("Completa todos los campos para reservar");
      return;
    }
    try {
      setSubmitting(true);
      const startParts = startTime.split(":");
      const endParts = endTime.split(":");
      const start = `${startParts[0]}:${startParts[1]}:00`;
      const end = `${endParts[0]}:${endParts[1]}:00`;
      const startHour = parseInt(startParts[0]);
      const endHour = parseInt(endParts[0]);
      const totalHours = endHour - startHour;

      await api.post("/reservations", {
        customerName: user?.fullName || "Cliente",
        resourceType: selectedResource.type,
        resourceName: selectedResource.name,
        reservationDate,
        startTime: start,
        endTime: end,
        amount: totalHours * selectedResource.pricePerHour,
        businessId: Number(id)
      });
      toast.success("Reserva creada exitosamente");
      setSelectedResource(null);
      setReservationDate("");
      setStartTime("");
      setEndTime("");
    } catch (err: any) {
      toast.error(err.response?.data?.message || "Error al crear la reserva");
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", minHeight: "60vh", gap: "16px" }}>
        <style>{`@keyframes spin{0%{transform:rotate(0deg)}100%{transform:rotate(360deg)}}`}</style>
        <div style={{ width: "40px", height: "40px", borderRadius: "50%", border: "3px solid rgba(37, 99, 235, 0.1)", borderTopColor: "#2563eb", animation: "spin 0.8s linear infinite" }} />
        <span style={{ fontSize: "14px", color: colors.textMuted, fontWeight: 500 }}>Cargando negocio...</span>
      </div>
    );
  }

  if (!business) {
    return (
      <div style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", padding: "60px 20px", gap: "12px" }}>
        <Inbox size={44} style={{ color: colors.textMuted }} />
        <p style={{ fontSize: "16px", fontWeight: 700, color: colors.textMuted, margin: 0 }}>Negocio no encontrado</p>
      </div>
    );
  }

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "28px", width: "100%", boxSizing: "border-box" }}>
      <button onClick={() => navigate("/client/catalog")} style={{ display: "flex", alignItems: "center", gap: "8px", backgroundColor: "transparent", border: "none", color: colors.textMuted, fontSize: "14px", cursor: "pointer", padding: 0, width: "fit-content" }}>
        <ArrowLeft size={16} />
        Volver al catálogo
      </button>

      <div style={{ backgroundColor: colors.bgCard, border: `1px solid ${colors.border}`, borderRadius: "16px", overflow: "hidden", transition: "background-color 0.3s ease" }}>
        <img src={business.imageUrl || "https://placehold.co/1200x400"} alt={business.name} style={{ width: "100%", height: "224px", objectFit: "cover", display: "block" }} />
        <div style={{ padding: "24px", display: "flex", flexDirection: "column", gap: "16px" }}>
          <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", gap: "16px" }}>
            <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
              <span style={{ fontSize: "10px", fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.5px", padding: "3px 10px", borderRadius: "9999px", backgroundColor: "rgba(37, 99, 235, 0.1)", color: "#60a5fa", border: "1px solid rgba(37, 99, 235, 0.2)", width: "fit-content" }}>
                {business.category}
              </span>
              <h1 style={{ fontSize: "28px", fontWeight: 800, color: colors.text, margin: 0, letterSpacing: "-0.5px" }}>{business.name}</h1>
            </div>
            <span style={{ display: "flex", alignItems: "center", gap: "4px", fontSize: "13px", color: colors.textMuted, whiteSpace: "nowrap" }}>
              <MapPin size={14} style={{ color: colors.textMuted }} />
              {business.city}
            </span>
          </div>
          <p style={{ fontSize: "14px", color: colors.textMuted, margin: 0, lineHeight: 1.6 }}>{business.description}</p>
        </div>
      </div>

      <h2 style={{ fontSize: "22px", fontWeight: 700, color: colors.text, margin: 0 }}>Recursos Disponibles</h2>

      {resources.length === 0 ? (
        <div style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", padding: "60px 20px", gap: "12px", backgroundColor: colors.bgCard, border: `1px solid ${colors.border}`, borderRadius: "16px" }}>
          <Inbox size={44} style={{ color: colors.textMuted }} />
          <p style={{ fontSize: "16px", fontWeight: 700, color: colors.textMuted, margin: 0 }}>Sin recursos disponibles</p>
          <p style={{ fontSize: "13px", color: colors.textMuted, margin: 0 }}>Este negocio no tiene recursos disponibles actualmente.</p>
        </div>
      ) : (
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(320px, 1fr))", gap: "20px" }}>
          {resources.map((resource) => {
            const isSelected = selectedResource?.id === resource.id;
            return (
              <div
                key={resource.id}
                onClick={() => {
                  setSelectedResource(resource);
                  setStartTime(resource.openingHour || "");
                  setEndTime("");
                }}
                style={{
                  backgroundColor: colors.bgCard,
                  border: isSelected ? "1px solid rgba(37, 99, 235, 0.5)" : `1px solid ${colors.border}`,
                  borderRadius: "16px",
                  padding: "20px",
                  cursor: "pointer",
                  transition: "all 0.2s",
                  display: "flex",
                  flexDirection: "column",
                  gap: "12px",
                  boxShadow: isSelected ? "0 0 0 1px rgba(37, 99, 235, 0.3)" : "none"
                }}
                onMouseEnter={(e) => { if (!isSelected) e.currentTarget.style.borderColor = colors.border; }}
                onMouseLeave={(e) => { if (!isSelected) e.currentTarget.style.borderColor = colors.border; }}
              >
                <img src={resource.imageUrl || "https://placehold.co/400x300"} alt={resource.name} style={{ width: "100%", height: "144px", objectFit: "cover", borderRadius: "12px", display: "block" }} />
                <h3 style={{ fontSize: "18px", fontWeight: 700, color: colors.text, margin: 0 }}>{resource.name}</h3>
                <div style={{ display: "flex", flexDirection: "column", gap: "8px", fontSize: "13px", color: colors.textMuted }}>
                  <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                    <Tag size={14} style={{ color: "#3b82f6" }} />
                    <span>{resource.type === "COURT" ? "Cancha" : resource.type === "TABLE" ? "Mesa" : resource.type === "ROOM" ? "Salón" : resource.type}</span>
                  </div>
                  <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                    <Users size={14} style={{ color: "#3b82f6" }} />
                    <span>Capacidad: {resource.capacity || "N/D"}</span>
                  </div>
                  <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                    <DollarSign size={14} style={{ color: "#3b82f6" }} />
                    <span style={{ color: colors.text, fontWeight: 700 }}>${resource.pricePerHour.toLocaleString()} / hora</span>
                  </div>
                  {resource.openingHour && resource.closingHour && (
                    <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                      <Clock size={14} style={{ color: "#3b82f6" }} />
                      <span>{resource.openingHour} - {resource.closingHour}</span>
                    </div>
                  )}
                </div>
                {resource.description && (
                  <p style={{ fontSize: "12px", color: colors.textMuted, margin: 0, lineHeight: 1.5 }}>{resource.description}</p>
                )}
              </div>
            );
          })}
        </div>
      )}

      {selectedResource && (
        <div
          onClick={() => {
            setSelectedResource(null);
            setReservationDate("");
            setStartTime("");
            setEndTime("");
          }}
          style={{
            position: "fixed", inset: 0, zIndex: 200,
            backgroundColor: "rgba(0,0,0,0.7)", backdropFilter: "blur(4px)",
            display: "flex", alignItems: "center", justifyContent: "center",
            padding: "20px"
          }}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            style={{
              backgroundColor: colors.bgInput, border: `1px solid ${colors.border}`,
              borderRadius: "20px", padding: "28px", width: "100%", maxWidth: "480px",
              display: "flex", flexDirection: "column", gap: "22px",
              maxHeight: "90vh", overflowY: "auto", boxShadow: "0 25px 80px -12px rgba(0,0,0,0.9)"
            }}
          >
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <h3 style={{ fontSize: "20px", fontWeight: 700, color: colors.text, margin: 0 }}>
                Reservar: {selectedResource.name}
              </h3>
              <button
                onClick={() => {
                  setSelectedResource(null);
                  setReservationDate("");
                  setStartTime("");
                  setEndTime("");
                }}
                style={{ background: "none", border: "none", color: colors.textMuted, cursor: "pointer", fontSize: "22px", lineHeight: 1, padding: "4px" }}
              >
                ✕
              </button>
            </div>

            <div>
              <label style={{ fontSize: "12px", fontWeight: 600, color: colors.textMuted, display: "block", marginBottom: "8px" }}>Fecha</label>
              <CalendarPicker value={reservationDate} onChange={setReservationDate} min={new Date().toISOString().split("T")[0]} />
            </div>

            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "16px" }}>
              <div style={{ display: "flex", flexDirection: "column", gap: "6px" }}>
                <label style={{ fontSize: "12px", fontWeight: 600, color: colors.textMuted }}>Hora inicio</label>
                <TimePicker value={startTime} onChange={setStartTime} minTime={selectedResource.openingHour} maxTime={selectedResource.closingHour} />
              </div>
              <div style={{ display: "flex", flexDirection: "column", gap: "6px" }}>
                <label style={{ fontSize: "12px", fontWeight: 600, color: colors.textMuted }}>Hora fin</label>
                <TimePicker value={endTime} onChange={setEndTime} minTime={selectedResource.openingHour} maxTime={selectedResource.closingHour} />
              </div>
            </div>

            {reservationDate && startTime && endTime && (
              <div style={{ backgroundColor: "rgba(0, 0, 0, 0.3)", border: `1px solid ${colors.border}`, borderRadius: "12px", padding: "16px", fontSize: "14px" }}>
                <p style={{ color: colors.textMuted, margin: 0 }}>
                  Total estimado:{" "}
                  <span style={{ color: colors.text, fontWeight: 700 }}>
                    ${((Math.max(0, parseInt(endTime.split(":")[0]) - parseInt(startTime.split(":")[0]))) * selectedResource.pricePerHour).toLocaleString()} COP
                  </span>
                </p>
              </div>
            )}

            <button
              onClick={handleCreateReservation}
              disabled={submitting || !reservationDate || !startTime || !endTime}
              style={{ width: "100%", padding: "14px", borderRadius: "8px", border: "none", backgroundColor: "#2563eb", color: "#ffffff", fontWeight: 700, fontSize: "15px", cursor: "pointer", opacity: submitting || !reservationDate || !startTime || !endTime ? 0.5 : 1 }}
            >
              {submitting ? "Creando reserva..." : "Reservar ahora"}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
