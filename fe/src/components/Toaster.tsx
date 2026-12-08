import { useToastStore, type ToastType } from "../stores/toastStore";

const COLOR: Record<ToastType, string> = {
    success: "bg-green-300",
    error: "bg-red-300",
    info: "bg-yellow-200",
};

export function Toaster() {
    const toasts = useToastStore((s) => s.toasts);
    const dismiss = useToastStore((s) => s.dismiss);

    return (
        <div
            aria-live="polite"
            className="pointer-events-none fixed right-4 top-4 z-50 flex w-80 max-w-[calc(100vw-2rem)] flex-col gap-3"
        >
            {toasts.map((t) => (
                <div
                    key={t.id}
                    role={t.type === "error" ? "alert" : "status"}
                    className={`pointer-events-auto border-2 border-foreground p-3 shadow-[4px_4px_0_0_#000] ${COLOR[t.type]}`}
                >
                    <div className="flex items-start justify-between gap-2">
                        <p className="font-black">{t.title}</p>
                        <button
                            type="button"
                            onClick={() => dismiss(t.id)}
                            aria-label="Tutup notifikasi"
                            className="font-bold leading-none"
                        >
                            ✕
                        </button>
                    </div>
                    {t.description && (
                        <p className="mt-1 whitespace-pre-line wrap-break-word text-sm font-medium">
                            {t.description}
                        </p>
                    )}
                </div>
            ))}
        </div>
    );
}