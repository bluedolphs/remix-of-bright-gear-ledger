SELECT p.id_produk, p.nama_produk, p.model, k.id_kategori, k.nama_kategori, m.id_merek, m.nama_merek,
       p.harga_jual, p.garansi_bulan, p.gambar_url, p.status, Nz(Sum(s.jumlah), 0) AS total_stok
FROM ((produk AS p
INNER JOIN kategori AS k ON k.id_kategori = p.id_kategori)
INNER JOIN merek AS m ON m.id_merek = p.id_merek)
LEFT JOIN stok AS s ON s.id_produk = p.id_produk
GROUP BY p.id_produk, p.nama_produk, p.model, k.id_kategori, k.nama_kategori, m.id_merek, m.nama_merek,
         p.harga_jual, p.garansi_bulan, p.gambar_url, p.status
ORDER BY p.id_produk;
