// 30 artikel tambahan. Pakai: const articlesData = [...articlesData, ...moreArticlesData];
// categoryId: 1 = kegiatan, 2 = prestasi, 3 = kaderisasi (sesuai data awal)

const IMAGES: string[] = [
    "https://images.unsplash.com/photo-1524178232363-1fb2b075b655?w=1200&auto=format&fit=crop",
    "https://images.unsplash.com/photo-1531482615713-2afd69097998?w=1200&auto=format&fit=crop",
    "https://images.unsplash.com/photo-1522202176988-66273c2fd55f?w=1200&auto=format&fit=crop",
    "https://images.unsplash.com/photo-1517048676732-d65bc937f952?w=1200&auto=format&fit=crop",
    "https://images.unsplash.com/photo-1519389950473-47ba0277781c?w=1200&auto=format&fit=crop",
    "https://images.unsplash.com/photo-1523240795612-9a054b0db644?w=1200&auto=format&fit=crop",
    "https://images.unsplash.com/photo-1456513080510-7bf3a84b82f8?w=1200&auto=format&fit=crop",
    "https://images.unsplash.com/photo-1434030216411-0b793f4b4173?w=1200&auto=format&fit=crop",
    "https://images.unsplash.com/photo-1553877522-43269d4ea984?w=1200&auto=format&fit=crop",
    "https://images.unsplash.com/photo-1491438590914-bc09fcaaf77a?w=1200&auto=format&fit=crop",
];

interface ArticleData {
    slug: string;
    userId: number;
    authorId: number | null;
    categoryId: number | null;
    judul: string;
    ringkasan: string;
    image: string;
    imgCaption?: string | null;
    tanggal: Date;
    waktuBaca: number;
    konten: any;
}

