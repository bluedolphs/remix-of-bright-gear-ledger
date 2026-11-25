"""Append linked PPN tables to a supplied workbook without changing original cells."""
from copy import copy
from datetime import datetime
from pathlib import Path
import sys
from openpyxl import load_workbook
from openpyxl.styles import Font, Alignment
from openpyxl.comments import Comment
from openpyxl.utils import get_column_letter

SOURCE = 'https://www.pajak.go.id/id/peraturan/ob1jjz41VB-131-tahun-2024'
TAX_ID = 'TAX001'

def generate(source, destination):
    wb = load_workbook(source)
    template = wb['produk']['A1']
    def sheet(name, headers, rows):
        ws = wb.create_sheet(name)
        ws.append(headers)
        for row in rows:
            ws.append(row)
        for c in ws[1]:
            c._style = copy(template._style)
            c.alignment = Alignment(wrap_text=True, vertical='top')
        ws.row_dimensions[1].height = 32
        for row in ws.iter_rows(min_row=2):
            for c in row:
                c.font = Font(name='Arial', size=10, color='008000' if c.data_type == 'f' else '000000')
                c.alignment = Alignment(vertical='top')
        for i, h in enumerate(headers, 1):
            ws.column_dimensions[get_column_letter(i)].width = max(16, min(30, len(h)+3))
        ws.freeze_panes = 'A2'
        ws.auto_filter.ref = ws.dimensions
        return ws

    tax = sheet('tax', ['id_tax','nama_tax','jenis_tax','tarif_ppn','dpp_pembilang','dpp_penyebut','tarif_efektif','tanggal_mulai','tanggal_selesai','objek_tax','syarat_pemungut','dasar_hukum'], [
        [TAX_ID,'PPN elektronik nonmewah','PPN',0.12,11,12,'=D2*E2/F2',datetime(2025,1,1),None,'BKP nonmewah','PKP','PMK 131 Tahun 2024 Pasal 3']])
    for addr in ['D2','G2']:
        tax[addr].number_format = '0.0%'
    tax['H2'].number_format = 'yyyy-mm-dd'
    for addr in ['D2','E2','F2','H2','L2']:
        tax[addr].comment = Comment(f'Sumber: DJP, PMK 131 Tahun 2024, Pasal 3 dan 5; diperiksa 25 November 2026. {SOURCE}', 'Sumber')

    for name in ['produk','sales_order','detail_sales_order','invoice']:
        ws = wb[name]
        col = ws.max_column+1
        cell = ws.cell(1,col,'id_tax'); cell._style = copy(template._style)
        for r in range(2,ws.max_row+1):
            ws.cell(r,col,TAX_ID).font = Font(name='Arial',size=10)
        ws.column_dimensions[get_column_letter(col)].width = 12
        if ws.auto_filter.ref:
            ws.auto_filter.ref = ws.dimensions

    rows=[]
    for r in range(2,wb['invoice'].max_row+1):
        rows.append([f'TXI{r-1:05d}',f"=invoice!A{r}",TAX_ID,f"=invoice!C{r}",f"=invoice!F{r}",
            f'=E{r}*tax!$E$2/tax!$F$2',f'=ROUND(F{r}*tax!$D$2,0)',f'=E{r}+G{r}',
            f'=invoice!J{r}',f'=G{r}-I{r}',f'=IF(J{r}=0,"Sesuai","Periksa")'])
    ti = sheet('tax_invoice',['id_tax_invoice','no_invoice','id_tax','tanggal_invoice','nilai_sebelum_ppn_rp','dpp_nilai_lain_rp','ppn_hitung_rp','total_dengan_ppn_rp','ppn_asli_rp','selisih_ppn_rp','validasi'], rows)
    for r in range(2,ti.max_row+1):
        ti.cell(r,4).number_format='yyyy-mm-dd hh:mm'
        for c in range(5,11):
            ti.cell(r,c).number_format='#,##0.00;(#,##0.00);"-"' if c==6 else '#,##0;(#,##0);"-"'

    sheet('relasi_tax',['tabel_induk','primary_key','tabel_anak','foreign_key','relasi'],[
        ['tax','id_tax',name,'id_tax','1:N'] for name in ['produk','sales_order','detail_sales_order','invoice','tax_invoice']
    ]+[['invoice','no_invoice','tax_invoice','no_invoice','1:1 (unik)']])
    notes = [
        ['Ruang lingkup','Penambahan Excel saja; aplikasi dan database prototype tidak diubah.'],
        ['Data asli','Seluruh sheet, ID, harga, PPN, dan total asli dipertahankan; id_tax ditambahkan pada 4 tabel.'],
        ['Asumsi PKP','Data contoh diasumsikan toko berstatus PKP. Non-PKP tidak memungut PPN; konfirmasi sebelum pemakaian nyata.'],
        ['Objek','Elektronik biasa pada file diasumsikan BKP nonmewah. Harga tinggi/label premium tidak otomatis berarti dikenai PPnBM.'],
        ['Aturan','Sejak 1 Januari 2025: PPN = 12% x (11/12 x harga jual sebelum PPN), efektif 11%.'],
        ['Harga','Mengikuti file asli: harga dan subtotal sebelum PPN. Tidak menambah PPN kedua kali pada total yang sudah termasuk PPN.'],
        ['DPP','tax_invoice menghitung DPP presisi penuh, baru membulatkan PPN ke rupiah; DPP bulat pada sheet asli tetap utuh.'],
        ['Ongkir','Perhitungan mengikuti total_tagihan asli; ongkir tidak ditambahkan ulang. Perlakuan ongkir nyata perlu mengikuti rincian tagihan.'],
        ['Invoice','Invoice komersial bukan Faktur Pajak resmi. Nomor Faktur Pajak/NPWP/NITKU tidak dibuat-buat.'],
        ['PPN masukan','Tidak dibuat karena workbook tidak memiliki transaksi pembelian atau Faktur Pajak pemasok.'],
        ['Microsoft Access','Impor sheet tax terlebih dahulu; id_tax: Short Text (10), tarif: Double, tanggal: Date/Time.'],
        ['Relasi Access','Set PK tax.id_tax dan tax_invoice.id_tax_invoice; no_invoice tax_invoice unik. Relasi mengikuti relasi_tax; Excel tidak menegakkan foreign key.'],
        ['Rumus Access','Rumus Excel dihitung dan dicache untuk impor; Access tidak membawa rumus Excel sebagai query otomatis.'],
        ['Tanggal acuan','Diperiksa 25 November 2026; konfirmasi perubahan aturan sebelum dipakai untuk pelaporan pajak nyata.'],
        ['Sumber resmi',SOURCE],
    ]
    ws=sheet('panduan_tax',['topik','keterangan'],notes)
    ws.column_dimensions['A'].width=24
    ws.column_dimensions['B'].width=105
    for r in range(2,ws.max_row+1):
        ws.cell(r,2).alignment=Alignment(wrap_text=True,vertical='top')
        ws.row_dimensions[r].height=34
    Path(destination).parent.mkdir(parents=True,exist_ok=True)
    wb.save(destination)

if __name__ == '__main__':
    generate(sys.argv[1],sys.argv[2])