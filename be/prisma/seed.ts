import { prisma } from "./db";
import { randomUUID } from "crypto";
import { articlesData } from "./articlesData";
import { buildAllUsers, generationsData, rolesData } from "./aboutData";
import { items } from "./itemData";

// ---------------------------------------------------------------------------
// DATA
// ---------------------------------------------------------------------------
const authorsData = [
    { id: 1, name: "Tim Redaksi" },
    { id: 2, name: "Divisi Humas & Publikasi" },
    { id: 3, name: "Tim Media & Informasi" },
    { id: 4, name: "Sekretariat Organisasi" },
];

const categoriesData = [
    { id: 1, name: "Kegiatan Organisasi" },
    { id: 2, name: "Pengumuman" },
    { id: 3, name: "Prestasi" },
    { id: 4, name: "Kaderisasi" },
];

// ---------------------------------------------------------------------------
// SEEDER
// ---------------------------------------------------------------------------

async function main() {
    // --- ABOUT ---
    for (const g of generationsData) {
        await prisma.generation.upsert({
            where: { tahun: g.tahun },
            update: { angkatan: g.angkatan, kabinet: g.kabinet },
            create: g,
        });
    }

    for (const r of rolesData) {
        await prisma.role.upsert({ where: { name: r.name }, update: {}, create: r });
    }

    const users = buildAllUsers();

    for (const u of users) {
        const roles = u.roles.map((name) => ({ role: { connect: { name } } }));

        await prisma.user.upsert({
            where: { email: u.email },
            update: {
                name: u.name,
                desc: u.desc,
                sosmed: u.sosmed,
                generation: { connect: { tahun: u.tahun } },
                roles: { deleteMany: {}, create: roles }, // sinkronkan ulang role
            },
            create: {
                name: u.name,
                email: u.email,
                image: null,
                desc: u.desc,
                sosmed: u.sosmed,
                generation: { connect: { tahun: u.tahun } },
                roles: { create: roles },
            },
        });
    }

    console.log(
        `Seeded ${generationsData.length} generations, ${rolesData.length} roles, ${users.length} users`
    );

    // --- ARTICLES ---
    // 6. Category (name harus @unique)
    console.log(`Seeding ${authorsData.length} categories...`);
    const authorIdByName = new Map<string, number>();
    for (const c of authorsData) {
        const row = await prisma.author.upsert({
            where: { name: c.name },
            update: c,
            create: c,
        });
        authorIdByName.set(c.name, row.id);
    }
    console.log(`Seeding ${categoriesData.length} categories...`);
    const categoryIdByName = new Map<string, number>();
    for (const c of categoriesData) {
        const row = await prisma.category.upsert({
            where: { name: c.name },
            update: c,
            create: c,
        });
        categoryIdByName.set(c.name, row.id);
    }

    // 7. Article
    console.log(`Seeding ${articlesData.length} articles...`);
    for (const article of articlesData) {
        const { konten, ...rest } = article;

        const kontenWId = konten.map((block: any) => ({
            ...block,
            id: randomUUID(),
        }));

        await prisma.article.upsert({
            where: { slug: article.slug },
            update: { ...rest, konten: kontenWId },
            create: { ...rest, konten: kontenWId },
        });
    }

    // --- ITEMS ---
    let created = 0;

    for (const { query, photo, ...data } of items) {
        // SQLITE Reset sequence only (table should be empty to avoid ID collisions)
        await prisma.$executeRaw`DELETE FROM sqlite_sequence WHERE name = 'items';`;
        // Item tidak punya unique constraint, jadi cek lewat nama
        // supaya seeder aman dijalankan berulang kali.
        const exists = await prisma.item.findFirst({ where: { name: data.name } });
        if (exists) continue;

        const image = photo ? `https://unsplash.com/photos/${photo}/download?w=600` : null;
        await prisma.item.create({ data: { ...data, image } });
        created++;
    }

    console.log(`Seeded ${created} items, ${items.length - created} sudah ada.`);

    console.log("Seeding selesai!");
}

main()
    .catch((e) => {
        console.error("Gagal melakukan seeding:", e);
        process.exit(1);
    })
    .finally(async () => {
        await prisma.$disconnect();
    });