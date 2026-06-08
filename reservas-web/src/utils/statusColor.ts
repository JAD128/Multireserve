export type ReservationStatus = "PENDING" | "CONFIRMED" | "COMPLETED" | "CANCELLED";

const statusInlineStyles: Record<string, { bg: string; text: string; border: string }> = {
  CONFIRMED: { bg: "rgba(16, 185, 129, 0.1)", text: "#34d399", border: "rgba(16, 185, 129, 0.2)" },
  COMPLETED: { bg: "rgba(59, 130, 246, 0.1)", text: "#60a5fa", border: "rgba(59, 130, 246, 0.2)" },
  CANCELLED: { bg: "rgba(244, 63, 94, 0.1)", text: "#fb7185", border: "rgba(244, 63, 94, 0.2)" },
  PENDING: { bg: "rgba(234, 179, 8, 0.1)", text: "#fbbf24", border: "rgba(234, 179, 8, 0.2)" },
};

export const getStatusBadgeStyles = (status: ReservationStatus): string => {
  return `bg-${status.toLowerCase()} text-${status.toLowerCase()} border-${status.toLowerCase()}`;
};

export const getStatusBadgeStyle = (status: ReservationStatus): React.CSSProperties => {
  const s = statusInlineStyles[status] || statusInlineStyles.PENDING;
  return {
    backgroundColor: s.bg,
    color: s.text,
    border: `1px solid ${s.border}`,
  };
};

export const getStatusText = (status: ReservationStatus): string => {
  switch (status) {
    case "CONFIRMED":
      return "Confirmada";
    case "COMPLETED":
      return "Completada";
    case "CANCELLED":
      return "Cancelada";
    case "PENDING":
    default:
      return "Pendiente";
  }
};