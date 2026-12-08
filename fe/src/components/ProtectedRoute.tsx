import { Outlet } from "react-router-dom";
import { useAuthGoogle } from "../hooks/authGoogle";
import Navbar from "./Navbar";
import { useAuthStore } from "../stores/authStore";

export default function ProtectedRoute() {
    const user = useAuthStore((s) => s.user);
    const { login, loading, error } = useAuthGoogle();

    if (!user || !user.isAdmin) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-background text-foreground p-4">
                <div className="w-full max-w-md bg-card border border-border rounded-2xl shadow-xl p-8 space-y-6 transition-all duration-300">

                    {/* Icon & Header */}
                    <div className="text-center space-y-2">
                        <div className="inline-flex items-center justify-center w-14 h-14 rounded-full bg-primary/10 text-primary mb-2">
                            <svg
                                className="w-7 h-7"
                                fill="none"
                                stroke="currentColor"
                                strokeWidth={2}
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                viewBox="0 0 24 24"
                            >
                                <rect width="18" height="11" x="3" y="11" rx="2" ry="2" />
                                <path d="M7 11V7a5 5 0 0 1 10 0v4" />
                            </svg>
                        </div>
                        <h1 className="text-2xl font-bold tracking-tight text-foreground">
                            Portal Administrator
                        </h1>
                        <p className="text-sm text-muted-foreground">
                            Halaman ini khusus untuk pengurus & admin UKM Penelitian.
                        </p>
                    </div>

                    {/* Error Message Box */}
                    {error && (
                        <div className="p-3.5 rounded-xl bg-destructive/10 border border-destructive/20 text-destructive text-sm flex items-center gap-2.5 animate-in fade-in">
                            <svg className="w-5 h-5 shrink-0 text-destructive" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                            </svg>
                            <span className="font-medium">{error}</span>
                        </div>
                    )}

                    {/* Action Button */}
                    <button
                        onClick={() => login()}
                        disabled={loading}
                        className="w-full flex items-center justify-center gap-3 px-5 py-3 rounded-xl font-semibold bg-primary text-primary-foreground hover:opacity-90 active:scale-[0.99] transition-all disabled:opacity-50 disabled:cursor-not-allowed shadow-md hover:shadow-lg focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2"
                    >
                        {loading ? (
                            <>
                                <svg className="animate-spin h-5 w-5 text-current" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                                </svg>
                                <span>Memeriksa akun...</span>
                            </>
                        ) : (
                            <>
                                <svg className="w-5 h-5 bg-white rounded-full p-0.5" viewBox="0 0 24 24">
                                    <path fill="#4285F4" d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17z" />
                                    <path fill="#34A853" d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.11 0-5.74-2.1-6.68-4.93H1.3v3.13C3.26 21.28 7.35 24 12 24z" />
                                    <path fill="#FBBC05" d="M5.32 14.27c-.24-.72-.38-1.49-.38-2.27s.14-1.55.38-2.27V6.6H1.3C.47 8.24 0 10.06 0 12s.47 3.76 1.3 5.4l4.02-3.13z" />
                                    <path fill="#EA4335" d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.35 0 3.26 2.72 1.3 6.6l4.02 3.13c.94-2.83 3.57-4.98 6.68-4.98z" />
                                </svg>
                                <span>Login dengan Google</span>
                            </>
                        )}
                    </button>

                    {/* Footer Info */}
                    <div className="pt-2 text-center text-xs text-muted-foreground border-t border-border">
                        LISMA &copy; UKM Penelitian Mahasiswa
                    </div>

                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-background text-foreground">
            <Navbar />
            <Outlet />
        </div>
    );
}