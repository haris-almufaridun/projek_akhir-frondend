const styles = {
  Aktif: "bg-primary-50 text-primary-600",
  "Sudah Bekerja": "bg-primary-50 text-primary-600",
  Menunggu: "bg-gold-100 text-gold-600",
  default: "bg-gray-100 text-gray-600",
};

export default function Badge({ status }) {
  const style = styles[status] || styles.default;
  return (
    <span className={`inline-block rounded-full px-3 py-1 text-xs font-medium ${style}`}>
      {status}
    </span>
  );
}
