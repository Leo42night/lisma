// untuk halaman about
import { fakerID_ID as faker } from "@faker-js/faker";
faker.seed(2026); // hasil seed selalu sama setiap dijalankan

// ---------- Data dasar ----------

export const generationsData = [
    // TODO: 2024 hanya placeholder untuk memenuhi 3 tahun, ganti dengan nama asli
    { tahun: 2024, angkatan: "Alpha", kabinet: "Kabinet Contoh" },
    { tahun: 2025, angkatan: "Quasar", kabinet: "Nawasena Aksantara" },
    { tahun: 2026, angkatan: "B", kabinet: "Kabinet Nalar Nusantara" },
];

const DEPARTEMEN = [
    { slug: "kompres", nama: "Kompetisi dan Prestasi", staf: 3 },
    { slug: "penalaran", nama: "Penalaran", staf: 4 },
    { slug: "psda", nama: "Pemberdayaan Sumber Daya Anggota", staf: 3 },
    { slug: "kominfo", nama: "Komunikasi dan Informasi", staf: 4 },
    { slug: "kesek", nama: "Kesekretariatan", staf: 3 },
    { slug: "ekraf", nama: "Ekonomi Kreatif", staf: 3 },
] as const;
// 4 BPH + 6 kadiv + 20 staf = 30 pengurus

const BPH = ["ketum", "waketum", "sekum", "bendum"] as const;

export const rolesData = [
    // hak akses web
    "admin",
    // status
    "pengurus",
    // divisi
    "bph",
    ...DEPARTEMEN.map((d) => d.slug),
    // jabatan
    ...BPH,
    "kadiv",
    // tugas khusus
    "kunci-sekre",
].map((name) => ({ name }));

const ANGGOTA_PER_TAHUN = 30;
const EMAIL_DOMAIN = "student.untan.ac.id";

// Akun asli, menggantikan salah satu slot staf Kominfo di tahun 2026
const LEO = {
    tahun: 2026,
    name: "Leo Prangs Tobing",
    email: "h1101221016@student.untan.ac.id",
};

// ---------- Builder ----------

type SeedUser = {
    name: string;
    email: string;
    tahun: number;
    roles: string[];
    desc: string;
    sosmed: { type: string; id: string }[];
};

// Contoh data profil; sebagian user sengaja tanpa sosmed supaya kasus kosong ikut teruji
function fakeProfile(name: string) {
    const handle = slugify(name).slice(0, 14);
    const pool = [
        { type: "ig", id: handle },
        { type: "fb", id: `${handle}.official` },
        { type: "linkedin", id: `${handle}-untan` },
        { type: "github", id: handle },
    ];
    return {
        desc: faker.lorem.sentence({ min: 8, max: 16 }),
        sosmed: faker.helpers.arrayElements(pool, { min: 0, max: 3 }),
    };
}

function slugify(s: string) {
    return s.toLowerCase().replace(/[^a-z]/g, "");
}

function buildUsers(tahun: number): SeedUser[] {
    const users: SeedUser[] = [];
    let n = 0;

    const add = (jabatan: string[], divisi: string, kadiv = false) => {
        n++;
        const name = faker.person.fullName();
        const roles = new Set<string>(["pengurus", divisi, ...jabatan]);

        // Aturan hak akses
        if (kadiv || divisi === "kominfo") roles.add("admin");
        if (
            jabatan.includes("ketum") ||
            jabatan.includes("waketum") ||
            (kadiv && divisi === "kesek")
        ) {
            roles.add("kunci-sekre");
        }

        users.push({
            name,
            email: `${slugify(name)}${n}.${tahun}@${EMAIL_DOMAIN}`,
            tahun,
            roles: [...roles],
            ...fakeProfile(name),
        });
    };

    for (const j of BPH) add([j], "bph");

    for (const d of DEPARTEMEN) {
        add(["kadiv"], d.slug, true);
        for (let i = 0; i < d.staf; i++) add([], d.slug);
    }

    // Anggota biasa: tanpa role, otomatis masuk tab "anggota"
    for (let i = 1; i <= ANGGOTA_PER_TAHUN; i++) {
        const name = faker.person.fullName();
        users.push({
            name,
            email: `${slugify(name)}a${i}.${tahun}@${EMAIL_DOMAIN}`,
            tahun,
            roles: [],
            ...fakeProfile(name),
        });
    }

    return users;
}

export function buildAllUsers(): SeedUser[] {
    const all = generationsData.flatMap((g) => buildUsers(g.tahun));

    // Pasang akun asli ke slot staf Kominfo pertama di tahun terkait
    const slot = all.find(
        (u) =>
            u.tahun === LEO.tahun &&
            u.roles.includes("kominfo") &&
            !u.roles.includes("kadiv")
    );
    if (slot) {
        slot.name = LEO.name;
        slot.email = LEO.email;
    }
    return all;
}