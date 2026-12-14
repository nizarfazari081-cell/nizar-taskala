/* ============================================================
   data.js — Data toko & katalog "Nizar Taskala"
   UAS Pemrograman Web 1 (No. Absen 17)
   Produk = array of objects: kategori, harga, stok, dll.
   ============================================================ */

const STORE = {
  name: "Nizar Taskala",
  tagline: "Tas Kulit & Kanvas"
};

// Kategori untuk filter di halaman katalog
const CATEGORIES = ["Tas Tote", "Ransel", "Tas Selempang", "Tas Kerja", "Tas Olahraga"];

// Katalog produk. `type` menentukan siluet gambar tas di kartu produk.
const PRODUCTS = [
  {
    id: "p01",
    name: "Tote Kanvas",
    category: "Tas Tote",
    type: "tote",
    material: "",
    size: "",
    price: 89000,
    stock: 12,
    color: "#c2a06a",
    note: "Tote kanvas ringan, muat laptop sama buku. Ada 2 kantong depan, jadi gampang nyari barang."
  },
  {
    id: "p02",
    name: "Ransel Kulit",
    category: "Ransel",
    type: "ransel",
    material: "",
    size: "",
    price: 549000,
    stock: 5,
    color: "#7d4a2f",
    note: "Ransel kulit muat laptop 14 inch. Penutup lipatnya aman, enak buat dipakai harian."
  },
  {
    id: "p03",
    name: "Selempang Kanvas Lipat",
    category: "Tas Selempang",
    type: "selempang",
    material: "",
    size: "",
    price: 110000,
    stock: 20,
    color: "#42594a",
    note: "Tas selempang kanvas yang lega, muat buku sama tablet. Talinya bisa diatur, nyaman buat jalan-jalan."
  },
  {
    id: "p05",
    name: "Tas Kerja Kulit Hitam",
    category: "Tas Kerja",
    type: "kerja",
    material: "",
    size: "",
    price: 349000,
    stock: 3,
    color: "#242019",
    note: "Tas kerja kulit yang muat laptop sama dokumen. Ada tali selempang yang bisa dilepas, cocok buat ke kantor."
  },
  {
    id: "p06",
    name: "Tote Kulit",
    category: "Tas Tote",
    type: "tote",
    material: "",
    size: "",
    price: 640000,
    stock: 9,
    color: "#8f5a3c",
    note: "Tote kulit ukuran besar, muat laptop dan barang harian. Talinya kuat, pas buat kerja atau kuliah."
  },
  {
    id: "p07",
    name: "Ransel Kanvas",
    category: "Ransel",
    type: "ransel",
    image: "images/p07.webp",
    material: "",
    size: "",
    price: 320000,
    stock: 8,
    color: "#6f6a52",
    note: "Ransel kanvas yang kuat, muat banyak barang. Ada kantong depan dan samping buat botol atau dompet."
  },
  {
    id: "p08",
    name: "Selempang Kulit Kecil",
    category: "Tas Selempang",
    type: "selempang",
    image: "images/p08.jpg",
    variants: [
      { id: "muda", label: "Coklat Muda", image: "images/p08-muda.jpg" },
      { id: "tua", label: "Coklat Tua", image: "images/p08-tua.jpg" }
    ],
    material: "",
    size: "",
    price: 99000,
    stock: 6,
    color: "#5b3b2a",
    note: "Tas selempang kecil buat HP, dompet, sama kartu. Ringan, enak dipakai buat jalan santai."
  },
  {
    id: "p10",
    name: "Tas Kerja Kanvas & Kulit",
    category: "Tas Kerja",
    type: "kerja",
    material: "",
    size: "",
    price: 540000,
    stock: 4,
    color: "#55604f",
    note: "Tas kerja kanvas campur kulit, muat laptop sama dokumen. Ada tali selempang, nyaman buat kerja harian."
  },
  {
    id: "p11",
    name: "Tote Kanvas Raw",
    category: "Tas Tote",
    type: "tote",
    material: "",
    size: "",
    price: 89000,
    stock: 7,
    color: "#9a8f74",
    note: "Tote kanvas sederhana yang muat laptop sama buku. Ada ritsleting atas, jadi barang aman waktu dibawa."
  },
  {
    id: "p12",
    name: "Selempang Kanvas Daily",
    category: "Tas Selempang",
    type: "selempang",
    material: "",
    size: "",
    price: 69000,
    stock: 15,
    color: "#7c4b3a",
    note: "Tas selempang kanvas yang ringan, muat HP, dompet, sama barang kecil. Cocok buat dipakai sehari-hari."
  },
  {
    id: "p13",
    name: "Ransel Hitam Minimalis",
    category: "Ransel",
    type: "ransel",
    image: "images/p13.jpg",
    material: "",
    size: "",
    price: 129000,
    stock: 10,
    color: "#20201d",
    note: "Ransel hitam simpel yang muat barang harian. Talinya empuk, enak dipakai buat nongkrong atau ke kampus."
  },
  {
    id: "p14",
    name: "Tas Raket Olahraga",
    category: "Tas Olahraga",
    type: "olahraga",
    image: "images/p14.jpg",
    material: "",
    size: "",
    price: 699000,
    stock: 8,
    color: "#1e1f1c",
    note: "Tas buat bawa raket badminton. Ada kantong depan buat grip, kunci, atau bola."
  },
  {
    id: "p15",
    name: "Ransel Bulu Tangkis Modern",
    category: "Tas Olahraga",
    type: "ransel",
    image: "images/p15.jpg",
    material: "",
    size: "",
    price: 129000,
    stock: 10,
    color: "#1a1a1d",
    note: "Ransel buat bawa perlengkapan bulu tangkis. Muat raket, sepatu, sama baju latihan."
  },
  {
    id: "p16",
    name: "Ransel Mini Futsal",
    category: "Tas Olahraga",
    type: "ransel",
    image: "images/p16.jpg",
    material: "",
    size: "",
    price: 69000,
    stock: 12,
    color: "#3a3a3a",
    note: "Ransel mini buat sepatu futsal, jersey, sama botol minum. Pas dibawa waktu latihan atau tanding."
  },
  {
    id: "p17",
    name: "Tas Kerja Bahan Denim",
    category: "Tas Kerja",
    type: "selempang",
    image: "images/p17.jpg",
    material: "",
    size: "",
    price: 199000,
    stock: 10,
    color: "#2f3f5a",
    note: "Tas kerja denim yang muat laptop sama buku catatan. Talinya lebar dan bisa diatur, jadi gak gampang pegal."
  }
];
