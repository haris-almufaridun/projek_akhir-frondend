import Card from "./Card";

export default function ChartCard({ title, children }) {
  return (
    <Card className="flex flex-col gap-4">
      <h3 className="text-base font-semibold text-primary-700">{title}</h3>
      <div className="h-72">{children}</div>
    </Card>
  );
}
