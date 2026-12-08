import { useEffect, useState } from "react";
import type { ContentBlock } from "../types";
import { createArticle, updateArticle, getEditArticle } from "../api/articles";
import { Navigate, useNavigate, useParams } from "react-router-dom";
import { RichTextEditor } from "../components/article/RichTextEditor";
import { slugify, cleanSlugInput } from "../utils/slugify";
import { toDate } from "../lib/utils";
import { useAuthStore } from "../stores/authStore";
import { toast } from "../stores/toastStore";
import { getErrorDetail } from "../utils/error";

function emptyBlock(type: ContentBlock["type"]): ContentBlock {
    const id = crypto.randomUUID();
    switch (type) {
        case "paragraf":
            return { id, type, teks: "" };
        case "subheading":
            return { id, type, teks: "" };
        case "gambar":
            return { id, type, url: "", caption: "" };
        case "kutipan":
            return { id, type, kutipan: "", kutipanSumber: "" };
        case "eventData":
            return { id, type, lokasi: "", waktu: "", pemateri: "" };
    }
}

const BLOCK_BUTTONS: { type: ContentBlock["type"]; label: string }[] = [
    { type: "paragraf", label: "+ Paragraf" },
    { type: "subheading", label: "+ Subheading" },
    { type: "gambar", label: "+ Gambar" },
    { type: "kutipan", label: "+ Kutipan" },
    { type: "eventData", label: "+ Data Acara" },
];

