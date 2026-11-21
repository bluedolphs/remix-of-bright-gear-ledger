import io.github.spannm.jackcess.*;
import java.io.*; import java.math.BigDecimal; import java.nio.file.*; import java.sql.*; import java.time.LocalDateTime; import java.util.*;

public class BuatAccess {
  static final String DIR = "/tmp/accdb/";
  public static void main(String[] a) throws Exception {
    File out = new File(a[0]); out.delete();
    Map<String, List<String[]>> spec = new LinkedHashMap<>();
    for (String l : Files.readAllLines(Path.of(DIR + "spec.tsv"))) { String[] f = l.split("\t", -1); spec.computeIfAbsent(f[0], k -> new ArrayList<>()).add(f); }
    Map<String, String[]> pk = new HashMap<>();
    for (String l : Files.readAllLines(Path.of(DIR + "pk.tsv"))) { String[] f = l.split("\t"); pk.put(f[0], f[1].split(",")); }

    try (Database db = new DatabaseBuilder(out).withFileFormat(Database.FileFormat.V2010).create()) {
      for (var e : spec.entrySet()) {
        String t = e.getKey();
        TableBuilder tb = new TableBuilder(t);
        for (String[] f : e.getValue()) {
          DataType dt = DataType.valueOf(f[2]);
          ColumnBuilder cb = new ColumnBuilder(f[1], dt);
          if (dt == DataType.TEXT) cb.withLengthInUnits(Integer.parseInt(f[3]));
          if (f[4].equals("1")) cb.withProperty(PropertyMap.REQUIRED_PROP, true);
          if (dt == DataType.TEXT) cb.withProperty(PropertyMap.ALLOW_ZERO_LEN_PROP, false);
          if (!f[5].isEmpty()) cb.withProperty(PropertyMap.DEFAULT_VALUE_PROP, f[5]);
          if (!f[6].isEmpty()) { cb.withProperty(PropertyMap.VALIDATION_RULE_PROP, f[6]); cb.withProperty(PropertyMap.VALIDATION_TEXT_PROP, f[7]); }
          if (!f[8].isEmpty()) cb.withProperty(PropertyMap.DESCRIPTION_PROP, f[8]);
          if (dt == DataType.SHORT_DATE_TIME) cb.withProperty(PropertyMap.FORMAT_PROP, f[1].equals("tanggal") ? "General Date" : "Short Date");
          tb.addColumn(cb);
          if (f[9].equals("1")) tb.addIndex(new IndexBuilder("uq_" + f[1]).withColumns(f[1]).withUnique());
        }
        tb.addIndex(new IndexBuilder(IndexBuilder.PRIMARY_KEY_NAME).withColumns(pk.get(t)).withPrimaryKey());
        Table tbl = tb.toTable(db);
        // data
        List<String> lines = Files.readAllLines(Path.of(DIR + "data/" + t + ".tsv"));
        String[] head = lines.get(0).split("\t", -1);
        Map<String, DataType> types = new HashMap<>(); for (String[] f : e.getValue()) types.put(f[1], DataType.valueOf(f[2]));
        List<Object[]> rows = new ArrayList<>();
        for (String l : lines.subList(1, lines.size())) {
          if (l.isEmpty()) continue;
          String[] v = l.split("\t", -1); Object[] row = new Object[head.length];
          for (int i = 0; i < head.length; i++) {
            String s = v[i]; DataType dt = types.get(head[i]);
            if (s.equals("\\N")) row[i] = null;
            else if (dt == DataType.MONEY) row[i] = new BigDecimal(s);
            else if (dt == DataType.LONG) row[i] = Integer.parseInt(s);
            else if (dt == DataType.SHORT_DATE_TIME) row[i] = LocalDateTime.parse(s);
            else row[i] = s;
          }
          rows.add(row);
        }
        tbl.addRows(rows);
        System.out.println(t + ": " + tbl.getRowCount() + " baris");
      }
      for (String l : Files.readAllLines(Path.of(DIR + "rel.tsv"))) {
        if (l.isEmpty()) continue;
        String[] f = l.split("\t");
        new RelationshipBuilder(f[0], f[2]).addColumns(f[1], f[3]).withReferentialIntegrity().withName(f[0] + f[2] + "_" + f[3]).toRelationship(db);
      }
      db.getDatabaseProperties().put(PropertyMap.TITLE_PROP, "Database Nusa Elektronika");
    }

    // Cek: jalankan query versi Access dan simpan hasilnya untuk dibandingkan dengan view prototype
    new File(DIR + "hasil").mkdirs();
    try (Connection c = DriverManager.getConnection("jdbc:ucanaccess://" + out.getAbsolutePath() + ";memory=true")) {
      File[] qs = new File(DIR + "q").listFiles(); Arrays.sort(qs);
      for (File q : qs) {
        String sql = Files.readString(q.toPath()).trim(); if (sql.endsWith(";")) sql = sql.substring(0, sql.length() - 1);
        try (ResultSet r = c.createStatement().executeQuery(sql); PrintWriter w = new PrintWriter(DIR + "hasil/" + q.getName().replace(".sql", ".tsv"))) {
          int n = r.getMetaData().getColumnCount(); List<String> h = new ArrayList<>();
          for (int i = 1; i <= n; i++) h.add(r.getMetaData().getColumnLabel(i).toLowerCase());
          w.println(String.join("\t", h)); int cnt = 0;
          while (r.next()) { List<String> v = new ArrayList<>(); for (int i = 1; i <= n; i++) v.add(String.valueOf(r.getObject(i))); w.println(String.join("\t", v)); cnt++; }
          System.out.println(q.getName() + ": " + cnt + " baris");
        } catch (Exception ex) { System.out.println(q.getName() + " GAGAL: " + ex.getMessage()); }
      }
    }
    try (Database db = DatabaseBuilder.open(out)) {
      System.out.println("format " + db.getFileFormat() + ", relasi " + db.getRelationships().size());
    }
  }
}
