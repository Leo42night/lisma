import { useEffect, useState } from "react";
import { Link, Navigate, useNavigate, useParams } from "react-router-dom";
import DOMPurify from "dompurify";
import type { Artikel, ContentBlock, Related } from "../types";
import { getArticle, deleteArticle } from "../api/articles";
import { useAuthStore } from "../stores/authStore";
import usePrevLoc from "../utils/usePrevLoc";
import { toast } from "../stores/toastStore";
import { getErrorDetail } from "../utils/error";

type EventBlock = Extract<ContentBlock, { type: "eventData" }>;

const formatLong = (date: Date) =>
  date.toLocaleDateString("id-ID", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
const formatLongIso = (date: string) =>
  new Date(date).toLocaleDateString("id-ID", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });

function BlockRenderer({ block }: { block: ContentBlock }) {
  switch (block.type) {
    case "paragraf":
      return (
        <div
          className="article-content"
          dangerouslySetInnerHTML={{
            __html: DOMPurify.sanitize(block.teks, {
              ADD_ATTR: ["target"],
            }),
          }}
        />
      );
    case "subheading":
      return (
        <h2 className="pt-2 text-xl font-bold tracking-lisma text-foreground">
          {block.teks}
        </h2>
      );
    case "gambar":
      return (
        <figure>
          <img
            src={block.url}
            alt={block.caption || ""}
            loading="lazy"
            className="w-full rounded-xl"
          />
          {block.caption && (
            <figcaption className="mt-2 text-xs text-muted-foreground">
              {block.caption}
            </figcaption>
          )}
        </figure>
      );
    case "kutipan":
      return (
        <blockquote className="my-8 border-l-4 border-primary bg-muted px-5 py-4">
          <p className="text-lg font-medium leading-snug text-foreground">
            “{block.kutipan}”
          </p>
          {block.kutipanSumber && (
            <cite className="mt-2 block text-sm not-italic text-muted-foreground">
              — {block.kutipanSumber}
            </cite>
          )}
        </blockquote>
      );
    default:
      return null; // eventData ditampilkan di kotak info
  }
}

