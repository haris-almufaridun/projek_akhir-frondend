import { useMemo, useState } from "react";

export default function DataTable({ columns, data, searchKeys = [] }) {
  const [query, setQuery] = useState("");

  const filtered = useMemo(() => {
    if (!query || searchKeys.length === 0) return data;
    const q = query.toLowerCase();
    return data.filter((row) =>
      searchKeys.some((key) => String(row[key] ?? "").toLowerCase().includes(q)),
    );
  }, [data, query, searchKeys]);

  return (
    <div className="flex flex-col gap-3">
      {searchKeys.length > 0 && (
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Cari..."
          className="w-full max-w-xs rounded-xl border border-gray-200 px-4 py-2 text-sm outline-none focus:border-primary-500 focus:ring-1 focus:ring-primary-500"
        />
      )}
      <div className="overflow-x-auto rounded-card border border-primary-50">
        <table className="w-full text-left text-sm">
          <thead className="bg-primary-50/60 text-primary-700">
            <tr>
              {columns.map((col) => (
                <th key={col.key} className="px-4 py-3 font-semibold">
                  {col.header}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {filtered.length === 0 && (
              <tr>
                <td colSpan={columns.length} className="px-4 py-6 text-center text-gray-400">
                  Tidak ada data.
                </td>
              </tr>
            )}
            {filtered.map((row, i) => (
              <tr key={row.id ?? i} className="border-t border-primary-50">
                {columns.map((col) => (
                  <td key={col.key} className="px-4 py-3">
                    {col.render ? col.render(row) : row[col.key]}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
