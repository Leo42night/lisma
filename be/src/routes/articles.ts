import { Elysia, t } from "elysia";
import { randomUUID } from "crypto";
import { prisma } from "../../prisma/db";
import type { Prisma } from "../generated/prisma/client";

// Skema validasi untuk satu blok konten (union berdasarkan "type")
const contentBlockSchema = t.Union([
    t.Object({
        id: t.String(),
        type: t.Literal("paragraf"),
        teks: t.String(),
    }),
    t.Object({
        id: t.String(),
        type: t.Literal("subheading"),
        teks: t.String(),
    }),
    t.Object({
        id: t.String(),
        type: t.Literal("gambar"),
        url: t.String(),
        caption: t.Optional(t.String()),
    }),
    t.Object({
        id: t.String(),
        type: t.Literal("kutipan"),
        kutipan: t.String(),
        kutipanSumber: t.String(),
    }),
    t.Object({
        id: t.String(),
        type: t.Literal("eventData"),
        lokasi: t.String(),
        waktu: t.String(),
        pemateri: t.String(),
    }),
]);

const articleBody = t.Object({
    userId: t.Number(),
    authorName: t.Optional(t.String()), // unique to search id
    categoryName: t.Optional(t.String()), // unique to search id
    slug: t.String({ minLength: 1, pattern: "^(?!new$)[a-z0-9]+(?:-[a-z0-9]+)*$" }),
    judul: t.String({ minLength: 1 }),
    ringkasan: t.String({ minLength: 1 }),
    image: t.String({ minLength: 1 }),
    imgCaption: t.Optional(t.String({ minLength: 1 })),
    tanggal: t.Date(), // ISO date string, mis. "2026-09-27"
    waktuBaca: t.Number({ minimum: 1 }),
    konten: t.Array(contentBlockSchema)
});

const prismaCode = (e: unknown) => (e as { code?: string })?.code;

// Prisma menyimpan konten sebagai string JSON; helper ini
// mem-parse-nya kembali jadi array sebelum dikirim ke client.

type kontenType = {
    id: string,
    type: "paragraf" | "subheading" | "eventData" | "gambar" | "kutipan"
}

interface BodyDB {
    userId: number;
    authorId?: number;
    categoryId?: number;
    slug: string;
    judul: string;
    ringkasan: string;
    image: string;
    imgCaption?: string;
    tanggal: Date;
    waktuBaca: number;
}

function setupData(body: BodyDB, konten: kontenType[]) {
    return {
        userId: body.userId,
        ...(body.authorId && { authorId: body.authorId }),
        ...(body.categoryId && { categoryId: body.categoryId }),
        slug: body.slug,
        judul: body.judul,
        ringkasan: body.ringkasan,
        image: body.image,
        ...(body.imgCaption && { imgCaption: body.imgCaption }),
        tanggal: body.tanggal,
        waktuBaca: body.waktuBaca,
        konten: JSON.stringify(konten),
    }
}

async function upsertUniqueData({ categoryName, authorName }: { categoryName?: string; authorName?: string }) {
    const cleanCategory = categoryName?.trim();
    const cleanAuthor = authorName?.trim();

    const processCategory = async () => {
        if (!cleanCategory) return { id: undefined, isNew: false };

        const existing = await prisma.category.findUnique({
            where: { name: cleanCategory },
            select: { id: true },
        });

        if (existing) {
            return { id: existing.id, isNew: false };
        }

        const created = await prisma.category.create({
            data: { name: cleanCategory },
            select: { id: true },
        });

        return { id: created.id, isNew: true };
    };

    const processAuthor = async () => {
        if (!cleanAuthor) return { id: undefined, isNew: false };

        const existing = await prisma.author.findUnique({
            where: { name: cleanAuthor },
            select: { id: true },
        });

        if (existing) {
            return { id: existing.id, isNew: false };
        }

        const created = await prisma.author.create({
            data: { name: cleanAuthor },
            select: { id: true },
        });

        return { id: created.id, isNew: true };
    };

    const [category, author] = await Promise.all([
        processCategory(),
        processAuthor(),
    ]);

    return {
        categoryId: category.id,
        authorId: author.id,
        isNewCategory: category.isNew,
        isNewAuthor: author.isNew,
    };
}

function errorDetail(e: unknown) {
    const msg = e instanceof Error ? e.message : String(e);
    // pesan Prisma panjang & memuat query; ambil baris terakhir saja
    const last = msg.split("\n").map((l) => l.trim()).filter(Boolean).pop() ?? msg;
    const code = prismaCode(e);
    return code ? `[${code}] ${last}` : last;
}

