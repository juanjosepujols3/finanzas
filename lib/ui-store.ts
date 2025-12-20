"use client";

import { create } from "zustand";

const initialMonth = new Date().toISOString().slice(0, 7);

export const useUIStore = create<{
  selectedMonth: string;
  setSelectedMonth: (month: string) => void;
  sidebarCollapsed: boolean;
  toggleSidebar: () => void;
}>((set) => ({
  selectedMonth: initialMonth,
  setSelectedMonth: (month) => set({ selectedMonth: month }),
  sidebarCollapsed: false,
  toggleSidebar: () =>
    set((state) => ({ sidebarCollapsed: !state.sidebarCollapsed }))
}));
