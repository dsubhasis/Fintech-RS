import { useState } from 'react';
import { ChevronLeft, ChevronRight, Filter, X } from 'lucide-react';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { Button } from './ui/button';
import { Separator } from './ui/separator';
import { ScrollArea } from './ui/scroll-area';
import { DollarSign } from 'lucide-react';

interface FilterSidebarProps {
  onFiltersChange: (filters: StockFilters) => void;
  isDarkMode?: boolean;
}

export interface StockFilters {
  priceOperator: string;
  priceValue: string;
  priceMin: string;
  priceMax: string;
  marketCapOperator: string;
  marketCapValue: string;
  marketCapMin: string;
  marketCapMax: string;
  volumeRuleEnabled: boolean;
}

export function FilterSidebar({ onFiltersChange, isDarkMode }: FilterSidebarProps) {
  const [isCollapsed, setIsCollapsed] = useState(false);
  const [filters, setFilters] = useState<StockFilters>({
    priceOperator: '>',
    priceValue: '',
    priceMin: '',
    priceMax: '',
    marketCapOperator: '>',
    marketCapValue: '',
    marketCapMin: '',
    marketCapMax: '',
    volumeRuleEnabled: false,
  });

  const updateFilter = (key: keyof StockFilters, value: any) => {
    const newFilters = { ...filters, [key]: value };
    setFilters(newFilters);
    onFiltersChange(newFilters);
  };

  const resetFilters = () => {
    const initialFilters: StockFilters = {
      priceOperator: '>',
      priceValue: '',
      priceMin: '',
      priceMax: '',
      marketCapOperator: '>',
      marketCapValue: '',
      marketCapMin: '',
      marketCapMax: '',
      volumeRuleEnabled: false,
    };
    setFilters(initialFilters);
    onFiltersChange(initialFilters);
  };

  const handleReset = () => {
    resetFilters();
  };

  return (
    <aside 
      className={`border-r bg-white dark:bg-slate-800 dark:border-slate-700 flex flex-col overflow-hidden transition-all duration-300 ease-in-out ${
        isCollapsed ? 'w-16' : 'w-80'
      }`}
    >
      {/* Collapsed View */}
      {isCollapsed ? (
        <div className="flex flex-col items-center h-full py-4">
          {/* Expand Button */}
          <button
            onClick={() => setIsCollapsed(false)}
            className="p-3 hover:bg-slate-100 dark:hover:bg-slate-700 rounded-lg transition-colors group"
            title="Expand filters"
          >
            <ChevronRight className="h-5 w-5 text-slate-600 dark:text-slate-400 group-hover:text-blue-600 dark:group-hover:text-blue-400" />
          </button>

          {/* Vertical Text */}
          <div className="flex-1 flex items-center justify-center">
            <div 
              className="text-xs font-semibold text-slate-600 dark:text-slate-400 tracking-wider"
              style={{ writingMode: 'vertical-rl', textOrientation: 'mixed' }}
            >
              FILTERS
            </div>
          </div>

          {/* Filter Icon at bottom */}
          <div className="mt-auto">
            <Filter className="h-5 w-5 text-blue-600 dark:text-blue-400" />
          </div>
        </div>
      ) : (
        <>
          {/* Expanded View */}
          <div className="p-4 border-b dark:border-slate-700 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Filter className="h-5 w-5 text-blue-600 dark:text-blue-400" />
              <h2 className="font-semibold text-slate-900 dark:text-white">Stock Screener</h2>
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={handleReset}
                className="text-xs text-blue-600 dark:text-blue-400 hover:text-blue-700 dark:hover:text-blue-300 font-medium"
              >
                Reset All
              </button>
              <button
                onClick={() => setIsCollapsed(true)}
                className="p-1.5 hover:bg-slate-100 dark:hover:bg-slate-700 rounded-md transition-colors group"
                title="Collapse filters"
              >
                <ChevronLeft className="h-4 w-4 text-slate-600 dark:text-slate-400 group-hover:text-blue-600 dark:group-hover:text-blue-400" />
              </button>
            </div>
          </div>

          <ScrollArea className="flex-1 p-4">
            <div className="space-y-6">
              {/* Price Filter */}
              <div className="space-y-3">
                <label className="text-sm font-semibold text-slate-900 dark:text-white flex items-center gap-2">
                  <DollarSign className="h-4 w-4 text-blue-600 dark:text-blue-400" />
                  Price
                </label>
                <div className="flex gap-2">
                  <Select
                    value={filters.priceOperator}
                    onValueChange={(value) => updateFilter('priceOperator', value)}
                  >
                    <SelectTrigger className="w-[100px]">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value=">">&gt;</SelectItem>
                      <SelectItem value="<">&lt;</SelectItem>
                      <SelectItem value="=">=</SelectItem>
                      <SelectItem value="RANGE">Range</SelectItem>
                    </SelectContent>
                  </Select>
                  {filters.priceOperator === 'RANGE' ? (
                    <div className="flex-1 flex gap-2 items-center">
                      <Input
                        type="number"
                        placeholder="Min"
                        value={filters.priceMin}
                        onChange={(e) => updateFilter('priceMin', e.target.value)}
                        className="h-9"
                      />
                      <span className="text-slate-400">to</span>
                      <Input
                        type="number"
                        placeholder="Max"
                        value={filters.priceMax}
                        onChange={(e) => updateFilter('priceMax', e.target.value)}
                        className="h-9"
                      />
                    </div>
                  ) : (
                    <Input
                      type="number"
                      placeholder="Value"
                      value={filters.priceValue}
                      onChange={(e) => updateFilter('priceValue', e.target.value)}
                      className="flex-1 h-9"
                    />
                  )}
                </div>
              </div>

              {/* Market Cap Filter */}
              <div className="space-y-3">
                <Label className="text-sm font-semibold text-slate-700 dark:text-slate-200">Market Capitalization</Label>
                <div className="flex gap-2">
                  <Select
                    value={filters.marketCapOperator}
                    onValueChange={(value) => updateFilter('marketCapOperator', value)}
                  >
                    <SelectTrigger className="w-[100px]">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value=">">&gt;</SelectItem>
                      <SelectItem value="<">&lt;</SelectItem>
                      <SelectItem value="=">=</SelectItem>
                      <SelectItem value="RANGE">Range</SelectItem>
                    </SelectContent>
                  </Select>
                  {filters.marketCapOperator === 'RANGE' ? (
                    <div className="flex-1 flex gap-2 items-center">
                      <Input
                        type="number"
                        placeholder="Min (B)"
                        value={filters.marketCapMin}
                        onChange={(e) => updateFilter('marketCapMin', e.target.value)}
                        className="h-9"
                      />
                      <span className="text-slate-400">to</span>
                      <Input
                        type="number"
                        placeholder="Max (B)"
                        value={filters.marketCapMax}
                        onChange={(e) => updateFilter('marketCapMax', e.target.value)}
                        className="h-9"
                      />
                    </div>
                  ) : (
                    <Input
                      type="number"
                      placeholder="Value (B)"
                      value={filters.marketCapValue}
                      onChange={(e) => updateFilter('marketCapValue', e.target.value)}
                      className="flex-1 h-9"
                    />
                  )}
                </div>
                <p className="text-xs text-slate-500 dark:text-slate-400">Values in billions (B)</p>
              </div>

              {/* Volume Rule */}
              <div className="space-y-3">
                <Label className="text-sm font-semibold text-slate-700 dark:text-slate-200">Volume Rule</Label>
                <div className="rounded-lg border dark:border-slate-600 bg-slate-50 dark:bg-slate-700/50 p-4 space-y-3">
                  <div className="flex items-center gap-2">
                    <input
                      type="checkbox"
                      id="volume-rule"
                      checked={filters.volumeRuleEnabled}
                      onChange={(e) => updateFilter('volumeRuleEnabled', e.target.checked)}
                      className="w-4 h-4 rounded border-slate-300 dark:border-slate-600 text-blue-600 focus:ring-blue-500"
                    />
                    <Label htmlFor="volume-rule" className="text-sm font-normal cursor-pointer dark:text-slate-200">
                      Enable Volume Filter
                    </Label>
                  </div>
                  <div className="space-y-2 text-sm">
                    <div className="flex items-center gap-2 text-slate-600 dark:text-slate-300">
                      <span className="font-mono bg-white dark:bg-slate-600 px-2 py-1 rounded border dark:border-slate-500 text-xs">
                        Avg Volume (20D)
                      </span>
                      <span className="font-semibold">&gt;</span>
                      <span className="font-mono bg-white dark:bg-slate-600 px-2 py-1 rounded border dark:border-slate-500 text-xs">
                        Volume (3D Avg)
                      </span>
                    </div>
                    <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                      Filters stocks where the 20-day moving average volume exceeds the 3-day average volume
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </ScrollArea>
        </>
      )}
    </aside>
  );
}