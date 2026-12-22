export type ServicePublic = {
  id: string;
  nama: string;
  kategori: string;
  durasiMenit: number;
  harga: number;
  deskripsi: string;
};

export type BarberPublic = {
  id: string;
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
