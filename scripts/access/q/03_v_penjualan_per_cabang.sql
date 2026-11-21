SELECT c.id_cabang, c.nama_cabang, c.kota, Count(pj.id_penjualan) AS jumlah_transaksi,
       Nz(Sum(pj.total), 0) AS total_omzet
FROM cabang AS c
LEFT JOIN (SELECT * FROM penjualan WHERE status <> 'Dibatalkan') AS pj ON pj.id_cabang = c.id_cabang
GROUP BY c.id_cabang, c.nama_cabang, c.kota
ORDER BY Nz(Sum(pj.total), 0) DESC;
