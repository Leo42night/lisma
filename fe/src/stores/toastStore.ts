import { create } from "zustand";

export type ToastType = "success" | "error" | "info";

export interface Toast {
    id: string;
    type: ToastType;
    title: string;
    description?: string;
    duration: number;
}

interface ToastState {
    toasts: Toast[];
    add: (t: Omit<Toast, "id" | "duration"> & { duration?: number }) => string;
    dismiss: (id: string) => void;
}

const DEFAULT_DURATION: Record<ToastType, number> = {
    success: 4000,
    info: 4000,
    error: 8000, // error lebih lama agar detailnya sempat dibaca
};

export const useToastStore = create<ToastState>((set, get) => ({
    toasts: [],
    add: (t) => {
        const id = crypto.randomUUID();
        const duration = t.duration ?? DEFAULT_DURATION[t.type];
        set((s) => ({ toasts: [...s.toasts, { ...t, id, duration }] }));
        if (duration > 0) setTimeout(() => get().dismiss(id), duration);
        return id;
    },
    dismiss: (id) => set((s) => ({ toasts: s.toasts.filter((t) => t.id !== id) })),
}));

const push =
    (type: ToastType) => (title: string, description?: string, duration?: number) =>
        useToastStore.getState().add({ type, title, description, duration });

export const toast = {
    success: push("success"),
    error: push("error"),
    info: push("info"),
};