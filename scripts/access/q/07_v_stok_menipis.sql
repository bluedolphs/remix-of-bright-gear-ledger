SELECT c.id_cabang, c.nama_cabang, p.id_produk, p.nama_produk, s.jumlah
FROM (stok AS s
INNER JOIN cabang AS c ON c.id_cabang = s.id_cabang)
INNER JOIN produk AS p ON p.id_produk = s.id_produk
WHERE s.jumlah < 5
ORDER BY s.jumlah, c.id_cabang;
