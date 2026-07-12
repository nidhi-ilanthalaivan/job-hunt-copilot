type Props = {
  total: number;
  applied: number;
  interviewing: number;
  offers: number;
};

export default function DashboardStats({ total, applied, interviewing, offers }: Props) {
  const stats = [
    { label: "Total tracked", value: total, color: "text-neutral-900" },
    { label: "Applied", value: applied, color: "text-blue-600" },
    { label: "In interviews", value: interviewing, color: "text-indigo-600" },
    { label: "Offers", value: offers, color: "text-green-600" },
  ];

  return (
    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
      {stats.map((s) => (
        <div key={s.label} className="rounded-xl border border-neutral-200 bg-white p-4">
          <div className={`text-2xl font-bold ${s.color}`}>{s.value}</div>
          <div className="text-xs text-neutral-500 mt-1">{s.label}</div>
        </div>
      ))}
    </div>
  );
}
