import { useState, useEffect } from "react";
import api from "../../api/axios";
import { useTheme } from "../../context/ThemeContext";

interface MonthlyData {
  month: string;
  reservations: number;
  heightPercentage: string;
}

export function ReservationChart() {
  const { colors } = useTheme();
  const [monthlyStats, setMonthlyStats] = useState<MonthlyData[]>([]);
  const [loading, setLoading] = useState<boolean>(true);

  useEffect(() => {
    const fetchMonthlyData = async () => {
      try {
        setLoading(true);
        const response = await api.get<{ month: string; reservations: number }[]>('/reports/monthly');

        if (response.data && response.data.length > 0) {
          const maxReservations = Math.max(...response.data.map(m => m.reservations), 1);

          const parsedData = response.data.map(item => {
            const percentage = (item.reservations / maxReservations) * 100;

            return {
              month: item.month.substring(0, 3),
              reservations: item.reservations,
              heightPercentage: `${Math.max(percentage, 8)}%`,
            };
          });

          setMonthlyStats(parsedData);
        }
      } catch (error) {
        console.error("Error al cargar el flujo mensual de reservas:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchMonthlyData();
  }, []);

  if (loading) {
    return (
      <div style={{ display: "flex", alignItems: "center", justifyContent: "center", height: "200px" }}>
        <span style={{ fontSize: "12px", color: colors.textMuted }}>Analizando métricas temporales...</span>
      </div>
    );
  }

  if (monthlyStats.length === 0) {
    return (
      <div style={{ display: "flex", alignItems: "center", justifyContent: "center", height: "200px" }}>
        <span style={{ fontSize: "12px", color: colors.textMuted }}>Sin registros de actividad mensual.</span>
      </div>
    );
  }

  return (
    <div style={{ display: "flex", alignItems: "flex-end", justifyContent: "space-between", height: "180px", padding: "24px 12px 0", backgroundColor: colors.bgCard, borderRadius: "12px", border: `1px solid ${colors.border}`, gap: "4px", transition: "background 0.2s, border 0.2s" }}>
      {monthlyStats.map((item, index) => (
        <div key={index} style={{ display: "flex", flexDirection: "column", alignItems: "center", flex: 1, height: "100%", justifyContent: "flex-end", position: "relative" }}>
          <div
            style={{
              width: "28px",
              height: item.heightPercentage,
              borderRadius: "6px 6px 0 0",
              background: "linear-gradient(180deg, #3b82f6, #1d4ed8)",
              transition: "height 0.6s ease, opacity 0.2s",
              cursor: "pointer",
              opacity: 1,
              boxShadow: "0 0 16px rgba(59,130,246,0.15)",
              position: "relative",
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.opacity = "0.8";
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.opacity = "1";
            }}
          >
            <div style={{
              position: "absolute",
              top: "-28px",
              left: "50%",
              transform: "translateX(-50%)",
              backgroundColor: colors.bgCard,
              color: colors.text,
              fontSize: "11px",
              fontWeight: 600,
              padding: "2px 8px",
              borderRadius: "4px",
              border: `1px solid ${colors.border}`,
              whiteSpace: "nowrap",
              opacity: 0,
              transition: "opacity 0.15s",
              pointerEvents: "none",
            }}
            className="chart-tooltip"
            >{item.reservations} {item.reservations === 1 ? "reserva" : "reservas"}</div>
          </div>
          <span style={{ fontSize: "11px", color: colors.textMuted, fontWeight: 500, marginTop: "8px" }}>
            {item.month}
          </span>
        </div>
      ))}
      <style>{`
        .chart-tooltip {
          opacity: 0 !important;
        }
        div:hover > .chart-tooltip {
          opacity: 1 !important;
        }
      `}</style>
    </div>
  );
}