export default function ArticleForm() {
    const navigate = useNavigate();
    const user = useAuthStore((s) => s.user);
    const [judul, setJudul] = useState("");
    const [ringkasan, setRingkasan] = useState("");
    const [authors, setAuthors] = useState<string[]>([]);
    const [categories, setCategories] = useState<string[]>([]);
    const [author, setAuthor] = useState<string | null>(null);
    const [category, setCategory] = useState<string | null>(null);
    const [tanggal, setTanggal] = useState("");
    const [waktuBaca, setWaktuBaca] = useState(1);
    const [konten, setKonten] = useState<ContentBlock[]>([]);
    const [saving, setSaving] = useState(false);

    const { slug: currentSlug } = useParams(); // old slug
    const [editingSlug, setEditingSlug] = useState(currentSlug); // jadi basis create vs update
    const [slug, setSlug] = useState(""); // new slug
    const [slugTouched, setSlugTouched] = useState(false);
    const [loading, setLoading] = useState(!!currentSlug);

    // Kelola Image
    const [image, setImage] = useState("");
    const [imgCaption, setImgCaption] = useState("");
    const [loadedImgUrl, setLoadedImgUrl] = useState<string | null>(null);
    const [isLoadImg, setIsLoadImg] = useState(false);
    const [isErrorImg, setIsErrorImg] = useState(false);

    useEffect(() => {
        if (!currentSlug) return;
        getEditArticle(currentSlug)
            .then((a) => {
                const ini = a.this;
                setJudul(ini.judul);
                setSlug(ini.slug);
                setImage(ini.image);
                setRingkasan(ini.ringkasan);
                setCategory(ini.category ?? null);
                setAuthor(ini.author ?? null);
                const tanggalIso =
                    ini.tanggal instanceof Date
                        ? ini.tanggal.toISOString()
                        : String(ini.tanggal);

                setTanggal(tanggalIso.slice(0, 10));
                setWaktuBaca(ini.waktuBaca);
                setKonten(ini.konten);
                setAuthors(a.authors);
                setCategories(a.categories);
            })
            .catch((err) => toast.error("Gagal memuat artikel", getErrorDetail(err)))
            .finally(() => setLoading(false));
    }, [currentSlug]);

    useEffect(() => {
        const trimmedUrl = image.trim();

        // Reset state jika input kosong
        if (!trimmedUrl) {
            setLoadedImgUrl(null);
            setIsLoadImg(false);
            setIsErrorImg(false);
            return;
        }

        let isCancelled = false;
        setIsLoadImg(true);
        setIsErrorImg(false);

        const img = new Image();
        img.src = trimmedUrl;

        img.onload = () => {
            if (!isCancelled) {
                setLoadedImgUrl(trimmedUrl);
                setIsLoadImg(false);
                setIsErrorImg(false);
            }
        };

        img.onerror = () => {
            if (!isCancelled) {
                setLoadedImgUrl(null);
                setIsLoadImg(false);
                setIsErrorImg(true);
            }
        };

        // Cleanup agar request lama tidak menimpa hasil ketikan terbaru
        return () => {
            isCancelled = true;
        };
    }, [image]);

    const onJudulChange = (value: string) => {
        setJudul(value);
        // auto-slug hanya untuk artikel baru dan selama slug belum diedit manual
        if (!currentSlug && !slugTouched) setSlug(slugify(value));
        if (!editingSlug && !slugTouched) setSlug(slugify(value));
    };

    const addBlock = (type: ContentBlock["type"]) =>
        setKonten((k) => [...k, emptyBlock(type)]);

    const removeBlock = (blockId: string) =>
        setKonten((k) => k.filter((b) => b.id !== blockId));

    const updateBlock = (blockId: string, patch: Partial<ContentBlock>) =>
        setKonten((k) =>
            k.map((b) => (b.id === blockId ? ({ ...b, ...patch } as ContentBlock) : b)),
        );

    const moveBlock = (index: number, dir: -1 | 1) =>
        setKonten((k) => {
            const next = [...k];
            const target = index + dir;
            if (target < 0 || target >= next.length) return k;
            [next[index], next[target]] = [next[target], next[index]];
            return next;
        });

    const handleSubmit = async (e: React.SubmitEvent) => {
        e.preventDefault();
        if (!user) return;

        const finalSlug = slugify(slug);
        if (!finalSlug) {
            toast.error("Slug tidak boleh kosong");
            return;
        }

        const authorName = author?.trim() || undefined;
        const categoryName = category?.trim() || undefined;

        setSaving(true);
        const data = {
            userId: user.id,
            authorName,
            categoryName,
            slug: finalSlug,
            judul,
            image,
            ringkasan,
            imgCaption: imgCaption.trim() || undefined,
            tanggal: toDate(tanggal),
            waktuBaca,
            konten,
        };

        try {
            const isUpdate = !!editingSlug;
            const result = isUpdate
                ? await updateArticle(editingSlug!, data)
                : await createArticle(data);

            // tetap di halaman ini: simpan berikutnya = update ke slug terbaru
            setEditingSlug(finalSlug);
            setSlug(finalSlug);

            const notes: string[] = [];
            if (result.isNewCategory) {
                const name = categoryName ?? "Umum";
                notes.push(`Kategori baru "${name}" ditambahkan.`);
                setCategories((c) => (c.includes(name) ? c : [...c, name]));
            }
            if (result.isNewAuthor && authorName) {
                notes.push(`Penulis baru "${authorName}" ditambahkan.`);
                setAuthors((a) => (a.includes(authorName) ? a : [...a, authorName]));
            }

            toast.success(
                isUpdate ? "Artikel berhasil diperbarui" : "Artikel berhasil dibuat",
                notes.join("\n") || undefined,
            );
        } catch (err) {
            toast.error("Gagal menyimpan artikel", getErrorDetail(err));
        } finally {
            setSaving(false);
        }
    };

    if (!user) return <Navigate to="/berita" replace />;
    if (loading) return <p className="p-6">Memuat...</p>;

    return (
        <form onSubmit={handleSubmit} className="mx-auto max-w-2xl space-y-4 p-6">
            <h1 className="mb-4 text-3xl font-black">
                {editingSlug ? "Edit Artikel" : "Artikel Baru"}
            </h1>

            <input
                value={judul}
                onChange={(e) => onJudulChange(e.target.value)}
                placeholder="Judul"
                required
                className="field font-bold"
            />

            <label className="field-label">
                Slug (alamat URL)
                <input
                    value={slug}
                    onChange={(e) => {
                        setSlugTouched(true);
                        setSlug(cleanSlugInput(e.target.value));
                    }}
                    placeholder="contoh: workshop-penelitian-mahasiswa"
                    required
                    className="field font-mono normal-case"
                />
                <span className="text-xs font-medium normal-case">
                    /berita/{slug || "..."}
                </span>
            </label>

            <textarea
                value={ringkasan}
                onChange={(e) => setRingkasan(e.target.value)}
                placeholder="Ringkasan"
                required
                rows={2}
                className="field"
            />

            <div className="space-y-3">
                <input
                    type="url"
                    value={image}
                    onChange={(e) => setImage(e.target.value)}
                    placeholder="Image URL"
                    required
                    className="field font-bold"
                />

                {isLoadImg && (
                    <p className="text-sm text-gray-500">Memuat gambar...</p>
                )}

                {isErrorImg && !isLoadImg && (
                    <p className="text-sm text-red-600">URL gambar tidak valid atau gagal dimuat.</p>
                )}

                {loadedImgUrl && !isLoadImg && (
                    <img
                        src={loadedImgUrl}
                        alt="Preview"
                        referrerPolicy="no-referrer"
                        className="max-h-64 rounded-lg border border-gray-200 object-cover"
                    />
                )}
            </div>

            <textarea
                value={imgCaption}
                onChange={(e) => setImgCaption(e.target.value)}
                placeholder="Image Caption (Opsional)"
                rows={2}
                className="field"
            />

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                {/* Category dengan input suggestion dari list */}
                <div className="relative flex items-center gap-2">
                    <input
                        list="category-list"
                        value={category || ""}
                        onChange={(e) => setCategory(e.target.value)}
                        placeholder="Kategori (opsional)"
                        className="field flex-1"
                    />
                    <datalist id="category-list">
                        {categories.map((name) => (
                            <option key={name} value={name} />
                        ))}
                    </datalist>

                    {/* Icon Tooltip (muncul saat category kosong) */}
                    {!category?.trim() && (
                        <div className="group relative flex items-center">
                            <span
                                tabIndex={0}
                                aria-label="Informasi kategori"
                                className="flex h-6 w-6 cursor-help items-center justify-center rounded-full border border-gray-300 text-xs font-semibold text-gray-500 hover:bg-gray-100"
                            >
                                ?
                            </span>

                            {/* Kotak Tooltip */}
                            <div className="pointer-events-none absolute bottom-full right-0 z-10 mb-2 hidden w-64 rounded-md bg-gray-900 px-3 py-2 text-xs text-white shadow-lg group-hover:block group-focus-within:block">
                                Jika kategori tidak diisi, artikel akan otomatis dikelompokkan ke kategori <strong>Umum</strong>.
                            </div>
                        </div>
                    )}
                </div>

                {/* Author */}
                <div className="relative flex items-center gap-2">
                    <input
                        list="author-list"
                        value={author || ""}
                        onChange={(e) => setAuthor(e.target.value)}
                        placeholder="Penulis (opsional)"
                        className="field flex-1"
                    />
                    <datalist id="author-list">
                        {authors.map((name) => (
                            <option key={name} value={name} />
                        ))}
                    </datalist>

                    {/* Icon Tooltip (muncul saat author kosong) */}
                    {!author?.trim() && (
                        <div className="group relative flex items-center">
                            <span
                                tabIndex={0}
                                aria-label="Informasi penulis"
                                className="flex h-6 w-6 cursor-help items-center justify-center rounded-full border border-gray-300 text-xs font-semibold text-gray-500 hover:bg-gray-100"
                            >
                                ?
                            </span>

                            {/* Kotak Tooltip */}
                            <div className="pointer-events-none absolute bottom-full right-0 z-10 mb-2 hidden w-64 rounded-md bg-gray-900 px-3 py-2 text-xs text-white shadow-lg group-hover:block group-focus-within:block">
                                Jika penulis tidak diisi, artikel akan otomatis menggunakan nama akun yang mengunggah artikel ini.
                            </div>
                        </div>
                    )}
                </div>
                <label className="field-label">
                    Tanggal terbit
                    <input
                        type="date"
                        value={tanggal}
                        onChange={(e) => setTanggal(e.target.value)}
                        required
                        className="field"
                    />
                </label>
                <label className="field-label">
                    Waktu baca (menit)
                    <input
                        type="number"
                        min={1}
                        value={waktuBaca}
                        onChange={(e) => setWaktuBaca(Number(e.target.value))}
                        placeholder="Contoh: 5"
                        required
                        className="field"
                    />
                </label>
            </div>

            <div className="border-t-2 border-foreground pt-4">
                <h2 className="mb-3 text-lg font-bold">Konten</h2>

                <div className="space-y-3">
                    {konten.map((block, index) => (
                        <div key={block.id} className="block-card">
                            <div className="mb-2 flex items-center justify-between">
                                <span className="block-badge">{block.type}</span>
                                <div className="flex gap-2">
                                    <button
                                        type="button"
                                        onClick={() => moveBlock(index, -1)}
                                        className="icon-btn"
                                        aria-label="Pindah ke atas"
                                    >
                                        ↑
                                    </button>
                                    <button
                                        type="button"
                                        onClick={() => moveBlock(index, 1)}
                                        className="icon-btn"
                                        aria-label="Pindah ke bawah"
                                    >
                                        ↓
                                    </button>
                                    <button
                                        type="button"
                                        onClick={() => removeBlock(block.id)}
                                        className="px-1 font-bold text-destructive"
                                        aria-label="Hapus blok"
                                    >
                                        ✕
                                    </button>
                                </div>
                            </div>

                            {block.type === "paragraf" && (
                                <RichTextEditor
                                    value={block.teks}
                                    onChange={(html: string) => updateBlock(block.id, { teks: html })}
                                    placeholder="Tulis paragraf... (bisa tautan, list, dsb.)"
                                />
                            )}

                            {block.type === "subheading" && (
                                <input
                                    value={block.teks}
                                    onChange={(e) => updateBlock(block.id, { teks: e.target.value })}
                                    placeholder="Isi subheading"
                                    className="field font-bold"
                                />
                            )}

                            {block.type === "gambar" && (
                                <div className="space-y-2">
                                    <input
                                        value={block.url}
                                        onChange={(e) => updateBlock(block.id, { url: e.target.value })}
                                        placeholder="URL gambar"
                                        className="field"
                                    />
                                    <input
                                        value={block.caption ?? ""}
                                        onChange={(e) =>
                                            updateBlock(block.id, { caption: e.target.value })
                                        }
                                        placeholder="Keterangan gambar (opsional)"
                                        className="field"
                                    />
                                </div>
                            )}

                            {block.type === "kutipan" && (
                                <div className="space-y-2">
                                    <textarea
                                        value={block.kutipan}
                                        onChange={(e) =>
                                            updateBlock(block.id, { kutipan: e.target.value })
                                        }
                                        placeholder="Isi kutipan"
                                        rows={2}
                                        className="field"
                                    />
                                    <input
                                        value={block.kutipanSumber}
                                        onChange={(e) =>
                                            updateBlock(block.id, { kutipanSumber: e.target.value })
                                        }
                                        placeholder="Sumber kutipan"
                                        className="field"
                                    />
                                </div>
                            )}

                            {block.type === "eventData" && (
                                <div className="grid grid-cols-1 gap-2">
                                    <input
                                        value={block.lokasi}
                                        onChange={(e) =>
                                            updateBlock(block.id, { lokasi: e.target.value })
                                        }
                                        placeholder="Lokasi"
                                        className="field"
                                    />
                                    <input
                                        value={block.waktu}
                                        onChange={(e) =>
                                            updateBlock(block.id, { waktu: e.target.value })
                                        }
                                        placeholder="Waktu"
                                        className="field"
                                    />
                                    <input
                                        value={block.pemateri}
                                        onChange={(e) =>
                                            updateBlock(block.id, { pemateri: e.target.value })
                                        }
                                        placeholder="Pemateri"
                                        className="field"
                                    />
                                </div>
                            )}
                        </div>
                    ))}
                </div>

                <div className="mt-3 flex flex-wrap gap-2">
                    {BLOCK_BUTTONS.map(({ type, label }) => (
                        <button
                            key={type}
                            type="button"
                            onClick={() => addBlock(type)}
                            className="btn-outline"
                        >
                            {label}
                        </button>
                    ))}
                </div>
            </div>

            <div className="flex gap-3 pt-4">
                <button type="submit" disabled={saving} className="btn-solid">
                    {saving ? "Menyimpan..." : "Simpan"}
                </button>
                <button
                    type="button"
                    onClick={() => navigate("/berita")}
                    className="btn-outline px-6 py-2"
                >
                    Batal
                </button>
            </div>
        </form>
    );
}