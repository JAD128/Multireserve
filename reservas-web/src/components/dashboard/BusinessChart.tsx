import { useState, useEffect } from "react";
import api from "../../api/axios";
import { useTheme } from "../../context/ThemeContext";

interface CategoryData {
  name: string;
  count: number;
  percentage: string;
  color: string;
}

const COLORS = ["#2563eb", "#8b5cf6", "#10b981", "#f59e0b", "#ec4899"];

export function BusinessChart() {
  const { colors } = useTheme();
  const [categories, setCategories] = useState<CategoryData[]>([]);
  const [loading, setLoading] = useState<boolean>(true);

  useEffect(() => {
    const fetchCategoryStats = async () => {
      try {
        setLoading(true);
        const response = await api.get<[string, number][]>('/reports/categories');

        if (response.data && response.data.length > 0) {
          const maxCount = Math.max(...response.data.map(item => item[1]), 1);

          const parsedData = response.data.map((item, index) => {
            const rawCategory = item[0] || "Otros";
            const count = item[1];
            const percentage = `${Math.round((count / maxCount) * 100)}%`;

            let formattedName = rawCategory.charAt(0).toUpperCase() + rawCategory.slice(1).toLowerCase();
            if (rawCategory.toUpperCase() === "DEPORTE") formattedName = "Canchas Sintéticas / Deporte";
            if (rawCategory.toUpperCase() === "RESTAURANTE") formattedName = "Restaurantes / Mesas";

            return {
              name: formattedName,
              count,
              percentage,
              color: COLORS[index % COLORS.length],
            };
          });

          setCategories(parsedData);
        }
      } catch (error) {
        console.error("Error fetching business category stats:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchCategoryStats();
  }, []);

  if (loading) {
    return (
      <div style={{ display: "flex", alignItems: "center", justifyContent: "center", padding: "40px 0" }}>
        <span style={{ fontSize: "12px", color: colors.textMuted }}>Cargando categorías...</span>
      </div>
    );
  }

  if (categories.length === 0) {
    return (
      <div style={{ display: "flex", alignItems: "center", justifyContent: "center", padding: "40px 0" }}>
        <span style={{ fontSize: "12px", color: colors.textMuted }}>No hay establecimientos registrados.</span>
      </div>
    );
  }

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
      {categories.map((cat, index) => (
        <div key={index} style={{ display: "flex", flexDirection: "column", gap: "6px" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
              <div style={{ width: "8px", height: "8px", borderRadius: "50%", backgroundColor: cat.color, flexShrink: 0 }} />
              <span style={{ fontSize: "13px", fontWeight: 600, color: colors.textSecondary }}>{cat.name}</span>
            </div>
            <span style={{ fontSize: "12px", color: colors.textMuted, fontWeight: 500 }}>
              {cat.count} {cat.count === 1 ? "establecimiento" : "establecimientos"}
            </span>
          </div>
          <div style={{ width: "100%", height: "8px", backgroundColor: colors.border, borderRadius: "9999px", overflow: "hidden" }}>
            <div
              style={{
                height: "100%",
                width: cat.percentage,
                backgroundColor: cat.color,
                borderRadius: "9999px",
                transition: "width 0.6s ease",
                boxShadow: `0 0 12px ${cat.color}40`,
              }}
            />
          </div>
        </div>
      ))}
    </div>
  );
}
