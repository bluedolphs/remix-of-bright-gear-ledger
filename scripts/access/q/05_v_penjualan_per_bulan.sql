SELECT Format(pj.tanggal, 'yyyy-mm') AS bulan, Count(*) AS jumlah_transaksi, Sum(pj.total) AS total_omzet
FROM penjualan AS pj
WHERE pj.status <> 'Dibatalkan'
GROUP BY Format(pj.tanggal, 'yyyy-mm')
ORDER BY Format(pj.tanggal, 'yyyy-mm');