const articlesData1: ArticleData[] = [
    {
        slug: "workshop-penelitian-mahasiswa-merancang-riset-yang-berdampak",
        userId: 1,
        authorId: 1,
        categoryId: 1,
        judul: "Workshop Penelitian Mahasiswa: Merancang Riset yang Berdampak",
        ringkasan:
            "LISMA UNTAN mengajak mahasiswa dari berbagai program studi untuk menyusun proposal penelitian yang lebih terarah, mulai dari perumusan masalah hingga strategi publikasi.",
        image: "https://cdn.prod.website-files.com/62d577cf8d48796fc4c03527/6997ddf1b2bf4cb21996287f_thumbnail-Apakah%20Pedofilia%20Bisa%20Disembuhkan-01-p-500.jpg",
        imgCaption: "Caption 1",
        tanggal: new Date("2026-09-18"),
        waktuBaca: 6,
        konten: [
            {
                type: "paragraf",
                teks: "<p>Sebagai bagian dari agenda tahunan Unit Kegiatan Mahasiswa Penalaran dan Penelitian, Lingkar Ilmiah Studi Mahasiswa (LISMA) Universitas Tanjungpura kembali menyelenggarakan Workshop Penelitian Mahasiswa. Kegiatan ini dirancang untuk menjembatani jarak antara ide penelitian yang masih mentah dan proposal yang siap diajukan ke ajang kompetisi ilmiah maupun hibah penelitian internal kampus.</p>",
            },
            {
                type: "subheading",
                teks: "Tahapan Penyusunan Proposal & Klinik Mentoring",
            },
            {
                type: "paragraf",
                teks: "<p>Peserta diajak menyusun kerangka penelitian secara bertahap: mulai dari mengidentifikasi masalah yang relevan dengan isu lokal Kalimantan Barat, merumuskan pertanyaan penelitian yang terukur, hingga memilih metode yang sesuai dengan sumber daya yang tersedia.</p><ul><li><p>Perumusan Masalah Lokal</p></li><li><p>Metodologi Terukur</p></li><li><p>Strategi Publikasi</p></li></ul>",
            },
            {
                type: "gambar",
                url: "https://images.unsplash.com/photo-1524178232363-1fb2b075b655?w=1200&auto=format&fit=crop",
                caption: "Sesi klinik proposal dan pendampingan mentor LISMA UNTAN",
            },
            {
                type: "paragraf",
                teks: "<p>Selain sesi materi, workshop ini menyediakan waktu klinik proposal, di mana peserta dapat membawa naskah yang sedang dikerjakan untuk ditinjau langsung oleh tim mentor.</p>",
            },
            {
                type: "kutipan",
                kutipan:
                    "Penelitian yang baik tidak dimulai dari jawaban yang sempurna, tetapi dari pertanyaan yang berani ditanyakan dengan jujur.",
                kutipanSumber: "Dr. Yulianto Pratama",
            },
            {
                type: "eventData",
                lokasi: "Gedung Anex Universitas Tanjungpura",
                waktu: "18 September 2026",
                pemateri: "Dr. Yulianto Pratama & Tim Mentor LISMA",
            },
        ],
    },
    {
        slug: "lisma-buka-pendaftaran-kelompok-studi-riset-semester-ganjil",
        userId: 1,
        authorId: null,
        categoryId: null,
        judul: "LISMA Buka Pendaftaran Kelompok Studi Riset Semester Ganjil",
        ringkasan:
            "Pembukaan pendaftaran kelompok studi riset untuk mahasiswa yang ingin mendalami metodologi penelitian dan penulisan karya ilmiah.",
        image: "https://cdn.prod.website-files.com/62d577cf8d48796fc4c03527/66c58aa3ff7c8155d55e81a1_thumbnail%20FOX-GUNS%2002-p-500.jpg",
        imgCaption: "Caption 2",
        tanggal: new Date("2026-09-10"),
        waktuBaca: 4,
        konten: [
            {
                type: "paragraf",
                teks: "<p>LISMA Universitas Tanjungpura resmi membuka pendaftaran Kelompok Studi Riset untuk semester ganjil. Program ini terbuka untuk seluruh mahasiswa aktif yang ingin mengasah kemampuan analisis, olah data, dan penyusunan artikel ilmiah secara intensif.</p>",
            },
            {
                type: "subheading",
                teks: "Fokus Pembelajaran & Kurikulum",
            },
            {
                type: "paragraf",
                teks: "<ol><li><p>Analisis Data Kuantitatif & Kualitatif</p></li><li><p>Penulisan Jurnal Terakreditasi</p></li><li><p>Penyusunan Proposal Competitive Funding</p></li></ol>",
            },
            {
                type: "eventData",
                lokasi: "Sekretariat LISMA UNTAN & Zoom Meeting",
                waktu: "10 - 25 September 2026",
                pemateri: "Tim Divisi Kaderisasi & Riset",
            },
        ],
    },
    {
        slug: "delegasi-untan-raih-juara-ii-lomba-karya-tulis-ilmiah-regional",
        userId: 1,
        authorId: 2,
        categoryId: 2,
        judul: "Delegasi Untan Raih Juara II Lomba Karya Tulis Ilmiah Regional",
        ringkasan:
            "Tim mahasiswa bimbingan LISMA UNTAN berhasil membawa pulang trofi Juara II dalam ajang LKTI tingkat regional Kalimantan.",
        image: "https://cdn.prod.website-files.com/62d577cf8d48796fc4c03527/66b1fa7bfbb4a81403a86be6_Thumbnail%20-%20YTID-CONS%20-%20YT%202%20(1)-p-500.png",
        imgCaption: "Caption 3",
        tanggal: new Date("2026-09-02"),
        waktuBaca: 5,
        konten: [
            {
                type: "paragraf",
                teks: "<p>Prestasi membanggakan kembali diraih oleh delegasi Universitas Tanjungpura. Tim yang didampingi oleh mentor dari LISMA berhasil mengamankan posisi kedua lewat karya inovasi pemanfaatan limbah lokal untuk energi terbarukan.</p>",
            },
            {
                type: "gambar",
                url: "https://images.unsplash.com/photo-1531482615713-2afd69097998?w=1200&auto=format&fit=crop",
                caption: "Tim delegasi UNTAN saat penerimaan penghargaan LKTI Regional",
            },
            {
                type: "kutipan",
                kutipan:
                    "Hasil ini merupakan bukti nyata dari dedikasi dan kolaborasi riset antar-disiplin ilmu di UNTAN.",
                kutipanSumber: "Ketua Tim Delegasi UNTAN",
            },
        ],
    },
    {
        slug: "kaderisasi-anggota-baru-lisma-2026-membentuk-nalar-kritis-mahasiswa",
        userId: 1,
        authorId: null,
        categoryId: null,
        judul: "Kaderisasi Anggota Baru LISMA 2026: Membentuk Nalar Kritis Mahasiswa",
        ringkasan:
            "Rangkaian kegiatan penerimaan dan pembekalan nalar kritis serta etika akademis bagi calon anggota baru UKM LISMA UNTAN.",
        image: "https://cdn.prod.website-files.com/62d577cf8d48796fc4c03527/669141c845030818005e4807_Thumbnail%20FOX-POOM-p-500.jpg",
        tanggal: new Date("2026-08-25"),
        waktuBaca: 7,
        konten: [
            {
                type: "subheading",
                teks: "Membentuk Nalar Kritis & Integritas Akademik",
            },
            {
                type: "paragraf",
                teks: "<p>Rangkaian penerimaan anggota baru LISMA UNTAN tahun 2026 resmi dimulai. Melalui alur kaderisasi ini, peserta dibekali dengan dasar-dasar logika, metode berpikir ilmiah, serta pentingnya integritas akademik.</p>",
            },
            {
                type: "eventData",
                lokasi: "Aula Utama Universitas Tanjungpura",
                waktu: "25 - 27 Agustus 2026",
                pemateri: "Panitia Kaderisasi & Alumnus LISMA",
            },
        ],
    },
    {
        slug: "pelatihan-manajemen-referensi-zotero-dan-mendeley",
        userId: 1,
        authorId: 3,
        categoryId: 1,
        judul: "Pelatihan Manajemen Referensi dengan Zotero dan Mendeley",
        ringkasan:
            "LISMA UNTAN membekali mahasiswa dengan keterampilan mengelola sitasi dan daftar pustaka agar penulisan karya ilmiah lebih rapi dan efisien.",
        image: IMAGES[7]!,
        imgCaption: "Peserta praktik mengelola referensi",
        tanggal: new Date("2026-09-20"),
        waktuBaca: 5,
        konten: [
            {
                type: "paragraf",
                teks: "<p>Kesalahan sitasi masih menjadi salah satu alasan naskah ilmiah mahasiswa dikembalikan oleh reviewer. Pelatihan ini hadir untuk membantu peserta menguasai perangkat manajemen referensi sejak tahap awal penulisan.</p>",
            },
            {
                type: "subheading",
                teks: "Materi yang Dibahas",
            },
            {
                type: "paragraf",
                teks: "<ul><li><p>Instalasi dan sinkronisasi pustaka</p></li><li><p>Gaya sitasi APA, IEEE, dan Vancouver</p></li><li><p>Integrasi dengan Microsoft Word</p></li></ul>",
            },
            {
                type: "eventData",
                lokasi: "Laboratorium Komputer FKIP Untan",
                waktu: "20 September 2026",
                pemateri: "Tim Divisi Riset LISMA",
            },
        ],
    },
    {
        slug: "seminar-nasional-metodologi-penelitian-kontemporer",
        userId: 1,
        authorId: null,
        categoryId: null,
        judul: "Seminar Nasional Metodologi Penelitian Kontemporer",
        ringkasan:
            "Seminar menghadirkan akademisi dari berbagai perguruan tinggi untuk membahas tren metode penelitian campuran dan etika data.",
        image: IMAGES[9]!,
        imgCaption: "Suasana seminar nasional",
        tanggal: new Date("2026-09-22"),
        waktuBaca: 6,
        konten: [
            {
                type: "paragraf",
                teks: "<p>Seminar ini diikuti ratusan peserta dari dalam dan luar Kalimantan Barat. Diskusi berfokus pada bagaimana peneliti muda dapat memilih pendekatan yang tepat tanpa mengorbankan ketelitian.</p>",
            },
            {
                type: "kutipan",
                kutipan:
                    "Metode bukan sekadar prosedur, melainkan cara kita bertanggung jawab atas klaim yang kita buat.",
                kutipanSumber: "Prof. Dewi Anggraini",
            },
            {
                type: "eventData",
                lokasi: "Aula Utama Universitas Tanjungpura",
                waktu: "22 September 2026",
                pemateri: "Prof. Dewi Anggraini & Dr. Hendra Saputra",
            },
        ],
    },
    {
        slug: "tim-lisma-raih-juara-i-lomba-debat-ilmiah-nasional",
        userId: 1,
        authorId: 4,
        categoryId: 2,
        judul: "Tim LISMA Raih Juara I Lomba Debat Ilmiah Nasional",
        ringkasan:
            "Tiga mahasiswa binaan LISMA UNTAN keluar sebagai juara pertama setelah mengalahkan puluhan tim dari seluruh Indonesia.",
        image: IMAGES[1]!,
        imgCaption: "Tim debat saat menerima piala",
        tanggal: new Date("2026-09-25"),
        waktuBaca: 4,
        konten: [
            {
                type: "paragraf",
                teks: "<p>Setelah melalui babak penyisihan dan semifinal, tim LISMA tampil meyakinkan di partai final dengan mosi seputar kebijakan transisi energi di daerah.</p>",
            },
            {
                type: "gambar",
                url: IMAGES[1]!,
                caption: "Momen penyerahan piala juara pertama",
            },
            {
                type: "kutipan",
                kutipan: "Kami belajar bahwa argumen yang kuat selalu berpijak pada data yang bisa diuji.",
                kutipanSumber: "Ketua Tim Debat",
            },
        ],
    },
    {
        slug: "kelas-menulis-artikel-jurnal-dari-draf-hingga-submit",
        userId: 1,
        authorId: null,
        categoryId: null,
        judul: "Kelas Menulis Artikel Jurnal: dari Draf hingga Submit",
        ringkasan:
            "Kelas intensif tiga pertemuan yang memandu peserta menyusun artikel ilmiah sesuai template jurnal nasional terakreditasi.",
        image: IMAGES[7]!,
        tanggal: new Date("2026-09-27"),
        waktuBaca: 6,
        konten: [
            {
                type: "paragraf",
                teks: "<p>Banyak mahasiswa memiliki data penelitian, tetapi kesulitan menuangkannya menjadi artikel yang layak terbit. Kelas ini membedah struktur IMRaD dan kesalahan umum yang sering ditemui reviewer.</p>",
            },
            {
                type: "subheading",
                teks: "Alur Tiga Pertemuan",
            },
            {
                type: "paragraf",
                teks: "<ol><li><p>Menyusun abstrak dan pendahuluan</p></li><li><p>Menulis metode, hasil, dan pembahasan</p></li><li><p>Menyiapkan naskah untuk submit</p></li></ol>",
            },
            {
                type: "eventData",
                lokasi: "Sekretariat LISMA UNTAN",
                waktu: "27 September - 11 Oktober 2026",
                pemateri: "Mentor Penulisan LISMA",
            },
        ],
    },
    {
        slug: "open-recruitment-divisi-riset-dan-publikasi-lisma",
        userId: 1,
        authorId: 2,
        categoryId: 3,
        judul: "Open Recruitment Divisi Riset dan Publikasi LISMA",
        ringkasan:
            "LISMA membuka kesempatan bagi mahasiswa yang ingin bergabung dalam divisi riset dan publikasi untuk periode kepengurusan berjalan.",
        image: IMAGES[2]!,
        tanggal: new Date("2026-09-29"),
        waktuBaca: 3,
        konten: [
            {
                type: "paragraf",
                teks: "<p>Divisi Riset dan Publikasi bertanggung jawab atas kurasi karya ilmiah, penerbitan buletin, serta pendampingan anggota dalam kompetisi. Pendaftar tidak harus berasal dari program studi tertentu.</p>",
            },
            {
                type: "eventData",
                lokasi: "Formulir daring & Sekretariat LISMA",
                waktu: "29 September - 6 Oktober 2026",
                pemateri: "Tim Divisi Kaderisasi",
            },
        ],
    },
];

