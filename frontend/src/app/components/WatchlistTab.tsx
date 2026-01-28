import { StockTable } from './StockTable';
import type { Stock } from './StockTable';

interface WatchlistTabProps {
  stocks: Stock[];
}

export function WatchlistTab({ stocks }: WatchlistTabProps) {
  return (
    <div className="flex flex-col gap-4">
      {/* Stats Bar */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-6">
          <div className="flex flex-col">
            <span className="text-sm text-slate-500 dark:text-slate-400">Showing Results</span>
            <span className="text-2xl font-semibold text-slate-900 dark:text-white">
              {stocks.length}
            </span>
          </div>
          <div className="h-12 w-px bg-slate-200 dark:bg-slate-700" />
          <div className="flex flex-col">
            <span className="text-sm text-slate-500 dark:text-slate-400">Market Status</span>
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
              <span className="text-sm font-medium text-slate-900 dark:text-white">Market Open</span>
            </div>
          </div>
          <div className="h-12 w-px bg-slate-200 dark:bg-slate-700" />
          <div className="flex flex-col">
            <span className="text-sm text-slate-500 dark:text-slate-400">Last Updated</span>
            <span className="text-sm font-medium text-slate-900 dark:text-white">
              {new Date().toLocaleTimeString('en-US', {
                hour: '2-digit',
                minute: '2-digit',
              })}
            </span>
          </div>
        </div>
        <div className="flex gap-2">
          <button className="px-4 py-2 text-sm border dark:border-slate-600 rounded-lg hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors dark:text-white">
            Export Data
          </button>
        </div>
      </div>

      {/* Stock Table */}
      <StockTable stocks={stocks} />
    </div>
  );
}