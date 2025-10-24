import React from 'react';
import { Button } from './ui/Button';
import { Input } from './ui/Input';
import { Select } from './ui/Select';
import { createReport } from '../utils/api';
import { CreateReportPayload } from '../types';
import { toast } from 'sonner';

interface Props {
  open: boolean;
  onClose(): void;
  walletAddress?: string;
  onCreated(): void; // refresh list
}

const categories = [
  { value: 'infrastruktur', label: 'Infrastruktur' },
  { value: 'lingkungan', label: 'Lingkungan' },
  { value: 'keamanan', label: 'Keamanan' },
];

export default function SubmitReportModal({ open, onClose, walletAddress, onCreated }: Props) {
  const [title, setTitle] = React.useState('');
  const [description, setDescription] = React.useState('');
  const [category, setCategory] = React.useState('infrastruktur');

  const [desa, setDesa] = React.useState('');
  const [kecamatan, setKecamatan] = React.useState('');
  const [kabupaten, setKabupaten] = React.useState('');
  const [provinsi, setProvinsi] = React.useState('');

  const [latitude, setLatitude] = React.useState<string>('');
  const [longitude, setLongitude] = React.useState<string>('');
  const [imageData, setImageData] = React.useState<string | undefined>(undefined);

  const [submitting, setSubmitting] = React.useState(false);

  React.useEffect(() => {
    if (!open) {
      setTitle('');
      setDescription('');
      setCategory('infrastruktur');
      setDesa('');
      setKecamatan('');
      setKabupaten('');
      setProvinsi('');
      setLatitude('');
      setLongitude('');
      setImageData(undefined);
    }
  }, [open]);

  if (!open) return null;

  const onUploadImage: React.ChangeEventHandler<HTMLInputElement> = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      setImageData(reader.result as string);
    };
    reader.readAsDataURL(file);
  };

  const handleSubmit = async () => {
    if (!walletAddress) {
      toast.error('Silakan connect wallet terlebih dahulu');
      return;
    }
    if (!title || !description || !category || !desa || !kecamatan || !kabupaten || !provinsi) {
      toast.error('Mohon lengkapi semua field wajib');
      return;
    }
    setSubmitting(true);
    try {
      const payload: CreateReportPayload = {
        title,
        description,
        category,
        desa,
        kecamatan,
        kabupaten,
        provinsi,
        latitude: latitude ? Number(latitude) : undefined,
        longitude: longitude ? Number(longitude) : undefined,
        imageData,
        walletAddress,
      };
      await createReport(payload);
      toast.success('Laporan berhasil dibuat!');
      onClose();
      onCreated();
    } catch (e: any) {
      toast.error(e?.message || 'Gagal membuat laporan');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4">
      <div className="card w-full max-w-2xl p-6 space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-semibold">Buat Laporan</h2>
          <Button variant="outline" onClick={onClose}>Tutup</Button>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Input label="Judul*" value={title} onChange={(e) => setTitle(e.target.value)} />
          <Select label="Kategori*" value={category} onChange={(e) => setCategory(e.target.value)} options={categories} />
          <div className="sm:col-span-2">
            <label className="text-sm text-gray-300">Deskripsi*</label>
            <textarea
              className="mt-1 w-full rounded-md border border-border bg-transparent px-3 py-2 outline-none focus:ring-2 focus:ring-primary"
              rows={4}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
            />
          </div>
          <Input label="Desa*" value={desa} onChange={(e) => setDesa(e.target.value)} />
          <Input label="Kecamatan*" value={kecamatan} onChange={(e) => setKecamatan(e.target.value)} />
          <Input label="Kabupaten*" value={kabupaten} onChange={(e) => setKabupaten(e.target.value)} />
          <Input label="Provinsi*" value={provinsi} onChange={(e) => setProvinsi(e.target.value)} />
          <Input label="Latitude" value={latitude} onChange={(e) => setLatitude(e.target.value)} placeholder="-6.9174" />
          <Input label="Longitude" value={longitude} onChange={(e) => setLongitude(e.target.value)} placeholder="107.6191" />
          <div className="sm:col-span-2 space-y-1">
            <label className="text-sm text-gray-300">Upload Gambar</label>
            <input type="file" accept="image/*" onChange={onUploadImage} />
            {imageData && (
              <img src={imageData} alt="preview" className="mt-2 max-h-40 rounded-md border border-border object-cover" />
            )}
          </div>
        </div>
        <div className="flex justify-end gap-2">
          <Button variant="outline" onClick={onClose}>Batal</Button>
          <Button onClick={handleSubmit} disabled={submitting}>{submitting ? 'Mengirim…' : 'Kirim Laporan'}</Button>
        </div>
      </div>
    </div>
  );
}
