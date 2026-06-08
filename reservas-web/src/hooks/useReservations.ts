import { useState, useEffect, useCallback } from "react";
import toast from "react-hot-toast";
import api from "../api/axios";

interface Reservation {
  id: number;
  customerName: string;
  resourceName: string;
  resourceType: string;
  reservationDate: string;
  startTime: string;
  endTime: string;
  status: "PENDING" | "CONFIRMED" | "COMPLETED" | "CANCELLED";
  amount: number;
  businessName: string;
  businessId: number;
  userName: string;
  userEmail: string;
}

export const useReservations = () => {
  const [reservations, setReservations] = useState<Reservation[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const fetchReservations = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await api.get("/reservations");
      setReservations(response.data);
    } catch (err: any) {
      setError(err.message);
      toast.error("No se pudieron cargar las reservas");
    } finally {
      setLoading(false);
    }
  }, []);

  const updateReservationStatus = async (id: number, nextStatus: "CONFIRMED" | "CANCELLED" | "COMPLETED") => {
    try {
      await api.patch(`/reservations/${id}/status?value=${nextStatus}`);
      setReservations((prev) =>
        prev.map((res) => (res.id === id ? { ...res, status: nextStatus } : res))
      );
    } catch (err: any) {
      console.error("Error en updateReservationStatus:", err);
      throw err;
    }
  };

  const deleteReservation = async (id: number) => {
    try {
      await api.delete(`/reservations/${id}`);
      setReservations((prev) => prev.filter((res) => res.id !== id));
    } catch (err: any) {
      console.error("Error al eliminar reserva:", err);
      throw err;
    }
  };

  useEffect(() => {
    fetchReservations();
  }, [fetchReservations]);

  return {
    reservations,
    loading,
    error,
    updateReservationStatus,
    deleteReservation,
    refresh: fetchReservations
  };
};
