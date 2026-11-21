SELECT p.id_produk, p.nama_produk, m.nama_merek, Sum(d.jumlah) AS total_terjual,
       Sum(d.subtotal) AS total_pendapatan
FROM ((detail_penjualan AS d
INNER JOIN penjualan AS pj ON pj.id_penjualan = d.id_penjualan)
INNER JOIN produk AS p ON p.id_produk = d.id_produk)
INNER JOIN merek AS m ON m.id_merek = p.id_merek
WHERE pj.status <> 'Dibatalkan'
GROUP BY p.id_produk, p.nama_produk, m.nama_merek
ORDER BY Sum(d.jumlah) DESC, Sum(d.subtotal) DESC;
