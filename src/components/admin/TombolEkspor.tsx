import { useState } from "react";
import { FileSpreadsheet } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { buatFileExcel, namaFileLaporan, type LembarExcel } from "@/lib/ekspor-excel";
import { formatTanggal } from "@/lib/format";
import { deliverFile } from "@/lib/unduh";

/** Tombol "Ekspor Excel": ambil data terbaru, susun lembar laporan, lalu unduh / bagikan file. */
export function TombolEkspor({ jenis, label, buatLembar }: { jenis: string; label: string; buatLembar: () => Promise<LembarExcel[]> }) {
  const [proses, setProses] = useState(false);

  async function ekspor() {
    setProses(true);
    try {
      const lembar = await buatLembar();
      const keterangan = `Nusa Elektronika · ${label} · dibuat ${formatTanggal(new Date().toISOString(), true)} WIB`;
      const blob = await buatFileExcel(lembar, keterangan);
      const nama = namaFileLaporan(jenis);
      await deliverFile(blob, nama);
      toast.success(`${nama} siap dibagikan`);
    } catch (e) {
      toast.error(`Gagal membuat Excel: ${(e as Error).message}`);
    } finally {
      setProses(false);
    }
  }

  return (
    <Button variant="outline" onClick={ekspor} disabled={proses}>
      <FileSpreadsheet /> {proses ? "Menyiapkan..." : "Ekspor Excel"}
    </Button>
  );
}
