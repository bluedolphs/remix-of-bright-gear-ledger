SELECT sp.id_supplier, sp.nama_supplier, Count(pb.id_pembelian) AS jumlah_pembelian,
       Nz(Sum(pb.total), 0) AS total_pembelian
FROM supplier AS sp
LEFT JOIN pembelian AS pb ON pb.id_supplier = sp.id_supplier
GROUP BY sp.id_supplier, sp.nama_supplier
ORDER BY Nz(Sum(pb.total), 0) DESC;
