import { Briefcase, PieChart, TrendingUp, DollarSign } from 'lucide-react';

export function PortfolioTab() {
  return (
    <div className="flex-1 bg-white border rounded-lg shadow-sm p-8">
      <div className="flex flex-col items-center justify-center h-full text-center">
        <div className="w-16 h-16 bg-green-50 rounded-full flex items-center justify-center mb-4">
          <Briefcase className="h-8 w-8 text-green-600" />
        </div>
        <h3 className="text-xl font-semibold text-slate-900 mb-2">Portfolio Tracking</h3>
        <p className="text-slate-500 mb-6 max-w-md">
          Track your investment portfolio performance, monitor gains and losses, and analyze your
          asset allocation across different sectors and asset classes.
        </p>
        <button className="inline-flex items-center gap-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors">
          <DollarSign className="h-4 w-4" />
          Add Holdings
        </button>
        <div className="mt-8 grid grid-cols-3 gap-4 text-left">
          <div className="p-4 bg-slate-50 rounded-lg">
            <TrendingUp className="h-5 w-5 text-green-600 mb-2" />
            <div className="text-sm font-medium text-slate-900">Performance</div>
            <div className="text-xs text-slate-500 mt-1">Track P&L in real-time</div>
          </div>
          <div className="p-4 bg-slate-50 rounded-lg">
            <PieChart className="h-5 w-5 text-green-600 mb-2" />
            <div className="text-sm font-medium text-slate-900">Asset Allocation</div>
            <div className="text-xs text-slate-500 mt-1">Visualize your holdings</div>
          </div>
          <div className="p-4 bg-slate-50 rounded-lg">
            <Briefcase className="h-5 w-5 text-green-600 mb-2" />
            <div className="text-sm font-medium text-slate-900">Diversification</div>
            <div className="text-xs text-slate-500 mt-1">Balance your portfolio</div>
          </div>
        </div>
      </div>
    </div>
  );
}
