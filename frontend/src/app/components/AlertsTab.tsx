import { Bell, Plus, AlertCircle, TrendingUp, TrendingDown } from 'lucide-react';

export function AlertsTab() {
  return (
    <div className="flex-1 bg-white border rounded-lg shadow-sm p-8">
      <div className="flex flex-col items-center justify-center h-full text-center">
        <div className="w-16 h-16 bg-orange-50 rounded-full flex items-center justify-center mb-4">
          <Bell className="h-8 w-8 text-orange-600" />
        </div>
        <h3 className="text-xl font-semibold text-slate-900 mb-2">Price Alerts</h3>
        <p className="text-slate-500 mb-6 max-w-md">
          Set up custom price alerts to get notified when stocks hit your target prices, break through
          resistance levels, or experience significant volume changes.
        </p>
        <button className="inline-flex items-center gap-2 px-4 py-2 bg-orange-600 text-white rounded-lg hover:bg-orange-700 transition-colors">
          <Plus className="h-4 w-4" />
          Create Alert
        </button>
        <div className="mt-8 grid grid-cols-3 gap-4 text-left">
          <div className="p-4 bg-slate-50 rounded-lg">
            <TrendingUp className="h-5 w-5 text-orange-600 mb-2" />
            <div className="text-sm font-medium text-slate-900">Price Targets</div>
            <div className="text-xs text-slate-500 mt-1">Get notified on targets</div>
          </div>
          <div className="p-4 bg-slate-50 rounded-lg">
            <AlertCircle className="h-5 w-5 text-orange-600 mb-2" />
            <div className="text-sm font-medium text-slate-900">Breakout Alerts</div>
            <div className="text-xs text-slate-500 mt-1">Track key levels</div>
          </div>
          <div className="p-4 bg-slate-50 rounded-lg">
            <TrendingDown className="h-5 w-5 text-orange-600 mb-2" />
            <div className="text-sm font-medium text-slate-900">Volume Spikes</div>
            <div className="text-xs text-slate-500 mt-1">Monitor unusual activity</div>
          </div>
        </div>
      </div>
    </div>
  );
}
