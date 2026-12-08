// satuan: null = pcs
// photo : ID foto Unsplash
export const items: {
    name: string;
    category?: string; // opsional (null di DB)
    qty: number;
    satuan: string | null; // null = pcs
    query: string;
    photo?: string; // ID foto Unsplash (opsional)
}[] = [
        // punya photo + satuan + category
        { name: "Kertas HVS A4", category: "Kertas", qty: 5, satuan: "rim", query: "printer paper ream", photo: "skQTL_S7-NE" },
        { name: "Kertas HVS F4", category: "Kertas", qty: 2, satuan: "rim", query: "white printer paper", photo: "xWkTsxTMdbo" },
        { name: "Kertas Sertifikat", category: "Kertas", qty: 50, satuan: "lembar", query: "blank certificate paper", photo: "_eoobUKLFAI" },
        { name: "Amplop Putih", category: "Kertas", qty: 40, satuan: "lembar", query: "white envelope", photo: "PKq3htZdTto" },
        { name: "Pulpen Hitam", category: "Alat Tulis", qty: 24, satuan: "pack", query: "black ballpoint pen", photo: "XYogQSkSYZ8" },

        // hanya category
        { name: "Spidol Whiteboard", category: "Alat Tulis", qty: 10, satuan: null, query: "whiteboard marker" },
        { name: "Spidol Permanen", category: "Alat Tulis", qty: 6, satuan: null, query: "permanent marker" },

        // hanya satuan
        { name: "Isi Staples", qty: 8, satuan: "box", query: "staples box" },
        { name: "Lakban Bening", qty: 4, satuan: "roll", query: "clear tape roll" },

        // hanya photo
        { name: "Gunting", qty: 3, satuan: null, query: "scissors", photo: "Fb4YeKMOeVw" },
        { name: "Penghapus Whiteboard", qty: 2, satuan: null, query: "whiteboard eraser", photo: "xxeAftHHq6E" },

        // tanpa photo, satuan, maupun category
        { name: "Stapler", qty: 2, satuan: null, query: "stapler" },
        { name: "Map Plastik", qty: 30, satuan: null, query: "plastic document folder" },
        { name: "Cutter", qty: 3, satuan: null, query: "utility knife cutter" },
    ];