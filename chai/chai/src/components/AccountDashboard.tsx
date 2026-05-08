import React, { useState } from 'react';
import { 
  User, 
  CreditCard, 
  Smartphone, 
  Wifi, 
  Tv, 
  Settings, 
  Download,
  ChevronRight,
  Shield,
  Zap,
  Clock,
  TrendingUp,
  IndianRupee,
  Mail,
  Phone,
  MapPin,
  Calendar,
  Activity,
  LogOut,
  Bell,
  Eye,
  EyeOff,
  ArrowLeft
} from 'lucide-react';

interface AccountInfo {
  name: string;
  phone: string;
  email: string;
  address: string;
  plan: string;
  validity: string;
  dataUsed: number;
  dataLimit: number;
  balance: number;
}

interface Transaction {
  id: string;
  date: string;
  description: string;
  amount: number;
  type: 'credit' | 'debit';
}

interface AccountDashboardProps {
  onBack?: () => void;
}

const AccountDashboard: React.FC<AccountDashboardProps> = ({ onBack }) => {
  const [activeTab, setActiveTab] = useState('overview');
  const [showBalance, setShowBalance] = useState(true);
  const [notifications, setNotifications] = useState(3);

  const accountInfo: AccountInfo = {
    name: 'John Doe',
    phone: '+91 98765 43210',
    email: 'john.doe@example.com',
    address: '123 Main St, Delhi, India',
    plan: 'Unlimited Plus',
    validity: '28 days',
    dataUsed: 2.4,
    dataLimit: 56,
    balance: 156.50
  };

  const transactions: Transaction[] = [
    {
      id: '1',
      date: '2024-01-15',
      description: 'Recharge - Unlimited Plus',
      amount: 299,
      type: 'credit'
    },
    {
      id: '2',
      date: '2024-01-10',
      description: 'Data Pack Add-on',
      amount: 49,
      type: 'debit'
    },
    {
      id: '3',
      date: '2024-01-05',
      description: 'Recharge - Super Saver',
      amount: 199,
      type: 'credit'
    }
  ];

  const quickActions = [
    { icon: <CreditCard className="w-5 h-5" />, label: 'Recharge', route: '/recharge' },
    { icon: <Smartphone className="w-5 h-5" />, label: 'Plan Change', route: '/plans' },
    { icon: <Wifi className="w-5 h-5" />, label: 'Data Packs', route: '/data' },
    { icon: <Tv className="w-5 h-5" />, label: 'DTH Services', route: '/dth' }
  ];

  const menuItems = [
    { id: 'overview', label: 'Overview', icon: <Activity className="w-5 h-5" /> },
    { id: 'plans', label: 'My Plans', icon: <Smartphone className="w-5 h-5" /> },
    { id: 'usage', label: 'Usage', icon: <TrendingUp className="w-5 h-5" /> },
    { id: 'billing', label: 'Billing', icon: <CreditCard className="w-5 h-5" /> },
    { id: 'settings', label: 'Settings', icon: <Settings className="w-5 h-5" /> }
  ];

  const dataUsagePercentage = (accountInfo.dataUsed / accountInfo.dataLimit) * 100;

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-gradient-to-r from-blue-600 to-blue-700 text-white sticky top-0 z-50 shadow-lg">
        <div className="container mx-auto px-4">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center space-x-4">
              <button onClick={onBack} className="flex items-center hover:text-blue-200 transition-colors">
                <ArrowLeft className="w-5 h-5 mr-2" />
                Back
              </button>
              <h1 className="text-xl font-bold">My Account</h1>
            </div>
            <div className="flex items-center space-x-4">
              <button className="relative p-2 hover:bg-white/10 rounded-lg transition-colors">
                <Bell className="w-5 h-5" />
                {notifications > 0 && (
                  <span className="absolute -top-1 -right-1 w-5 h-5 bg-red-500 rounded-full text-xs flex items-center justify-center">
                    {notifications}
                  </span>
                )}
              </button>
              <button className="flex items-center space-x-2 bg-white/20 hover:bg-white/30 px-4 py-2 rounded-lg transition-colors">
                <LogOut className="w-4 h-4" />
                <span>Logout</span>
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* User Info Card */}
      <div className="bg-gradient-to-r from-blue-600 to-blue-700 text-white">
        <div className="container mx-auto px-4 py-8">
          <div className="flex flex-col md:flex-row items-center md:items-start space-y-4 md:space-y-0 md:space-x-6">
            <div className="w-20 h-20 bg-white/20 rounded-full flex items-center justify-center">
              <User className="w-10 h-10 text-white" />
            </div>
            <div className="text-center md:text-left">
              <h2 className="text-2xl font-bold mb-1">{accountInfo.name}</h2>
              <div className="flex flex-col md:flex-row md:items-center space-y-2 md:space-y-0 md:space-x-4 text-blue-100">
                <div className="flex items-center">
                  <Phone className="w-4 h-4 mr-2" />
                  <span>{accountInfo.phone}</span>
                </div>
                <div className="flex items-center">
                  <Mail className="w-4 h-4 mr-2" />
                  <span>{accountInfo.email}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="container mx-auto px-4 -mt-6">
        <div className="bg-white rounded-xl shadow-lg p-6 mb-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Quick Actions</h3>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {quickActions.map((action, index) => (
              <button
                key={index}
                className="flex flex-col items-center p-4 rounded-lg hover:bg-gray-50 transition-colors group"
              >
                <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center text-blue-600 group-hover:bg-blue-200 transition-colors mb-3">
                  {action.icon}
                </div>
                <span className="text-sm font-medium text-gray-700">{action.label}</span>
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="container mx-auto px-4">
        <div className="grid md:grid-cols-4 gap-6">
          {/* Sidebar Menu */}
          <div className="md:col-span-1">
            <div className="bg-white rounded-xl shadow-md p-4">
              <nav className="space-y-2">
                {menuItems.map((item) => (
                  <button
                    key={item.id}
                    onClick={() => setActiveTab(item.id)}
                    className={`w-full flex items-center space-x-3 px-4 py-3 rounded-lg transition-colors ${
                      activeTab === item.id
                        ? 'bg-blue-600 text-white'
                        : 'hover:bg-gray-100 text-gray-700'
                    }`}
                  >
                    {item.icon}
                    <span className="font-medium">{item.label}</span>
                  </button>
                ))}
              </nav>
            </div>
          </div>

          {/* Main Content */}
          <div className="md:col-span-3">
            {activeTab === 'overview' && (
              <div className="space-y-6">
                {/* Balance Card */}
                <div className="bg-white rounded-xl shadow-md p-6">
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="text-lg font-semibold text-gray-900">Account Balance</h3>
                    <button
                      onClick={() => setShowBalance(!showBalance)}
                      className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
                    >
                      {showBalance ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                    </button>
                  </div>
                  <div className="flex items-baseline">
                    <span className="text-3xl font-bold text-gray-900">
                      {showBalance ? `₹${accountInfo.balance}` : '***'}
                    </span>
                  </div>
                  <div className="mt-4 pt-4 border-t border-gray-200">
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-gray-600">Current Plan</span>
                      <span className="font-medium text-gray-900">{accountInfo.plan}</span>
                    </div>
                    <div className="flex items-center justify-between text-sm mt-2">
                      <span className="text-gray-600">Validity</span>
                      <span className="font-medium text-gray-900">{accountInfo.validity}</span>
                    </div>
                  </div>
                </div>

                {/* Data Usage */}
                <div className="bg-white rounded-xl shadow-md p-6">
                  <h3 className="text-lg font-semibold text-gray-900 mb-4">Data Usage</h3>
                  <div className="space-y-4">
                    <div>
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-sm text-gray-600">Used</span>
                        <span className="text-sm font-medium text-gray-900">
                          {accountInfo.dataUsed} GB / {accountInfo.dataLimit} GB
                        </span>
                      </div>
                      <div className="w-full bg-gray-200 rounded-full h-3">
                        <div
                          className="bg-gradient-to-r from-blue-500 to-blue-600 h-3 rounded-full transition-all"
                          style={{ width: `${dataUsagePercentage}%` }}
                        ></div>
                      </div>
                    </div>
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-gray-600">Remaining</span>
                      <span className="font-medium text-gray-900">
                        {(accountInfo.dataLimit - accountInfo.dataUsed).toFixed(1)} GB
                      </span>
                    </div>
                  </div>
                </div>

                {/* Recent Transactions */}
                <div className="bg-white rounded-xl shadow-md p-6">
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="text-lg font-semibold text-gray-900">Recent Transactions</h3>
                    <button className="text-blue-600 hover:text-blue-700 text-sm font-medium flex items-center">
                      View All
                      <ChevronRight className="w-4 h-4 ml-1" />
                    </button>
                  </div>
                  <div className="space-y-3">
                    {transactions.map((transaction) => (
                      <div key={transaction.id} className="flex items-center justify-between py-3 border-b border-gray-100 last:border-0">
                        <div className="flex-1">
                          <p className="font-medium text-gray-900">{transaction.description}</p>
                          <p className="text-sm text-gray-500">{transaction.date}</p>
                        </div>
                        <div className={`font-semibold ${
                          transaction.type === 'credit' ? 'text-green-600' : 'text-red-600'
                        }`}>
                          {transaction.type === 'credit' ? '+' : '-'}₹{transaction.amount}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'plans' && (
              <div className="bg-white rounded-xl shadow-md p-6">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">My Active Plans</h3>
                <div className="space-y-4">
                  <div className="border border-gray-200 rounded-lg p-4">
                    <div className="flex items-center justify-between mb-2">
                      <h4 className="font-semibold text-gray-900">Mobile Plan</h4>
                      <span className="bg-green-100 text-green-700 text-xs px-2 py-1 rounded-full">Active</span>
                    </div>
                    <div className="grid grid-cols-2 gap-4 text-sm">
                      <div>
                        <span className="text-gray-600">Plan:</span>
                        <p className="font-medium text-gray-900">{accountInfo.plan}</p>
                      </div>
                      <div>
                        <span className="text-gray-600">Validity:</span>
                        <p className="font-medium text-gray-900">{accountInfo.validity}</p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'usage' && (
              <div className="bg-white rounded-xl shadow-md p-6">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">Usage Details</h3>
                <div className="grid md:grid-cols-2 gap-6">
                  <div>
                    <h4 className="font-medium text-gray-900 mb-3">Data Usage</h4>
                    <div className="space-y-3">
                      <div className="flex justify-between">
                        <span className="text-gray-600">Total Data:</span>
                        <span className="font-medium">{accountInfo.dataLimit} GB</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-600">Used:</span>
                        <span className="font-medium">{accountInfo.dataUsed} GB</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-600">Remaining:</span>
                        <span className="font-medium text-green-600">
                          {(accountInfo.dataLimit - accountInfo.dataUsed).toFixed(1)} GB
                        </span>
                      </div>
                    </div>
                  </div>
                  <div>
                    <h4 className="font-medium text-gray-900 mb-3">Call Usage</h4>
                    <div className="space-y-3">
                      <div className="flex justify-between">
                        <span className="text-gray-600">Local Calls:</span>
                        <span className="font-medium">450 mins</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-600">STD Calls:</span>
                        <span className="font-medium">120 mins</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-600">Roaming:</span>
                        <span className="font-medium">0 mins</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'billing' && (
              <div className="bg-white rounded-xl shadow-md p-6">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">Billing Information</h3>
                <div className="space-y-4">
                  <div className="flex justify-between items-center py-3 border-b border-gray-100">
                    <span className="text-gray-600">Current Bill</span>
                    <span className="font-semibold text-lg text-gray-900">₹299.00</span>
                  </div>
                  <div className="flex justify-between items-center py-3 border-b border-gray-100">
                    <span className="text-gray-600">Due Date</span>
                    <span className="font-medium text-gray-900">25 Jan 2024</span>
                  </div>
                  <div className="flex justify-between items-center py-3">
                    <span className="text-gray-600">Payment Method</span>
                    <span className="font-medium text-gray-900">Auto-pay Enabled</span>
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'settings' && (
              <div className="bg-white rounded-xl shadow-md p-6">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">Account Settings</h3>
                <div className="space-y-6">
                  <div>
                    <h4 className="font-medium text-gray-900 mb-3">Personal Information</h4>
                    <div className="space-y-3">
                      <div>
                        <label className="block text-sm text-gray-600 mb-1">Full Name</label>
                        <input
                          type="text"
                          value={accountInfo.name}
                          className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                        />
                      </div>
                      <div>
                        <label className="block text-sm text-gray-600 mb-1">Email</label>
                        <input
                          type="email"
                          value={accountInfo.email}
                          className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                        />
                      </div>
                      <div>
                        <label className="block text-sm text-gray-600 mb-1">Address</label>
                        <textarea
                          value={accountInfo.address}
                          rows={3}
                          className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
                        />
                      </div>
                    </div>
                  </div>
                  <div className="flex space-x-4">
                    <button className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-2 rounded-lg font-medium transition-colors">
                      Save Changes
                    </button>
                    <button className="bg-gray-200 hover:bg-gray-300 text-gray-700 px-6 py-2 rounded-lg font-medium transition-colors">
                      Cancel
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default AccountDashboard;
