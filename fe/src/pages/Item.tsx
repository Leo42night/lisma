// frontend/src/pages/SekreItems.tsx
import { useCallback, useEffect, useState } from "react";
import { BACKEND_URL } from "../constants";

const ENDPOINT = `${BACKEND_URL}/items`;
const SATUAN_OPTIONS = ["pcs", "lembar", "rim", "box", "roll", "pack"];
const PAGE_SIZE = 12;

type Item = {
  id: number;
  name: string;
  category: string | null;
  image: string | null;
  qty: number;
  satuan: string | null;
};

type Meta = { page: number; limit: number; total: number; totalPages: number };
type ListResponse = { data: Item[]; meta: Meta };

const unitLabel = (s: string | null) => s ?? "pcs";

async function request<T>(url: string, init?: RequestInit): Promise<T> {
  const res = await fetch(url, {
    credentials: "include",
    ...init,
    headers: { "Content-Type": "application/json", ...init?.headers },
  });
  if (!res.ok) {
    const data = await res.json().catch(() => null);
    throw new Error(data?.message ?? "Terjadi kesalahan, coba lagi");
  }
  return res.json();
}

export default function SekreItems() {
  const [items, setItems] = useState<Item[]>([]);
  const [searchInput, setSearchInput] = useState(""); // isi kolom pencarian (belum dikirim)
  const [search, setSearch] = useState(""); // kata kunci yang dipakai untuk memuat data
  const [category, setCategory] = useState("");
  const [categories, setCategories] = useState<string[]>([]);
  const [page, setPage] = useState(1);
  const [meta, setMeta] = useState<Meta>({ page: 1, limit: PAGE_SIZE, total: 0, totalPages: 1 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [editing, setEditing] = useState<Item | "new" | null>(null);

  const load = useCallback(async () => {
    try {
      setError(null);
      const params = new URLSearchParams({ page: String(page), limit: String(PAGE_SIZE) });
      if (search.trim()) params.set("search", search.trim());
      if (category) params.set("category", category);

      const res = await request<ListResponse>(`${ENDPOINT}?${params}`);
      // halaman jadi kosong (mis. item terakhir di halaman ini dihapus) -> mundur ke halaman terakhir
      if (res.data.length === 0 && page > 1) {
        setPage(res.meta.totalPages);
        return;
      }
      setItems(res.data);
      setMeta(res.meta);
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setLoading(false);
    }
  }, [search, category, page]);

  const loadCategories = useCallback(async () => {
    try {
      const list = await request<string[]>(`${ENDPOINT}/categories`);
      setCategories(list);
      // kategori yang dipilih sudah tidak punya item -> kembali ke semua kategori
      setCategory((current) => (current && !list.includes(current) ? "" : current));
    } catch {
      // filter kategori bersifat tambahan, abaikan kalau gagal
    }
  }, []);

  useEffect(() => {
    loadCategories();
  }, [loadCategories]);

  useEffect(() => {
    load();
  }, [load]);

  // pencarian hanya dijalankan saat Enter atau klik ikon cari
  function submitSearch(e: React.FormEvent) {
    e.preventDefault();
    setSearch(searchInput.trim());
    setPage(1);
  }

  async function adjustQty(item: Item, delta: number) {
    const qty = Math.max(0, item.qty + delta);
    if (qty === item.qty) return;
    // optimistic update
    setItems((prev) => prev.map((i) => (i.id === item.id ? { ...i, qty } : i)));
    try {
      await request(`${ENDPOINT}/${item.id}`, {
        method: "PATCH",
        body: JSON.stringify({ qty }),
      });
    } catch (e) {
      setError((e as Error).message);
      load();
    }
  }

  async function remove(item: Item) {
    if (!window.confirm(`Hapus "${item.name}"? Tindakan ini tidak bisa dibatalkan.`)) return;
    try {
      await request(`${ENDPOINT}/${item.id}`, { method: "DELETE" });
      await load();
      loadCategories();
    } catch (e) {
      setError((e as Error).message);
    }
  }

  return (
    <main className="mx-auto max-w-5xl px-4 py-8">
      <header className="mb-6 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Inventaris sekretariat</h1>
          <p className="text-sm text-muted-foreground">
            Kelola barang yang ada di sekre beserta jumlahnya.
          </p>
        </div>
        <button
          onClick={() => setEditing("new")}
          className="rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:bg-primary/90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
        >
          Tambah item
        </button>
      </header>

      <div className="mb-6 flex flex-wrap gap-3">
        <form onSubmit={submitSearch} role="search" className="flex w-full gap-2 sm:max-w-xs">
          <input
            type="search"
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            placeholder="Cari nama item"
            aria-label="Cari item"
            className="min-w-0 flex-1 rounded-md border border-input bg-background text-foreground px-3 py-2 text-sm focus:border-ring focus:outline-none"
          />
          <button
            type="submit"
            aria-label="Cari"
            className="rounded-md border border-input bg-background text-foreground px-3 hover:bg-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
          >
            <svg
              viewBox="0 0 24 24"
              className="h-4 w-4 text-muted-foreground"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              aria-hidden="true"
            >
              <circle cx="11" cy="11" r="7" />
              <path d="m20 20-3.5-3.5" />
            </svg>
          </button>
        </form>
        <select
          value={category}
          onChange={(e) => {
            setCategory(e.target.value);
            setPage(1);
          }}
          aria-label="Filter kategori"
          className="rounded-md border border-input bg-background text-foreground px-3 py-2 text-sm focus:border-ring focus:outline-none"
        >
          <option value="">Semua kategori</option>
          {categories.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </select>
      </div>

      {error && (
        <p role="alert" className="mb-4 rounded-md bg-destructive/10 px-3 py-2 text-sm text-destructive">
          {error}
        </p>
      )}

      {loading ? (
        <p className="text-sm text-muted-foreground">Memuat item…</p>
      ) : items.length === 0 ? (
        <p className="rounded-md border border-dashed border-input bg-background text-foreground p-8 text-center text-sm text-muted-foreground">
          {search || category ? "Tidak ada item yang cocok." : "Belum ada item. Klik “Tambah item” untuk mulai."}
        </p>
      ) : (
        <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {items.map((item) => (
            <li key={item.id} className="overflow-hidden rounded-lg border border-border bg-card">
              {item.image ? (
                <img
                  src={item.image}
                  alt={item.name}
                  loading="lazy"
                  referrerPolicy="no-referrer"
                  className="h-40 w-full bg-muted object-cover"
                />
              ) : (
                <div className="flex h-40 w-full items-center justify-center bg-muted text-sm text-muted-foreground">
                  Tanpa foto
                </div>
              )}
              <div className="space-y-3 p-4">
                <div>
                  <h2 className="truncate font-semibold text-foreground">{item.name}</h2>
                  <p className="text-sm text-muted-foreground">{item.category ?? "Tanpa kategori"}</p>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    onClick={() => adjustQty(item, -1)}
                    disabled={item.qty === 0}
                    aria-label={`Kurangi jumlah ${item.name}`}
                    className="h-8 w-8 rounded-md border border-input bg-background text-foreground text-lg leading-none hover:bg-muted disabled:opacity-40"
                  >
                    −
                  </button>
                  <span className="min-w-20 text-center text-sm tabular-nums text-foreground">
                    {item.qty} {unitLabel(item.satuan)}
                  </span>
                  <button
                    onClick={() => adjustQty(item, 1)}
                    aria-label={`Tambah jumlah ${item.name}`}
                    className="h-8 w-8 rounded-md border border-input bg-background text-foreground text-lg leading-none hover:bg-muted"
                  >
                    +
                  </button>
                </div>

                <div className="flex gap-2 text-sm">
                  <button
                    onClick={() => setEditing(item)}
                    className="rounded-md border border-input bg-background text-foreground px-3 py-1 hover:bg-muted"
                  >
                    Edit
                  </button>
                  <button
                    onClick={() => remove(item)}
                    className="rounded-md px-3 py-1 text-destructive hover:bg-destructive/10"
                  >
                    Hapus
                  </button>
                </div>
              </div>
            </li>
          ))}
        </ul>
      )}

      {meta.total > 0 && (
        <nav
          aria-label="Paginasi"
          className="mt-6 flex flex-wrap items-center justify-between gap-3 text-sm text-muted-foreground"
        >
          <p>
            Halaman {meta.page} dari {meta.totalPages} ({meta.total} item)
          </p>
          <div className="flex gap-2">
            <button
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              disabled={meta.page <= 1}
              className="rounded-md border border-input bg-background text-foreground px-3 py-1 hover:bg-muted disabled:opacity-40"
            >
              Sebelumnya
            </button>
            <button
              onClick={() => setPage((p) => Math.min(meta.totalPages, p + 1))}
              disabled={meta.page >= meta.totalPages}
              className="rounded-md border border-input bg-background text-foreground px-3 py-1 hover:bg-muted disabled:opacity-40"
            >
              Berikutnya
            </button>
          </div>
        </nav>
      )}

      {editing && (
        <ItemForm
          item={editing === "new" ? null : editing}
          categories={categories}
          onClose={() => setEditing(null)}
          onSaved={() => {
            setEditing(null);
            load();
            loadCategories();
          }}
        />
      )}
    </main>
  );
}

function ItemForm({
  item,
  categories,
  onClose,
  onSaved,
}: {
  item: Item | null;
  categories: string[];
  onClose: () => void;
  onSaved: () => void;
}) {
  const [name, setName] = useState(item?.name ?? "");
  const [category, setCategory] = useState(item?.category ?? "");
  const [qty, setQty] = useState(item?.qty ?? 1);
  const [satuan, setSatuan] = useState(unitLabel(item?.satuan ?? null));
  const [image, setImage] = useState(item?.image ?? "");
  const [previewFailed, setPreviewFailed] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    const link = image.trim();
    if (link && !/^https?:\/\/\S+$/.test(link)) {
      return setError("Link foto harus diawali http:// atau https://");
    }

    // link kosong -> null (tanpa foto)
    const body = JSON.stringify({
      name,
      category: category.trim() || null,
      qty,
      satuan,
      image: link || null,
    });

    setSaving(true);
    setError(null);
    try {
      await request(item ? `${ENDPOINT}/${item.id}` : ENDPOINT, {
        method: item ? "PATCH" : "POST",
        body,
      });
      onSaved();
    } catch (err) {
      setError((err as Error).message);
      setSaving(false);
    }
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={item ? "Edit item" : "Tambah item"}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4"
      onClick={onClose}
    >
      <form
        onSubmit={submit}
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-md space-y-4 rounded-lg bg-card p-6"
      >
        <h2 className="text-lg font-semibold text-foreground">
          {item ? "Edit item" : "Tambah item"}
        </h2>

        <label className="block text-sm">
          <span className="mb-1 block text-muted-foreground">Nama item</span>
          <input
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="w-full rounded-md border border-input bg-background text-foreground px-3 py-2 focus:border-ring focus:outline-none"
          />
        </label>

        <label className="block text-sm">
          <span className="mb-1 block text-muted-foreground">
            Kategori <span className="text-muted-foreground">(opsional)</span>
          </span>
          <input
            list="kategori-item"
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            placeholder="Pilih atau ketik kategori baru"
            className="w-full rounded-md border border-input bg-background text-foreground px-3 py-2 focus:border-ring focus:outline-none"
          />
          <datalist id="kategori-item">
            {categories.map((c) => (
              <option key={c} value={c} />
            ))}
          </datalist>
        </label>

        <div className="grid grid-cols-2 gap-3">
          <label className="block text-sm">
            <span className="mb-1 block text-muted-foreground">Jumlah</span>
            <input
              type="number"
              min={0}
              required
              value={qty}
              onChange={(e) => setQty(Number(e.target.value))}
              className="w-full rounded-md border border-input bg-background text-foreground px-3 py-2 focus:border-ring focus:outline-none"
            />
          </label>
          <label className="block text-sm">
            <span className="mb-1 block text-muted-foreground">Satuan</span>
            <select
              value={satuan}
              onChange={(e) => setSatuan(e.target.value)}
              className="w-full rounded-md border border-input bg-background text-foreground px-3 py-2 focus:border-ring focus:outline-none"
            >
              {SATUAN_OPTIONS.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
          </label>
        </div>

        <label className="block text-sm">
          <span className="mb-1 block text-muted-foreground">
            Link foto <span className="text-muted-foreground">(opsional)</span>
          </span>
          <input
            type="url"
            value={image}
            onChange={(e) => {
              setImage(e.target.value);
              setPreviewFailed(false);
            }}
            placeholder="https://images.unsplash.com/..."
            className="w-full rounded-md border border-input bg-background text-foreground px-3 py-2 focus:border-ring focus:outline-none"
          />
        </label>
        {image.trim() &&
          (previewFailed ? (
            <p className="text-sm text-destructive">Foto tidak bisa dimuat dari link ini.</p>
          ) : (
            <img
              src={image.trim()}
              alt="Pratinjau foto"
              referrerPolicy="no-referrer"
              onError={() => setPreviewFailed(true)}
              className="h-32 w-full rounded-md object-cover"
            />
          ))}

        {error && (
          <p role="alert" className="text-sm text-destructive">
            {error}
          </p>
        )}

        <div className="flex justify-end gap-2 pt-2">
          <button
            type="button"
            onClick={onClose}
            className="rounded-md border border-input bg-background text-foreground px-4 py-2 text-sm hover:bg-muted"
          >
            Batal
          </button>
          <button
            type="submit"
            disabled={saving}
            className="rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:bg-primary/90 disabled:opacity-60"
          >
            {saving ? "Menyimpan…" : "Simpan"}
          </button>
        </div>
      </form>
    </div>
  );
}
