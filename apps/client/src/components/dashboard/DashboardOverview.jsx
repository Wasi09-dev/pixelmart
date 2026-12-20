// Dashboard overview: stat cards + chart panels + table, all empty for now.
// Real numbers will come from APIs in later steps (design sample data not used).

function EmptyNote({ text }) {
  return (
    <div className="grid min-h-[160px] place-items-center text-center">
      <p className="text-sm font-semibold text-muted">{text}</p>
    </div>
  );
}

export default function DashboardOverview({ data }) {
  return (
    <>
      <div className="mb-5 grid grid-cols-2 gap-4 lg:grid-cols-4">
        {data.stats.map((label) => (
          <div key={label} className="rounded-2xl bg-surface2 p-[19px]">
            <span className="block text-[13px] font-bold text-muted">{label}</span>
            <b className="my-1 block text-[27px]">0</b>
            <small className="font-bold text-muted">No data yet</small>
          </div>
        ))}
      </div>

      <div className="grid gap-4 lg:grid-cols-[1.55fr_1fr]">
        <div className="min-w-0 rounded-2xl border border-border p-5">
          <h3 className="mb-4 text-base font-extrabold">{data.chartTitle}</h3>
          <EmptyNote text="No data yet — the chart will appear once there is activity." />
        </div>
        <div className="min-w-0 rounded-2xl border border-border p-5">
          <h3 className="mb-4 text-base font-extrabold">{data.sideTitle}</h3>
          <EmptyNote text="No data yet." />
        </div>
      </div>

      <div className="mt-4 min-w-0 rounded-2xl border border-border p-5">
        <h3 className="mb-4 text-base font-extrabold">{data.tableTitle}</h3>
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-sm">
            <tbody>
              <tr>
                <td className="px-2 py-[11px] font-semibold text-muted">No records yet.</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </>
  );
}
