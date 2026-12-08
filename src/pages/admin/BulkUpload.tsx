import { useState } from 'react';
import * as XLSX from 'xlsx';
import { supabase } from '@/lib/supabase';
import { uploadImageToS3 } from '@/services/s3Upload';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Upload, Loader2 } from "lucide-react";

interface Row {
  brand: string;
  product_title: string;
  price: number;
  frontPic: string;
  hoverPic: string;
}

export default function BulkUpload() {
  const [rows, setRows] = useState<Row[]>([]);
  const [processing, setProcessing] = useState(false);
  const [progress, setProgress] = useState({ done: 0, total: 0, errors: 0 });
  const [log, setLog] = useState<string[]>([]);

  const handleFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      const wb = XLSX.read(ev.target?.result, { type: 'binary' });
      const ws = wb.Sheets[wb.SheetNames[0]];
      const json = XLSX.utils.sheet_to_json<any>(ws);
      const findKey = (obj: any, ...names: string[]) => {
        const keys = Object.keys(obj);
        for (const n of names) {
          const k = keys.find((kk) => kk.trim().toLowerCase() === n.toLowerCase());
          if (k) return obj[k];
        }
        // fallback: substring match
        for (const n of names) {
          const k = keys.find((kk) => kk.trim().toLowerCase().includes(n.toLowerCase()));
          if (k) return obj[k];
        }
        return undefined;
      };
      const parsed: Row[] = json.map((r) => ({
        brand: String(findKey(r, 'brand') ?? ''),
        product_title: String(findKey(r, 'product_title', 'product title', 'title', 'product') ?? ''),
        price: Number(findKey(r, 'price') ?? 0) || 0,
        frontPic: String(findKey(r, 'front', 'pic', 'image') ?? ''),
        hoverPic: String(findKey(r, 'hover') ?? ''),
      }));
      if (parsed.length) console.log('sample keys:', Object.keys(json[0]), 'first row:', parsed[0]);
      setRows(parsed);
      setLog([`Parsed ${parsed.length} rows.`]);
    };
    reader.readAsBinaryString(file);
  };

  const slugify = (s: string) =>
    s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 60);

  const process = async () => {
    setProcessing(true);
    setProgress({ done: 0, total: rows.length, errors: 0 });
    setLog((l) => [...l, 'Starting processing...']);
    for (let i = 0; i < rows.length; i++) {
      const r = rows[i];
      try {
        // download front image
        let frontUrl = r.frontPic;
        let hoverUrl = r.hoverPic;
        const slug = slugify(r.product_title) || `product-${i}`;

        // upload front
        if (r.frontPic) {
          const res = await fetch(r.frontPic);
          const blob = await res.blob();
          const file = new File([blob], `${slug}-front.jpg`, { type: blob.type || 'image/jpeg' });
          const up = await uploadImageToS3(file, 'fashion');
          if (up.success && up.imageUrl) frontUrl = up.imageUrl;
        }
        if (r.hoverPic && r.hoverPic !== r.frontPic) {
          const res = await fetch(r.hoverPic);
          const blob = await res.blob();
          const file = new File([blob], `${slug}-hover.jpg`, { type: blob.type || 'image/jpeg' });
          const up = await uploadImageToS3(file, 'fashion');
          if (up.success && up.imageUrl) hoverUrl = up.imageUrl;
        }

        const images = [frontUrl, hoverUrl].filter(Boolean).filter((v, idx, arr) => arr.indexOf(v) === idx);

        const { error } = await supabase.from('products').insert({
          name: r.product_title,
          description: r.product_title,
          price: r.price,
          brand: r.brand,
          category: r.brand,
          image: frontUrl,
          images,
          stock: 0,
          sku: `SKU-${i + 1}`,
        });
        if (error) throw error;

        setProgress((p) => ({ ...p, done: p.done + 1 }));
        setLog((l) => [...l, `✓ ${r.product_title}`]);
      } catch (err: any) {
        setProgress((p) => ({ ...p, done: p.done + 1, errors: p.errors + 1 }));
        setLog((l) => [...l, `✗ ${r.product_title}: ${err.message}`]);
      }
    }
    setProcessing(false);
    setLog((l) => [...l, 'Done.']);
  };

  return (
    <div className="p-6 space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Bulk Product Upload (Excel)</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <Label>Excel file (.xlsx / .xls / .csv)</Label>
            <Input type="file" accept=".xlsx,.xls,.csv" onChange={handleFile} disabled={processing} />
          </div>
          {rows.length > 0 && (
            <div className="text-sm text-muted-foreground">
              Parsed {rows.length} rows. Preview:
              <div className="max-h-40 overflow-auto border rounded mt-2">
                <table className="w-full text-xs">
                  <thead><tr className="bg-muted"><th className="p-1">Brand</th><th className="p-1">Title</th><th className="p-1">Price</th></tr></thead>
                  <tbody>
                    {rows.slice(0, 5).map((r, i) => (
                      <tr key={i}><td className="p-1">{r.brand}</td><td className="p-1">{r.product_title}</td><td className="p-1">{r.price}</td></tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
          <Button onClick={process} disabled={processing || rows.length === 0}>
            {processing ? <><Loader2 className="mr-2 h-4 w-4 animate-spin" /> Processing {progress.done}/{progress.total}</> : <><Upload className="mr-2 h-4 w-4" /> Process & Upload</>}
          </Button>
          {processing && (
            <div className="text-sm">Errors: {progress.errors}</div>
          )}
          <div className="max-h-60 overflow-auto border rounded p-2 text-xs font-mono bg-muted/30">
            {log.map((l, i) => <div key={i}>{l}</div>)}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