const articlesData2: ArticleData[] = [
    {
        slug: "pelatihan-analisis-statistik-dengan-spss-dan-r",
        userId: 1,
        authorId: 1,
        categoryId: 1,
        judul: "Pelatihan Analisis Statistik dengan SPSS dan R",
        ringkasan:
            "Peserta dilatih mengolah data penelitian dari uji deskriptif hingga regresi menggunakan dua perangkat statistik populer.",
        image: IMAGES[4]!,
        tanggal: new Date("2026-10-03"),
        waktuBaca: 5,
        konten: [
            {
                type: "paragraf",
                teks: "<p>Pelatihan dirancang praktis: setiap sesi diawali penjelasan konsep singkat lalu dilanjutkan dengan latihan langsung menggunakan dataset contoh.</p>",
            },
            {
                type: "gambar",
                url: IMAGES[4]!,
                caption: "Praktik pengolahan data bersama mentor",
            },
            {
                type: "eventData",
                lokasi: "Laboratorium Komputer FMIPA Untan",
                waktu: "3 - 4 Oktober 2026",
                pemateri: "Alumnus LISMA & Dosen Statistika",
            },
        ],
    },
    {
        slug: "dua-proposal-mahasiswa-binaan-lisma-lolos-pendanaan-pkm",
        userId: 1,
        authorId: null,
        categoryId: null,
        judul: "Dua Proposal Mahasiswa Binaan LISMA Lolos Pendanaan PKM",
        ringkasan:
            "Dua proposal Program Kreativitas Mahasiswa yang dibimbing LISMA dinyatakan lolos pendanaan tahun ini.",
        image: IMAGES[0]!,
        tanggal: new Date("2026-10-05"),
        waktuBaca: 4,
        konten: [
            {
                type: "paragraf",
                teks: "<p>Kabar baik datang dari pengumuman pendanaan PKM. Kedua proposal yang lolos masing-masing mengangkat tema pengolahan limbah pertanian dan literasi digital untuk pelaku UMKM.</p>",
            },
            {
                type: "kutipan",
                kutipan: "Pendampingan dari senior dan mentor sangat membantu kami memperbaiki proposal berulang kali.",
                kutipanSumber: "Salah Satu Ketua Tim PKM",
            },
        ],
    },
    {
        slug: "latihan-dasar-kepemimpinan-dan-organisasi-anggota-baru",
        userId: 1,
        authorId: 3,
        categoryId: 3,
        judul: "Latihan Dasar Kepemimpinan dan Organisasi untuk Anggota Baru",
        ringkasan:
            "Anggota baru dibekali dasar kepemimpinan, manajemen waktu, dan kerja tim agar siap berkontribusi dalam program kerja LISMA.",
        image: IMAGES[5]!,
        imgCaption: "Peserta mengikuti simulasi kerja tim",
        tanggal: new Date("2026-10-07"),
        waktuBaca: 6,
        konten: [
            {
                type: "subheading",
                teks: "Belajar Memimpin Lewat Praktik",
            },
            {
                type: "paragraf",
                teks: "<p>Latihan ini memadukan materi kelas dengan simulasi kasus, sehingga peserta langsung merasakan dinamika pengambilan keputusan dalam kelompok.</p>",
            },
            {
                type: "eventData",
                lokasi: "Aula Fakultas Hukum Untan",
                waktu: "7 - 8 Oktober 2026",
                pemateri: "Pengurus Inti & Alumnus LISMA",
            },
        ],
    },
    {
        slug: "webinar-etika-penelitian-dan-pencegahan-plagiarisme",
        userId: 1,
        authorId: null,
        categoryId: null,
        judul: "Webinar Etika Penelitian dan Pencegahan Plagiarisme",
        ringkasan:
            "Webinar mengulas batas antara parafrase dan plagiarisme serta praktik etis dalam pengumpulan dan pelaporan data.",
        image: IMAGES[3]!,
        tanggal: new Date("2026-10-09"),
        waktuBaca: 5,
        konten: [
            {
                type: "paragraf",
                teks: "<p>Integritas akademik adalah fondasi dari setiap penelitian. Webinar ini mengajak peserta mengenali bentuk pelanggaran yang sering tidak disadari, termasuk penggunaan ulang naskah sendiri.</p>",
            },
            {
                type: "paragraf",
                teks: "<ul><li><p>Parafrase yang benar</p></li><li><p>Persetujuan etik responden</p></li><li><p>Penggunaan alat pendeteksi kemiripan</p></li></ul>",
            },
            {
                type: "eventData",
                lokasi: "Zoom Meeting",
                waktu: "9 Oktober 2026",
                pemateri: "Dr. Hendra Saputra",
            },
        ],
    },
    {
        slug: "studi-lapangan-ekosistem-mangrove-bersama-anggota-lisma",
        userId: 1,
        authorId: 2,
        categoryId: 1,
        judul: "Studi Lapangan Ekosistem Mangrove Bersama Anggota LISMA",
        ringkasan:
            "Anggota LISMA melakukan pengamatan langsung kawasan mangrove untuk berlatih pengambilan data lapangan.",
        image: IMAGES[2]!,
        imgCaption: "Pengambilan sampel di kawasan pesisir",
        tanggal: new Date("2026-10-11"),
        waktuBaca: 6,
        konten: [
            {
                type: "paragraf",
                teks: "<p>Kegiatan ini memberi pengalaman nyata tentang bagaimana data lapangan dikumpulkan, dicatat, dan divalidasi sebelum dianalisis.</p>",
            },
            {
                type: "gambar",
                url: IMAGES[2]!,
                caption: "Peserta mencatat data kondisi vegetasi",
            },
            {
                type: "eventData",
                lokasi: "Kawasan Pesisir Kubu Raya",
                waktu: "11 Oktober 2026",
                pemateri: "Dosen Pembimbing & Tim Divisi Riset",
            },
        ],
    },
    {
        slug: "bedah-buku-berpikir-kritis-dalam-penelitian-sosial",
        userId: 1,
        authorId: null,
        categoryId: null,
        judul: "Bedah Buku: Berpikir Kritis dalam Penelitian Sosial",
        ringkasan:
            "Diskusi santai namun mendalam tentang cara membangun argumentasi yang logis dalam penelitian ilmu sosial.",
        image: IMAGES[6]!,
        tanggal: new Date("2026-10-13"),
        waktuBaca: 4,
        konten: [
            {
                type: "paragraf",
                teks: "<p>Bedah buku menjadi agenda rutin LISMA untuk menumbuhkan budaya literasi. Kali ini peserta mengupas bagaimana bias dapat memengaruhi rumusan masalah.</p>",
            },
            {
                type: "kutipan",
                kutipan: "Berpikir kritis dimulai ketika kita berani meragukan asumsi kita sendiri.",
                kutipanSumber: "Moderator Diskusi",
            },
            {
                type: "eventData",
                lokasi: "Perpustakaan Universitas Tanjungpura",
                waktu: "13 Oktober 2026",
                pemateri: "Alumnus LISMA",
            },
        ],
    },
    {
        slug: "mahasiswa-untan-raih-juara-iii-lomba-esai-nasional",
        userId: 1,
        authorId: 4,
        categoryId: 2,
        judul: "Mahasiswa Untan Raih Juara III Lomba Esai Nasional",
        ringkasan:
            "Anggota LISMA membawa pulang Juara III lewat esai tentang pemberdayaan komunitas lokal melalui teknologi sederhana.",
        image: IMAGES[7]!,
        tanggal: new Date("2026-10-15"),
        waktuBaca: 4,
        konten: [
            {
                type: "paragraf",
                teks: "<p>Esai yang diajukan dinilai unggul dalam kedalaman analisis dan keterkaitannya dengan persoalan nyata di daerah.</p>",
            },
            {
                type: "kutipan",
                kutipan: "Menulis esai melatih saya merangkum gagasan besar menjadi argumen yang padat.",
                kutipanSumber: "Peraih Juara III",
            },
        ],
    },
    {
        slug: "workshop-visualisasi-data-untuk-publikasi-ilmiah",
        userId: 1,
        authorId: null,
        categoryId: null,
        judul: "Workshop Visualisasi Data untuk Publikasi Ilmiah",
        ringkasan:
            "Peserta belajar menyajikan data dalam grafik dan tabel yang jelas, jujur, dan sesuai standar jurnal.",
        image: IMAGES[4]!,
        tanggal: new Date("2026-10-17"),
        waktuBaca: 5,
        konten: [
            {
                type: "subheading",
                teks: "Menyajikan Data Tanpa Menyesatkan",
            },
            {
                type: "paragraf",
                teks: "<p>Grafik yang baik membantu pembaca memahami temuan dengan cepat. Workshop ini membahas pemilihan jenis grafik, skala sumbu, hingga penggunaan warna yang ramah pembaca.</p>",
            },
            {
                type: "eventData",
                lokasi: "Gedung Anex Universitas Tanjungpura",
                waktu: "17 Oktober 2026",
                pemateri: "Tim Mentor LISMA",
            },
        ],
    },
    {
        slug: "konsolidasi-pengurus-lisma-evaluasi-dan-rencana-triwulan",
        userId: 1,
        authorId: 3,
        categoryId: 3,
        judul: "Konsolidasi Pengurus LISMA: Evaluasi dan Rencana Triwulan",
        ringkasan:
            "Pengurus LISMA berkumpul untuk mengevaluasi program berjalan dan menyusun prioritas kegiatan triwulan berikutnya.",
        image: IMAGES[8]!,
        tanggal: new Date("2026-10-19"),
        waktuBaca: 3,
        konten: [
            {
                type: "paragraf",
                teks: "<p>Konsolidasi ini membahas capaian tiap divisi, kendala yang dihadapi, serta rencana kolaborasi dengan unit kegiatan mahasiswa lain.</p>",
            },
            {
                type: "eventData",
                lokasi: "Sekretariat LISMA UNTAN",
                waktu: "19 Oktober 2026",
                pemateri: "Ketua Umum & Seluruh Kepala Divisi",
            },
        ],
    },
    {
        slug: "journal-club-lisma-membedah-artikel-penelitian-terbaru",
        userId: 1,
        authorId: null,
        categoryId: null,
        judul: "Journal Club LISMA: Membedah Artikel Penelitian Terbaru",
        ringkasan:
            "Forum diskusi mingguan tempat anggota membaca dan mengkritisi satu artikel ilmiah secara bersama-sama.",
        image: IMAGES[6]!,
        imgCaption: "Anggota berdiskusi dalam journal club",
        tanggal: new Date("2026-10-21"),
        waktuBaca: 4,
        konten: [
            {
                type: "paragraf",
                teks: "<p>Setiap pekan, satu anggota bertugas mempresentasikan artikel pilihan, lalu peserta lain memberi tanggapan tentang desain, metode, dan kesimpulan.</p>",
            },
            {
                type: "paragraf",
                teks: "<ul><li><p>Membaca artikel secara kritis</p></li><li><p>Menilai kekuatan dan keterbatasan penelitian</p></li><li><p>Menarik pelajaran untuk riset sendiri</p></li></ul>",
            },
            {
                type: "eventData",
                lokasi: "Sekretariat LISMA UNTAN",
                waktu: "Setiap Rabu, 21 Oktober 2026 dan seterusnya",
                pemateri: "Anggota Bergilir",
            },
        ],
    },
    {
        slug: "pelatihan-penulisan-proposal-pkm-lima-bidang",
        userId: 1,
        authorId: 1,
        categoryId: 1,
        judul: "Pelatihan Penulisan Proposal PKM Lima Bidang",
        ringkasan:
            "Pelatihan menyeluruh bagi mahasiswa yang ingin mengajukan proposal Program Kreativitas Mahasiswa pada tahun mendatang.",
        image: IMAGES[0]!,
        tanggal: new Date("2026-10-23"),
        waktuBaca: 6,
        konten: [
            {
                type: "paragraf",
                teks: "<p>Peserta mengenal perbedaan skema PKM, kriteria penilaian, dan cara menyusun anggaran yang realistis.</p>",
            },
            {
                type: "subheading",
                teks: "Tips dari Tim yang Pernah Lolos",
            },
            {
                type: "paragraf",
                teks: "<p>Tim yang pernah lolos pendanaan berbagi pengalaman tentang pemilihan topik, pembagian peran, dan manajemen waktu menjelang tenggat.</p>",
            },
            {
                type: "eventData",
                lokasi: "Gedung Anex Universitas Tanjungpura",
                waktu: "23 Oktober 2026",
                pemateri: "Alumni Peraih Pendanaan PKM",
            },
        ],
    },
    {
        slug: "kolaborasi-lisma-dan-himpunan-mahasiswa-fmipa-riset-bersama",
        userId: 1,
        authorId: null,
        categoryId: null,
        judul: "Kolaborasi LISMA dan Himpunan Mahasiswa FMIPA untuk Riset Bersama",
        ringkasan:
            "Dua organisasi menandatangani kesepakatan kerja sama untuk menggelar kegiatan penelitian dan pelatihan lintas program studi.",
        image: IMAGES[3]!,
        tanggal: new Date("2026-10-25"),
        waktuBaca: 4,
        konten: [
            {
                type: "paragraf",
                teks: "<p>Kerja sama ini diharapkan membuka akses mentor dan fasilitas laboratorium bagi anggota kedua organisasi.</p>",
            },
            {
                type: "kutipan",
                kutipan: "Riset akan lebih kaya ketika dikerjakan lintas disiplin.",
                kutipanSumber: "Ketua Umum LISMA UNTAN",
            },
        ],
    },
    {
        slug: "artikel-mahasiswa-binaan-lisma-terbit-di-jurnal-nasional",
        userId: 1,
        authorId: 4,
        categoryId: 2,
        judul: "Artikel Mahasiswa Binaan LISMA Terbit di Jurnal Nasional",
        ringkasan:
            "Sebuah artikel hasil penelitian mahasiswa binaan LISMA resmi terbit di jurnal nasional terindeks.",
        image: IMAGES[7]!,
        tanggal: new Date("2026-10-27"),
        waktuBaca: 5,
        konten: [
            {
                type: "paragraf",
                teks: "<p>Artikel tersebut membahas efektivitas media pembelajaran sederhana untuk siswa sekolah dasar di wilayah pedalaman, dan melalui proses revisi hampir empat bulan.</p>",
            },
            {
                type: "kutipan",
                kutipan: "Proses revisi memang melelahkan, tapi di situlah kualitas naskah terbentuk.",
                kutipanSumber: "Penulis Utama Artikel",
            },
        ],
    },
];