export default function ArticleDetail() {
  const { slug } = useParams();
  const prevLoc = usePrevLoc();
  const navigate = useNavigate();
  const user = useAuthStore((s) => s.user);
  const [artikel, setArtikel] = useState<Artikel | null>(null);
  const [related, setRelated] = useState<Related[] | []>([]);
  const [loading, setLoading] = useState(true);
  const [copied, setCopied] = useState(false);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    if (!slug) return;
    let cancelled = false;
    setLoading(true);
    getArticle(slug)
      .then((data) => {
        if (cancelled) return;
        setArtikel(data.this);
        console.log(data)
        setRelated(data.related);
      })
      .catch(() => !cancelled && setArtikel(null))
      .finally(() => !cancelled && setLoading(false));
    return () => {
      cancelled = true;
    };
  }, [slug]);

  if (!slug) return <Navigate to={prevLoc?.pathname || "/berita"} replace />;
  if (loading) return <p className="p-6">Memuat...</p>;
  if (!artikel) return <p className="p-6">Artikel tidak ditemukan.</p>;

  const handleDelete = async (slug: string) => {
    if (!confirm("Hapus artikel ini?")) return;
    setDeleting(true);
    try {
      await deleteArticle(slug);
      toast.success("Artikel berhasil dihapus");
      navigate("/berita", { replace: true });
    } catch (err) {
      toast.error("Gagal menghapus artikel", getErrorDetail(err));
      setDeleting(false);
    }
  };

  const events = artikel.konten.filter((b): b is EventBlock => b.type === "eventData");
  const body = artikel.konten.filter((b) => b.type !== "eventData");

  const shareUrl = window.location.href;
  const shareText = encodeURIComponent(artikel.judul);
  const shareLinks = [
    {
      label: "WhatsApp",
      href: `https://wa.me/?text=${shareText}%20${encodeURIComponent(shareUrl)}`,
      icon: (
        <svg
          viewBox="0 0 24 24"
          fill="currentColor"
          className="h-4 w-4"
          aria-hidden="true"
        >
          <path d="M12.04 2C6.58 2 2.13 6.45 2.13 11.91C2.13 13.66 2.59 15.36 3.45 16.86L2.05 22L7.3 20.62C8.75 21.41 10.38 21.83 12.04 21.83C17.5 21.83 21.95 17.38 21.95 11.92C21.95 9.27 20.92 6.78 19.05 4.91C17.18 3.03 14.69 2 12.04 2M12.05 3.67C14.25 3.67 16.31 4.53 17.87 6.09C19.42 7.65 20.28 9.72 20.28 11.92C20.28 16.46 16.58 20.15 12.04 20.15C10.56 20.15 9.11 19.76 7.85 19L7.55 18.83L4.43 19.65L5.26 16.61L5.06 16.29C4.24 15 3.8 13.47 3.8 11.91C3.81 7.37 7.5 3.67 12.05 3.67M8.53 7.33C8.37 7.33 8.1 7.39 7.87 7.64C7.65 7.89 7 8.5 7 9.71C7 10.93 7.89 12.1 8 12.27C8.14 12.44 9.76 14.94 12.25 16C12.84 16.27 13.3 16.42 13.66 16.53C14.25 16.72 14.79 16.69 15.22 16.63C15.7 16.56 16.68 16.03 16.89 15.45C17.1 14.87 17.1 14.38 17.04 14.27C16.97 14.17 16.81 14.11 16.56 14C16.31 13.86 15.09 13.26 14.87 13.18C14.64 13.1 14.5 13.06 14.31 13.3C14.15 13.55 13.67 14.11 13.53 14.27C13.38 14.44 13.24 14.46 13 14.34C12.74 14.21 11.94 13.95 11 13.11C10.26 12.45 9.77 11.64 9.62 11.39C9.5 11.15 9.61 11 9.73 10.89C9.84 10.78 10 10.6 10.1 10.45C10.23 10.31 10.27 10.2 10.35 10.04C10.43 9.87 10.39 9.73 10.33 9.61C10.27 9.5 9.77 8.26 9.56 7.77C9.36 7.29 9.16 7.35 9 7.34C8.86 7.34 8.7 7.33 8.53 7.33Z" />
        </svg>
      ),
    },
    {
      label: "X",
      href: `https://twitter.com/intent/tweet?text=${shareText}&url=${encodeURIComponent(shareUrl)}`,
      icon: (
        <svg
          viewBox="0 0 24 24"
          fill="currentColor"
          className="h-4 w-4"
          aria-hidden="true"
        >
          <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
        </svg>
      ),
    },
  ];

  const copyLink = async () => {
    await navigator.clipboard.writeText(shareUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="bg-background text-foreground">
      <main className="mx-auto max-w-3xl px-6 py-10">
        {/* Breadcrumb */}
        <p className="text-xs text-muted-foreground">
          <Link to="/berita" className="hover:text-primary">
            Berita
          </Link>
          {artikel.category && (
            <>
              <span className="mx-1.5">/</span>
              <span className="text-foreground">{artikel.category}</span>
            </>
          )}
        </p>

        {/* Kepala artikel */}
        <div className="mt-4">
          {artikel.category && (
            <span className="inline-block rounded-full bg-accent px-3 py-1 text-xs font-semibold text-accent-foreground">
              {artikel.category}
            </span>
          )}
          <h1 className="mt-4 text-3xl font-bold leading-tight tracking-lisma text-foreground sm:text-4xl">
            {artikel.judul}
          </h1>
          <p className="mt-3 text-base leading-relaxed text-muted-foreground">
            {artikel.ringkasan}
          </p>

          <div className="mt-5 flex flex-wrap items-center gap-x-4 gap-y-1 border-y border-border py-3 text-sm text-muted-foreground">
            <span className="font-medium text-foreground">{artikel.author}</span>
            <span aria-hidden="true">·</span>
            <span>{formatLong(artikel.tanggal)}</span>
            <span aria-hidden="true">·</span>
            <span>{artikel.waktuBaca} menit baca</span>
          </div>
        </div>

        {/* Aksi admin */}
        {user && (
          <div className="mt-4 flex items-center gap-3">
            <Link
              to={`/berita/${artikel.slug}/edit`}
              className="btn-outline"
            >
              Edit
            </Link>
            <button
              type="button"
              onClick={() => handleDelete(artikel.slug)}
              disabled={deleting}
              className="rounded-lg border-2 border-destructive bg-background px-3 py-1 text-sm font-bold text-destructive transition-colors hover:bg-destructive hover:text-destructive-foreground disabled:opacity-50"
            >
              {deleting ? "Menghapus..." : "Hapus"}
            </button>
          </div>
        )}

        {/* Hero */}
        <figure className="mt-6">
          <div className="aspect-video w-full overflow-hidden rounded-xl bg-muted">
            <img
              src={artikel.image}
              alt={artikel.imgCaption || artikel.judul}
              className="h-full w-full object-cover"
            />
          </div>
          {artikel.imgCaption && (
            <figcaption className="mt-2 text-xs text-muted-foreground">
              {artikel.imgCaption}
            </figcaption>
          )}
        </figure>

        {/* Kotak info kegiatan */}
        {events.map((ev) => (
          <div
            key={ev.id}
            className="mt-6 grid grid-cols-1 gap-4 rounded-xl border border-border bg-card p-5 text-sm sm:grid-cols-3"
          >
            <div>
              <p className="text-xs uppercase text-muted-foreground">Jadwal</p>
              <p className="mt-1 font-medium text-card-foreground">{ev.waktu}</p>
            </div>
            <div>
              <p className="text-xs uppercase text-muted-foreground">Lokasi</p>
              <p className="mt-1 font-medium text-card-foreground">{ev.lokasi}</p>
            </div>
            <div>
              <p className="text-xs uppercase text-muted-foreground">Pemateri</p>
              <p className="mt-1 font-medium text-card-foreground">{ev.pemateri}</p>
            </div>
          </div>
        ))}

        {/* Isi artikel */}
        <article className="mt-8 max-w-[68ch] space-y-5 text-[15px] leading-relaxed text-foreground">
          {body.map((block) => (
            <BlockRenderer key={block.id} block={block} />
          ))}
        </article>

        {/* Bagikan */}
        <div className="mt-8 flex items-center justify-between border-t border-border pt-5">
          <p className="text-sm text-muted-foreground">Bagikan artikel ini</p>
          <div className="flex gap-2">
            {shareLinks.map(({ label, href, icon }) => (
              <a
                key={label}
                href={href}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`Share to ${label}`}
                title={`Share to ${label}`}
                className="inline-flex items-center justify-center rounded-md border border-border p-2 text-foreground transition-colors hover:bg-muted"
              >
                {icon}
              </a>
            ))}
            <button
              type="button"
              onClick={copyLink}
              className="rounded-md border border-border px-3 py-1.5 text-xs font-medium text-foreground transition-colors hover:bg-muted"
            >
              {copied ? "Tersalin!" : "Salin link"}
            </button>
          </div>
        </div>

        {/* Berita terkait */}
        {related.length > 0 && (
          <section className="mt-10">
            <h2 className="text-lg font-bold text-foreground">Berita lainnya</h2>
            <div className="mt-4 divide-y divide-border rounded-xl border border-border bg-card">
              {related.map((b) => (
                <Link
                  key={b.slug}
                  to={`/berita/${b.slug}`}
                  className="flex items-center justify-between gap-4 p-4 transition-colors hover:bg-muted"
                >
                  <p className="text-sm font-medium text-card-foreground">
                    {b.judul}
                  </p>
                  <span className="whitespace-nowrap text-xs text-muted-foreground">
                    {formatLongIso(b.tanggal)}
                  </span>
                </Link>
              ))}
            </div>
          </section>
        )}
      </main>
    </div>
  );
}