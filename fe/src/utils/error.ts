import { ApiError } from "../api/articles";

export function getErrorDetail(err: unknown): string {
    if (err instanceof ApiError) {
        return [err.message, err.detail, err.status && `(HTTP ${err.status})`]
            .filter(Boolean)
            .join("\n");
    }
    return err instanceof Error ? err.message : "Terjadi kesalahan tak dikenal.";
}