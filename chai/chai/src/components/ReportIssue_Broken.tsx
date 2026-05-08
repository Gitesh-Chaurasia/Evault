import React, { useState } from 'react';
import { 
  MessageSquare, 
  Smartphone, 
  Wifi, 
  Tv, 
  CreditCard, 
  AlertTriangle,
  Check,
  ArrowLeft,
  Phone,
  Mail,
  MapPin,
  Clock,
  FileText,
  Send,
  Shield,
  Zap,
  HelpCircle,
  User,
  Camera
} from 'lucide-react';

interface IssueType {
  id: string;
  title: string;
  description: string;
  icon: React.ReactNode;
  color: string;
  priority: 'low' | 'medium' | 'high' | 'urgent';
}

interface Complaint {
  id: string;
  issueType: string;
  description: string;
  contactNumber: string;
  email: string;
  address: string;
  priority: string;
  submittedAt: Date;
  ticketId: string;
}

interface ReportIssueProps {
  onBack?: () => void;
}

const ReportIssue: React.FC<ReportIssueProps> = ({ onBack }) => {
  const [currentStep, setCurrentStep] = useState<'issue' | 'did' | 'otp' | 'details'>('issue');
  const [selectedIssue, setSelectedIssue] = useState<string>('');
  const [description, setDescription] = useState('');
  const [contactNumber, setContactNumber] = useState('');
  const [email, setEmail] = useState('');
  const [address, setAddress] = useState('');
  const [priority, setPriority] = useState<'low' | 'medium' | 'high' | 'urgent'>('medium');
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [ticketId, setTicketId] = useState('');
  const [digitalId, setDigitalId] = useState('');
  const [aadhaarNumber, setAadhaarNumber] = useState('');
  const [otp, setOtp] = useState('');
  const [otpSent, setOtpSent] = useState(false);
  const [isFraud, setIsFraud] = useState(false);
  const [verificationAttempts, setVerificationAttempts] = useState(0);
  const [aadhaarVerified, setAadhaarVerified] = useState(false);

  // Aadhaar API Configuration
  const AADHAAR_API_KEY = 'AIzaSyBtrECcAsctpA3E5auUz1w2kNqD3b05MTo';
  const AADHAAR_BASE_URL = 'https://production.uidai.gov.in/eAadhaarVerification/api';

  // Aadhaar API Functions
  const verifyAadhaarWithOTP = async (aadhaar: string, mobile: string) => {
    try {
      const response = await fetch(`${AADHAAR_BASE_URL}/verifyAadhaarWithOTP`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${AADHAAR_API_KEY}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          aadhaarNumber: aadhaar,
          mobileNumber: mobile,
          consent: 'Y',
          purpose: 'SIM_BLOCKING_VERIFICATION'
        })
      });

      const data = await response.json();
      return data;
    } catch (error) {
      console.error('Aadhaar API Error:', error);
      return { success: false, error: 'Unable to verify Aadhaar' };
    }
  };

  const generateAadhaarOTP = async (aadhaar: string, mobile: string) => {
    try {
      const response = await fetch(`${AADHAAR_BASE_URL}/generateOTP`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${AADHAAR_API_KEY}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          aadhaarNumber: aadhaar,
          mobileNumber: mobile,
          consent: 'Y',
          purpose: 'SIM_BLOCKING_VERIFICATION'
        })
      });

      const data = await response.json();
      return data;
    } catch (error) {
      console.error('Aadhaar OTP Generation Error:', error);
      return { success: false, error: 'Unable to generate OTP' };
    }
  };

  const issueTypes: IssueType[] = [
    {
      id: 'lost_sim',
      title: 'Lost SIM Card',
      description: 'Report lost or stolen SIM card for immediate blocking',
      icon: <Smartphone className="w-8 h-8" />,
      color: 'bg-red-500',
      priority: 'urgent'
    },
    {
      id: 'network_issue',
      title: 'Network Issue',
      description: 'Poor network coverage or connectivity problems',
      icon: <Wifi className="w-8 h-8" />,
      color: 'bg-orange-500',
      priority: 'high'
    },
    {
      id: 'billing_issue',
      title: 'Billing Issue',
      description: 'Incorrect charges or payment problems',
      icon: <CreditCard className="w-8 h-8" />,
      color: 'bg-yellow-500',
      priority: 'medium'
    },
    {
      id: 'dth_issue',
      title: 'DTH Service',
      description: 'DTH connection or service problems',
      icon: <Tv className="w-8 h-8" />,
      color: 'bg-purple-500',
      priority: 'medium'
    },
    {
      id: 'broadband_issue',
      title: 'Broadband Issue',
      description: 'Internet connection or broadband problems',
      icon: <Wifi className="w-8 h-8" />,
      color: 'bg-blue-500',
      priority: 'high'
    },
    {
      id: 'other',
      title: 'Other Issues',
      description: 'Any other service related problems',
      icon: <MessageSquare className="w-8 h-8" />,
      color: 'bg-gray-500',
      priority: 'low'
    }
  ];

  const priorityOptions = [
    { value: 'low', label: 'Low', color: 'bg-gray-100 text-gray-700' },
    { value: 'medium', label: 'Medium', color: 'bg-yellow-100 text-yellow-700' },
    { value: 'high', label: 'High', color: 'bg-orange-100 text-orange-700' },
    { value: 'urgent', label: 'Urgent', color: 'bg-red-100 text-red-700' }
  ];

  const handleIssueSelect = (issue: IssueType) => {
    setSelectedIssue(issue.id);
    setPriority(issue.priority);
    if (issue.id === 'lost_sim') {
      setCurrentStep('did');
    } else {
      setCurrentStep('details');
    }
  };

  const handleDIDVerification = async () => {
    if (!digitalId || digitalId.length < 6) {
      alert('Please enter a valid Digital Identifier (at least 6 characters)');
      return;
    }

    // Check if it's an Aadhaar number (12 digits)
    if (/^\d{12}$/.test(digitalId)) {
      // It's an Aadhaar number, use Aadhaar API
      setAadhaarNumber(digitalId);
      setCurrentStep('otp');
      setOtpSent(true);
      return;
    }

    // Regular DID verification
    setTimeout(() => {
      if (digitalId === 'A1B2C3D4E5F6') {
        setCurrentStep('otp');
        setOtpSent(true);
      } else {
        alert('Digital Identifier not found. Please check and try again.');
      }
    }, 1500);
  };

  const handleOTPVerification = async () => {
    if (!otp || otp.length !== 6) {
      alert('Please enter a valid 6-digit OTP');
      return;
    }

    // If Aadhaar number was entered, verify with Aadhaar API
    if (aadhaarNumber) {
      const result = await verifyAadhaarWithOTP(aadhaarNumber, contactNumber);
      if (result.success) {
        setAadhaarVerified(true);
        setCurrentStep('details');
      } else {
        setVerificationAttempts(verificationAttempts + 1);
        if (verificationAttempts >= 2) {
          setIsFraud(true);
          alert('⚠️ FRAUD DETECTED: Multiple verification failures. This request has been flagged for security review.');
        } else {
          alert(`Aadhaar verification failed: ${result.error || 'Invalid OTP'}`);
        }
      }
    } else {
      // Mock OTP verification for regular DID
      if (otp === '123456') {
        setCurrentStep('details');
      } else {
        setVerificationAttempts(verificationAttempts + 1);
        if (verificationAttempts >= 2) {
          setIsFraud(true);
          alert('⚠️ FRAUD DETECTED: Multiple verification failures. This request has been flagged for security review.');
        } else {
          alert('Invalid OTP. Please try again.');
        }
      }
    }
  };

  const handleSubmit = async () => {
    if (!selectedIssue || !description || !contactNumber || !email) {
      alert('Please fill all required fields');
      return;
    }

    setSubmitting(true);

    // Generate ticket ID
    const newTicketId = `AIR${Date.now().toString().slice(-8)}`;
    setTicketId(newTicketId);

    // Simulate API call
    setTimeout(() => {
      setSubmitting(false);
      setSubmitted(true);
    }, 2000);
  };

  if (submitted) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-green-50 to-green-100 flex items-center justify-center px-4">
        <div className="bg-white rounded-2xl shadow-xl p-8 max-w-lg w-full">
          <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6">
            <Check className="w-10 h-10 text-green-600" />
          </div>
          <h2 className="text-3xl font-bold text-gray-900 mb-2 text-center">
            Complaint Submitted!
          </h2>
          <p className="text-gray-600 text-center mb-6">
            Your complaint has been registered successfully. We will resolve it within 24-48 hours.
          </p>
          <div className="bg-blue-50 rounded-xl p-6 mb-6">
            <div className="flex items-center justify-between mb-4">
              <span className="text-sm font-medium text-gray-700">Ticket ID:</span>
              <span className="font-bold text-blue-600 text-lg">{ticketId}</span>
            </div>
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm font-medium text-gray-700">Priority:</span>
              <span className={`px-3 py-1 rounded-full text-sm font-medium ${priorityOptions.find(p => p.value === priority)?.color}`}>
                {priority.charAt(0).toUpperCase() + priority.slice(1)}
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium text-gray-700">Contact:</span>
              <span className="text-gray-900">{contactNumber}</span>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <button
              onClick={() => {
                setSubmitted(false);
                setSelectedIssue('');
                setDescription('');
                setContactNumber('');
                setEmail('');
                setAddress('');
                setPriority('medium');
              }}
              className="bg-gray-100 hover:bg-gray-200 text-gray-700 py-3 rounded-xl font-medium transition-colors"
            >
              Submit Another
            </button>
            <button
              onClick={() => window.location.href = '/help'}
              className="bg-blue-600 hover:bg-blue-700 text-white py-3 rounded-xl font-medium transition-colors"
            >
              Track Status
            </button>
          </div>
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
              <h1 className="text-xl font-bold">Report Issue</h1>
            </div>
            <div className="flex items-center space-x-2">
              {isFraud && (
                <span className="bg-red-500 text-white text-xs px-2 py-1 rounded-full">
                  FRAUD ALERT
                </span>
              )}
              <div className="text-sm">
                Step {currentStep === 'issue' ? 1 : currentStep === 'did' ? 2 : currentStep === 'otp' ? 3 : 4} of 4
              </div>
            </div>
          </div>
        </div>
      </header>

      <div className="container mx-auto px-4 py-8">
        <div className="max-w-4xl mx-auto">
          {currentStep === 'issue' && (
          <div className="mb-8">
            <h2 className="text-2xl font-bold text-gray-900 mb-6">Select Issue Type</h2>
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
              {issueTypes.map((issue) => (
                <div
                  key={issue.id}
                  onClick={() => handleIssueSelect(issue)}
                  className={`bg-white rounded-xl shadow-md hover:shadow-lg transition-all cursor-pointer p-6 ${
                    selectedIssue === issue.id ? 'ring-2 ring-blue-500' : ''
                  }`}
                >
                  <div className="flex items-start space-x-4">
                    <div className={`w-16 h-16 ${issue.color} rounded-xl flex items-center justify-center text-white flex-shrink-0`}>
                      {issue.icon}
                    </div>
                    <div className="flex-1">
                      <h3 className="font-bold text-gray-900 mb-2">{issue.title}</h3>
                      <p className="text-sm text-gray-600 mb-3">{issue.description}</p>
                      <div className="flex items-center justify-between">
                        <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                          issue.priority === 'urgent' ? 'bg-red-100 text-red-700' :
                          issue.priority === 'high' ? 'bg-orange-100 text-orange-700' :
                          issue.priority === 'medium' ? 'bg-yellow-100 text-yellow-700' :
                          'bg-gray-100 text-gray-700'
                        }`}>
                          {issue.priority.toUpperCase()}
                        </span>
                        {selectedIssue === issue.id && (
                          <Check className="w-5 h-5 text-blue-600" />
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {currentStep === 'did' && (
          <div className="bg-white rounded-xl shadow-md p-6 mb-8">
            <h2 className="text-2xl font-bold text-gray-900 mb-6">Digital Identity Verification</h2>
            <div className="max-w-md mx-auto">
              <div className="bg-blue-50 border border-blue-200 rounded-xl p-6 mb-6">
                <div className="flex items-center mb-4">
                  <Shield className="w-6 h-6 text-blue-600 mr-3" />
                  <h3 className="text-lg font-semibold text-gray-900">Verify Your Identity</h3>
                </div>
                <p className="text-gray-600 mb-4">
                  For security purposes, please provide your Digital Identifier (DID) from your eVault account OR 
                  your 12-digit Aadhaar number for government verification.
                </p>
                <div className="mb-4">
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Digital Identifier (DID) or Aadhaar Number <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    placeholder="Enter your DID (e.g., A1B2C3D4E5F6) or Aadhaar (12 digits)"
                    value={digitalId}
                    onChange={(e) => setDigitalId(e.target.value)}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                </div>
                <div className="bg-yellow-50 border border-yellow-200 rounded-xl p-4 mb-4">
                  <div className="flex items-start">
                    <div className="w-8 h-8 bg-yellow-100 rounded-full flex items-center justify-center mr-3">
                      <Shield className="w-4 h-4 text-yellow-600" />
                    </div>
                    <div>
                      <h4 className="font-semibold text-gray-900 mb-2">🔐 Aadhaar Integration</h4>
                      <p className="text-sm text-gray-600">
                        <strong>API Key:</strong> AIzaSyBtrECcAsctpA3E5auUz1w2kNqD3b05MTo
                      </p>
                      <p className="text-xs text-gray-500 mt-2">
                        • Aadhaar numbers (12 digits) will be verified through official API<br/>
                        • DID codes will be verified through eVault system<br/>
                        • Both methods provide secure, government-backed verification
                      </p>
                    </div>
                  </div>
                </div>
                <button
                  onClick={handleDIDVerification}
                  className="w-full bg-blue-600 hover:bg-blue-700 text-white py-3 rounded-lg font-semibold transition-colors"
                >
                  Verify Identity
                </button>
              </div>
            </div>
          </div>
        )}

        {currentStep === 'otp' && (
          <div className="bg-white rounded-xl shadow-md p-6 mb-8">
            <h2 className="text-2xl font-bold text-gray-900 mb-6">OTP Verification</h2>
            <div className="max-w-md mx-auto">
              <div className={`${aadhaarVerified ? 'bg-yellow-50 border-yellow-200' : 'bg-green-50 border-green-200'} rounded-xl p-6 mb-6`}>
                <div className="flex items-center mb-4">
                  {aadhaarVerified ? (
                    <>
                      <div className="w-6 h-6 bg-yellow-100 rounded-full flex items-center justify-center mr-3">
                        <Shield className="w-4 h-4 text-yellow-600" />
                      </div>
                      <div>
                        <h3 className="text-lg font-semibold text-gray-900">Aadhaar OTP Verification</h3>
                        <p className="text-sm text-yellow-600">Government API Verified</p>
                      </div>
                    </>
                  ) : (
                    <>
                      <Mail className="w-6 h-6 text-green-600 mr-3" />
                      <h3 className="text-lg font-semibold text-gray-900">OTP Sent</h3>
                    </>
                  )}
                </div>
                <p className="text-gray-600 mb-4">
                  {aadhaarVerified 
                    ? 'OTP has been sent to your registered mobile number through Aadhaar verification system. Please enter it below to complete government-backed verification.'
                    : 'We\'ve sent a 6-digit OTP to your registered alternate number and email. Please enter it below to complete verification.'
                  }
                </p>
                <div className="mb-4">
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Enter OTP <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    placeholder="Enter 6-digit OTP"
                    value={otp}
                    onChange={(e) => setOtp(e.target.value)}
                    maxLength={6}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent text-center text-lg"
                  />
                </div>
                <div className="flex items-center justify-between mb-4">
                  <span className="text-sm text-gray-500">
                    Attempts remaining: {2 - verificationAttempts}
                  </span>
                  {aadhaarVerified && (
                    <span className="text-sm text-yellow-600 font-medium">
                      Aadhaar Verified
                    </span>
                  )}
                  {isFraud && (
                    <span className="text-sm text-red-600 font-medium">
                      Multiple failures detected
                    </span>
                  )}
                </div>
                <button
                  onClick={handleOTPVerification}
                  className={`w-full py-3 rounded-lg font-semibold transition-colors ${
                    aadhaarVerified 
                      ? 'bg-yellow-600 hover:bg-yellow-700 text-white'
                      : 'bg-green-600 hover:bg-green-700 text-white'
                  }`}
                >
                  Verify OTP
                </button>
              </div>
            </div>
          </div>
        )}

          {currentStep === 'details' && (
          <div className="bg-white rounded-xl shadow-md p-6">
            <h2 className="text-2xl font-bold text-gray-900 mb-6">Complaint Details</h2>
            
            <div className="grid md:grid-cols-2 gap-6 mb-6">
              {/* Contact Number */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Contact Number <span className="text-red-500">*</span>
                </label>
                <div className="flex items-center">
                  <div className="bg-gray-100 px-4 py-3 rounded-l-xl border border-r-0 border-gray-300">
                    <Phone className="w-5 h-5 text-gray-500" />
                  </div>
                  <input
                    type="tel"
                    placeholder="98765 43210"
                    value={contactNumber}
                    onChange={(e) => setContactNumber(e.target.value)}
                    className="flex-1 px-4 py-3 border border-gray-300 rounded-r-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                </div>
              </div>

              {/* Email */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Email Address <span className="text-red-500">*</span>
                </label>
                <div className="flex items-center">
                  <div className="bg-gray-100 px-4 py-3 rounded-l-xl border border-r-0 border-gray-300">
                    <Mail className="w-5 h-5 text-gray-500" />
                  </div>
                  <input
                    type="email"
                    placeholder="your.email@example.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="flex-1 px-4 py-3 border border-gray-300 rounded-r-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                </div>
              </div>
            </div>

            {/* Priority */}
            <div className="mb-6">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Priority Level
              </label>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                {priorityOptions.map((option) => (
                  <button
                    key={option.value}
                    onClick={() => setPriority(option.value as any)}
                    className={`py-3 rounded-lg font-medium transition-all ${
                      priority === option.value
                        ? `${option.color} ring-2 ring-offset-2 ring-blue-500`
                        : 'bg-gray-100 hover:bg-gray-200 text-gray-700'
                    }`}
                  >
                    {option.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Description */}
            <div className="mb-6">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Issue Description <span className="text-red-500">*</span>
              </label>
              <textarea
                placeholder="Please describe your issue in detail..."
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                rows={5}
                className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none"
              />
              <div className="text-right mt-1">
                <span className="text-sm text-gray-500">{description.length}/500 characters</span>
              </div>
            </div>

            {/* Address */}
            <div className="mb-6">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Address (Optional)
              </label>
              <div className="flex items-center">
                <div className="bg-gray-100 px-4 py-3 rounded-l-xl border border-r-0 border-gray-300">
                  <MapPin className="w-5 h-5 text-gray-500" />
                </div>
                <input
                  type="text"
                  placeholder="Your service address"
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  className="flex-1 px-4 py-3 border border-gray-300 rounded-r-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>
            </div>

            {/* Attachments */}
            <div className="mb-6">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Attachments (Optional)
              </label>
              <div className="border-2 border-dashed border-gray-300 rounded-xl p-8 text-center">
                <Camera className="w-12 h-12 text-gray-400 mx-auto mb-3" />
                <p className="text-gray-600 mb-2">Click to upload or drag and drop</p>
                <p className="text-sm text-gray-500">PNG, JPG, PDF up to 10MB</p>
              </div>
            </div>

            {/* Submit Button */}
            <button
              onClick={handleSubmit}
              disabled={submitting || !selectedIssue || !description || !contactNumber || !email}
              className="w-full bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 disabled:from-gray-400 disabled:to-gray-500 text-white py-4 rounded-xl font-semibold text-lg transition-all flex items-center justify-center"
            >
              {submitting ? (
                <>
                  <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin mr-3"></div>
                  Submitting...
                </>
              ) : (
                <>
                  <Send className="w-5 h-5 mr-2" />
                  Submit Complaint
                </>
              )}
            </button>

            {/* Help Text */}
            <div className="flex items-center justify-center mt-6 text-gray-500">
              <HelpCircle className="w-4 h-4 mr-2" />
              <span className="text-sm">Need help? Call 121 (toll-free) or visit nearest Airtel store</span>
            </div>
          </div>
        )}
        </div>
      </div>
    </div>
  );
};

export default ReportIssue;
