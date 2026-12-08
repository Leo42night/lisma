import { useEffect, useRef, useState } from "react";
import { BACKEND_URL } from "../constants";

type Generation = { id: number; tahun: number; angkatan: string; kabinet: string };
type Sosmed = { type: string; id: string };
type Member = {
    id: number;
    name: string;
    image: string | null;
    desc: string | null;
    sosmed: Sosmed[];
    roles: string[];
    isPengurus: boolean;
};
type GenerationDetail = { generation: Generation; pengurus: Member[]; anggota: Member[] };
type Tab = "pengurus" | "anggota";

function initials(name: string) {
    return name
        .split(" ")
        .filter(Boolean)
        .slice(0, 2)
        .map((w) => w[0].toUpperCase())
        .join("");
}

// Tambahkan platform lain di sini; `base` + handle = URL profil
const PLATFORMS: Record<string, { label: string; base: string }> = {
    ig: { label: "Instagram", base: "https://instagram.com/" },
    fb: { label: "Facebook", base: "https://facebook.com/" },
    x: { label: "X", base: "https://x.com/" },
    tiktok: { label: "TikTok", base: "https://tiktok.com/@" },
    yt: { label: "YouTube", base: "https://youtube.com/@" },
    linkedin: { label: "LinkedIn", base: "https://linkedin.com/in/" },
    github: { label: "GitHub", base: "https://github.com/" },
};

function sosmedLink({ type, id }: Sosmed) {
    const platform = PLATFORMS[type.toLowerCase()];
    const handle = id.trim().replace(/^@/, "");
    // Hanya izinkan http(s) agar data tidak bisa menyisipkan javascript: URL
    const url = /^https?:\/\//i.test(handle)
        ? handle
        : platform
            ? platform.base + encodeURIComponent(handle)
            : null;
    return { label: platform?.label ?? type, handle, url };
}

function Avatar({ member, size }: { member: Member; size: string }) {
    return member.image ? (
        <img
            src={member.image}
            alt=""
            referrerPolicy="no-referrer" // foto akun Google sering gagal tanpa ini
            className={`${size} shrink-0 rounded-full object-cover`}
        />
    ) : (
        <div
            className={`${size} grid shrink-0 place-items-center rounded-full bg-muted font-semibold text-muted-foreground`}
        >
            {initials(member.name)}
        </div>
    );
}

// "Pengurus" sudah diwakili tab, jadi tidak ditampilkan sebagai badge
const roleBadges = (m: Member) => m.roles.filter((r) => r.toLowerCase() !== "pengurus");

function RoleBadge({ children }: { children: string }) {
    return (
        <span className="rounded bg-secondary px-2 py-0.5 text-xs text-secondary-foreground">
            {children}
        </span>
    );
}

function MemberCard({ member, onOpen }: { member: Member; onOpen: () => void }) {
    const badges = roleBadges(member);

    return (
        <li>
            <button
                onClick={onOpen}
                className="flex w-full items-center gap-4 rounded-lg border border-border bg-card p-4 text-left text-card-foreground transition hover:border-primary/60 hover:shadow-sm focus-visible:outline-2 focus-visible:outline-ring"
            >
                <Avatar member={member} size="size-14" />
                <div className="min-w-0">
                    <p className="truncate font-medium text-foreground">{member.name}</p>
                    {badges.length > 0 && (
                        <div className="mt-1 flex flex-wrap gap-1">
                            {badges.map((r) => (
                                <RoleBadge key={r}>{r}</RoleBadge>
                            ))}
                        </div>
                    )}
                </div>
            </button>
        </li>
    );
}

function MemberModal({ member, onClose }: { member: Member | null; onClose: () => void }) {
    const ref = useRef<HTMLDialogElement>(null);

    // <dialog> bawaan browser: Esc menutup, fokus terkunci, ada ::backdrop
    useEffect(() => {
        const dialog = ref.current;
        if (!dialog) return;
        if (member && !dialog.open) dialog.showModal();
        if (!member && dialog.open) dialog.close();
    }, [member]);

    const badges = member ? roleBadges(member) : [];
    const links = member ? member.sosmed.map(sosmedLink) : [];

    return (
        <dialog
            ref={ref}
            onClose={onClose}
            // klik di area backdrop (di luar kotak konten) menutup popup
            onClick={(e) => e.target === ref.current && onClose()}
            // warna eksplisit: bawaan <dialog> memakai Canvas/CanvasText browser
            className="m-auto w-[min(28rem,calc(100%-2rem))] rounded-xl border border-border bg-popover p-0 text-popover-foreground shadow-xl backdrop:bg-black/60"
        >
            {member && (
                <div className="p-6">
                    <div className="flex items-start gap-4">
                        <Avatar member={member} size="size-20" />
                        <div className="min-w-0 flex-1">
                            <h3 className="text-lg font-semibold text-foreground">{member.name}</h3>
                            {badges.length > 0 && (
                                <div className="mt-1 flex flex-wrap gap-1">
                                    {badges.map((r) => (
                                        <RoleBadge key={r}>{r}</RoleBadge>
                                    ))}
                                </div>
                            )}
                        </div>
                        <button
                            onClick={onClose}
                            aria-label="Tutup"
                            className="-mr-2 -mt-2 rounded p-2 text-muted-foreground hover:bg-muted hover:text-foreground focus-visible:outline-2 focus-visible:outline-ring"
                        >
                            ✕
                        </button>
                    </div>

                    {member.desc ? (
                        <p className="mt-5 whitespace-pre-line text-popover-foreground">{member.desc}</p>
                    ) : (
                        <p className="mt-5 italic text-muted-foreground">Belum ada keterangan.</p>
                    )}

                    {links.length > 0 && (
                        <div className="mt-5">
                            <h4 className="text-sm font-medium text-muted-foreground">Sosial media</h4>
                            <ul className="mt-2 space-y-1.5">
                                {links.map((l, i) => (
                                    <li key={i} className="flex items-baseline gap-2 text-sm">
                                        <span className="w-20 shrink-0 text-muted-foreground">{l.label}</span>
                                        {l.url ? (
                                            <a
                                                href={l.url}
                                                target="_blank"
                                                rel="noopener noreferrer"
                                                className="truncate text-primary underline underline-offset-2 hover:text-primary/80"
                                            >
                                                {l.handle}
                                            </a>
                                        ) : (
                                            <span className="truncate text-foreground">{l.handle}</span>
                                        )}
                                    </li>
                                ))}
                            </ul>
                        </div>
                    )}
                </div>
            )}
        </dialog>
    );
}

