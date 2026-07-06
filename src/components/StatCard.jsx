import Card from "./Card";

export default function StatCard({ label, value, accent = false }) {
  return (
    <Card className="flex flex-col gap-1">
      <span className="text-sm text-gray-500">{label}</span>
      <span
        className={`text-3xl font-bold ${accent ? "text-gold-500" : "text-primary-500"}`}
      >
        {value}
      </span>
    </Card>
  );
}
