import axios from "axios";
import { useState } from "react";
import { useGoogleLogin } from "@react-oauth/google";
import { useAuthStore } from "../stores/authStore";
import { elysiaErr } from "../lib/elysiaErr";
import { useUiStore } from "../stores/ui";
import { api } from "../lib/api";

export function useAuthGoogle() {
    const setAuth = useAuthStore((s) => s.setAuth);
    const googlePopup = useUiStore((s) => s.googlePopup);
    const setGooglePopup = useUiStore((s) => s.setGooglePopup);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const login = useGoogleLogin({
        onSuccess: async (tokenResponse) => {
            // 1. Ambil data profil dari Google API
            const resG = await axios.get("https://www.googleapis.com/oauth2/v3/userinfo", {
                headers: { Authorization: `Bearer ${tokenResponse.access_token}` },
            });
            const data = resG.data;
            setLoading(true);
            setError(null);
            const { data: authRes, error } = await api.auth.google.post({
                accessToken: tokenResponse.access_token,
            });

            setLoading(false);

            if (error || !authRes) {
                console.error("[auth/google] Detail Error:", {
                    status: error?.status,
                    value: error?.value,
                });
                setError(
                    error?.status === 403
                        ? "Akun Google kamu tidak punya akses."
                        : "Login gagal, coba lagi."
                );
                elysiaErr(error);
                return;
            }

            console.log(authRes, resG.data);
            setAuth(
                {
                    email: data.email,
                    picture: data.picture,
                    id: authRes.user.id,
                    isAdmin: authRes.user.isAdmin,
                    roles: authRes.user.roles
                },
                authRes.token
            );
            if (googlePopup) setGooglePopup(false);
        },
        onError: () => setError("Login Google dibatalkan."),
    });

    return { login, loading, error };
}