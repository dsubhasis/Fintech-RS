import { X } from 'lucide-react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from './ui/dialog';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';

interface MAChartModalProps {
  isOpen: boolean;
  onClose: () => void;
  symbol: string;
  name: string;
  chartData: Array<{
    date: string;
    price: number;
    ma20: number;
    ma50: number;
    ma100: number;
    ma200: number;
  }>;
}

export function MAChartModal({ isOpen, onClose, symbol, name, chartData }: MAChartModalProps) {
  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-5xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <div className="flex items-center justify-between">
            <div>
              <DialogTitle className="text-xl font-semibold">
                Moving Averages - {symbol}
              </DialogTitle>
              <p className="text-sm text-slate-500 mt-1">{name}</p>
            </div>
            <button
              onClick={onClose}
              className="rounded-full p-2 hover:bg-slate-100 transition-colors"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </DialogHeader>

        <div className="mt-4 space-y-4">
          {/* Chart */}
          <div className="bg-white border rounded-lg p-4">
            <ResponsiveContainer width="100%" height={400}>
              <LineChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis 
                  dataKey="date" 
                  stroke="#64748b"
                  tick={{ fontSize: 12 }}
                />
                <YAxis 
                  stroke="#64748b"
                  tick={{ fontSize: 12 }}
                  domain={['auto', 'auto']}
                />
                <Tooltip 
                  contentStyle={{
                    backgroundColor: 'white',
                    border: '1px solid #e2e8f0',
                    borderRadius: '8px',
                    padding: '12px'
                  }}
                />
                <Legend />
                <Line 
                  type="monotone" 
                  dataKey="price" 
                  stroke="#0f172a" 
                  strokeWidth={2}
                  name="Price"
                  dot={false}
                />
                <Line 
                  type="monotone" 
                  dataKey="ma20" 
                  stroke="#3b82f6" 
                  strokeWidth={2}
                  name="MA 20"
                  dot={false}
                />
                <Line 
                  type="monotone" 
                  dataKey="ma50" 
                  stroke="#10b981" 
                  strokeWidth={2}
                  name="MA 50"
                  dot={false}
                />
                <Line 
                  type="monotone" 
                  dataKey="ma100" 
                  stroke="#f59e0b" 
                  strokeWidth={2}
                  name="MA 100"
                  dot={false}
                />
                <Line 
                  type="monotone" 
                  dataKey="ma200" 
                  stroke="#ef4444" 
                  strokeWidth={2}
                  name="MA 200"
                  dot={false}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>

          {/* MA Values Table */}
          <div className="bg-slate-50 border rounded-lg p-4">
            <h3 className="font-semibold mb-3 text-sm text-slate-700">Current Moving Averages</h3>
            <div className="grid grid-cols-4 gap-4">
              <div className="bg-white p-3 rounded-lg border">
                <div className="text-xs text-slate-500 mb-1">MA 20</div>
                <div className="text-lg font-semibold text-blue-600 font-mono">
                  ${chartData[chartData.length - 1]?.ma20.toFixed(2)}
                </div>
              </div>
              <div className="bg-white p-3 rounded-lg border">
                <div className="text-xs text-slate-500 mb-1">MA 50</div>
                <div className="text-lg font-semibold text-green-600 font-mono">
                  ${chartData[chartData.length - 1]?.ma50.toFixed(2)}
                </div>
              </div>
              <div className="bg-white p-3 rounded-lg border">
                <div className="text-xs text-slate-500 mb-1">MA 100</div>
                <div className="text-lg font-semibold text-orange-600 font-mono">
                  ${chartData[chartData.length - 1]?.ma100.toFixed(2)}
                </div>
              </div>
              <div className="bg-white p-3 rounded-lg border">
                <div className="text-xs text-slate-500 mb-1">MA 200</div>
                <div className="text-lg font-semibold text-red-600 font-mono">
                  ${chartData[chartData.length - 1]?.ma200.toFixed(2)}
                </div>
              </div>
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
