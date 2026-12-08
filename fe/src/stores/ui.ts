import { create } from "zustand";
import { persist } from "zustand/middleware";

interface UIState {
    googlePopup: boolean;
    setGooglePopup: (googlePopup: boolean) => void;
}
export const useUiStore = create<UIState>()(
    persist(
        (set) => ({
            googlePopup: false,
            setGooglePopup: (googlePopup) => set({ googlePopup })
        }), {
        name: "auth"
    } /*disimpan di localStorage*/
    )
)