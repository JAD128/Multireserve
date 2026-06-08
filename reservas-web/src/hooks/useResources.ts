import { useState, useEffect, useCallback } from "react";
import toast from "react-hot-toast";
import api from "../api/axios";

export interface Resource {
  id: number;
  name: string;
  type: string;
  capacity: number;
  pricePerHour: number;
  status: string;
  openingHour: string;
  closingHour: string;
  imageUrl: string;
  description: string;
  businessId: number;
  businessName: string;
}

export const useResources = (businessId?: number) => {
  const [resources, setResources] = useState<Resource[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const fetchResources = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const url = businessId
        ? `/resources/business/${businessId}`
        : "/resources";
      const response = await api.get(url);
      setResources(response.data);
    } catch (err: any) {
      setError(err.message);
      toast.error("No se pudieron cargar los recursos");
    } finally {
      setLoading(false);
    }
  }, [businessId]);

  useEffect(() => {
    fetchResources();
  }, [fetchResources]);

  return {
    resources,
    loading,
    error,
    refresh: fetchResources
  };
};
