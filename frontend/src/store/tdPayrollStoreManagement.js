import { create } from "zustand";
import axios from "axios";
const baseUrl = import.meta.env.VITE_BASEURL;

const tdPayrollStoreManagementStore = create((set, get) => ({
  loading: false,
  error: null,
  imgTamplateSetting: null,

  uploadImgTamplateSetting: async (formData) => {
    set({ loading: true, error: null });
    try {
      const {data: response} = await axios.put(baseUrl + "/td-payroll/upload-template-setting", formData, {
        headers: {
          "Content-Type": "multipart/form-data",
          // Authorization: `Zoho-oauthtoken ${access_token}`
        },
      });
      
      set({ imgTamplateSetting: response?.filePath ?? null });
    } catch (error) {
      set({ error: error?.response?.data?.data?.message, imgTamplateSetting: null });
    } finally {
      set({ loading: false });
    }
  },

  fetchImgTamplateSetting: async (formData) => {
    set({ loading: true, error: null });
    try {
      const {data: response} = await axios.get(baseUrl + "/td-payroll/template-thumbnail", {
        headers: {
          "Content-Type": "multipart/form-data",
          // Authorization: `Zoho-oauthtoken ${access_token}`
        },
      });
      
      set({ imgTamplateSetting: response?.filePath ?? null });
    } catch (error) {
      set({ error: error?.response?.data?.data?.message, imgTamplateSetting: null });
    } finally {
      set({ loading: false });
    }
  },
}));

export default tdPayrollStoreManagementStore;
