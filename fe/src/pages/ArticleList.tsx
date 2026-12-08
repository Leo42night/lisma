import { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import {
    getArticles,
    getArticleFilters,
    deleteArticle,
    type ArticleListItem,
    type PageMeta,
} from "../api/articles";
import { useAuthStore } from "../stores/authStore";
import { CalendarIcon, ChevronIcon, ClockIcon, SearchIcon } from "../components/Icons";

const PAGE_SIZE = 5;

type DateMode = "semua" | "tahun" | "rentang";

function formatDate(iso: string) {
    return new Date(iso)
        .toLocaleDateString("id-ID", { day: "numeric", month: "short", year: "numeric" })
        .toUpperCase();
}

// contoh: [1, "...", 4, 5, 6, "...", 12]
function getPageNumbers(current: number, total: number): (number | "...")[] {
    if (total <= 7) return Array.from({ length: total }, (_, i) => i + 1);

    const pages = [...new Set([1, total, current - 1, current, current + 1])]
        .filter((p) => p >= 1 && p <= total)
        .sort((a, b) => a - b);

    const result: (number | "...")[] = [];
    pages.forEach((p, i) => {
        if (i > 0 && p - pages[i - 1] > 1) result.push("...");
        result.push(p);
    });
    return result;
}

const fieldClass = "flex flex-col gap-1.5 text-sm font-bold";
const inputClass = "filter-input w-full";

export default function ArticleList() {
    const user = useAuthStore((s) => s.user);
    const [articles, setArticles] = useState<ArticleListItem[]>([]);
    const [meta, setMeta] = useState<PageMeta | null>(null);
    const [categories, setCategories] = useState<string[]>([]);
    const [years, setYears] = useState<string[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [reloadKey, setReloadKey] = useState(0);
    const [filterOpen, setFilterOpen] = useState(false); // hanya berpengaruh di mobile

    const [params, setParams] = useSearchParams();
    const q = params.get("q") ?? "";
    const [searchInput, setSearchInput] = useState(q);
    const kategori = params.get("kategori") ?? "";
    const urut = params.get("urut") === "terlama" ? "terlama" : "terbaru";
    const rawMode = params.get("mode");
    const mode: DateMode = rawMode === "tahun" || rawMode === "rentang" ? rawMode : "semua";
    const tahun = params.get("tahun") ?? "";
    const dari = params.get("dari") ?? "";
    const sampai = params.get("sampai") ?? "";
    const page = Math.max(1, Number(params.get("hal")) || 1);

    // ubah query param; halaman otomatis kembali ke 1 kecuali yang diubah memang "hal"
    const updateParams = (patch: Record<string, string | null>) => {
        const next = new URLSearchParams(params);
        for (const [key, value] of Object.entries(patch)) {
            if (value) next.set(key, value);
            else next.delete(key);
        }
        if (!("hal" in patch)) next.delete("hal");
        setParams(next, { replace: true });
    };

    // opsi filter (kategori & tahun) cukup diambil sekali
    useEffect(() => {
        getArticleFilters()
            .then((f) => {
                setCategories(f.categories);
                setYears(f.years);
            })
            .catch(() => { });
    }, []);

    // ambil data per halaman dari server setiap query berubah
    useEffect(() => {
        let cancelled = false;
        setLoading(true);
        setError(null);

        getArticles({
            page,
            limit: PAGE_SIZE,
            q,
            kategori,
            urut,
            tahun: mode === "tahun" ? tahun : "",
            dari: mode === "rentang" ? dari : "",
            sampai: mode === "rentang" ? sampai : "",
        })
            .then((res) => {
                if (cancelled) return;
                setArticles(res.data);
                setMeta(res.meta);
            })
            .catch((e) => !cancelled && setError(e.message))
            .finally(() => !cancelled && setLoading(false));

        return () => {
            cancelled = true;
        };
    }, [page, q, kategori, urut, mode, tahun, dari, sampai, reloadKey]);

    // jika halaman melebihi total (mis. setelah hapus artikel terakhir di halaman), mundur
    useEffect(() => {
        if (meta && meta.totalPages > 0 && page > meta.totalPages) {
            updateParams({ hal: meta.totalPages > 1 ? String(meta.totalPages) : null });
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [meta, page]);

    // URL berubah dari luar (mis. Reset filter, tombol back) -> samakan isi input
    useEffect(() => {
        setSearchInput(q);
    }, [q]);

    // pencarian hanya dijalankan saat Enter atau klik ikon search
    const handleSearch = (e: React.FormEvent) => {
        e.preventDefault();
        updateParams({ q: searchInput.trim() || null });
    };

    const handleDelete = async (slug: string) => {
        if (!confirm("Hapus artikel ini?")) return;
        await deleteArticle(slug);
        setReloadKey((k) => k + 1);
    };

    const totalPages = meta?.totalPages ?? 1;
    const currentPage = meta?.page ?? page;
    const total = meta?.total ?? 0;

    const goToPage = (p: number) => {
        updateParams({ hal: p > 1 ? String(p) : null });
        window.scrollTo({ top: 0, behavior: "smooth" });
    };

    const hasFilter = !!q || !!kategori || mode !== "semua";
    const activeCount = (q ? 1 : 0) + (kategori ? 1 : 0) + (mode !== "semua" ? 1 : 0);

    return (
        <div className="mx-auto max-w-6xl p-6">
            <div className="mb-8 flex items-center justify-between">
                <h1 className="text-3xl font-black">Daftar Artikel</h1>
                {user && (
                    <Link
                        to="/berita/new"
                        className="rounded-lg border-2 border-foreground bg-foreground px-4 py-2 font-bold text-background transition-colors hover:bg-background hover:text-foreground"
                    >
                        + Artikel Baru
                    </Link>
                )}
            </div>

            <div className="grid gap-6 lg:grid-cols-[260px_minmax(0,1fr)] lg:gap-10">
                {/* ---------- Filter (sidebar di desktop, accordion di mobile) ---------- */}
                <aside className="lg:sticky lg:top-6 lg:self-start">
                    <button
                        type="button"
                        className="flex w-full items-center justify-between rounded-lg border-2 border-foreground px-4 py-2 font-bold lg:hidden"
                        aria-expanded={filterOpen}
                        aria-controls="filter-panel"
                        onClick={() => setFilterOpen((o) => !o)}
                    >
                        <span className="flex items-center gap-2">
                            Filter
                            {activeCount > 0 && (
                                <span className="rounded-full bg-foreground px-2 text-xs text-background">
                                    {activeCount}
                                </span>
                            )}
                        </span>
                        <ChevronIcon open={filterOpen} />
                    </button>

                    {/* grid-rows 0fr -> 1fr untuk animasi buka/tutup; selalu terbuka di desktop */}
                    <div
                        id="filter-panel"
                        className={`grid transition-[grid-template-rows] duration-200 lg:visible lg:grid-rows-[1fr] ${filterOpen ? "visible grid-rows-[1fr]" : "invisible grid-rows-[0fr]"
                            }`}
                    >
                        <div className="overflow-hidden lg:overflow-visible">
                            <div className="flex flex-col gap-4 pt-4 lg:pt-0">
                                <h2 className="hidden text-lg font-black lg:block">Filter</h2>

                                <form onSubmit={handleSearch} role="search" className={fieldClass}>
                                    <label htmlFor="search-input">Cari artikel</label>
                                    <div className="relative">
                                        <input
                                            id="search-input"
                                            type="search"
                                            className={`${inputClass} pr-11`}
                                            placeholder="Judul, ringkasan, atau isi…"
                                            value={searchInput}
                                            maxLength={100}
                                            onChange={(e) => setSearchInput(e.target.value)}
                                        />
                                        <button
                                            type="submit"
                                            aria-label="Cari"
                                            className="absolute inset-y-0 right-0 flex w-10 items-center justify-center"
                                        >
                                            <SearchIcon />
                                        </button>
                                    </div>
                                </form>

                                <label className={fieldClass}>
                                    Kategori
                                    <select
                                        className={inputClass}
                                        value={kategori}
                                        onChange={(e) => updateParams({ kategori: e.target.value || null })}
                                    >
                                        <option value="">Semua kategori</option>
                                        {categories.map((c) => (
                                            <option key={c} value={c}>
                                                {c}
                                            </option>
                                        ))}
                                    </select>
                                </label>

                                <label className={fieldClass}>
                                    Urutkan
                                    <select
                                        className={inputClass}
                                        value={urut}
                                        onChange={(e) =>
                                            updateParams({ urut: e.target.value === "terlama" ? "terlama" : null })
                                        }
                                    >
                                        <option value="terbaru">Terbaru</option>
                                        <option value="terlama">Terlama</option>
                                    </select>
                                </label>

                                <label className={fieldClass}>
                                    Filter tanggal
                                    <select
                                        className={inputClass}
                                        value={mode}
                                        onChange={(e) =>
                                            updateParams({
                                                mode: e.target.value === "semua" ? null : e.target.value,
                                                tahun: null,
                                                dari: null,
                                                sampai: null,
                                            })
                                        }
                                    >
                                        <option value="semua">Semua tanggal</option>
                                        <option value="tahun">Per tahun</option>
                                        <option value="rentang">Rentang tanggal</option>
                                    </select>
                                </label>

                                {mode === "tahun" && (
                                    <label className={fieldClass}>
                                        Tahun
                                        <select
                                            className={inputClass}
                                            value={tahun}
                                            onChange={(e) => updateParams({ tahun: e.target.value || null })}
                                        >
                                            <option value="">Semua tahun</option>
                                            {years.map((y) => (
                                                <option key={y} value={y}>
                                                    {y}
                                                </option>
                                            ))}
                                        </select>
                                    </label>
                                )}

                                {mode === "rentang" && (
                                    <>
                                        <label className={fieldClass}>
                                            Dari
                                            <input
                                                type="date"
                                                className={inputClass}
                                                value={dari}
                                                max={sampai || undefined}
                                                onChange={(e) => updateParams({ dari: e.target.value || null })}
                                            />
                                        </label>
                                        <label className={fieldClass}>
                                            Sampai
                                            <input
                                                type="date"
                                                className={inputClass}
                                                value={sampai}
                                                min={dari || undefined}
                                                onChange={(e) => updateParams({ sampai: e.target.value || null })}
                                            />
                                        </label>
                                    </>
                                )}

                                {hasFilter && (
                                    <button
                                        className="filter-reset self-start"
                                        onClick={() => setParams(new URLSearchParams(), { replace: true })}
                                    >
                                        Reset filter
                                    </button>
                                )}
                            </div>
                        </div>
                    </div>
                </aside>

                {/* ---------- Konten ---------- */}
                <main className="min-w-0">
                    {meta && (
                        <p className="mb-6 text-sm text-muted-foreground">{total} artikel ditemukan</p>
                    )}

                    {loading && <p>Memuat...</p>}
                    {error && <p className="text-destructive">{error}</p>}
                    {!loading && !error && articles.length === 0 && (
                        <p className="text-muted-foreground">
                            {hasFilter
                                ? q
                                    ? `Tidak ada artikel yang cocok dengan "${q}".`
                                    : "Tidak ada artikel yang cocok dengan filter."
                                : "Belum ada artikel."}
                        </p>
                    )}

                    {/* ---------- List ---------- */}
                    <div className={`space-y-12 ${loading ? "opacity-50" : ""}`}>
                        {articles.map((a) => (
                            <article key={a.slug} className="article-item">
                                <Link to={`/berita/${a.slug}`} className="article-thumb">
                                    <img
                                        src={a.image}
                                        alt={a.imgCaption || a.judul}
                                        loading="lazy"
                                    />
                                </Link>

                                <div className="article-body">
                                    <Link to={`/berita/${a.slug}`}>
                                        <p className="article-category">{a.category?.name}</p>
                                        <h2 className="article-title">{a.judul}</h2>
                                        <p className="article-summary">{a.ringkasan}</p>
                                    </Link>

                                    <div className="article-meta">
                                        <span>
                                            <CalendarIcon />
                                            {formatDate(a.tanggal)}
                                        </span>
                                        <span>
                                            <ClockIcon />
                                            {a.waktuBaca} menit waktu baca
                                        </span>
                                    </div>

                                    {user && (
                                        <div className="article-actions">
                                            <Link to={`/berita/${a.slug}/edit`} className="underline">
                                                Edit
                                            </Link>
                                            <button
                                                onClick={() => handleDelete(a.slug)}
                                                className="text-destructive underline"
                                            >
                                                Hapus
                                            </button>
                                        </div>
                                    )}
                                </div>
                            </article>
                        ))}
                    </div>

                    {/* ---------- Pagination ---------- */}
                    {totalPages > 1 && (
                        <nav className="pagination" aria-label="Halaman artikel">
                            <button
                                className="page-btn"
                                disabled={!meta?.hasPrevPage}
                                onClick={() => goToPage(currentPage - 1)}
                            >
                                ← Sebelumnya
                            </button>

                            {getPageNumbers(currentPage, totalPages).map((p, i) =>
                                p === "..." ? (
                                    <span key={`gap-${i}`} className="page-gap">
                                        …
                                    </span>
                                ) : (
                                    <button
                                        key={p}
                                        className="page-btn"
                                        aria-current={p === currentPage ? "page" : undefined}
                                        onClick={() => goToPage(p)}
                                    >
                                        {p}
                                    </button>
                                ),
                            )}

                            <button
                                className="page-btn"
                                disabled={!meta?.hasNextPage}
                                onClick={() => goToPage(currentPage + 1)}
                            >
                                Berikutnya →
                            </button>
                        </nav>
                    )}
                </main>
            </div>
        </div>
    );
}