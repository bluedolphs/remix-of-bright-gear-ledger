export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  // Allows to automatically instantiate createClient with right options
  // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
  __InternalSupabase: {
    PostgrestVersion: "17.1"
  }
  public: {
    Tables: {
      cabang: {
        Row: {
          alamat: string
          id_cabang: string
          jam_operasional: string | null
          kota: string
          nama_cabang: string
          telepon: string | null
        }
        ComputedFields: never
        Insert: {
          alamat: string
          id_cabang: string
          jam_operasional?: string | null
          kota: string
          nama_cabang: string
          telepon?: string | null
        }
        Update: {
          alamat?: string
          id_cabang?: string
          jam_operasional?: string | null
          kota?: string
          nama_cabang?: string
          telepon?: string | null
        }
        Relationships: []
      }
      detail_pembelian: {
        Row: {
          harga_satuan: number
          id_detail_pembelian: string
          id_pembelian: string
          id_produk: string
          jumlah: number
          subtotal: number | null
        }
        ComputedFields: never
        Insert: {
          harga_satuan: number
          id_detail_pembelian?: string
          id_pembelian: string
          id_produk: string
          jumlah: number
          subtotal?: never
        }
        Update: {
          harga_satuan?: number
          id_detail_pembelian?: string
          id_pembelian?: string
          id_produk?: string
          jumlah?: number
          subtotal?: never
        }
        Relationships: [
          {
            foreignKeyName: "detail_pembelian_id_pembelian_fkey"
            columns: ["id_pembelian"]
            isOneToOne: false
            referencedRelation: "pembelian"
            referencedColumns: ["id_pembelian"]
          },
          {
            foreignKeyName: "detail_pembelian_id_produk_fkey"
            columns: ["id_produk"]
            isOneToOne: false
            referencedRelation: "produk"
            referencedColumns: ["id_produk"]
          },
          {
            foreignKeyName: "detail_pembelian_id_produk_fkey"
            columns: ["id_produk"]
            isOneToOne: false
            referencedRelation: "v_katalog_produk"
            referencedColumns: ["id_produk"]
          },
          {
            foreignKeyName: "detail_pembelian_id_produk_fkey"
            columns: ["id_produk"]
            isOneToOne: false
            referencedRelation: "v_produk_terlaris"
            referencedColumns: ["id_produk"]
          },
          {
            foreignKeyName: "detail_pembelian_id_produk_fkey"
            columns: ["id_produk"]
            isOneToOne: false
            referencedRelation: "v_stok_menipis"
            referencedColumns: ["id_produk"]
          },
          {
            foreignKeyName: "detail_pembelian_id_produk_fkey"
            columns: ["id_produk"]
            isOneToOne: false
            referencedRelation: "v_stok_per_cabang"
            referencedColumns: ["id_produk"]
          },
        ]
      }
      detail_penjualan: {
        Row: {
          harga_satuan: number
          id_detail_penjualan: string
          id_penjualan: string
          id_produk: string
          jumlah: number
          subtotal: number | null
        }
        ComputedFields: never
        Insert: {
          harga_satuan: number
          id_detail_penjualan?: string
          id_penjualan: string
          id_produk: string
          jumlah: number
          subtotal?: never
        }
        Update: {
          harga_satuan?: number
          id_detail_penjualan?: string
          id_penjualan?: string
          id_produk?: string
          jumlah?: number
          subtotal?: never
        }
        Relationships: [
          {
            foreignKeyName: "detail_penjualan_id_penjualan_fkey"
            columns: ["id_penjualan"]
            isOneToOne: false
            referencedRelation: "penjualan"
            referencedColumns: ["id_penjualan"]
          },
          {
            foreignKeyName: "detail_penjualan_id_produk_fkey"
            columns: ["id_produk"]
            isOneToOne: false
            referencedRelation: "produk"
            referencedColumns: ["id_produk"]
          },
          {
            foreignKeyName: "detail_penjualan_id_produk_fkey"
            columns: ["id_produk"]
            isOneToOne: false
            referencedRelation: "v_katalog_produk"
            referencedColumns: ["id_produk"]
          },
          {
            foreignKeyName: "detail_penjualan_id_produk_fkey"
            columns: ["id_produk"]
            isOneToOne: false
            referencedRelation: "v_produk_terlaris"
            referencedColumns: ["id_produk"]
          },
          {
            foreignKeyName: "detail_penjualan_id_produk_fkey"
            columns: ["id_produk"]
            isOneToOne: false
            referencedRelation: "v_stok_menipis"
            referencedColumns: ["id_produk"]
          },
          {
            foreignKeyName: "detail_penjualan_id_produk_fkey"
            columns: ["id_produk"]
            isOneToOne: false
            referencedRelation: "v_stok_per_cabang"
            referencedColumns: ["id_produk"]
          },
        ]
      }
      jasa_instalasi: {
        Row: {
          cakupan: string
          deskripsi: string
          gambar_url: string | null
          id_jasa: string
          id_kategori: string
          nama_jasa: string
          status: string
        }
        ComputedFields: never
        Insert: {
          cakupan: string
          deskripsi: string
          gambar_url?: string | null
          id_jasa: string
          id_kategori: string
          nama_jasa: string
          status?: string
        }
        Update: {
          cakupan?: string
          deskripsi?: string
          gambar_url?: string | null
          id_jasa?: string
          id_kategori?: string
          nama_jasa?: string
          status?: string
        }
        Relationships: [
          {
            foreignKeyName: "jasa_instalasi_id_kategori_fkey"
            columns: ["id_kategori"]
            isOneToOne: false
            referencedRelation: "kategori"
            referencedColumns: ["id_kategori"]
          },
          {
            foreignKeyName: "jasa_instalasi_id_kategori_fkey"
            columns: ["id_kategori"]
            isOneToOne: false
            referencedRelation: "v_katalog_produk"
            referencedColumns: ["id_kategori"]
          },
        ]
      }
      karyawan: {
        Row: {
          email: string | null
          gaji: number
          id_cabang: string
          id_karyawan: string
          jabatan: string
          nama_karyawan: string
          no_hp: string | null
          tanggal_masuk: string
        }
        ComputedFields: never
        Insert: {
          email?: string | null
          gaji: number
          id_cabang: string
          id_karyawan: string
          jabatan: string
          nama_karyawan: string
          no_hp?: string | null
          tanggal_masuk: string
        }
        Update: {
          email?: string | null
          gaji?: number
          id_cabang?: string
          id_karyawan?: string
          jabatan?: string
          nama_karyawan?: string
          no_hp?: string | null
          tanggal_masuk?: string
        }
        Relationships: [
          {
            foreignKeyName: "karyawan_id_cabang_fkey"
            columns: ["id_cabang"]
            isOneToOne: false
            referencedRelation: "cabang"
            referencedColumns: ["id_cabang"]
          },
          {
            foreignKeyName: "karyawan_id_cabang_fkey"
            columns: ["id_cabang"]
            isOneToOne: false
            referencedRelation: "v_penjualan_per_cabang"
            referencedColumns: ["id_cabang"]
          },
          {
            foreignKeyName: "karyawan_id_cabang_fkey"
            columns: ["id_cabang"]
            isOneToOne: false
            referencedRelation: "v_stok_menipis"
            referencedColumns: ["id_cabang"]
          },
          {
            foreignKeyName: "karyawan_id_cabang_fkey"
            columns: ["id_cabang"]
            isOneToOne: false
            referencedRelation: "v_stok_per_cabang"
            referencedColumns: ["id_cabang"]
          },
        ]
      }
      kategori: {
        Row: {
          deskripsi: string | null
          id_kategori: string
          nama_kategori: string
        }
        ComputedFields: never
        Insert: {
          deskripsi?: string | null
          id_kategori: string
          nama_kategori: string
        }
        Update: {
          deskripsi?: string | null
          id_kategori?: string
          nama_kategori?: string
        }
        Relationships: []
      }
      merek: {
        Row: {
          id_merek: string
          nama_merek: string
          negara_asal: string | null
        }
        ComputedFields: never
        Insert: {
          id_merek: string
          nama_merek: string
          negara_asal?: string | null
        }
        Update: {
          id_merek?: string
          nama_merek?: string
          negara_asal?: string | null
        }
        Relationships: []
      }
      pelanggan: {
        Row: {
          alamat: string | null
          checkout_token: string | null
          email: string | null
          id_pelanggan: string
          kota: string | null
          nama_pelanggan: string
          no_hp: string
          tanggal_daftar: string
        }
        ComputedFields: never
        Insert: {
          alamat?: string | null
          checkout_token?: string | null
          email?: string | null
          id_pelanggan?: string
          kota?: string | null
          nama_pelanggan: string
          no_hp: string
          tanggal_daftar?: string
        }
        Update: {
          alamat?: string | null
          checkout_token?: string | null
          email?: string | null
          id_pelanggan?: string
          kota?: string | null
          nama_pelanggan?: string
          no_hp?: string
          tanggal_daftar?: string
        }
        Relationships: []
      }
      pembelian: {
        Row: {
          id_cabang: string
          id_karyawan: string | null
          id_pembelian: string
          id_supplier: string
          status: string
          tanggal: string
          total: number
        }
        ComputedFields: never
        Insert: {
          id_cabang: string
          id_karyawan?: string | null
          id_pembelian?: string
          id_supplier: string
          status?: string
          tanggal?: string
          total?: number
        }
        Update: {
          id_cabang?: string
          id_karyawan?: string | null
          id_pembelian?: string
          id_supplier?: string
          status?: string
          tanggal?: string
          total?: number
        }
        Relationships: [
          {
            foreignKeyName: "pembelian_id_cabang_fkey"
            columns: ["id_cabang"]
            isOneToOne: false
            referencedRelation: "cabang"
            referencedColumns: ["id_cabang"]
          },
          {
            foreignKeyName: "pembelian_id_cabang_fkey"
            columns: ["id_cabang"]
            isOneToOne: false
            referencedRelation: "v_penjualan_per_cabang"
            referencedColumns: ["id_cabang"]
          },
          {
            foreignKeyName: "pembelian_id_cabang_fkey"
            columns: ["id_cabang"]
            isOneToOne: false
            referencedRelation: "v_stok_menipis"
            referencedColumns: ["id_cabang"]
          },
          {
            foreignKeyName: "pembelian_id_cabang_fkey"
            columns: ["id_cabang"]
            isOneToOne: false
            referencedRelation: "v_stok_per_cabang"
            referencedColumns: ["id_cabang"]
          },
          {
            foreignKeyName: "pembelian_id_karyawan_fkey"
            columns: ["id_karyawan"]
            isOneToOne: false
            referencedRelation: "karyawan"
            referencedColumns: ["id_karyawan"]
          },
          {
            foreignKeyName: "pembelian_id_karyawan_fkey"
            columns: ["id_karyawan"]
            isOneToOne: false
            referencedRelation: "v_kinerja_karyawan"
            referencedColumns: ["id_karyawan"]
          },
          {
            foreignKeyName: "pembelian_id_supplier_fkey"
            columns: ["id_supplier"]
            isOneToOne: false
            referencedRelation: "supplier"
            referencedColumns: ["id_supplier"]
          },
          {
            foreignKeyName: "pembelian_id_supplier_fkey"
            columns: ["id_supplier"]
            isOneToOne: false
            referencedRelation: "v_pembelian_per_supplier"
            referencedColumns: ["id_supplier"]
          },
        ]
      }
      penjualan: {
        Row: {
          checkout_token: string | null
          id_cabang: string
          id_karyawan: string | null
          id_pelanggan: string
          id_penjualan: string
          kanal: string
          metode_pembayaran: string
          status: string
          tanggal: string
          total: number
        }
        ComputedFields: never
        Insert: {
          checkout_token?: string | null
          id_cabang: string
          id_karyawan?: string | null
          id_pelanggan: string
          id_penjualan?: string
          kanal?: string
          metode_pembayaran: string
          status?: string
          tanggal?: string
          total?: number
        }
        Update: {
          checkout_token?: string | null
          id_cabang?: string
          id_karyawan?: string | null
          id_pelanggan?: string
          id_penjualan?: string
          kanal?: string
          metode_pembayaran?: string
          status?: string
          tanggal?: string
          total?: number
        }
        Relationships: [
          {
            foreignKeyName: "penjualan_id_cabang_fkey"
            columns: ["id_cabang"]
            isOneToOne: false
            referencedRelation: "cabang"
            referencedColumns: ["id_cabang"]
          },
          {
            foreignKeyName: "penjualan_id_cabang_fkey"
            columns: ["id_cabang"]
            isOneToOne: false
            referencedRelation: "v_penjualan_per_cabang"
            referencedColumns: ["id_cabang"]
          },
          {
            foreignKeyName: "penjualan_id_cabang_fkey"
            columns: ["id_cabang"]
            isOneToOne: false
            referencedRelation: "v_stok_menipis"
            referencedColumns: ["id_cabang"]
          },
          {
            foreignKeyName: "penjualan_id_cabang_fkey"
            columns: ["id_cabang"]
            isOneToOne: false
            referencedRelation: "v_stok_per_cabang"
            referencedColumns: ["id_cabang"]
          },
          {
            foreignKeyName: "penjualan_id_karyawan_fkey"
            columns: ["id_karyawan"]
            isOneToOne: false
            referencedRelation: "karyawan"
            referencedColumns: ["id_karyawan"]
          },
          {
            foreignKeyName: "penjualan_id_karyawan_fkey"
            columns: ["id_karyawan"]
            isOneToOne: false
            referencedRelation: "v_kinerja_karyawan"
            referencedColumns: ["id_karyawan"]
          },
          {
            foreignKeyName: "penjualan_id_pelanggan_fkey"
            columns: ["id_pelanggan"]
            isOneToOne: false
            referencedRelation: "pelanggan"
            referencedColumns: ["id_pelanggan"]
          },
          {
            foreignKeyName: "penjualan_id_pelanggan_fkey"
            columns: ["id_pelanggan"]
            isOneToOne: false
            referencedRelation: "v_pelanggan_teratas"
            referencedColumns: ["id_pelanggan"]
          },
        ]
      }
      penjualan_jasa: {
        Row: {
          id_jasa: string
          id_penjualan: string
          status: string
        }
        ComputedFields: never
        Insert: {
          id_jasa: string
          id_penjualan: string
          status?: string
        }
        Update: {
          id_jasa?: string
          id_penjualan?: string
          status?: string
        }
        Relationships: [
          {
            foreignKeyName: "penjualan_jasa_id_jasa_fkey"
            columns: ["id_jasa"]
            isOneToOne: false
            referencedRelation: "jasa_instalasi"
            referencedColumns: ["id_jasa"]
          },
          {
            foreignKeyName: "penjualan_jasa_id_penjualan_fkey"
            columns: ["id_penjualan"]
            isOneToOne: false
            referencedRelation: "penjualan"
            referencedColumns: ["id_penjualan"]
          },
        ]
      }
      produk: {
        Row: {
          deskripsi: string | null
          gambar_url: string | null
          garansi_bulan: number
          harga_beli: number
          harga_jual: number
          id_kategori: string
          id_merek: string
          id_produk: string
          model: string | null
          nama_produk: string
          status: string
        }
        ComputedFields: never
        Insert: {
          deskripsi?: string | null
          gambar_url?: string | null
          garansi_bulan?: number
          harga_beli: number
          harga_jual: number
          id_kategori: string
          id_merek: string
          id_produk?: string
          model?: string | null
          nama_produk: string
          status?: string
        }
        Update: {
          deskripsi?: string | null
          gambar_url?: string | null
          garansi_bulan?: number
          harga_beli?: number
          harga_jual?: number
          id_kategori?: string
          id_merek?: string
          id_produk?: string
          model?: string | null
          nama_produk?: string
          status?: string
        }
        Relationships: [
          {
            foreignKeyName: "produk_id_kategori_fkey"
            columns: ["id_kategori"]
            isOneToOne: false
            referencedRelation: "kategori"
            referencedColumns: ["id_kategori"]
          },
          {
            foreignKeyName: "produk_id_kategori_fkey"
            columns: ["id_kategori"]
            isOneToOne: false
            referencedRelation: "v_katalog_produk"
            referencedColumns: ["id_kategori"]
          },
          {
            foreignKeyName: "produk_id_merek_fkey"
            columns: ["id_merek"]
            isOneToOne: false
            referencedRelation: "merek"
            referencedColumns: ["id_merek"]
          },
          {
            foreignKeyName: "produk_id_merek_fkey"
            columns: ["id_merek"]
            isOneToOne: false
            referencedRelation: "v_katalog_produk"
            referencedColumns: ["id_merek"]
          },
        ]
      }
      stok: {
        Row: {
          id_cabang: string
          id_produk: string
          jumlah: number
        }
        ComputedFields: never
        Insert: {
          id_cabang: string
          id_produk: string
          jumlah?: number
        }
        Update: {
          id_cabang?: string
          id_produk?: string
          jumlah?: number
        }
        Relationships: [
          {
            foreignKeyName: "stok_id_cabang_fkey"
            columns: ["id_cabang"]
            isOneToOne: false
            referencedRelation: "cabang"
            referencedColumns: ["id_cabang"]
          },
          {
            foreignKeyName: "stok_id_cabang_fkey"
            columns: ["id_cabang"]
            isOneToOne: false
            referencedRelation: "v_penjualan_per_cabang"
            referencedColumns: ["id_cabang"]
          },
          {
            foreignKeyName: "stok_id_cabang_fkey"
            columns: ["id_cabang"]
            isOneToOne: false
            referencedRelation: "v_stok_menipis"
            referencedColumns: ["id_cabang"]
          },
          {
            foreignKeyName: "stok_id_cabang_fkey"
            columns: ["id_cabang"]
            isOneToOne: false
            referencedRelation: "v_stok_per_cabang"
            referencedColumns: ["id_cabang"]
          },
          {
            foreignKeyName: "stok_id_produk_fkey"
            columns: ["id_produk"]
            isOneToOne: false
            referencedRelation: "produk"
            referencedColumns: ["id_produk"]
          },
          {
            foreignKeyName: "stok_id_produk_fkey"
            columns: ["id_produk"]
            isOneToOne: false
            referencedRelation: "v_katalog_produk"
            referencedColumns: ["id_produk"]
          },
          {
            foreignKeyName: "stok_id_produk_fkey"
            columns: ["id_produk"]
            isOneToOne: false
            referencedRelation: "v_produk_terlaris"
            referencedColumns: ["id_produk"]
          },
          {
            foreignKeyName: "stok_id_produk_fkey"
            columns: ["id_produk"]
            isOneToOne: false
            referencedRelation: "v_stok_menipis"
            referencedColumns: ["id_produk"]
          },
          {
            foreignKeyName: "stok_id_produk_fkey"
            columns: ["id_produk"]
            isOneToOne: false
            referencedRelation: "v_stok_per_cabang"
            referencedColumns: ["id_produk"]
          },
        ]
      }
      supplier: {
        Row: {
          alamat: string | null
          email: string | null
          id_supplier: string
          kota: string | null
          nama_supplier: string
          telepon: string | null
        }
        ComputedFields: never
        Insert: {
          alamat?: string | null
          email?: string | null
          id_supplier: string
          kota?: string | null
          nama_supplier: string
          telepon?: string | null
        }
        Update: {
          alamat?: string | null
          email?: string | null
          id_supplier?: string
          kota?: string | null
          nama_supplier?: string
          telepon?: string | null
        }
        Relationships: []
      }
      user_roles: {
        Row: {
          id: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        ComputedFields: never
        Insert: {
          id?: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Update: {
          id?: string
          role?: Database["public"]["Enums"]["app_role"]
          user_id?: string
        }
        Relationships: []
      }
    }
    Views: {
      v_katalog_produk: {
        Row: {
          gambar_url: string | null
          garansi_bulan: number | null
          harga_jual: number | null
          id_kategori: string | null
          id_merek: string | null
          id_produk: string | null
          model: string | null
          nama_kategori: string | null
          nama_merek: string | null
          nama_produk: string | null
          status: string | null
          total_stok: number | null
        }
        ComputedFields: never
        Relationships: []
      }
      v_kinerja_karyawan: {
        Row: {
          id_karyawan: string | null
          jabatan: string | null
          jumlah_transaksi: number | null
          nama_cabang: string | null
          nama_karyawan: string | null
          total_penjualan: number | null
        }
        ComputedFields: never
        Relationships: []
      }
      v_pelanggan_teratas: {
        Row: {
          id_pelanggan: string | null
          jumlah_transaksi: number | null
          kota: string | null
          nama_pelanggan: string | null
          total_belanja: number | null
        }
        ComputedFields: never
        Relationships: []
      }
      v_pembelian_per_supplier: {
        Row: {
          id_supplier: string | null
          jumlah_pembelian: number | null
          nama_supplier: string | null
          total_pembelian: number | null
        }
        ComputedFields: never
        Relationships: []
      }
      v_penjualan_per_bulan: {
        Row: {
          bulan: string | null
          jumlah_transaksi: number | null
          total_omzet: number | null
        }
        ComputedFields: never
        Relationships: []
      }
      v_penjualan_per_cabang: {
        Row: {
          id_cabang: string | null
          jumlah_transaksi: number | null
          kota: string | null
          nama_cabang: string | null
          total_omzet: number | null
        }
        ComputedFields: never
        Relationships: []
      }
      v_produk_terlaris: {
        Row: {
          id_produk: string | null
          nama_merek: string | null
          nama_produk: string | null
          total_pendapatan: number | null
          total_terjual: number | null
        }
        ComputedFields: never
        Relationships: []
      }
      v_stok_menipis: {
        Row: {
          id_cabang: string | null
          id_produk: string | null
          jumlah: number | null
          nama_cabang: string | null
          nama_produk: string | null
        }
        ComputedFields: never
        Relationships: []
      }
      v_stok_per_cabang: {
        Row: {
          id_cabang: string | null
          id_produk: string | null
          jumlah: number | null
          nama_cabang: string | null
          nama_produk: string | null
        }
        ComputedFields: never
        Relationships: []
      }
    }
    Functions: {
      buat_pembelian: {
        Args: {
          p_id_cabang: string
          p_id_karyawan: string
          p_id_supplier: string
          p_items: Json
        }
        Returns: string
      }
      buat_penjualan_online: {
        Args: {
          p_alamat: string
          p_email: string
          p_id_cabang: string
          p_items: Json
          p_kota: string
          p_metode: string
          p_nama: string
          p_no_hp: string
        }
        Returns: string
      }
      checkout_header: { Args: { p_name: string }; Returns: string }
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
    }
    Enums: {
      app_role: "admin" | "user"
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] &
        DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] &
        DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R
      }
      ? R
      : never
    : never

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I
      }
      ? I
      : never
    : never

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U
      }
      ? U
      : never
    : never

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    | keyof DefaultSchema["Enums"]
    | { schema: keyof DatabaseWithoutInternals },
  EnumName extends (DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never) = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends (PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never) = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  public: {
    Enums: {
      app_role: ["admin", "user"],
    },
  },
} as const
