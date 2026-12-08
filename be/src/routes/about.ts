import { Elysia, t } from "elysia";
import { prisma } from "../../prisma/db"; // sesuaikan path instance PrismaClient kamu

const PENGURUS_ROLE = "pengurus";

export const aboutRoutes = new Elysia({ prefix: "/about" })
    // Daftar angkatan untuk paginasi (tahun terbaru dulu)
    .get("/generations", async () => {
        return prisma.generation.findMany({
            orderBy: { tahun: "desc" },
            select: { id: true, tahun: true, angkatan: true, kabinet: true },
        });
    })

    // Anggota satu angkatan, sudah dipisah pengurus / anggota
    .get(
        "/generations/:tahun",
        async ({ params, set }) => {
            const generation = await prisma.generation.findUnique({
                where: { tahun: params.tahun },
                select: {
                    id: true,
                    tahun: true,
                    angkatan: true,
                    kabinet: true,
                    user: {
                        orderBy: { name: "asc" },
                        select: {
                            id: true,
                            name: true,
                            image: true,
                            desc: true,
                            sosmed: true,
                            // email sengaja tidak dikirim: halaman ini publik
                            roles: { select: { role: { select: { name: true } } } },
                        },
                    },
                },
            });

            if (!generation) {
                set.status = 404;
                return { message: `Angkatan tahun ${params.tahun} tidak ditemukan` };
            }

            const members = generation.user.map((u) => {
                const roles = u.roles.map((r) => r.role.name);
                return {
                    id: u.id,
                    name: u.name,
                    image: u.image,
                    desc: u.desc,
                    // kolom Json bertipe JsonValue, pastikan hanya array yang dikirim
                    sosmed: Array.isArray(u.sosmed)
                        ? (u.sosmed as { type: string; id: string }[])
                        : [],
                    roles,
                    isPengurus: roles.some((r) => r.toLowerCase() === PENGURUS_ROLE),
                };
            });

            const pengurus = members.filter((m) => m.isPengurus);
            const anggota = members.filter((m) => !m.isPengurus);

            return {
                generation: {
                    id: generation.id,
                    tahun: generation.tahun,
                    angkatan: generation.angkatan,
                    kabinet: generation.kabinet,
                },
                pengurus,
                anggota,
            };
        },
        { params: t.Object({ tahun: t.Numeric() }) }
    );