import { create } from "zustand";

const subSidebarStoreManagements = create((set, get) => ({
    activeTab: "",

    setSubSidebarState: async (state) => {
        set({ ...state });
    },
}));

export default subSidebarStoreManagements;