SELECT k.id_karyawan, k.nama_karyawan, k.jabatan, c.nama_cabang, Count(pj.id_penjualan) AS jumlah_transaksi,
       Nz(Sum(pj.total), 0) AS total_penjualan
FROM (karyawan AS k
INNER JOIN cabang AS c ON c.id_cabang = k.id_cabang)
LEFT JOIN (SELECT * FROM penjualan WHERE status <> 'Dibatalkan') AS pj ON pj.id_karyawan = k.id_karyawan
GROUP BY k.id_karyawan, k.nama_karyawan, k.jabatan, c.nama_cabang
ORDER BY Nz(Sum(pj.total), 0) DESC;
