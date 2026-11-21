SELECT pl.id_pelanggan, pl.nama_pelanggan, pl.kota, Count(pj.id_penjualan) AS jumlah_transaksi,
       Sum(pj.total) AS total_belanja
FROM pelanggan AS pl
INNER JOIN penjualan AS pj ON pj.id_pelanggan = pl.id_pelanggan
WHERE pj.status <> 'Dibatalkan'
GROUP BY pl.id_pelanggan, pl.nama_pelanggan, pl.kota
ORDER BY Sum(pj.total) DESC;
