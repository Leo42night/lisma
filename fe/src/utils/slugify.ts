// untuk judul → slug lengkap
export function slugify(s: string) {
    return s
        .toLowerCase()
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-+|-+$/g, "");
}

// untuk saat mengetik: tidak memotong "-" di ujung supaya masih bisa mengetik tanda hubung
export const cleanSlugInput = (s: string) =>
    s.toLowerCase().replace(/[^a-z0-9-]+/g, "-").replace(/-{2,}/g, "-");