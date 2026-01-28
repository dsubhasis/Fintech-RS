import { useState } from 'react';
import { X, Link2, Check, AlertCircle, Building2, TrendingUp, Eye, EyeOff } from 'lucide-react';
import { ScrollArea } from './ui/scroll-area';

interface BrokerageConnectionModalProps {
  isOpen: boolean;
  onClose: () => void;
}

interface Brokerage {
  id: string;
  name: string;
  logo: string;
  connected: boolean;
  description: string;
  category: 'retail' | 'traditional' | 'crypto';
  credentials?: {
    accountId: string;
    routingId: string;
    clientId: string;
    clientSecret: string;
  };
}

interface ConnectionFormData {
  accountId: string;
  routingId: string;
  clientId: string;
  clientSecret: string;
}

export function BrokerageConnectionModal({ isOpen, onClose }: BrokerageConnectionModalProps) {
  const [brokerages, setBrokerages] = useState<Brokerage[]>([
    {
      id: 'robinhood',
      name: 'Robinhood',
      logo: '🦅',
      connected: false,
      description: 'Commission-free trading platform',
      category: 'retail',
    },
    {
      id: 'jpmorgan',
      name: 'JP Morgan Chase',
      logo: '🏦',
      connected: false,
      description: 'Traditional banking and investment',
      category: 'traditional',
    },
    {
      id: 'fidelity',
      name: 'Fidelity',
      logo: '💼',
      connected: false,
      description: 'Full-service brokerage and retirement',
      category: 'traditional',
    },
    {
      id: 'schwab',
      name: 'Charles Schwab',
      logo: '📊',
      connected: false,
      description: 'Investment services and research',
      category: 'traditional',
    },
    {
      id: 'etrade',
      name: 'E*TRADE',
      logo: '💹',
      connected: false,
      description: 'Online trading and investing',
      category: 'retail',
    },
    {
      id: 'tdameritrade',
      name: 'TD Ameritrade',
      logo: '📈',
      connected: false,
      description: 'Trading platforms and education',
      category: 'retail',
    },
    {
      id: 'interactive',
      name: 'Interactive Brokers',
      logo: '🌐',
      connected: false,
      description: 'Professional trading platform',
      category: 'retail',
    },
    {
      id: 'webull',
      name: 'Webull',
      logo: '📱',
      connected: false,
      description: 'Mobile-first trading app',
      category: 'retail',
    },
  ]);

  const [selectedBrokerage, setSelectedBrokerage] = useState<Brokerage | null>(null);
  const [isConnecting, setIsConnecting] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);
  const [showConnectionForm, setShowConnectionForm] = useState(false);
  const [showClientSecret, setShowClientSecret] = useState(false);
  const [connectionFormData, setConnectionFormData] = useState<ConnectionFormData>({
    accountId: '',
    routingId: '',
    clientId: '',
    clientSecret: '',
  });
  const [formErrors, setFormErrors] = useState<Partial<ConnectionFormData>>({});

  const resetForm = () => {
    setConnectionFormData({
      accountId: '',
      routingId: '',
      clientId: '',
      clientSecret: '',
    });
    setFormErrors({});
    setShowClientSecret(false);
  };

  const validateForm = (): boolean => {
    const errors: Partial<ConnectionFormData> = {};
    
    if (!connectionFormData.accountId.trim()) {
      errors.accountId = 'Account ID is required';
    }
    if (!connectionFormData.routingId.trim()) {
      errors.routingId = 'Routing ID is required';
    }
    if (!connectionFormData.clientId.trim()) {
      errors.clientId = 'Client ID is required';
    }
    if (!connectionFormData.clientSecret.trim()) {
      errors.clientSecret = 'Client Secret is required';
    }

    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleConnectClick = (brokerage: Brokerage) => {
    setSelectedBrokerage(brokerage);
    setShowConnectionForm(true);
    resetForm();
  };

  const handleCancelConnection = () => {
    setShowConnectionForm(false);
    setSelectedBrokerage(null);
    resetForm();
  };

  const handleSubmitConnection = async () => {
    if (!validateForm() || !selectedBrokerage) return;

    setIsConnecting(true);

    // Simulate API connection
    await new Promise((resolve) => setTimeout(resolve, 1500));

    setBrokerages((prev) =>
      prev.map((b) =>
        b.id === selectedBrokerage.id 
          ? { 
              ...b, 
              connected: true,
              credentials: { ...connectionFormData }
            } 
          : b
      )
    );

    setIsConnecting(false);
    setShowSuccess(true);
    setShowConnectionForm(false);
    resetForm();

    setTimeout(() => {
      setShowSuccess(false);
      setSelectedBrokerage(null);
    }, 2000);
  };

  const handleDisconnect = (brokerage: Brokerage) => {
    setBrokerages((prev) =>
      prev.map((b) =>
        b.id === brokerage.id ? { ...b, connected: false } : b
      )
    );
  };

  const connectedCount = brokerages.filter((b) => b.connected).length;

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm">
      <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-2xl w-full max-w-4xl max-h-[85vh] flex flex-col border dark:border-slate-700">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b dark:border-slate-700">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-gradient-to-br from-blue-600 to-purple-600 rounded-xl flex items-center justify-center">
              <Link2 className="h-5 w-5 text-white" />
            </div>
            <div>
              <h2 className="text-xl font-bold text-slate-900 dark:text-white">
                Connect Brokerage Accounts
              </h2>
              <p className="text-sm text-slate-500 dark:text-slate-400">
                {connectedCount > 0 ? `${connectedCount} account${connectedCount > 1 ? 's' : ''} connected` : 'Link your accounts for real-time portfolio tracking'}
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 hover:bg-slate-100 dark:hover:bg-slate-700 rounded-lg transition-colors"
          >
            <X className="h-5 w-5 text-slate-600 dark:text-slate-400" />
          </button>
        </div>

        {/* Success Banner */}
        {showSuccess && selectedBrokerage && (
          <div className="mx-6 mt-4 p-4 bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-lg flex items-center gap-3 animate-in fade-in slide-in-from-top-2 duration-300">
            <Check className="h-5 w-5 text-green-600 dark:text-green-400" />
            <div className="flex-1">
              <p className="text-sm font-medium text-green-900 dark:text-green-100">
                Successfully connected to {selectedBrokerage.name}
              </p>
              <p className="text-xs text-green-700 dark:text-green-300">
                Your portfolio data will sync automatically
              </p>
            </div>
          </div>
        )}

        {/* Connection Form - Shows when user clicks Connect */}
        {showConnectionForm && selectedBrokerage ? (
          <div className="flex-1 overflow-hidden flex flex-col">
            <div className="mx-6 mt-4 p-5 bg-gradient-to-br from-blue-50 to-purple-50 dark:from-slate-900 dark:to-slate-800 border-2 border-blue-400 dark:border-blue-500 rounded-xl shadow-lg flex-1 overflow-y-auto">
              <div className="flex items-center gap-3 mb-4">
                <div className="w-12 h-12 bg-white dark:bg-slate-800 rounded-lg flex items-center justify-center text-2xl border-2 border-blue-300 dark:border-blue-600 shadow-sm">
                  {selectedBrokerage.logo}
                </div>
                <div>
                  <h3 className="text-lg font-bold text-slate-900 dark:text-white">
                    Connect to {selectedBrokerage.name}
                  </h3>
                  <p className="text-xs text-slate-600 dark:text-slate-400">
                    Enter your credentials to establish secure connection
                  </p>
                </div>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-semibold text-slate-700 dark:text-slate-300 block mb-1.5">
                    Account ID *
                  </label>
                  <input
                    type="text"
                    value={connectionFormData.accountId}
                    onChange={(e) => setConnectionFormData({ ...connectionFormData, accountId: e.target.value })}
                    placeholder="Enter your account ID"
                    className={`w-full px-3 py-2.5 border-2 rounded-lg text-sm text-slate-900 dark:text-white bg-white dark:bg-slate-800 focus:outline-none focus:ring-2 transition-all ${
                      formErrors.accountId 
                        ? 'border-red-400 dark:border-red-500 focus:ring-red-500' 
                        : 'border-slate-300 dark:border-slate-600 focus:ring-blue-500 focus:border-blue-500'
                    }`}
                  />
                  {formErrors.accountId && (
                    <p className="text-xs text-red-600 dark:text-red-400 mt-1.5 flex items-center gap-1 font-medium">
                      <AlertCircle className="h-3 w-3" />
                      {formErrors.accountId}
                    </p>
                  )}
                </div>
                
                <div>
                  <label className="text-xs font-semibold text-slate-700 dark:text-slate-300 block mb-1.5">
                    Routing ID *
                  </label>
                  <input
                    type="text"
                    value={connectionFormData.routingId}
                    onChange={(e) => setConnectionFormData({ ...connectionFormData, routingId: e.target.value })}
                    placeholder="Enter your routing ID"
                    className={`w-full px-3 py-2.5 border-2 rounded-lg text-sm text-slate-900 dark:text-white bg-white dark:bg-slate-800 focus:outline-none focus:ring-2 transition-all ${
                      formErrors.routingId 
                        ? 'border-red-400 dark:border-red-500 focus:ring-red-500' 
                        : 'border-slate-300 dark:border-slate-600 focus:ring-blue-500 focus:border-blue-500'
                    }`}
                  />
                  {formErrors.routingId && (
                    <p className="text-xs text-red-600 dark:text-red-400 mt-1.5 flex items-center gap-1 font-medium">
                      <AlertCircle className="h-3 w-3" />
                      {formErrors.routingId}
                    </p>
                  )}
                </div>
                
                <div>
                  <label className="text-xs font-semibold text-slate-700 dark:text-slate-300 block mb-1.5">
                    Client ID *
                  </label>
                  <input
                    type="text"
                    value={connectionFormData.clientId}
                    onChange={(e) => setConnectionFormData({ ...connectionFormData, clientId: e.target.value })}
                    placeholder="Enter your client ID"
                    className={`w-full px-3 py-2.5 border-2 rounded-lg text-sm text-slate-900 dark:text-white bg-white dark:bg-slate-800 focus:outline-none focus:ring-2 transition-all ${
                      formErrors.clientId 
                        ? 'border-red-400 dark:border-red-500 focus:ring-red-500' 
                        : 'border-slate-300 dark:border-slate-600 focus:ring-blue-500 focus:border-blue-500'
                    }`}
                  />
                  {formErrors.clientId && (
                    <p className="text-xs text-red-600 dark:text-red-400 mt-1.5 flex items-center gap-1 font-medium">
                      <AlertCircle className="h-3 w-3" />
                      {formErrors.clientId}
                    </p>
                  )}
                </div>
                
                <div>
                  <label className="text-xs font-semibold text-slate-700 dark:text-slate-300 block mb-1.5">
                    Client Secret *
                  </label>
                  <div className="relative">
                    <input
                      type={showClientSecret ? 'text' : 'password'}
                      value={connectionFormData.clientSecret}
                      onChange={(e) => setConnectionFormData({ ...connectionFormData, clientSecret: e.target.value })}
                      placeholder="Enter your client secret"
                      className={`w-full px-3 py-2.5 pr-10 border-2 rounded-lg text-sm text-slate-900 dark:text-white bg-white dark:bg-slate-800 focus:outline-none focus:ring-2 transition-all ${
                        formErrors.clientSecret 
                          ? 'border-red-400 dark:border-red-500 focus:ring-red-500' 
                          : 'border-slate-300 dark:border-slate-600 focus:ring-blue-500 focus:border-blue-500'
                      }`}
                    />
                    <button
                      type="button"
                      onClick={() => setShowClientSecret(!showClientSecret)}
                      className="absolute right-3 top-1/2 transform -translate-y-1/2 text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-300 transition-colors"
                    >
                      {showClientSecret ? (
                        <EyeOff className="h-4 w-4" />
                      ) : (
                        <Eye className="h-4 w-4" />
                      )}
                    </button>
                  </div>
                  {formErrors.clientSecret && (
                    <p className="text-xs text-red-600 dark:text-red-400 mt-1.5 flex items-center gap-1 font-medium">
                      <AlertCircle className="h-3 w-3" />
                      {formErrors.clientSecret}
                    </p>
                  )}
                </div>
              </div>
              
              <div className="flex items-center justify-end gap-3 mt-6 pt-5 border-t-2 dark:border-slate-700">
                <button
                  type="button"
                  onClick={handleCancelConnection}
                  disabled={isConnecting}
                  className="px-6 py-2.5 bg-slate-200 hover:bg-slate-300 dark:bg-slate-700 dark:hover:bg-slate-600 text-slate-700 dark:text-slate-200 text-sm font-semibold rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handleSubmitConnection}
                  disabled={isConnecting}
                  className="px-6 py-2.5 bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 disabled:from-blue-400 disabled:to-purple-400 text-white text-sm font-semibold rounded-lg transition-colors disabled:cursor-not-allowed flex items-center gap-2 shadow-lg"
                >
                  {isConnecting ? (
                    <>
                      <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                      Connecting...
                    </>
                  ) : (
                    <>
                      <Link2 className="h-4 w-4" />
                      Connect Account
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        ) : (
          <>
            {/* Security Notice */}
            <div className="mx-6 mt-4 p-4 bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg flex items-start gap-3">
              <AlertCircle className="h-5 w-5 text-blue-600 dark:text-blue-400 flex-shrink-0 mt-0.5" />
              <div>
                <p className="text-sm font-medium text-blue-900 dark:text-blue-100 mb-1">
                  Secure Authentication
                </p>
                <p className="text-xs text-blue-700 dark:text-blue-300">
                  We use bank-level encryption and OAuth 2.0. Your credentials are never stored on our servers. Read-only access to view balances and positions.
                </p>
              </div>
            </div>

            {/* Brokerage Grid */}
            <ScrollArea className="flex-1 px-6 py-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pb-4">
                {brokerages.map((brokerage) => (
                  <div
                    key={brokerage.id}
                    className={`p-4 border rounded-xl transition-all ${
                      brokerage.connected
                        ? 'bg-green-50 dark:bg-green-900/20 border-green-300 dark:border-green-700'
                        : 'bg-slate-50 dark:bg-slate-700/50 border-slate-200 dark:border-slate-600 hover:border-blue-300 dark:hover:border-blue-600'
                    }`}
                  >
                    <div className="flex items-start justify-between mb-3">
                      <div className="flex items-center gap-3">
                        <div className="w-12 h-12 bg-white dark:bg-slate-800 rounded-lg flex items-center justify-center text-2xl border dark:border-slate-600 shadow-sm">
                          {brokerage.logo}
                        </div>
                        <div>
                          <h3 className="font-semibold text-slate-900 dark:text-white">
                            {brokerage.name}
                          </h3>
                          <p className="text-xs text-slate-500 dark:text-slate-400">
                            {brokerage.description}
                          </p>
                        </div>
                      </div>
                      {brokerage.connected && (
                        <div className="flex items-center gap-1 px-2 py-1 bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-400 rounded-full text-xs font-medium">
                          <Check className="h-3 w-3" />
                          Connected
                        </div>
                      )}
                    </div>

                    <div className="flex items-center gap-2">
                      {!brokerage.connected ? (
                        <button
                          onClick={() => handleConnectClick(brokerage)}
                          disabled={isConnecting && selectedBrokerage?.id === brokerage.id}
                          className="flex-1 px-4 py-2 bg-blue-600 hover:bg-blue-700 disabled:bg-blue-400 dark:bg-blue-500 dark:hover:bg-blue-600 dark:disabled:bg-blue-700 text-white text-sm font-medium rounded-lg transition-colors disabled:cursor-not-allowed flex items-center justify-center gap-2"
                        >
                          {isConnecting && selectedBrokerage?.id === brokerage.id ? (
                            <>
                              <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                              Connecting...
                            </>
                          ) : (
                            <>
                              <Link2 className="h-4 w-4" />
                              Connect
                            </>
                          )}
                        </button>
                      ) : (
                        <>
                          <button
                            onClick={() => handleDisconnect(brokerage)}
                            className="flex-1 px-4 py-2 bg-slate-200 hover:bg-slate-300 dark:bg-slate-600 dark:hover:bg-slate-500 text-slate-700 dark:text-slate-200 text-sm font-medium rounded-lg transition-colors"
                          >
                            Disconnect
                          </button>
                          <button className="px-4 py-2 bg-green-600 hover:bg-green-700 dark:bg-green-500 dark:hover:bg-green-600 text-white text-sm font-medium rounded-lg transition-colors">
                            Sync Now
                          </button>
                        </>
                      )}
                    </div>

                    {/* Connection Info */}
                    {brokerage.connected && (
                      <div className="mt-3 pt-3 border-t dark:border-green-700/50 flex items-center justify-between text-xs">
                        <div className="flex items-center gap-1 text-green-700 dark:text-green-400">
                          <TrendingUp className="h-3 w-3" />
                          <span>Last synced: Just now</span>
                        </div>
                        <div className="text-green-700 dark:text-green-400">
                          Read-only access
                        </div>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </ScrollArea>
          </>
        )}

        {/* Footer */}
        <div className="px-6 py-4 border-t dark:border-slate-700 bg-slate-50 dark:bg-slate-900/50 rounded-b-2xl">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
              <Building2 className="h-4 w-4" />
              <span>Secure • Encrypted • Read-only Access</span>
            </div>
            <button
              onClick={onClose}
              className="px-6 py-2 bg-slate-900 dark:bg-white text-white dark:text-slate-900 text-sm font-medium rounded-lg hover:bg-slate-800 dark:hover:bg-slate-100 transition-colors"
            >
              Done
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}