import Card from "./Card";
import Button from "./Button";
import { formatDate } from "../utils/formatDate";

export default function JobCard({ job }) {
  return (
    <Card className="flex flex-col gap-3">
      <div>
        <h3 className="text-lg font-semibold text-primary-700">{job.posisi}</h3>
        <p className="text-sm text-gray-500">{job.perusahaan}</p>
      </div>
      <p className="text-sm text-gray-600 line-clamp-3">{job.deskripsi}</p>
      <div className="flex items-center justify-between text-xs text-gray-400">
        <span>{job.lokasi}</span>
        <span>Ditutup {formatDate(job.tanggal_tutup)}</span>
      </div>
      <a href={job.link_eksternal} target="_blank" rel="noopener noreferrer">
        <Button variant="secondary" className="w-full">
          Lihat di Website Perusahaan
        </Button>
      </a>
    </Card>
  );
}
