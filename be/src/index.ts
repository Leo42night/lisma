import { Elysia, t } from "elysia";
import jwt from "@elysiajs/jwt";
import { cors } from "@elysiajs/cors";
import { cookie } from "@elysiajs/cookie";
import { articleRoutes } from "./routes/articles";
import { prisma } from "../prisma/db"; // turso LibSQL.
import { aboutRoutes } from "./routes/about";
import { itemRoutes } from "./routes/items";

interface ApiResponse<T> {
    data: T;
    message?: string;
}

const app = new Elysia()
    .use(cookie()) // agar token google valid ???
    .use(cors({
        origin: [process.env.FRONTEND_URL || "http://localhost:5173"],
        credentials: true
    }))
    .use(
        jwt({
            name: "jwt",
            secret: process.env.JWT_SECRET || "mysecret",
            exp: "1d",
        })
    )
    .use(articleRoutes)
    .use(aboutRoutes)
    .use(itemRoutes)
    .get("/", async (): Promise<ApiResponse<any>> => {
        const start = Date.now(); // 1. Mulai hitung waktu

        let dbStatus = "ok";
        let dbMessage = "connected";

        try {
            // 2. Cek koneksi database dengan query paling ringan ($queryRaw)
            await prisma.$queryRaw`SELECT 1`;
        } catch (error) {
            dbStatus = "error";
            dbMessage = error instanceof Error ? error.message : "database connection failed";
        }

        const responseTime = `${Date.now() - start}ms`; // 3. Hitung total durasi

        return {
            data: {
                version: "v2.2",
                status: dbStatus === "ok" ? "ok" : "degraded",
                database: {
                    status: dbStatus,
                    message: dbMessage
                },
                uptime: process.uptime(), // Bonus: durasi server berjalan
                responseTime: responseTime
            },
            message: dbStatus === "ok" ? "server and database are running" : "database issue detected",
        };
    })
    .post(
        "/auth/google",
        async ({ body, jwt, status }) => {
            const { accessToken } = body;

            // 1. Validasi token (audience) dan ambil profil user secara paralel
            const [tokenInfoRes, userInfoRes] = await Promise.all([
                fetch(
                    `https://oauth2.googleapis.com/tokeninfo?access_token=${encodeURIComponent(accessToken)}`
                ),
                fetch("https://www.googleapis.com/oauth2/v3/userinfo", {
                    headers: { Authorization: `Bearer ${accessToken}` },
                }),
            ]);

            if (!tokenInfoRes.ok || !userInfoRes.ok) {
                return status(401, { error: "Invalid token" });
            }

            const [tokenInfo, googleUser] = (await Promise.all([
                tokenInfoRes.json(),
                userInfoRes.json(),
            ])) as [
                    { aud?: string },
                    { email?: string; email_verified?: boolean },
                ];

            if (tokenInfo.aud !== process.env.GOOGLE_CLIENT_ID) {
                return status(401, { error: "Invalid token" });
            }

            if (!googleUser.email || !googleUser.email_verified) {
                return status(401, { error: "Email not verified" });
            }

            // 2. Cek user dan relasi roles di database
            const dbUser = await prisma.user.findUnique({
                where: { email: googleUser.email },
                include: {
                    roles: {
                        select: {
                            role: {
                                select: { name: true },
                            },
                        },
                    },
                },
            });

            if (!dbUser) {
                return status(403, { error: "Forbidden", email: googleUser.email });
            }

            // 3. Ekstrak daftar role dan cek akses admin
            const userRoles = dbUser.roles.map((item) => item.role.name);
            const isAdmin = userRoles.some((role) => role.toLowerCase() === "admin");

            if (!isAdmin) {
                return status(403, { error: "Forbidden: Admin access required" });
            }

            // 4. Sign JWT dan kembalikan payload sukses (200 OK)
            const token = await jwt.sign({
                id: dbUser.id,
                email: dbUser.email,
                roles: userRoles,
                isAdmin,
            });

            return {
                token,
                user: { id: dbUser.id, roles: userRoles, isAdmin },
            };
        },
        {
            body: t.Object({ accessToken: t.String() }),
        }
    )
    .listen(3000);

export type App = typeof app

console.log(`🦊 Run: http://${app.server?.hostname}:${app.server?.port}`);