interface HistoryItem {
  id: number | string;
  action: string;
  created_at: string;
  catatan?: string;
}

interface DetailHistoryListProps {
  histories: HistoryItem[];
}

export function DetailHistoryList({ histories }: DetailHistoryListProps) {
  return (
    <div>
      <h4 className="text-xs font-bold uppercase text-slate-500 tracking-wider mb-2">
        Riwayat Penanganan
      </h4>
      <div className="space-y-2">
        {histories.map((hist) => (
          <div
            key={hist.id}
            className="flex items-start gap-3 p-3 rounded-xl bg-slate-50 border border-slate-200/60 text-xs"
          >
            <div className="w-2 h-2 rounded-full bg-emerald-600 mt-1.5 shrink-0" />
            <div className="flex-1">
              <div className="flex items-center justify-between">
                <span className="font-bold text-slate-800">{hist.action}</span>
                <span className="text-[10px] text-slate-400">
                  {new Date(hist.created_at).toLocaleString("id-ID")}
                </span>
              </div>
              <p className="text-slate-600 mt-0.5">{hist.catatan}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
