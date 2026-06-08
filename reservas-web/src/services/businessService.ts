import api from "../api/axios";
import type { Business } from "../types/Business";

export const getBusinesses = async (): Promise<Business[]> => {
  const response = await api.get("/businesses");
  return response.data;
};

export const getBusinessById = async (id: number): Promise<Business> => {
  const response = await api.get(`/businesses/${id}`);
  return response.data;
};

export const createBusiness = async (data: Partial<Business>): Promise<Business> => {
  const response = await api.post("/businesses", data);
  return response.data;
};

export const updateBusiness = async (id: number, data: Partial<Business>): Promise<Business> => {
  const response = await api.put(`/businesses/${id}`, data);
  return response.data;
};

export const deleteBusiness = async (id: number) => {
  await api.delete(`/businesses/${id}`);
};

export const toggleBusinessStatus = async (id: number): Promise<Business> => {
  const response = await api.patch(`/businesses/${id}/status`);
  return response.data;
};

export const getActiveBusinesses = async (): Promise<Business[]> => {
  const response = await api.get("/businesses/active");
  return response.data;
};

export const getBusinessesByCategory = async (category: string): Promise<Business[]> => {
  const response = await api.get(`/businesses/category/${category}`);
  return response.data;
};

export const searchBusinesses = async (keyword: string): Promise<Business[]> => {
  const response = await api.get(`/businesses/search?keyword=${keyword}`);
  return response.data;
};

export const getBusinessKPIs = async () => {
  const response = await api.get("/businesses/kpis");
  return response.data;
};

export const getResourcesByBusiness = async (businessId: number) => {
  const response = await api.get(`/resources/business/${businessId}`);
  return response.data;
};
