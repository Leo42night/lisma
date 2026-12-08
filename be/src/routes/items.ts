import { Elysia, t } from "elysia";
import { prisma } from "../../prisma/db"; // sesuaikan dengan lokasi PrismaClient-mu
// import { adminGuard } from "../middleware/admin"; // pakai guard admin yang sama dengan modul berita

const DEFAULT_LIMIT = 12;
const MAX_LIMIT = 50;

// "pcs" / kosong disimpan sebagai null
const normalizeSatuan = (s?: string | null) =>
    s && s.trim() && s !== "pcs" ? s.trim() : null;

// link foto: kosong -> null (tanpa foto), selain itu harus URL http(s)
const normalizeImage = (s?: string | null) => (s && s.trim() ? s.trim() : null);

// kategori kosong -> null (tanpa kategori)
const normalizeCategory = (s?: string | null) => (s && s.trim() ? s.trim() : null);

const imageSchema = t.Optional(
    t.Union([t.String({ pattern: "^(https?://\\S+)?$" }), t.Null()])
);

export const itemRoutes = new Elysia({ prefix: "/items" })
    // .use(adminGuard)

    // GET /sekre/items?search=&category=&page=1&limit=12
    .get(
        "/",
        async ({ query }) => {
            const page = query.page ?? 1;
            const limit = query.limit ?? DEFAULT_LIMIT;

            const where = {
                ...(query.search ? { name: { contains: query.search } } : {}),
                ...(query.category ? { category: query.category } : {}),
            };

            const [data, total] = await prisma.$transaction([
                prisma.item.findMany({
                    where,
                    orderBy: [{ name: "asc" }, { id: "asc" }],
                    skip: (page - 1) * limit,
                    take: limit,
                }),
                prisma.item.count({ where }),
            ]);

            return {
                data,
                meta: {
                    page,
                    limit,
                    total,
                    totalPages: Math.max(1, Math.ceil(total / limit)),
                },
            };
        },
        {
            query: t.Object({
                search: t.Optional(t.String()),
                category: t.Optional(t.Nullable(t.String())),
                page: t.Optional(t.Numeric({ minimum: 1 })),
                limit: t.Optional(t.Numeric({ minimum: 1, maximum: MAX_LIMIT })),
            }),
        }
    )

    // daftar kategori yang sedang dipakai, untuk filter & saran di form
    .get("/categories", async () => {
        const rows = await prisma.item.findMany({
            where: { category: { not: null } },
            distinct: ["category"],
            select: { category: true },
            orderBy: { category: "asc" },
        });
        return rows.map((r) => r.category as string);
    })

    .get(
        "/:id",
        async ({ params, set }) => {
            const item = await prisma.item.findUnique({ where: { id: params.id } });
            if (!item) {
                set.status = 404;
                return { message: "Item tidak ditemukan" };
            }
            return item;
        },
        { params: t.Object({ id: t.Numeric() }) }
    )

    .post(
        "/",
        ({ body }) =>
            prisma.item.create({
                data: {
                    name: body.name.trim(),
                    category: normalizeCategory(body.category),
                    image: normalizeImage(body.image),
                    qty: body.qty ?? 1,
                    satuan: normalizeSatuan(body.satuan),
                },
            }),
        {
            body: t.Object({
                name: t.String({ minLength: 1 }),
                category: t.Optional(t.Nullable(t.String())),
                image: imageSchema,
                qty: t.Optional(t.Integer({ minimum: 0 })),
                satuan: t.Optional(t.Nullable(t.String())),
            }),
        }
    )

    .patch(
        "/:id",
        async ({ params, body, set }) => {
            const existing = await prisma.item.findUnique({
                where: { id: params.id },
            });
            if (!existing) {
                set.status = 404;
                return { message: "Item tidak ditemukan" };
            }

            // field yang tidak dikirim tidak diubah; image/satuan kosong -> null
            return prisma.item.update({
                where: { id: params.id },
                data: {
                    name: body.name?.trim(),
                    category: body.category !== undefined ? normalizeCategory(body.category) : undefined,
                    qty: body.qty,
                    image: body.image !== undefined ? normalizeImage(body.image) : undefined,
                    satuan: body.satuan !== undefined ? normalizeSatuan(body.satuan) : undefined,
                },
            });
        },
        {
            params: t.Object({ id: t.Numeric() }),
            body: t.Object({
                name: t.Optional(t.String({ minLength: 1 })),
                category: t.Optional(t.Nullable(t.String())),
                image: imageSchema,
                qty: t.Optional(t.Integer({ minimum: 0 })),
                satuan: t.Optional(t.Nullable(t.String())),
            }),
        }
    )

    .delete(
        "/:id",
        async ({ params, set }) => {
            const existing = await prisma.item.findUnique({
                where: { id: params.id },
            });
            if (!existing) {
                set.status = 404;
                return { message: "Item tidak ditemukan" };
            }
            await prisma.item.delete({ where: { id: params.id } });
            return { message: "Item dihapus" };
        },
        { params: t.Object({ id: t.Numeric() }) }
    );