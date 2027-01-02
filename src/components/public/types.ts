export type ServiceImagePublic = {
  url: string;
  publicId: string;
};

export type ServicePublic = {
  id: string;
  slug: string;
  nama: string;
  kategori: string;
  durasiMenit: number;
  harga: number;
  deskripsi: string;
  images: ServiceImagePublic[];
  image: string;
  targetGender: "male" | "female" | "unisex";
  cabang: string[];
  urutan: number;
};

export type BarberPublic = {
  id: string;
  slug: string;
  nama: string;
  foto: string;
  tingkat: string;
  pengalamanTahun: number;
  deskripsi: string;
};

export type BranchPublic = {
  id: string;
  nama: string;
  slug: string;
  foto: string;
  alamat: string;
  jamOperasional: string;
  whatsapp: string;
  deskripsi: string;
};
