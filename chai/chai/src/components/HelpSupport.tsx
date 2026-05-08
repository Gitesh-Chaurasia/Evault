import React, { useState } from 'react';
import { 
  HelpCircle, 
  Phone, 
  Mail, 
  MessageSquare, 
  Search,
  ChevronDown,
  ChevronUp,
  Clock,
  MapPin,
  Headphones,
  Book,
  FileText,
  User,
  Wifi,
  Smartphone,
  CreditCard,
  Tv,
  ArrowRight,
  ArrowLeft,
  Check,
  Star,
  ThumbsUp,
  ThumbsDown,
  Send
} from 'lucide-react';

interface FAQ {
  id: string;
  question: string;
  answer: string;
  category: string;
  helpful?: number;
}

interface SupportChannel {
  id: string;
  name: string;
  description: string;
  icon: React.ReactNode;
  available: string;
  action: string;
  color: string;
}

interface HelpSupportProps {
  onBack?: () => void;
}

const HelpSupport: React.FC<HelpSupportProps> = ({ onBack }) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [expandedFAQ, setExpandedFAQ] = useState<string | null>(null);
  const [contactForm, setContactForm] = useState({
    name: '',
    email: '',
    subject: '',
    message: ''
  });

  const categories = ['all', 'recharge', 'network', 'billing', 'services', 'account'];

  const faqs: FAQ[] = [
    {
      id: 'faq1',
      category: 'recharge',
      question: 'How do I recharge my Airtel prepaid number?',
      answer: 'You can recharge through our app, website, UPI, or by visiting any recharge outlet. Simply enter your mobile number, select the amount, and choose your preferred payment method.'
    },
    {
      id: 'faq2',
      category: 'recharge',
      question: 'What are the available recharge plans?',
      answer: 'We offer various plans starting from ₹149 to ₹1499 with different data benefits, validity periods, and special offers. You can choose based on your usage patterns.'
    },
    {
      id: 'faq3',
      category: 'network',
      question: 'How to report network issues?',
      answer: 'You can report network issues through our app, website, or by calling 121. Provide your location and issue details for faster resolution.'
    },
    {
      id: 'faq4',
      category: 'network',
      question: 'What to do if there\'s no network coverage?',
      answer: 'Check if your phone is on roaming mode, restart your device, or manually select network. If issues persist, contact our support team.'
    },
    {
      id: 'faq5',
      category: 'billing',
      question: 'How can I check my bill details?',
      answer: 'Log in to your account on our app or website, go to the billing section, and view detailed bills with payment history.'
    },
    {
      id: 'faq6',
      category: 'billing',
      question: 'How to dispute incorrect charges?',
      answer: 'Contact our billing support through app, website, or call 121. Provide bill details and we\'ll investigate within 48 hours.'
    },
    {
      id: 'faq7',
      category: 'services',
      question: 'How to activate international roaming?',
      answer: 'Enable roaming through our app or by calling 121. Choose from available roaming packs based on your travel destination.'
    },
    {
      id: 'faq8',
      category: 'account',
      question: 'How to update my contact details?',
      answer: 'Login to your account, go to profile settings, and update your email, address, and other contact information.'
    }
  ];

  const supportChannels: SupportChannel[] = [
    {
      id: 'phone',
      name: 'Customer Care',
      description: '24x7 helpline for all queries',
      icon: <Phone className="w-8 h-8" />,
      available: '24x7',
      action: 'Call 121',
      color: 'bg-green-500'
    },
    {
      id: 'whatsapp',
      name: 'WhatsApp Support',
      description: 'Chat with our support team',
      icon: <MessageSquare className="w-8 h-8" />,
      available: '9 AM - 9 PM',
      action: 'Start Chat',
      color: 'bg-green-600'
    },
    {
      id: 'email',
      name: 'Email Support',
      description: 'Send detailed queries via email',
      icon: <Mail className="w-8 h-8" />,
      available: '24x7',
      action: 'Send Email',
      color: 'bg-blue-500'
    },
    {
      id: 'store',
      name: 'Visit Store',
      description: 'Get help at nearest store',
      icon: <MapPin className="w-8 h-8" />,
      available: '10 AM - 8 PM',
      action: 'Find Store',
      color: 'bg-purple-500'
    }
  ];

  const filteredFAQs = faqs.filter(faq => {
    const matchesSearch = faq.question.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         faq.answer.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = selectedCategory === 'all' || faq.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  const handleContactSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    // Handle form submission
    console.log('Contact form submitted:', contactForm);
    // Reset form
    setContactForm({ name: '', email: '', subject: '', message: '' });
  };

  const toggleFAQ = (faqId: string) => {
    setExpandedFAQ(expandedFAQ === faqId ? null : faqId);
  };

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
              <h1 className="text-xl font-bold">Help & Support</h1>
            </div>
          </div>
        </div>
      </header>

      <div className="container mx-auto px-4 py-8">
        {/* Search Section */}
        <div className="bg-white rounded-xl shadow-md p-6 mb-8">
          <div className="flex items-center bg-gray-100 rounded-xl px-4 py-3">
            <Search className="w-5 h-5 text-gray-500 mr-3" />
            <input
              type="text"
              placeholder="Search for help..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="flex-1 bg-transparent outline-none text-gray-900 placeholder-gray-500"
            />
          </div>
        </div>

        {/* Quick Actions */}
        <div className="grid md:grid-cols-4 gap-4 mb-8">
          <button className="bg-white p-4 rounded-xl shadow-md hover:shadow-lg transition-shadow text-center group">
            <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-3 group-hover:bg-blue-200 transition-colors">
              <Smartphone className="w-6 h-6 text-blue-600" />
            </div>
            <span className="text-sm font-medium text-gray-700">Recharge Help</span>
          </button>
          <button className="bg-white p-4 rounded-xl shadow-md hover:shadow-lg transition-shadow text-center group">
            <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-3 group-hover:bg-green-200 transition-colors">
              <Wifi className="w-6 h-6 text-green-600" />
            </div>
            <span className="text-sm font-medium text-gray-700">Network Issues</span>
          </button>
          <button className="bg-white p-4 rounded-xl shadow-md hover:shadow-lg transition-shadow text-center group">
            <div className="w-12 h-12 bg-purple-100 rounded-full flex items-center justify-center mx-auto mb-3 group-hover:bg-purple-200 transition-colors">
              <CreditCard className="w-6 h-6 text-purple-600" />
            </div>
            <span className="text-sm font-medium text-gray-700">Billing Support</span>
          </button>
          <button className="bg-white p-4 rounded-xl shadow-md hover:shadow-lg transition-shadow text-center group">
            <div className="w-12 h-12 bg-orange-100 rounded-full flex items-center justify-center mx-auto mb-3 group-hover:bg-orange-200 transition-colors">
              <Tv className="w-6 h-6 text-orange-600" />
            </div>
            <span className="text-sm font-medium text-gray-700">DTH Support</span>
          </button>
        </div>

        {/* FAQs Section */}
        <div className="bg-white rounded-xl shadow-md p-6 mb-8">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-2xl font-bold text-gray-900">Frequently Asked Questions</h2>
            <div className="flex space-x-2">
              {categories.map((category) => (
                <button
                  key={category}
                  onClick={() => setSelectedCategory(category)}
                  className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                    selectedCategory === category
                      ? 'bg-blue-600 text-white'
                      : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                  }`}
                >
                  {category.charAt(0).toUpperCase() + category.slice(1)}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-4">
            {filteredFAQs.map((faq) => (
              <div key={faq.id} className="border border-gray-200 rounded-lg">
                <button
                  onClick={() => toggleFAQ(faq.id)}
                  className="w-full px-6 py-4 text-left flex items-center justify-between hover:bg-gray-50 transition-colors"
                >
                  <span className="font-medium text-gray-900 pr-4">{faq.question}</span>
                  {expandedFAQ === faq.id ? (
                    <ChevronUp className="w-5 h-5 text-gray-500 flex-shrink-0" />
                  ) : (
                    <ChevronDown className="w-5 h-5 text-gray-500 flex-shrink-0" />
                  )}
                </button>
                {expandedFAQ === faq.id && (
                  <div className="px-6 py-4 border-t border-gray-200 bg-gray-50">
                    <p className="text-gray-700 leading-relaxed">{faq.answer}</p>
                    <div className="flex items-center justify-between mt-4 pt-4 border-t border-gray-200">
                      <span className="text-sm text-gray-500">Was this helpful?</span>
                      <div className="flex space-x-2">
                        <button className="flex items-center text-green-600 hover:text-green-700">
                          <ThumbsUp className="w-4 h-4" />
                          <span className="ml-1 text-sm">Yes</span>
                        </button>
                        <button className="flex items-center text-red-600 hover:text-red-700">
                          <ThumbsDown className="w-4 h-4" />
                          <span className="ml-1 text-sm">No</span>
                        </button>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Support Channels */}
        <div className="bg-white rounded-xl shadow-md p-6 mb-8">
          <h2 className="text-2xl font-bold text-gray-900 mb-6">Contact Support</h2>
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-4">
            {supportChannels.map((channel) => (
              <div key={channel.id} className="border border-gray-200 rounded-xl p-4 hover:border-blue-300 transition-colors">
                <div className="flex items-center mb-3">
                  <div className={`w-12 h-12 ${channel.color} rounded-full flex items-center justify-center text-white mr-3`}>
                    {channel.icon}
                  </div>
                  <div>
                    <h3 className="font-semibold text-gray-900">{channel.name}</h3>
                    <p className="text-xs text-gray-500">{channel.available}</p>
                  </div>
                </div>
                <p className="text-sm text-gray-600 mb-3">{channel.description}</p>
                <button className="w-full bg-blue-600 hover:bg-blue-700 text-white py-2 rounded-lg text-sm font-medium transition-colors">
                  {channel.action}
                </button>
              </div>
            ))}
          </div>
        </div>

        {/* Contact Form */}
        <div className="bg-white rounded-xl shadow-md p-6">
          <h2 className="text-2xl font-bold text-gray-900 mb-6">Still Need Help?</h2>
          <form onSubmit={handleContactSubmit} className="space-y-6">
            <div className="grid md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Name</label>
                <input
                  type="text"
                  value={contactForm.name}
                  onChange={(e) => setContactForm({...contactForm, name: e.target.value})}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Email</label>
                <input
                  type="email"
                  value={contactForm.email}
                  onChange={(e) => setContactForm({...contactForm, email: e.target.value})}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  required
                />
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Subject</label>
              <input
                type="text"
                value={contactForm.subject}
                onChange={(e) => setContactForm({...contactForm, subject: e.target.value})}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Message</label>
              <textarea
                value={contactForm.message}
                onChange={(e) => setContactForm({...contactForm, message: e.target.value})}
                rows={5}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none"
                required
              />
            </div>
            <button
              type="submit"
              className="w-full bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white py-3 rounded-lg font-semibold transition-all flex items-center justify-center"
            >
              <Send className="w-5 h-5 mr-2" />
              Send Message
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};

export default HelpSupport;