const articlesData3: ArticleData[] = [
    {
        slug: "orientasi-anggota-baru-mengenal-struktur-dan-budaya-riset-lisma",
        userId: 1,
        authorId: 3,
        categoryId: 3,
        judul: "Orientasi Anggota Baru: Mengenal Struktur dan Budaya Riset LISMA",
        ringkasan:
            "Sesi orientasi memperkenalkan struktur organisasi, program kerja, dan budaya diskusi ilmiah kepada anggota baru.",
        image: IMAGES[5]!,
        tanggal: new Date("2026-10-29"),
        waktuBaca: 4,
        konten: [
            {
                type: "subheading",
                teks: "Selamat Datang di Lingkar Ilmiah",
            },
            {
                type: "paragraf",
                teks: "<p>Anggota baru diperkenalkan pada divisi-divisi LISMA, jalur pengembangan diri, serta tata krama berdiskusi yang saling menghargai.</p>",
            },
            {
                type: "eventData",
                lokasi: "Aula Fakultas Ekonomi dan Bisnis Untan",
                waktu: "29 Oktober 2026",
                pemateri: "Pengurus Inti LISMA",
            },
        ],
    },
    {
        slug: "kompetisi-karya-tulis-ilmiah-internal-lisma-dibuka",
        userId: 1,
        authorId: null,
        categoryId: null,
        judul: "Kompetisi Karya Tulis Ilmiah Internal LISMA Dibuka",
        ringkasan:
            "Kompetisi internal mengundang anggota mengirim karya tulis ilmiah bertema inovasi untuk Kalimantan Barat.",
        image: IMAGES[9]!,
        tanggal: new Date("2026-10-31"),
        waktuBaca: 4,
        konten: [
            {
                type: "paragraf",
                teks: "<p>Karya terbaik akan mendapat pendampingan untuk diikutsertakan dalam kompetisi tingkat regional maupun nasional.</p>",
            },
            {
                type: "paragraf",
                teks: "<ul><li><p>Naskah maksimal 15 halaman</p></li><li><p>Tema: inovasi untuk daerah</p></li><li><p>Pengumpulan melalui surel panitia</p></li></ul>",
            },
            {
                type: "eventData",
                lokasi: "Daring (pengumpulan karya)",
                waktu: "31 Oktober - 30 November 2026",
                pemateri: "Panitia Kompetisi LISMA",
            },
        ],
    },
    {
        slug: "pelatihan-public-speaking-untuk-presentasi-hasil-penelitian",
        userId: 1,
        authorId: 2,
        categoryId: 1,
        judul: "Pelatihan Public Speaking untuk Presentasi Hasil Penelitian",
        ringkasan:
            "Peserta berlatih menyampaikan temuan riset secara runtut dan percaya diri di depan juri maupun audiens umum.",
        image: IMAGES[8]!,
        tanggal: new Date("2026-11-02"),
        waktuBaca: 5,
        konten: [
            {
                type: "paragraf",
                teks: "<p>Penyajian yang baik sering menentukan hasil akhir sebuah lomba. Pelatihan ini mengajarkan penyusunan slide ringkas, pengaturan waktu, dan teknik menjawab pertanyaan juri.</p>",
            },
            {
                type: "kutipan",
                kutipan: "Presentasi yang baik bukan menghafal naskah, melainkan memahami ceritanya.",
                kutipanSumber: "Pelatih Public Speaking",
            },
            {
                type: "eventData",
                lokasi: "Ruang Seminar FISIP Untan",
                waktu: "2 November 2026",
                pemateri: "Praktisi Komunikasi & Alumnus LISMA",
            },
        ],
    },
    {
        slug: "riset-pemanfaatan-limbah-sekam-padi-tim-lisma-presentasikan-hasil",
        userId: 1,
        authorId: null,
        categoryId: null,
        judul: "Riset Pemanfaatan Limbah Sekam Padi: Tim LISMA Presentasikan Hasil",
        ringkasan:
            "Tim peneliti muda memaparkan temuan awal pemanfaatan sekam padi sebagai bahan alternatif ramah lingkungan.",
        image: IMAGES[2]!,
        tanggal: new Date("2026-11-04"),
        waktuBaca: 6,
        konten: [
            {
                type: "paragraf",
                teks: "<p>Penelitian ini berangkat dari melimpahnya limbah sekam di sentra penggilingan padi setempat yang belum dimanfaatkan secara optimal.</p>",
            },
            {
                type: "gambar",
                url: IMAGES[2]!,
                caption: "Tim memaparkan hasil uji coba laboratorium",
            },
            {
                type: "eventData",
                lokasi: "Laboratorium Terpadu Untan",
                waktu: "4 November 2026",
                pemateri: "Tim Peneliti Muda LISMA",
            },
        ],
    },
    {
        slug: "lisma-raih-medali-perak-olimpiade-penalaran-mahasiswa",
        userId: 1,
        authorId: 4,
        categoryId: 2,
        judul: "LISMA Raih Medali Perak di Olimpiade Penalaran Mahasiswa",
        ringkasan:
            "Perwakilan LISMA UNTAN meraih medali perak dalam olimpiade penalaran yang diikuti peserta dari berbagai provinsi.",
        image: IMAGES[1]!,
        tanggal: new Date("2026-11-06"),
        waktuBaca: 4,
        konten: [
            {
                type: "paragraf",
                teks: "<p>Olimpiade menguji kemampuan logika, penalaran kuantitatif, dan analisis kasus dalam waktu terbatas.</p>",
            },
            {
                type: "kutipan",
                kutipan: "Latihan soal bersama setiap pekan sangat membantu kami menjaga ritme berpikir.",
                kutipanSumber: "Peraih Medali Perak",
            },
        ],
    },
    {
        slug: "workshop-pemanfaatan-ai-untuk-membantu-riset-secara-bertanggung-jawab",
        userId: 1,
        authorId: null,
        categoryId: null,
        judul: "Workshop Pemanfaatan AI untuk Membantu Riset Secara Bertanggung Jawab",
        ringkasan:
            "Workshop membahas cara memanfaatkan alat berbasis AI untuk studi literatur sambil tetap menjaga orisinalitas dan etika.",
        image: IMAGES[4]!,
        imgCaption: "Peserta mencoba alat bantu studi literatur",
        tanggal: new Date("2026-11-08"),
        waktuBaca: 6,
        konten: [
            {
                type: "paragraf",
                teks: "<p>Alat berbasis AI dapat mempercepat pencarian dan peringkasan literatur, tetapi hasilnya tetap harus diverifikasi oleh peneliti.</p>",
            },
            {
                type: "subheading",
                teks: "Prinsip Penggunaan yang Bertanggung Jawab",
            },
            {
                type: "paragraf",
                teks: "<ul><li><p>Selalu periksa sumber asli</p></li><li><p>Transparan dalam menyebutkan penggunaan alat</p></li><li><p>Jangan menyerahkan analisis kritis kepada mesin</p></li></ul>",
            },
            {
                type: "eventData",
                lokasi: "Gedung Anex Universitas Tanjungpura",
                waktu: "8 November 2026",
                pemateri: "Dr. Hendra Saputra & Tim Mentor LISMA",
            },
        ],
    },
    {
        slug: "malam-keakraban-anggota-lisma-mempererat-kolaborasi-antar-angkatan",
        userId: 1,
        authorId: 1,
        categoryId: 3,
        judul: "Malam Keakraban Anggota LISMA: Mempererat Kolaborasi Antar Angkatan",
        ringkasan:
            "Anggota lintas angkatan berkumpul dalam suasana santai untuk saling mengenal dan membangun semangat kebersamaan.",
        image: IMAGES[5]!,
        tanggal: new Date("2026-11-10"),
        waktuBaca: 3,
        konten: [
            {
                type: "paragraf",
                teks: "<p>Acara diisi permainan kelompok, sesi berbagi cerita, dan diskusi ringan tentang harapan anggota terhadap organisasi.</p>",
            },
            {
                type: "eventData",
                lokasi: "Taman Budaya Universitas Tanjungpura",
                waktu: "10 November 2026",
                pemateri: "Panitia Kaderisasi",
            },
        ],
    },
    {
        slug: "seminar-hasil-penelitian-mahasiswa-lisma-semester-ganjil",
        userId: 1,
        authorId: null,
        categoryId: null,
        judul: "Seminar Hasil Penelitian Mahasiswa LISMA Semester Ganjil",
        ringkasan:
            "Anggota LISMA mempresentasikan hasil penelitian semester ini di hadapan dosen pembimbing dan sesama mahasiswa.",
        image: IMAGES[9]!,
        tanggal: new Date("2026-11-12"),
        waktuBaca: 5,
        konten: [
            {
                type: "paragraf",
                teks: "<p>Seminar menjadi ajang uji gagasan sebelum penelitian dikirim ke kompetisi atau jurnal. Setiap penyaji menerima masukan langsung dari dosen dan peserta.</p>",
            },
            {
                type: "kutipan",
                kutipan: "Kritik yang tajam di ruang seminar jauh lebih baik daripada penolakan di meja reviewer.",
                kutipanSumber: "Dosen Pembimbing LISMA",
            },
            {
                type: "eventData",
                lokasi: "Aula Utama Universitas Tanjungpura",
                waktu: "12 November 2026",
                pemateri: "Anggota LISMA & Dosen Pembimbing",
            },
        ],
    },
    {
        slug: "pelatihan-penulisan-ilmiah-populer-menjangkau-pembaca-awam",
        userId: 1,
        authorId: 2,
        categoryId: 1,
        judul: "Pelatihan Penulisan Ilmiah Populer: Menjangkau Pembaca Awam",
        ringkasan:
            "Peserta belajar menerjemahkan temuan penelitian ke dalam tulisan populer yang mudah dipahami masyarakat umum.",
        image: IMAGES[6]!,
        tanggal: new Date("2026-11-14"),
        waktuBaca: 5,
        konten: [
            {
                type: "paragraf",
                teks: "<p>Hasil riset akan lebih bermanfaat bila dapat dipahami masyarakat luas. Pelatihan ini membahas gaya bahasa, struktur cerita, dan cara menyederhanakan istilah teknis.</p>",
            },
            {
                type: "eventData",
                lokasi: "Sekretariat LISMA UNTAN & Zoom Meeting",
                waktu: "14 November 2026",
                pemateri: "Jurnalis Sains & Tim Divisi Publikasi",
            },
        ],
    },
    {
        slug: "anugerah-anggota-terbaik-lisma-apresiasi-kontribusi-sepanjang-tahun",
        userId: 1,
        authorId: null,
        categoryId: null,
        judul: "Anugerah Anggota Terbaik LISMA: Apresiasi Kontribusi Sepanjang Tahun",
        ringkasan:
            "LISMA memberikan penghargaan kepada anggota yang menunjukkan dedikasi dan kontribusi terbaik dalam berbagai program kerja.",
        image: IMAGES[8]!,
        tanggal: new Date("2026-11-16"),
        waktuBaca: 4,
        konten: [
            {
                type: "subheading",
                teks: "Menghargai Konsistensi dan Dedikasi",
            },
            {
                type: "paragraf",
                teks: "<p>Penilaian mencakup keaktifan dalam kegiatan, kontribusi pada publikasi, serta sikap kolaboratif di dalam organisasi.</p>",
            },
            {
                type: "kutipan",
                kutipan: "Penghargaan ini bukan akhir, melainkan pengingat untuk terus belajar dan berbagi.",
                kutipanSumber: "Salah Satu Penerima Anugerah",
            },
            {
                type: "eventData",
                lokasi: "Aula Utama Universitas Tanjungpura",
                waktu: "16 November 2026",
                pemateri: "Pengurus Inti LISMA",
            },
        ],
    },
];

export const articlesData: ArticleData[] = [...articlesData1, ...articlesData2, ...articlesData3];