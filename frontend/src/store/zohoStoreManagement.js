import { create } from "zustand";
import axios from "axios";
const baseUrl = import.meta.env.VITE_BASEURL;

const zohoStore = create((set, get) => ({
  access_token: localStorage.getItem("zoho_access_token") || null,
  loading: false,
  error: null,
  dataEmployees: null,

  refreshTokenZoho: async () => {
    set({ loading: true, error: null });
    try {
      const { data } = await axios.get(baseUrl + "/zoho/refresh-token");
      const token = data.access_token;
      localStorage.setItem("zoho_access_token", token);
      set({ access_token: token });
    } catch (error) {
      set({ error: error.message });
    } finally {
      set({ loading: false });
    }
  },

  fetchZohoEmployees: async () => {
    set({ loading: true, error: null });
    const access_token = get().access_token;
    try {
      const {data: response} = await axios.get(baseUrl + "/zoho/employees", {
        headers: { Authorization: `Zoho-oauthtoken ${access_token}` },
      });
      set({ dataEmployees: response });
    } catch (error) {
      set({ error: error.message });
    } finally {
      set({ loading: false });
    }
  },
}));

export default zohoStore;
