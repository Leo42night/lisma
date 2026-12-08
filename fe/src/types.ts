// Setiap blok konten artikel adalah salah satu tipe berikut.
// "id" dipakai sebagai React key & untuk operasi edit/hapus/reorder.

export type ContentBlock =
    | { id: string; type: "paragraf"; teks: string }
    | { id: string; type: "subheading"; teks: string }
    | { id: string; type: "gambar"; url: string; caption?: string }
    | { id: string; type: "kutipan"; kutipan: string; kutipanSumber: string }
    | {
        id: string;
        type: "eventData";
        lokasi: string;
        waktu: string;
        pemateri: string;
    };

export interface Artikel {
    user: { id: number, name: string };
    category?: string | null;
    author?: string | null;
    slug: string;
    judul: string;
    image: string;
    imgCaption?: string | null;
    ringkasan: string;
    tanggal: Date; // ISO date string
    waktuBaca: number; // menit
    konten: ContentBlock[];
    createdAt?: string;
    updatedAt?: string;
}

export interface Related {
    judul: string,
    slug: string,
    tanggal: string
};

export interface ArtikelInput {
    userId: number;
    categoryName?: string;
    authorName?: string;
    slug: string;
    judul: string;
    image: string;
    imgCaption?: string;
    ringkasan: string;
    tanggal: Date; // ISO date string
    waktuBaca: number; // menit
    konten: ContentBlock[];
};
