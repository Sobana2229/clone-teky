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
  dataWorkLocation: null,
  dataCompanyStructure: null,
  dataUserAndRoles: null,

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
      let workLocation = {};
      workLocation.address1 = organisationProfile?.Address?.AddressLine1;
      workLocation.address2 = organisationProfile?.Address?.AddressLine2;
      workLocation.city = organisationProfile?.Address?.City;
      workLocation.Country = organisationProfile?.Address?.Country;
      workLocation.state = organisationProfile?.Address?.State;
      workLocation.pincode = organisationProfile?.Address["PostalCode"];
      set({ dataWorkLocation: workLocation ?? null });
    } catch (error) {
      if(error?.status === 401){
        await get().refreshTokenZoho();
        window.location.reload();
      }
      set({ error: error?.response?.data?.data?.message, dataOrganisationProfile: null, dataWorkLocation: null });
    } finally {
      set({ loading: false });
    }
  },

  fetchZohoCompanyStructure: async (access_token) => {
    set({ loading: true, error: null });
    try {
      const {data: companyStructure} = await axios.get(baseUrl + "/zoho/zoho-company-structure", {
        headers: { Authorization: `Zoho-oauthtoken ${access_token}` },
      });
      set({ dataCompanyStructure: companyStructure ?? null });
    } catch (error) {
      if(error?.status === 401){
        await get().refreshTokenZoho();
        window.location.reload();
      }
      set({ error: error?.response?.data?.data?.message, dataCompanyStructure: null });
    } finally {
      set({ loading: false });
    }
  },

  fetchZohoUserAndRoles: async (access_token) => {
    set({ loading: true, error: null });
    try {
      const {data: userRoles} = await axios.get(baseUrl + "/zoho/zoho-user-role", {
        headers: { Authorization: `Zoho-oauthtoken ${access_token}` },
      });
      set({ dataUserAndRoles: userRoles ?? null });
    } catch (error) {
      if(error?.status === 401){
        await get().refreshTokenZoho();
        window.location.reload();
      }
      set({ error: error?.response?.data?.data?.message, dataUserAndRoles: null });
    } finally {
      set({ loading: false });
    }
  },
}));

export default zohoStore;
