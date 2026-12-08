import { api } from "../lib/api";
import type { Artikel, ArtikelInput, ContentBlock, Related } from "../types";

export class ApiError extends Error {
    status?: number;
    detail?: string;
    constructor(message: string, status?: number, detail?: string) {
        super(message);
        this.name = "ApiError";
        this.status = status;
        this.detail = detail;
    }
}

function toApiError(error: any, fallback: string): ApiError {
    const v = error?.value;
    const message =
        typeof v === "object" && v?.message ? String(v.message)
            : typeof v === "string" && v ? v
                : fallback;

    const lines: string[] = [];
    if (v?.detail) lines.push(String(v.detail));
    // error validasi Elysia
    if (Array.isArray(v?.errors)) {
        for (const e of v.errors) {
            lines.push(e.path ? `${e.path}: ${e.message}` : String(e.message));
        }
    }
    if (typeof v?.summary === "string") lines.push(v.summary);

    return new ApiError(message, error?.status, lines.join("\n") || undefined);
}

export interface ArticleListItem {
    id?: number;
    slug: string;
    image: string;
    imgCaption: string | null;
    judul: string;
    ringkasan: string;
    category: { name: string } | null;
    tanggal: string;
    waktuBaca: number;
}

export interface PageMeta {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
    hasNextPage: boolean;
    hasPrevPage: boolean;
}

export interface GetArticlesParams {
    page: number;
    limit: number;
    kategori?: string;
    urut?: "terbaru" | "terlama";
    tahun?: string;
    dari?: string;
    sampai?: string;
    q?: string;
}

export type SaveResult = {
    article: Artikel;
    isNewCategory: boolean;
    isNewAuthor: boolean;
};

// Helper untuk ekstrak pesan error dari response Eden Treaty
function extractErrorMessage(error: unknown, fallback: string): string {
    if (
        typeof error === "object" &&
        error !== null &&
        "value" in error &&
        typeof (error as { value: unknown }).value === "object" &&
        (error as { value: unknown }).value !== null &&
        "message" in ((error as { value: Record<string, unknown> }).value)
    ) {
        return String((error as { value: { message: unknown } }).value.message);
    }
    return fallback;
}

function parseKonten(raw: unknown): ContentBlock[] {
    if (typeof raw === "string") {
        try {
            return JSON.parse(raw) as ContentBlock[];
        } catch {
            return [];
        }
    }
    return (raw ?? []) as ContentBlock[];
}

const toDateObj = (v: unknown) => (v instanceof Date ? v : new Date(String(v)));
const toIso = (v: unknown) => toDateObj(v).toISOString();

export async function getArticles(
    params: GetArticlesParams,
): Promise<{ data: ArticleListItem[]; meta: PageMeta }> {
    const query = Object.fromEntries(
        Object.entries(params).filter(([, v]) => v !== undefined && v !== ""),
    ) as NonNullable<Parameters<typeof api.articles.get>[0]>["query"];

    const { data, error } = await api.articles.get({ query });
    if (error || !data) {
        throw new Error(extractErrorMessage(error, "Gagal memuat artikel"));
    }

    return {
        ...data,
        data: data.data.map((item) => ({
            ...item,
            tanggal:
                item.tanggal instanceof Date
                    ? item.tanggal.toISOString()
                    : String(item.tanggal),
        })),
    };
}

export async function getArticleFilters(): Promise<{ categories: string[]; years: string[] }> {
    const { data, error } = await api.articles.filters.get();
    if (error || !data) {
        throw new Error(extractErrorMessage(error, "Gagal memuat filter"));
    }
    return data;
}

export async function getArticle(
    slug: string,
): Promise<{ this: Artikel; related: Related[] }> {
    const { data, error } = await api.articles({ slug }).get();
    if (error || !data) {
        throw new Error(extractErrorMessage(error, "Artikel tidak ditemukan"));
    }

    const res = data as unknown as {
        this: Artikel;
        related: { slug: string; judul: string; tanggal: Date | string }[];
    };

    return {
        this: {
            ...res.this,
            tanggal: toDateObj(res.this.tanggal),
            konten: parseKonten(res.this.konten),
        },
        related: res.related.map((r) => ({ ...r, tanggal: toIso(r.tanggal) })) as Related[],
    };
}

export async function getEditArticle(slug: string): Promise<{
    this: Artikel;
    categories: string[];
    authors: string[];
}> {
    const { data, error } = await api.articles({ slug }).edit.get();

    if (error || !data?.this) {
        throw new Error(extractErrorMessage(error, "Artikel tidak ditemukan"));
    }

    const rawKonten = data.this.konten;
    const parsedKonten = (
        typeof rawKonten === "string" ? JSON.parse(rawKonten) : rawKonten ?? []
    ) as ContentBlock[];

    return {
        this: {
            ...data.this,
            tanggal:
                data.this.tanggal instanceof Date
                    ? data.this.tanggal
                    : new Date(String(data.this.tanggal)),
            konten: parsedKonten,
            createdAt:
                data.this.createdAt instanceof Date
                    ? data.this.createdAt.toISOString()
                    : String(data.this.createdAt),
            updatedAt:
                data.this.updatedAt instanceof Date
                    ? data.this.updatedAt.toISOString()
                    : String(data.this.updatedAt),
        },
        categories: data.categories,
        authors: data.authors,
    };
}

export async function createArticle(payload: ArtikelInput): Promise<SaveResult> {
    const { data, error } = await api.articles.post(payload);
    if (error || !data) {
        throw toApiError(error, "Gagal menyimpan artikel");
    }
    return data as unknown as SaveResult;
}
export async function updateArticle(
    slug: string,
    payload: ArtikelInput,
): Promise<SaveResult> {
    const { data, error } = await api.articles({ slug }).put(payload);
    if (error || !data) {
        throw toApiError(error, "Gagal menyimpan artikel");
    }
    return data as unknown as SaveResult;
}

export async function deleteArticle(slug: string): Promise<void> {
    const { error } = await api.articles({ slug }).delete();
    if (error) {
        throw new Error(extractErrorMessage(error, "Gagal menghapus artikel"));
    }
}