export default function AboutPage() {
    const [generations, setGenerations] = useState<Generation[]>([]);
    const [tahun, setTahun] = useState<number | null>(null);
    const [detail, setDetail] = useState<GenerationDetail | null>(null);
    const [tab, setTab] = useState<Tab>("pengurus");
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [selected, setSelected] = useState<Member | null>(null);

    // 1. Ambil daftar angkatan, default ke tahun terbaru
    useEffect(() => {
        fetch(`${BACKEND_URL}/about/generations`)
            .then((r) => r.json())
            .then((data: Generation[]) => {
                setGenerations(data);
                if (data.length) setTahun(data[0].tahun);
                else setLoading(false);
            })
            .catch(() => {
                setError("Gagal memuat daftar angkatan.");
                setLoading(false);
            });
    }, []);

    // 2. Ambil anggota tiap kali tahun berganti
    useEffect(() => {
        if (tahun === null) return;
        const controller = new AbortController();
        setLoading(true);
        setError(null);

        fetch(`${BACKEND_URL}/about/generations/${tahun}`, { signal: controller.signal })
            .then((r) => {
                if (!r.ok) throw new Error();
                return r.json();
            })
            .then((data: GenerationDetail) => {
                setDetail(data);
                setTab("pengurus");
                setLoading(false);
            })
            .catch((e) => {
                if (e.name === "AbortError") return;
                setError("Gagal memuat data anggota.");
                setLoading(false);
            });

        return () => controller.abort();
    }, [tahun]);

    const index = generations.findIndex((g) => g.tahun === tahun);
    const prev = index >= 0 ? generations[index + 1] : undefined; // lebih lama
    const next = index > 0 ? generations[index - 1] : undefined; // lebih baru
    const members = detail ? detail[tab] : [];

    return (
        <main className="mx-auto max-w-4xl px-4 py-10 text-foreground">
            <h1 className="text-3xl font-bold text-foreground">Tentang kami</h1>

            {/* Paginasi per tahun */}
            <nav aria-label="Pilih angkatan" className="mt-6 flex flex-wrap items-center gap-2">
                <button
                    onClick={() => prev && setTahun(prev.tahun)}
                    disabled={!prev}
                    className="rounded border border-border px-3 py-1.5 text-sm text-foreground hover:bg-muted disabled:opacity-40 disabled:hover:bg-transparent"
                >
                    Sebelumnya
                </button>
                {generations.map((g) => (
                    <button
                        key={g.id}
                        onClick={() => setTahun(g.tahun)}
                        aria-current={g.tahun === tahun ? "page" : undefined}
                        className={`rounded px-3 py-1.5 text-sm ${g.tahun === tahun
                            ? "bg-primary font-medium text-primary-foreground"
                            : "border border-border text-muted-foreground hover:bg-muted hover:text-foreground"
                            }`}
                    >
                        {g.tahun}
                    </button>
                ))}
                <button
                    onClick={() => next && setTahun(next.tahun)}
                    disabled={!next}
                    className="rounded border border-border px-3 py-1.5 text-sm text-foreground hover:bg-muted disabled:opacity-40 disabled:hover:bg-transparent"
                >
                    Berikutnya
                </button>
            </nav>

            {detail && (
                <header className="mt-8">
                    <h2 className="text-xl font-semibold text-foreground">
                        Angkatan {detail.generation.angkatan}
                    </h2>
                    <p className="text-muted-foreground">Kabinet {detail.generation.kabinet}</p>
                </header>
            )}

            {/* Tab pengurus / anggota */}
            <div role="tablist" className="mt-6 flex gap-6 border-b border-border">
                {(["pengurus", "anggota"] as const).map((t) => (
                    <button
                        key={t}
                        role="tab"
                        aria-selected={tab === t}
                        onClick={() => setTab(t)}
                        className={`-mb-px border-b-2 pb-2 text-sm font-medium capitalize ${tab === t
                            ? "border-primary text-foreground"
                            : "border-transparent text-muted-foreground hover:text-foreground"
                            }`}
                    >
                        {t}
                        {detail && <span className="ml-1.5 text-muted-foreground">{detail[t].length}</span>}
                    </button>
                ))}
            </div>

            <section role="tabpanel" className="mt-6">
                {loading && <p className="text-muted-foreground">Memuat…</p>}
                {error && <p className="text-destructive">{error}</p>}
                {!loading && !error && members.length === 0 && (
                    <p className="text-muted-foreground">Belum ada {tab} yang terdaftar di angkatan ini.</p>
                )}
                {!loading && !error && members.length > 0 && (
                    <ul className="grid gap-3 sm:grid-cols-2">
                        {members.map((m) => (
                            <MemberCard key={m.id} member={m} onOpen={() => setSelected(m)} />
                        ))}
                    </ul>
                )}
            </section>

            <MemberModal member={selected} onClose={() => setSelected(null)} />
        </main>
    );
}