import React, { useState } from 'react';
import { 
  Smartphone, 
  CreditCard, 
  MessageSquare, 
  User, 
  ChevronRight, 
  Menu,
  X,
  Search,
  Phone,
  Mail,
  MapPin,
  HelpCircle,
  Shield,
  Zap,
  Globe,
  Wifi,
  Tv,
  Gamepad2
} from 'lucide-react';

interface ServiceCard {
  id: string;
  title: string;
  description: string;
  icon: React.ReactNode;
  color: string;
  route: string;
  badge?: string;
}

interface AirtelHomePageProps {
  onNavigate?: (page: string) => void;
}

const AirtelHomePage: React.FC<AirtelHomePageProps> = ({ onNavigate }) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  const services: ServiceCard[] = [
    {
      id: 'recharge',
      title: 'Recharge',
      description: 'Instant recharges for prepaid & postpaid',
      icon: <CreditCard className="w-8 h-8" />,
      color: 'bg-gradient-to-br from-blue-500 to-blue-600',
      route: '/recharge',
      badge: 'Popular'
    },
    {
      id: 'report',
      title: 'Report Issue',
      description: 'Report lost SIM, network issues & complaints',
      icon: <MessageSquare className="w-8 h-8" />,
      color: 'bg-gradient-to-br from-red-500 to-red-600',
      route: '/report'
    },
    {
      id: 'help',
      title: 'Help & Support',
      description: '24x7 customer support & FAQs',
      icon: <HelpCircle className="w-8 h-8" />,
      color: 'bg-gradient-to-br from-green-500 to-green-600',
      route: '/help'
    },
    {
      id: 'account',
      title: 'My Account',
      description: 'Manage your account & services',
      icon: <User className="w-8 h-8" />,
      color: 'bg-gradient-to-br from-purple-500 to-purple-600',
      route: '/account'
    }
  ];

  const quickActions = [
    { icon: <Phone className="w-5 h-5" />, label: 'Recharge', route: '/recharge' },
    { icon: <MessageSquare className="w-5 h-5" />, label: 'Report Issue', route: '/report' },
    { icon: <Wifi className="w-5 h-5" />, label: 'Broadband', route: '/broadband' },
    { icon: <Tv className="w-5 h-5" />, label: 'DTH', route: '/dth' }
  ];

  const handleServiceClick = (service: ServiceCard) => {
    if (onNavigate) {
      onNavigate(service.route);
    }
  };

  const handleQuickAction = (action: { route: string }) => {
    if (onNavigate) {
      onNavigate(action.route);
    }
  };

  return (
    <div className="min-h-screen bg-white">
      {/* Header */}
      <header className="bg-gradient-to-r from-blue-600 to-blue-700 text-white sticky top-0 z-50 shadow-lg">
        <div className="container mx-auto px-4">
          <div className="flex items-center justify-between h-16">
            {/* Logo */}
            <div className="flex items-center space-x-2">
              <div className="w-10 h-10 bg-white rounded-full flex items-center justify-center">
                <div className="w-8 h-8 bg-blue-600 rounded-full flex items-center justify-center">
                  <Smartphone className="w-5 h-5 text-white" />
                </div>
              </div>
              <span className="text-xl font-bold">Airtel</span>
            </div>

            {/* Desktop Navigation */}
            <nav className="hidden md:flex items-center space-x-8">
              <button className="hover:text-blue-200 transition-colors font-medium">Prepaid</button>
              <button className="hover:text-blue-200 transition-colors font-medium">Postpaid</button>
              <button className="hover:text-blue-200 transition-colors font-medium">Broadband</button>
              <button className="hover:text-blue-200 transition-colors font-medium">DTH</button>
              <button className="hover:text-blue-200 transition-colors font-medium">Bank</button>
            </nav>

            {/* Search and Actions */}
            <div className="hidden md:flex items-center space-x-4">
              <div className="relative">
                <input
                  type="text"
                  placeholder="Search..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-64 px-4 py-2 pr-10 rounded-full text-gray-900 placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-white/50"
                />
                <Search className="absolute right-3 top-2.5 w-5 h-5 text-gray-400" />
              </div>
              <button className="bg-white/20 hover:bg-white/30 px-4 py-2 rounded-full transition-colors font-medium">
                Sign In
              </button>
            </div>

            {/* Mobile Menu Button */}
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="md:hidden p-2"
            >
              {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>

        {/* Mobile Menu */}
        {mobileMenuOpen && (
          <div className="md:hidden bg-blue-700 border-t border-blue-600">
            <div className="container mx-auto px-4 py-4 space-y-3">
              <button className="block w-full text-left hover:text-blue-200 transition-colors font-medium">Prepaid</button>
              <button className="block w-full text-left hover:text-blue-200 transition-colors font-medium">Postpaid</button>
              <button className="block w-full text-left hover:text-blue-200 transition-colors font-medium">Broadband</button>
              <button className="block w-full text-left hover:text-blue-200 transition-colors font-medium">DTH</button>
              <button className="block w-full text-left hover:text-blue-200 transition-colors font-medium">Bank</button>
              <button className="block w-full text-left hover:text-blue-200 transition-colors font-medium">Sign In</button>
            </div>
          </div>
        )}
      </header>

      {/* Hero Section */}
      <section className="bg-gradient-to-br from-blue-50 to-indigo-50 py-12 px-4">
        <div className="container mx-auto">
          <div className="text-center mb-12">
            <h1 className="text-4xl md:text-5xl font-bold text-gray-900 mb-4">
              Welcome to Airtel
            </h1>
            <p className="text-xl text-gray-600 max-w-2xl mx-auto">
              Experience India's fastest network with seamless recharges, instant support, and smart services
            </p>
          </div>

          {/* Quick Actions */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 max-w-4xl mx-auto mb-12">
            {quickActions.map((action, index) => (
              <button
                key={index}
                onClick={() => handleQuickAction(action)}
                className="bg-white p-6 rounded-xl shadow-md hover:shadow-lg transition-shadow text-center group"
              >
                <div className="flex flex-col items-center space-y-3">
                  <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center text-blue-600 group-hover:bg-blue-200 transition-colors">
                    {action.icon}
                  </div>
                  <span className="text-sm font-medium text-gray-700">{action.label}</span>
                </div>
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Services Section */}
      <section className="py-16 px-4">
        <div className="container mx-auto">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-gray-900 mb-4">
              All Services at Your Fingertips
            </h2>
            <p className="text-lg text-gray-600 max-w-2xl mx-auto">
              Manage your Airtel services with our easy-to-use platform
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6 max-w-6xl mx-auto">
            {services.map((service) => (
              <div
                key={service.id}
                onClick={() => handleServiceClick(service)}
                className="bg-white rounded-xl shadow-lg hover:shadow-xl transition-all duration-300 cursor-pointer group overflow-hidden"
              >
                <div className={`h-2 ${service.color}`}></div>
                <div className="p-6">
                  <div className="flex items-start justify-between mb-4">
                    <div className={`w-16 h-16 ${service.color} rounded-xl flex items-center justify-center text-white group-hover:scale-110 transition-transform`}>
                      {service.icon}
                    </div>
                    {service.badge && (
                      <span className="bg-red-500 text-white text-xs px-2 py-1 rounded-full font-medium">
                        {service.badge}
                      </span>
                    )}
                  </div>
                  <h3 className="text-xl font-bold text-gray-900 mb-2">{service.title}</h3>
                  <p className="text-gray-600 mb-4">{service.description}</p>
                  <div className="flex items-center text-blue-600 font-medium group-hover:text-blue-700">
                    <span>Get Started</span>
                    <ChevronRight className="w-4 h-4 ml-1 group-hover:translate-x-1 transition-transform" />
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="bg-gray-50 py-16 px-4">
        <div className="container mx-auto">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-gray-900 mb-4">
              Why Choose Airtel?
            </h2>
            <p className="text-lg text-gray-600 max-w-2xl mx-auto">
              Experience the best network with our premium features
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8 max-w-5xl mx-auto">
            <div className="text-center">
              <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <Zap className="w-8 h-8 text-blue-600" />
              </div>
              <h3 className="text-xl font-bold text-gray-900 mb-2">Lightning Fast</h3>
              <p className="text-gray-600">Experience 5G speeds with India's fastest network</p>
            </div>

            <div className="text-center">
              <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <Shield className="w-8 h-8 text-green-600" />
              </div>
              <h3 className="text-xl font-bold text-gray-900 mb-2">Secure & Reliable</h3>
              <p className="text-gray-600">Advanced security features for your peace of mind</p>
            </div>

            <div className="text-center">
              <div className="w-16 h-16 bg-purple-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <Globe className="w-8 h-8 text-purple-600" />
              </div>
              <h3 className="text-xl font-bold text-gray-900 mb-2">Pan India Coverage</h3>
              <p className="text-gray-600">Stay connected wherever you go in India</p>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-gray-900 text-white py-12 px-4">
        <div className="container mx-auto">
          <div className="grid md:grid-cols-4 gap-8 mb-8">
            <div>
              <h4 className="font-bold mb-4">Products</h4>
              <ul className="space-y-2 text-gray-400">
                <li><button className="hover:text-white transition-colors">Prepaid</button></li>
                <li><button className="hover:text-white transition-colors">Postpaid</button></li>
                <li><button className="hover:text-white transition-colors">Broadband</button></li>
                <li><button className="hover:text-white transition-colors">DTH</button></li>
              </ul>
            </div>
            <div>
              <h4 className="font-bold mb-4">Services</h4>
              <ul className="space-y-2 text-gray-400">
                <li><button className="hover:text-white transition-colors">Recharge</button></li>
                <li><button className="hover:text-white transition-colors">Bill Payment</button></li>
                <li><button className="hover:text-white transition-colors">Report Issue</button></li>
                <li><button className="hover:text-white transition-colors">Help & Support</button></li>
              </ul>
            </div>
            <div>
              <h4 className="font-bold mb-4">Company</h4>
              <ul className="space-y-2 text-gray-400">
                <li><button className="hover:text-white transition-colors">About Us</button></li>
                <li><button className="hover:text-white transition-colors">Careers</button></li>
                <li><button className="hover:text-white transition-colors">Investor Relations</button></li>
                <li><button className="hover:text-white transition-colors">Press</button></li>
              </ul>
            </div>
            <div>
              <h4 className="font-bold mb-4">Connect</h4>
              <div className="flex space-x-4">
                <button className="w-10 h-10 bg-gray-800 rounded-full flex items-center justify-center hover:bg-gray-700 transition-colors">
                  <Mail className="w-5 h-5" />
                </button>
                <button className="w-10 h-10 bg-gray-800 rounded-full flex items-center justify-center hover:bg-gray-700 transition-colors">
                  <Phone className="w-5 h-5" />
                </button>
                <button className="w-10 h-10 bg-gray-800 rounded-full flex items-center justify-center hover:bg-gray-700 transition-colors">
                  <MapPin className="w-5 h-5" />
                </button>
              </div>
            </div>
          </div>
          <div className="border-t border-gray-800 pt-8 text-center text-gray-400">
            <p>&copy; 2024 Airtel. All rights reserved.</p>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default AirtelHomePage;
