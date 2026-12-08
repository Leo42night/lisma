import { useEffect, useRef, useState } from "react";
import { NavLink } from "react-router-dom";
import { Menu, X } from "lucide-react";
import DarkModeToggle from "./DarkModeToggle";
import { useUiStore } from "../stores/ui";
import { useAuthStore } from "../stores/authStore";

const NAV_LINKS = [
    { to: "/about", label: "Tentang", exact: false, isAnchor: false },
    { to: "/paper", label: "Paper", exact: false, isAnchor: false },
    { to: "/berita", label: "Berita", exact: false, isAnchor: false },
    { to: "/kalender", label: "Kalender", exact: false, isAnchor: false },
    { to: "/dokumentasi", label: "Dokumentasi", exact: false, isAnchor: false },
    { to: "/item", label: "Item", exact: false },
];

export default function Navbar() {
    const setGooglePopup = useUiStore((s) => s.setGooglePopup);
    const user = useAuthStore((s) => s.user);
    const clear = useAuthStore((s) => s.clear);
    const containerRef = useRef<HTMLDivElement>(null);
    const [open, setOpen] = useState(false);
    const [userPop, setUserPop] = useState(false);

    // Kunci scroll body saat menu mobile terbuka
    useEffect(() => {
        document.body.style.overflow = open ? "hidden" : "";
        return () => {
            document.body.style.overflow = "";
        };
    }, [open]);

    // Tutup menu otomatis saat layar melebar ke breakpoint md
    useEffect(() => {
        const mq = window.matchMedia("(min-width: 768px)");
        const handler = (e: MediaQueryListEvent) => e.matches && setOpen(false);
        mq.addEventListener("change", handler);
        return () => mq.removeEventListener("change", handler);
    }, []);

    // Tutup popup user saat klik di luar area button dan popup
    useEffect(() => {
        const handleClickOutside = (e: MouseEvent) => {
            if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
                setUserPop(false);
            }
        };

        if (userPop) {
            document.addEventListener('mousedown', handleClickOutside);
        }
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, [userPop]);

    const handleAuth = () => {
        if (user) {
            setUserPop((prev) => !prev);
        } else {
            setGooglePopup(true);
        }
    }

    const handleLogout = () => {
        clear();
        useAuthStore.persist.clearStorage(); // hapus cache di browser
        setUserPop(false);
    }

    const linkClass = ({ isActive }: { isActive: boolean }) =>
        `text-sm font-medium transition hover:text-lisma-blue ${isActive ? "border-b-2 border-lisma-blue text-lisma-blue" : ""
        }`;

    return (
        <header className="top-0 z-50 border-b border-border/70 bg-background/90 backdrop-blur-xl">
            <nav className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:h-20 sm:px-6 lg:px-8">
                {/* Logo */}
                <NavLink to="/" className="flex min-w-0 items-center gap-2.5 sm:gap-3">
                    <img
                        src="/lisma-logo.svg"
                        alt="LISMA UNTAN"
                        className="h-10 w-10 shrink-0 object-contain sm:h-14 sm:w-14"
                    />

                    <div className="md:hidden lg:inline min-w-0 leading-none">
                        <div className="truncate text-base font-extrabold tracking-lisma-tight text-lisma-navy dark:text-white max-[375px]:whitespace-normal max-[375px]:text-xs max-[375px]:leading-tight sm:mb-1 sm:text-xl">
                            <span className="max-[375px]:block max-[375px]:truncate">LISMA</span>{" "}
                            <span className="max-[375px]:block max-[375px]:truncate">UNTAN</span>
                        </div>
                        {/* Subjudul disembunyikan di layar sempit agar tidak mendesak judul */}
                        <div className="hidden text-[9px] mb-1 font-semibold tracking-lisma-wide text-lisma-blue sm:block">
                            UKM PENALARAN & PENELITIAN
                        </div>
                        <div className="hidden text-[9px] font-semibold tracking-lisma-wide text-lisma-blue sm:block">
                            UNIVERSITAS TANJUNGPURA
                        </div>
                    </div>
                </NavLink>

                {/* Nav desktop */}
                <div className="hidden items-center md:flex md:gap-3 lg:gap-8">
                    {NAV_LINKS.map((link) =>
                        link.isAnchor ? (
                            <a
                                key={link.to}
                                href={link.to}
                                className="text-sm font-medium transition hover:text-lisma-blue"
                            >
                                {link.label}
                            </a>
                        ) : (
                            <NavLink key={link.to} to={link.to} className={linkClass}>
                                {link.label}
                            </NavLink>
                        )
                    )}
                </div>

                {/* Aksi kanan */}
                <div className="flex items-center gap-1.5 sm:gap-3">
                    <DarkModeToggle />

                    <div ref={containerRef} className="relative inline-block">
                        <button
                            type="button"
                            onClick={handleAuth}
                            className="rounded-full p-2.5 hover:bg-muted"
                        >
                            {user
                                ? <img
                                    src={user.picture}
                                    alt='User avatar'
                                    referrerPolicy="no-referrer"
                                    onError={() => console.log('gambar gagal di-load')}
                                    className="size-9 rounded-full object-cover"
                                />
                                :
                                <svg
                                    xmlns="http://www.w3.org/2000/svg"
                                    viewBox="0 0 24 24"
                                    fill="none"
                                    stroke="currentColor"
                                    strokeWidth="2"
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                    className="size-6 text-gray-700"
                                >
                                    <circle cx="12" cy="8" r="5" />
                                    <path d="M20 21a8 8 0 0 0-16 0" />
                                </svg>
                            }

                            {/* User icon */}
                        </button>

                        {/* Modal Popup (di bawah & rata kanan button) */}
                        {userPop && (
                            <div className="absolute right-0 top-full z-50 mt-2 w-56 rounded-xl border border-gray-200 bg-white p-4 shadow-lg">
                                <div className="mb-3 border-b border-gray-100 pb-2">
                                    <p className="text-sm font-semibold text-gray-900">Akun Pengguna</p>
                                    <p className="text-xs text-gray-500">user@email.com</p>
                                </div>

                                <button
                                    type="button"
                                    onClick={() => handleLogout()}
                                    className="w-full text-center rounded-lg px-3 py-2 text-sm text-red-600 hover:bg-red-50"
                                >
                                    Keluar
                                </button>
                            </div>
                        )}
                    </div>

                    <button
                        type="button"
                        aria-label={open ? "Tutup menu" : "Buka menu"}
                        aria-expanded={open}
                        aria-controls="mobile-menu"
                        onClick={() => setOpen((prev) => !prev)}
                        className="rounded-full p-2.5 transition hover:bg-muted md:hidden"
                    >
                        {open ? <X size={21} /> : <Menu size={21} />}
                    </button>
                </div>
            </nav>

            {/* Panel menu mobile */}
            <div
                id="mobile-menu"
                className={`grid overflow-hidden border-t border-border/70 bg-background transition-[grid-template-rows] duration-300 ease-in-out md:hidden ${open ? "grid-rows-[1fr]" : "grid-rows-[0fr]"
                    }`}
            >
                <div className="overflow-hidden">
                    <div className="flex flex-col gap-1 px-4 py-4">
                        {NAV_LINKS.map((link) =>
                            link.isAnchor ? (
                                <a
                                    key={link.to}
                                    href={link.to}
                                    onClick={() => setOpen(false)}
                                    className="rounded-lg px-3 py-2.5 text-sm font-medium transition hover:bg-muted"
                                >
                                    {link.label}
                                </a>
                            ) : (
                                <NavLink
                                    key={link.to}
                                    to={link.to}
                                    onClick={() => setOpen(false)}
                                    className={({ isActive }) =>
                                        `rounded-lg px-3 py-2.5 text-sm font-medium transition hover:bg-muted ${isActive ? "bg-muted text-lisma-blue" : ""
                                        }`
                                    }
                                >
                                    {link.label}
                                </NavLink>
                            )
                        )}

                        <a
                            href="#gabung"
                            onClick={() => setOpen(false)}
                            className="mt-2 rounded-full bg-lisma-blue px-5 py-2.5 text-center text-sm font-semibold text-white shadow-sm transition hover:bg-lisma-blue-dark"
                        >
                            Gabung Kami
                        </a>
                    </div>
                </div>
            </div>
        </header>
    );
}