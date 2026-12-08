import { create } from "zustand";
import { persist } from "zustand/middleware";

export type User = {
    id: number, email: string; isAdmin: boolean,
    roles: string[], picture: string
};

type AuthState = {
    user: User | null;
    token: string | null;
    setAuth: (user: User, token: string) => void;
    clear: () => void;
};

export const useAuthStore = create<AuthState>()(
    persist(
        (set) => ({
            user: null,
            token: null,
            setAuth: (user, token) => set({ user, token }),
            clear: () => set({ user: null, token: null }),
        }),
        { name: "auth" } // disimpan di localStorage
    )
);