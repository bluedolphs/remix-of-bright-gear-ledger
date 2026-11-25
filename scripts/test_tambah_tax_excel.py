import importlib.util
from pathlib import Path
import tempfile
import unittest
from openpyxl import Workbook, load_workbook

spec = importlib.util.spec_from_file_location('tax_overlay',Path(__file__).with_name('tambah_tax_excel.py'))
module = importlib.util.module_from_spec(spec)
spec.loader.exec_module(module)

class TaxTests(unittest.TestCase):
    def test_non_luxury_ppn_and_original_preservation(self):
        with tempfile.TemporaryDirectory() as tmp:
            source=Path(tmp)/'input.xlsx'; out=Path(tmp)/'out.xlsx'
            wb=Workbook(); wb.remove(wb.active)
            for name in ['produk','sales_order','detail_sales_order','invoice']:
                ws=wb.create_sheet(name)
                ws.append(['id']+['col']*10)
                ws.append(['INV001',None,None,None,None,1000000,None,None,None,110000,None])
            wb.save(source)
            module.generate(source,out)
            result=load_workbook(out)
            tax=result['tax']
            self.assertEqual(tax['D2'].value,0.12)
            self.assertEqual(tax['E2'].value,11)
            self.assertEqual(tax['F2'].value,12)
            self.assertAlmostEqual(tax['D2'].value*tax['E2'].value/tax['F2'].value*1000000,110000)
            self.assertEqual(result['invoice']['F2'].value,1000000)
            self.assertEqual(result['invoice']['J2'].value,110000)
            self.assertEqual(result['tax_invoice']['G2'].value,'=ROUND(F2*tax!$D$2,0)')

if __name__ == '__main__':
    unittest.main()