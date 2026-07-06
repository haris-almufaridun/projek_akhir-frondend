import Card from "../../components/Card";
import PageHeader from "../../components/PageHeader";

export default function Tentang() {
  return (
    <div>
      <PageHeader
        title="Tentang Kami"
        subtitle="Mengenal lebih jauh Universitas Nurul Huda dan Sistem Informasi Alumni & Karir."
        compact
      />
      <div className="mx-auto max-w-4xl px-6 py-12">
        <Card className="flex flex-col gap-4">
          <p>
            Pusat Pengembangan Karir Alumni (PPKA) Universitas Nurul Huda hadir untuk
            menjembatani alumni, mahasiswa, dan dunia industri melalui pendataan alumni
            (tracer study) yang berkelanjutan serta penyediaan informasi lowongan karir yang
            relevan.
          </p>
          <p>
            Sistem ini membantu pihak kampus dalam memantau penyerapan alumni di dunia kerja,
            mendukung kebutuhan akreditasi program studi, dan memperluas jejaring kemitraan
            dengan perusahaan/instansi.
          </p>
        </Card>
      </div>
    </div>
  );
}
