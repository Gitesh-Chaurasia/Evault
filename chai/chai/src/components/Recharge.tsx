import React, { useState } from 'react';
import { 
  CreditCard, 
  Smartphone, 
  ChevronRight, 
  Check, 
  ArrowLeft,
  Gift,
  Zap,
  Shield,
  Clock,
  Star,
  IndianRupee,
  Wallet,
  CreditCard as CardIcon,
  Smartphone as PhoneIcon
} from 'lucide-react';

interface RechargePlan {
  id: string;
  name: string;
  price: number;
  validity: string;
  data: string;
  benefits: string[];
  popular?: boolean;
}

interface PaymentMethod {
  id: string;
  name: string;
  icon: React.ReactNode;
  description: string;
}

interface RechargeProps {
  onBack?: () => void;
}

const Recharge: React.FC<RechargeProps> = ({ onBack }) => {
  const [phoneNumber, setPhoneNumber] = useState('');
  const [selectedPlan, setSelectedPlan] = useState<RechargePlan | null>(null);
  const [selectedPayment, setSelectedPayment] = useState<string>('');
  const [amount, setAmount] = useState('');
  const [processing, setProcessing] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);

  const rechargePlans: RechargePlan[] = [
    {
      id: 'plan1',
      name: 'Unlimited Plus',
      price: 299,
      validity: '28 days',
      data: '2 GB/day',
      benefits: ['Unlimited calls', '100 SMS/day', 'Wynk Music free'],
      popular: true
    },
    {
      id: 'plan2',
      name: 'Data Heavy',
      price: 449,
      validity: '28 days',
      data: '3 GB/day',
      benefits: ['Unlimited calls', '100 SMS/day', 'Amazon Prime Video']
    },
    {
      id: 'plan3',
      name: 'Premium Max',
      price: 599,
      validity: '28 days',
      data: '4 GB/day',
      benefits: ['Unlimited calls', '300 SMS/day', 'Netflix + Disney+ Hotstar']
    },
    {
      id: 'plan4',
      name: 'Super Saver',
      price: 199,
      validity: '28 days',
      data: '1.5 GB/day',
      benefits: ['Unlimited calls', '100 SMS/day', 'JioSaavn free']
    }
  ];

  const paymentMethods: PaymentMethod[] = [
    {
      id: 'upi',
      name: 'UPI',
      icon: <Wallet className="w-6 h-6" />,
      description: 'Pay using UPI apps'
    },
    {
      id: 'card',
      name: 'Credit/Debit Card',
      icon: <CardIcon className="w-6 h-6" />,
      description: 'Visa, Mastercard, Rupay'
    },
    {
      id: 'netbanking',
      name: 'Net Banking',
      icon: <CreditCard className="w-6 h-6" />,
      description: 'All major banks supported'
    },
    {
      id: 'wallet',
      name: 'Airtel Money',
      icon: <PhoneIcon className="w-6 h-6" />,
      description: 'Airtel wallet balance'
    }
  ];

  const quickAmounts = [199, 299, 449, 599, 999, 1499];

  const handleRecharge = async () => {
    if (!phoneNumber || !selectedPlan || !selectedPayment) {
      alert('Please fill all required fields');
      return;
    }

    setProcessing(true);
    
    // Simulate API call
    setTimeout(() => {
      setProcessing(false);
      setShowSuccess(true);
    }, 3000);
  };

  const handleQuickAmount = (amount: number) => {
    setAmount(amount.toString());
    const plan = rechargePlans.find(p => p.price === amount);
    if (plan) {
      setSelectedPlan(plan);
    }
  };

  if (showSuccess) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-green-50 to-green-100 flex items-center justify-center px-4">
        <div className="bg-white rounded-2xl shadow-xl p-8 max-w-md w-full text-center">
          <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6">
            <Check className="w-10 h-10 text-green-600" />
          </div>
          <h2 className="text-2xl font-bold text-gray-900 mb-2">Recharge Successful!</h2>
          <p className="text-gray-600 mb-6">
            Your Airtel number {phoneNumber} has been recharged with ₹{selectedPlan?.price}
          </p>
          <div className="bg-blue-50 rounded-xl p-4 mb-6">
            <h3 className="font-semibold text-gray-900 mb-2">Plan Details</h3>
            <p className="text-sm text-gray-600">{selectedPlan?.name}</p>
            <p className="text-sm text-gray-600">Validity: {selectedPlan?.validity}</p>
            <p className="text-sm text-gray-600">Data: {selectedPlan?.data}</p>
          </div>
          <button
            onClick={() => {
              setShowSuccess(false);
              setPhoneNumber('');
              setSelectedPlan(null);
              setSelectedPayment('');
              setAmount('');
            }}
            className="w-full bg-blue-600 hover:bg-blue-700 text-white py-3 rounded-xl font-semibold transition-colors"
          >
            Do Another Recharge
          </button>
        </div>
      </div>
    );
  }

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
              <h1 className="text-xl font-bold">Recharge</h1>
            </div>
          </div>
        </div>
      </header>

      <div className="container mx-auto px-4 py-8">
        <div className="max-w-4xl mx-auto">
          {/* Phone Number Input */}
          <div className="bg-white rounded-xl shadow-md p-6 mb-6">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Enter Mobile Number
            </label>
            <div className="flex items-center">
              <div className="bg-gray-100 px-4 py-3 rounded-l-xl border border-r-0 border-gray-300">
                <span className="text-gray-700 font-medium">+91</span>
              </div>
              <input
                type="tel"
                placeholder="98765 43210"
                value={phoneNumber}
                onChange={(e) => setPhoneNumber(e.target.value)}
                className="flex-1 px-4 py-3 border border-gray-300 rounded-r-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                maxLength={10}
              />
            </div>
          </div>

          {/* Quick Amounts */}
          <div className="bg-white rounded-xl shadow-md p-6 mb-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Quick Recharge</h3>
            <div className="grid grid-cols-3 md:grid-cols-6 gap-3">
              {quickAmounts.map((amount) => (
                <button
                  key={amount}
                  onClick={() => handleQuickAmount(amount)}
                  className={`py-3 rounded-lg font-medium transition-all ${
                    parseInt(amount.toString()) === parseInt(amount.toString()) || selectedPlan?.price === amount
                      ? 'bg-blue-600 text-white'
                      : 'bg-gray-100 hover:bg-gray-200 text-gray-700'
                  }`}
                >
                  ₹{amount}
                </button>
              ))}
            </div>
          </div>

          {/* Recharge Plans */}
          <div className="bg-white rounded-xl shadow-md p-6 mb-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Popular Plans</h3>
            <div className="grid md:grid-cols-2 gap-4">
              {rechargePlans.map((plan) => (
                <div
                  key={plan.id}
                  onClick={() => setSelectedPlan(plan)}
                  className={`border rounded-xl p-4 cursor-pointer transition-all ${
                    selectedPlan?.id === plan.id
                      ? 'border-blue-500 bg-blue-50'
                      : 'border-gray-200 hover:border-gray-300'
                  }`}
                >
                  {plan.popular && (
                    <div className="flex justify-between items-start mb-2">
                      <h4 className="font-bold text-gray-900">{plan.name}</h4>
                      <span className="bg-red-500 text-white text-xs px-2 py-1 rounded-full">
                        Popular
                      </span>
                    </div>
                  )}
                  {!plan.popular && (
                    <h4 className="font-bold text-gray-900 mb-2">{plan.name}</h4>
                  )}
                  <div className="flex items-baseline mb-3">
                    <span className="text-2xl font-bold text-blue-600">₹{plan.price}</span>
                    <span className="text-gray-500 ml-2">/{plan.validity}</span>
                  </div>
                  <div className="space-y-1 mb-3">
                    <div className="flex items-center text-sm text-gray-600">
                      <Zap className="w-4 h-4 mr-2 text-blue-500" />
                      {plan.data}
                    </div>
                    {plan.benefits.slice(0, 2).map((benefit, index) => (
                      <div key={index} className="flex items-center text-sm text-gray-600">
                        <Check className="w-4 h-4 mr-2 text-green-500" />
                        {benefit}
                      </div>
                    ))}
                  </div>
                  <div className="flex items-center text-blue-600 font-medium">
                    <span>Select</span>
                    {selectedPlan?.id === plan.id && (
                      <Check className="w-4 h-4 ml-2" />
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Payment Methods */}
          <div className="bg-white rounded-xl shadow-md p-6 mb-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Payment Method</h3>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {paymentMethods.map((method) => (
                <div
                  key={method.id}
                  onClick={() => setSelectedPayment(method.id)}
                  className={`border rounded-xl p-4 cursor-pointer transition-all text-center ${
                    selectedPayment === method.id
                      ? 'border-blue-500 bg-blue-50'
                      : 'border-gray-200 hover:border-gray-300'
                  }`}
                >
                  <div className="flex flex-col items-center space-y-2">
                    <div className="text-blue-600">{method.icon}</div>
                    <div className="font-medium text-gray-900">{method.name}</div>
                    <div className="text-xs text-gray-500">{method.description}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Recharge Button */}
          <button
            onClick={handleRecharge}
            disabled={processing || !phoneNumber || !selectedPlan || !selectedPayment}
            className="w-full bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 disabled:from-gray-400 disabled:to-gray-500 text-white py-4 rounded-xl font-semibold text-lg transition-all flex items-center justify-center"
          >
            {processing ? (
              <>
                <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin mr-3"></div>
                Processing...
              </>
            ) : (
              <>
                <IndianRupee className="w-5 h-5 mr-2" />
                Recharge ₹{selectedPlan?.price || amount || '0'}
              </>
            )}
          </button>

          {/* Security Badge */}
          <div className="flex items-center justify-center mt-6 text-gray-500">
            <Shield className="w-4 h-4 mr-2" />
            <span className="text-sm">Secure payment powered by Airtel</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Recharge;