export const articleRoutes = new Elysia({ prefix: "/articles" })
    .get("/filters", async () => {
        const [categories, range] = await Promise.all([
            prisma.category.findMany({ select: { name: true }, orderBy: { name: 'asc' } }),
            prisma.article.aggregate({ _min: { tanggal: true }, _max: { tanggal: true } }),
        ])

        const years: string[] = []
        if (range._min.tanggal && range._max.tanggal) {
            for (let y = range._max.tanggal.getUTCFullYear(); y >= range._min.tanggal.getUTCFullYear(); y--) {
                years.push(String(y))
            }
        }

        return { categories: categories.map((c) => c.name), years }
    })
    .get("/", async ({ query }) => {
        const page = query.page ?? 1
        const limit = query.limit ?? 10
        const skip = (page - 1) * limit
        const { kategori, urut, tahun, dari, sampai, q } = query

        const tanggal: { gte?: Date; lt?: Date; lte?: Date } = {}
        if (tahun) {
            tanggal.gte = new Date(`${tahun}-01-01T00:00:00.000Z`)
            tanggal.lt = new Date(`${Number(tahun) + 1}-01-01T00:00:00.000Z`)
        }
        if (dari) tanggal.gte = new Date(`${dari}T00:00:00.000Z`)
        if (sampai) tanggal.lte = new Date(`${sampai}T23:59:59.999Z`)

        const keyword = q?.trim()
        // const match = { contains: keyword, mode: 'insensitive' as const } // hapus `mode` jika MySQL/SQLite
        const match = { contains: keyword }
        // SQLite tidak mendukung string_contains
        let contentIds: number[] = []
        if (keyword) {
            const rows = await prisma.$queryRaw<{ id: number }[]>`
                SELECT id FROM articles
                WHERE konten::text ILIKE ${'%' + keyword + '%'}
            `
            contentIds = rows.map(r => r.id)
        }

        const where: Prisma.ArticleWhereInput = {
            ...(kategori && { category: { name: kategori } }),
            ...(Object.keys(tanggal).length > 0 && { tanggal }),
            ...(keyword && {
                OR: [
                    { judul: match },
                    { ringkasan: match },
                    { id: { in: contentIds } },
                ],
            }),
        }

        const [articles, total] = await Promise.all([
            prisma.article.findMany({
                where,
                skip,
                take: limit,
                orderBy: { tanggal: urut === 'terlama' ? 'asc' : 'desc' },
                select: {
                    slug: true,
                    image: true,
                    imgCaption: true,
                    judul: true,
                    ringkasan: true,
                    category: { select: { name: true } },
                    tanggal: true,
                    waktuBaca: true,
                },
            }),
            prisma.article.count({ where }),
        ])

        const totalPages = Math.ceil(total / limit)

        return {
            data: articles,
            meta: {
                page,
                limit,
                total,
                totalPages,
                hasNextPage: page < totalPages,
                hasPrevPage: page > 1,
            },
        }
    }, {
        query: t.Object({
            page: t.Optional(t.Numeric({ minimum: 1, default: 1 })),
            limit: t.Optional(t.Numeric({ minimum: 1, maximum: 100, default: 10 })),
            kategori: t.Optional(t.String()),
            urut: t.Optional(t.Union([t.Literal('terbaru'), t.Literal('terlama')])),
            tahun: t.Optional(t.String({ pattern: '^\\d{4}$' })),
            dari: t.Optional(t.String({ pattern: '^\\d{4}-\\d{2}-\\d{2}$' })),
            sampai: t.Optional(t.String({ pattern: '^\\d{4}-\\d{2}-\\d{2}$' })),
            q: t.Optional(t.String({ maxLength: 100 })),
        }),
    })

    // Halaman Detail Artikel
    .get("/:slug", async ({ params, set }) => {
        const article = await prisma.article.findUnique({
            where: { slug: params.slug },
            select: {
                id: true,
                categoryId: true, // untuk query berita sekategori
                slug: true,
                judul: true,
                image: true,
                imgCaption: true,
                ringkasan: true,
                tanggal: true,
                waktuBaca: true,
                konten: true,
                createdAt: true,
                updatedAt: true,
                category: { select: { name: true } },
                user: { select: { id: true, name: true } },
                author: { select: { name: true } },
            },
        });
        if (!article) {
            set.status = 404;
            return { message: "Artikel tidak ditemukan" };
        }

        const relatedSelect = { slug: true, judul: true, tanggal: true } as const;

        const newest = await prisma.article.findMany({
            where: { slug: { not: params.slug } },
            orderBy: { tanggal: "desc" },
            take: 2,
            select: relatedSelect,
        });

        const sameCat = await prisma.article.findMany({
            where: {
                categoryId: article.categoryId,
                slug: { notIn: [article.slug, ...newest.map((n) => n.slug)] },
            },
            orderBy: { tanggal: "desc" },
            take: 1,
            select: relatedSelect,
        });

        const { category, user, author, categoryId: _c, ...rest } = article;
        return {
            this: {
                ...rest,
                user,
                category: category?.name ?? null,
                author: author?.name ?? user.name, // fallback ke akun pengunggah
            },
            related: [...newest, ...sameCat],
        };
    }, { params: t.Object({ slug: t.String() }) })
    // Halaman Edit Artikel
    .get("/:slug/edit", async ({ params, set }) => {
        const article = await prisma.article.findUnique({
            where: { slug: params.slug },
            select: {
                id: true,
                slug: true,
                judul: true,
                image: true,
                imgCaption: true,
                ringkasan: true,
                tanggal: true, // ISO date true
                waktuBaca: true, // menit
                konten: true,
                createdAt: true,
                updatedAt: true,
                category: {
                    select: {
                        name: true
                    }
                },
                user: {
                    select: {
                        id: true,
                        name: true
                    }
                },
                author: {
                    select: {
                        name: true
                    }
                }
            }
        });
        if (!article) {
            set.status = 404;
            return { message: "Artikel tidak ditemukan" };
        }

        // Daftar kategory yang tersedia
        const categories = (
            await prisma.category.findMany({
                orderBy: { name: "asc" },
                select: { name: true },
            })
        ).map((d) => d.name);
        // Daftar author (user) yang tersedia
        const authors = (await prisma.category.findMany({
            orderBy: {
                name: 'asc' // abjad
            },
            select: { name: true }
        })).map((d) => d.name);

        const { category, author, ...rest } = article;
        return {
            this: { category: category?.name, author: author?.name, ...rest },
            categories: categories,
            authors: authors,
        };
    }, { params: t.Object({ slug: t.String() }) })

    .post(
        "/",
        async ({ body, set }) => {
            const { categoryName, authorName, konten, ...rest } = body;
            try {
                const { categoryId, authorId, isNewCategory, isNewAuthor } =
                    await upsertUniqueData({ categoryName, authorName });

                const kontenWId = konten.map((block) => ({
                    ...block,
                    id: block.id || randomUUID(),
                }));

                const article = await prisma.article.create({
                    data: setupData({ ...rest, categoryId, authorId }, kontenWId),
                });
                set.status = 201;
                return { article, isNewCategory, isNewAuthor };
            } catch (e) {
                if (prismaCode(e) === "P2002") {
                    set.status = 409;
                    return { message: "Slug sudah dipakai artikel lain." };
                }
                set.status = 500;
                return { message: "Gagal menyimpan artikel.", detail: errorDetail(e) };
            }
        },
        { body: articleBody },
    )

    .put(
        "/:slug",
        async ({ params, body, set }) => {
            // userId dibuang: pembuat asli artikel tidak boleh tertimpa saat edit
            const { authorName, categoryName, konten, ...rest } = body;
            try {
                const { categoryId, authorId, isNewCategory, isNewAuthor } =
                    await upsertUniqueData({ categoryName, authorName });

                const kontenWId = konten.map((block) => ({
                    ...block,
                    id: block.id || randomUUID(),
                }));

                const article = await prisma.article.update({
                    where: { slug: params.slug },
                    data: setupData({ ...rest, categoryId, authorId }, kontenWId),
                });
                return { article, isNewCategory, isNewAuthor };
            } catch (e) {
                const code = prismaCode(e);
                if (code === "P2002") {
                    set.status = 409;
                    return { message: "Slug sudah dipakai artikel lain." };
                }
                if (code === "P2025") {
                    set.status = 404;
                    return { message: "Artikel tidak ditemukan." };
                }
                set.status = 500;
                return { message: "Gagal menyimpan artikel.", detail: errorDetail(e) };
            }
        },
        { params: t.Object({ slug: t.String() }), body: articleBody },
    )

    .delete("/:slug", async ({ params, set }) => {
        try {
            await prisma.article.delete({ where: { slug: params.slug } });
            return { message: "Artikel berhasil dihapus" };
        } catch {
            set.status = 404;
            return { message: "Artikel tidak ditemukan" };
        }
    }, { params: t.Object({ slug: t.String() }) });
