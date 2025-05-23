import { create } from "zustand";
import axios from "axios";
const baseUrl = import.meta.env.VITE_BASEURL;

const zohoStore = create((set, get) => ({
  loading: false,
  error: null,
  dataEmployees: [],
  dataLeavesPayroll: [],
  dataTimesheetPayroll: [],
  dataAttandancePayroll: [],
  dataOrganisationProfile: null,

  refreshTokenZoho: async () => {
    console.log("start refresh token", new Date());
    set({ loading: true, error: null });
    try {
      const { data } = await axios.get(baseUrl + "/zoho/refresh-token");
      const token = data.access_token;
      localStorage.setItem("zoho_access_token", token);
    } catch (error) {
      set({ error: error.message });
    } finally {
      set({ loading: false });
    }
  },

  fetchZohoEmployees: async (access_token) => {
    set({ loading: true, error: null });
    try {
      const {data: response} = await axios.get(baseUrl + "/zoho/employees", {
        headers: { Authorization: `Zoho-oauthtoken ${access_token}` },
      });
      set({ dataEmployees: response ?? [] });
    } catch (error) {
      if(error?.status === 401){
        await get().refreshTokenZoho();
        window.location.reload();
      }
      set({ error: error?.response?.data?.data?.message, dataEmployees: [] });
    } finally {
      set({ loading: false });
    }
  },

  fetchZohoLeavesPayroll: async (access_token, date) => {
    set({ loading: true, error: null });
    try {
      const {data: response} = await axios.get(baseUrl + "/zoho/zoho-leaves", {
        headers: { Authorization: `Zoho-oauthtoken ${access_token}` },
        params: date
      });
      set({ dataLeavesPayroll: response ?? [] });
    } catch (error) {
      if(error?.status === 401){
        await get().refreshTokenZoho();
        window.location.reload();
      }
      set({ error: error?.response?.data?.data?.message, dataLeavesPayroll: [] });
    } finally {
      set({ loading: false });
    }
  },

  fetchZohoTimesheetPayroll: async (access_token, date) => {
    set({ loading: true, error: null });
    try {
      const {data: timesheet} = await axios.get(baseUrl + "/zoho/zoho-timesheet", {
        headers: { Authorization: `Zoho-oauthtoken ${access_token}` },
        params: date
      });
      set({ dataTimesheetPayroll: timesheet?.response?.result ?? [] });
    } catch (error) {
      if(error?.status === 401){
        await get().refreshTokenZoho();
        window.location.reload();
      }
      set({ error: error?.response?.data?.data?.message, dataTimesheetPayroll: [] });
    } finally {
      set({ loading: false });
    }
  },

  fetchZohoAttandancePayroll: async (access_token, date) => {
    set({ loading: true, error: null });
    try {
      const {data: attandance} = await axios.get(baseUrl + "/zoho/zoho-attandance", {
        headers: { Authorization: `Zoho-oauthtoken ${access_token}` },
        params: date
      });
      set({ dataAttandancePayroll: attandance ?? [] });
    } catch (error) {
      if(error?.status === 401){
        await get().refreshTokenZoho();
        window.location.reload();
      }
      set({ error: error?.response?.data?.data?.message, dataAttandancePayroll: [] });
    } finally {
      set({ loading: false });
    }
  },

  fetchZohoOrganisationProfile: async (access_token) => {
    set({ loading: true, error: null });
    try {
      const {data: organisationProfile} = await axios.get(baseUrl + "/zoho/zoho-organization", {
        headers: { Authorization: `Zoho-oauthtoken ${access_token}` }
      });
      set({ dataOrganisationProfile: organisationProfile ?? null });
    } catch (error) {
      if(error?.status === 401){
        await get().refreshTokenZoho();
        window.location.reload();
      }
      set({ error: error?.response?.data?.data?.message, dataAttandancePayroll: [] });
    } finally {
      set({ loading: false });
    }
  },
}));

export default zohoStore;
