import { Link } from "react-router-dom";
import Button from "../../components/Button";

export default function AksesDitolak() {
  return (
    <div className="mx-auto flex max-w-md flex-col items-center gap-4 px-6 py-24 text-center">
      <h1 className="text-2xl font-bold text-primary-700">Akses Ditolak</h1>
      <p className="text-gray-600">Anda tidak memiliki hak akses untuk membuka halaman ini.</p>
      <Link to="/">
        <Button variant="primary">Kembali ke Beranda</Button>
      </Link>
    </div>
  );
}
