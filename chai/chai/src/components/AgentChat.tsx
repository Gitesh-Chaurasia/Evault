import React, { useState, useEffect, useRef } from 'react';

interface User {
  id: string;
  name: string;
  phoneNumber: string;
  email: string;
  alternateNumber: string;
  digitalIdentifier: string;
  did: string;
}

interface Message {
  id: string;
  text: string;
  sender: 'user' | 'agent';
  timestamp: Date;
}

interface AgentChatProps {
  onBack: () => void;
  onSimBlocked: (userData: User) => void;
}

// greeting → phone → alternate → otp → blocked
type VerificationStep = 'greeting' | 'phone' | 'alternate' | 'otp' | 'blocked';
type ContactMethod = 'alternateMobile' | 'alternateEmail';

const AgentChat: React.FC<AgentChatProps> = ({ onBack, onSimBlocked }) => {
  const [messages, setMessages] = useState<Message[]>([]);
  const [inputValue, setInputValue] = useState('');
  const [currentStep, setCurrentStep] = useState<VerificationStep>('greeting');
  const [userData, setUserData] = useState<Partial<User>>({});
  const [isFraud, setIsFraud] = useState(false);
  const [contactMethod, setContactMethod] = useState<ContactMethod>('alternateMobile');
  const [isLoading, setIsLoading] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);

  // Digital Vault API integration
  const VAULT_API_URL = 'http://localhost:5000/api/telecom';
  const TELECOM_API_KEY = 'telecom-integration-key-2024';

  const lookupVaultUser = async (phoneNumber: string) => {
    try {
      const response = await fetch(`${VAULT_API_URL}/lookup`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-telecom-api-key': TELECOM_API_KEY,
          'x-telecom-name': 'Demo Telecom Co'
        },
        body: JSON.stringify({ phoneNumber })
      });
      return await response.json();
    } catch (error) {
      console.error('Vault lookup error:', error);
      return { found: false, error: 'Unable to connect to Digital Vault' };
    }
  };

  const sendVaultOTP = async (did: string, method: ContactMethod) => {
    try {
      const response = await fetch(`${VAULT_API_URL}/send-otp`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-telecom-api-key': TELECOM_API_KEY,
          'x-telecom-name': 'Demo Telecom Co'
        },
        body: JSON.stringify({ did, contactMethod: method })
      });
      return await response.json();
    } catch (error) {
      console.error('Vault OTP send error:', error);
      return { success: false, error: 'Failed to send OTP' };
    }
  };

  const verifyVaultOTP = async (did: string, otp: string, method: ContactMethod) => {
    try {
      const response = await fetch(`${VAULT_API_URL}/verify-otp`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-telecom-api-key': TELECOM_API_KEY,
          'x-telecom-name': 'Demo Telecom Co'
        },
        body: JSON.stringify({ did, otp, contactMethod: method })
      });
      return await response.json();
    } catch (error) {
      console.error('Vault OTP verify error:', error);
      return { verified: false, error: 'OTP verification failed' };
    }
  };

  const logSIMAction = async (did: string, action: string, oldNumber: string, reason: string) => {
    try {
      const response = await fetch(`${VAULT_API_URL}/sim-action`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-telecom-api-key': TELECOM_API_KEY,
          'x-telecom-name': 'Demo Telecom Co'
        },
        body: JSON.stringify({ did, action, oldNumber, reason })
      });
      return await response.json();
    } catch (error) {
      console.error('Vault SIM action error:', error);
      return { success: false, error: 'Failed to log action' };
    }
  };

  useEffect(() => {
    addAgentMessage(
      "👋 Hello! I'm your SIM Protection Agent, powered by Digital Vault.\n\nI can help you block your lost or stolen SIM and issue a new one — in about 30 minutes.\n\nTo get started, please enter the mobile number that was lost/stolen."
    );
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const addAgentMessage = (text: string) => {
    setMessages(prev => [...prev, {
      id: Date.now().toString(),
      text,
      sender: 'agent',
      timestamp: new Date()
    }]);
  };

  const addUserMessage = (text: string) => {
    setMessages(prev => [...prev, {
      id: Date.now().toString(),
      text,
      sender: 'user',
      timestamp: new Date()
    }]);
  };

  const processUserInput = async (input: string) => {
    addUserMessage(input);
    setIsLoading(true);

    // Small delay for natural feel
    await new Promise(r => setTimeout(r, 800));

    switch (currentStep) {
      // ── STEP 1: Collect phone number ──────────────────────────────────────
      case 'greeting': {
        const cleaned = input.replace(/\s/g, '');
        if (!/^\+?\d{10,15}$/.test(cleaned)) {
          addAgentMessage('Please enter a valid mobile number (e.g. +919876543210 or 9876543210).');
          break;
        }

        addAgentMessage('🔐 Checking your Digital Vault...');

        const result = await lookupVaultUser(cleaned);

        if (!result.found || !result.hasVault) {
          addAgentMessage(
            `❌ No Digital Vault found for ${cleaned}.\n\nYou can:\n• Create a vault at http://localhost:3000/register\n• Visit any store for manual verification (2-3 days)`
          );
          break;
        }

        if (result.vaultStatus !== 'active') {
          addAgentMessage('⚠️ Your vault is currently inactive. Please contact support.');
          break;
        }

        // Store vault data - DID looked up internally, user never sees it
        setUserData(prev => ({
          ...prev,
          phoneNumber: cleaned,
          did: result.did,
          name: result.fullName,
          digitalIdentifier: result.did
        }));

        // Decide contact method
        if (result.hasAlternateMobile) {
          setContactMethod('alternateMobile');
          setCurrentStep('alternate');
          addAgentMessage(
            `✅ Digital Vault found! Welcome, ${result.fullName}.\n\n🔒 For your security, we'll verify your identity using the alternate mobile number you registered in your vault.\n\nPlease enter your alternate mobile number to receive an OTP.`
          );
        } else if (result.hasAlternateEmail) {
          setContactMethod('alternateEmail');
          setCurrentStep('alternate');
          addAgentMessage(
            `✅ Digital Vault found! Welcome, ${result.fullName}.\n\nNo alternate mobile found, but you have an alternate email registered.\n\nPlease enter your alternate email address to receive a verification OTP.`
          );
        } else {
          setIsFraud(false);
          addAgentMessage(
            `⚠️ Your vault doesn't have an alternate contact registered.\n\nSIM recovery via vault requires an alternate mobile or email. Please:\n• Visit any store for manual verification, OR\n• Log into your vault and add an alternate contact first.`
          );
        }
        break;
      }

      // ── STEP 2: Verify alternate contact & send OTP ───────────────────────
      case 'alternate': {
        const isEmail = contactMethod === 'alternateEmail';
        const valid = isEmail
          ? /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(input)
          : /^\+?\d{10,15}$/.test(input.replace(/\s/g, ''));

        if (!valid) {
          addAgentMessage(
            isEmail
              ? 'Please enter a valid email address.'
              : 'Please enter a valid mobile number.'
          );
          break;
        }

        addAgentMessage(`📤 Sending OTP to your alternate ${isEmail ? 'email' : 'number'}...`);

        const otpResult = await sendVaultOTP(userData.did!, contactMethod);

        if (otpResult.message && otpResult.message.toLowerCase().includes('sent')) {
          setUserData(prev => ({ ...prev, alternateNumber: input }));
          setCurrentStep('otp');
          addAgentMessage(
            `✅ OTP sent to ${otpResult.contactMasked || '****'}.\n\nPlease enter the 6-digit OTP to confirm your identity and block your SIM.`
          );
        } else {
          addAgentMessage(
            `❌ Failed to send OTP: ${otpResult.message || 'Unknown error'}.\n\nPlease try again or contact support.`
          );
        }
        break;
      }

      // ── STEP 3: Verify OTP → block SIM ───────────────────────────────────
      case 'otp': {
        if (!/^\d{6}$/.test(input)) {
          addAgentMessage('Please enter a valid 6-digit OTP.');
          break;
        }

        addAgentMessage('🔐 Verifying OTP...');

        const verifyResult = await verifyVaultOTP(userData.did!, input, contactMethod);

        if (!verifyResult.verified) {
          addAgentMessage(
            `❌ ${verifyResult.message || 'Invalid OTP'}. Please check and try again.`
          );
          break;
        }

        addAgentMessage('✅ Identity verified! Blocking your SIM and logging on blockchain...');

        const blockResult = await logSIMAction(
          userData.did!,
          'block',
          userData.phoneNumber!,
          'SIM lost/stolen — blocked via Digital Vault agent'
        );

        if (blockResult.success) {
          setCurrentStep('blocked');
          const shortHash = blockResult.blockchainHash?.substring(0, 20) ?? 'N/A';
          addAgentMessage(
            `🔒 SUCCESS! Your SIM has been blocked.\n\n` +
            `🔗 Blockchain record: ${shortHash}...\n` +
            `👤 Verified as: ${userData.name}\n\n` +
            `A replacement SIM with your same number will be ready in ~30 minutes.\n` +
            `Please fill in your delivery details on the next screen.`
          );

          setTimeout(() => {
            onSimBlocked({
              id: userData.did!,
              name: userData.name!,
              phoneNumber: userData.phoneNumber!,
              email: userData.email || '',
              alternateNumber: userData.alternateNumber!,
              digitalIdentifier: userData.did!,
              did: userData.did!
            });
          }, 2500);
        } else {
          addAgentMessage(
            `✅ OTP verified! Identity confirmed.\n\n⚠️ There was an issue logging the block action. Please contact customer support to complete the SIM block.\n\nRef: ${userData.did}`
          );
        }
        break;
      }

      case 'blocked':
        addAgentMessage(
          '🔒 Your SIM is blocked and secured on the blockchain. Proceeding to replacement form...'
        );
        break;

      default:
        break;
    }

    setIsLoading(false);
  };

  const handleSend = () => {
    if (inputValue.trim() && !isLoading) {
      processUserInput(inputValue.trim());
      setInputValue('');
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const placeholderText = () => {
    switch (currentStep) {
      case 'greeting': return 'Enter your mobile number (e.g. 9876543210)...';
      case 'alternate':
        return contactMethod === 'alternateEmail'
          ? 'Enter your alternate email...'
          : 'Enter your alternate mobile number...';
      case 'otp': return 'Enter the 6-digit OTP...';
      default: return 'Type here...';
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
      <div className="container mx-auto px-4 py-8">
        <div className="max-w-4xl mx-auto">

          {/* Header */}
          <header className="flex items-center justify-between mb-6">
            <button
              onClick={onBack}
              className="flex items-center text-gray-600 hover:text-gray-900 transition-colors"
            >
              <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
              </svg>
              Back to Home
            </button>
            <div className="flex items-center">
              <div className={`w-3 h-3 rounded-full mr-2 animate-pulse ${isFraud ? 'bg-red-500' : 'bg-green-500'}`} />
              <span className="text-sm font-medium text-gray-700">
                {isFraud ? 'Security Alert' : 'Secure • Vault Integrated'}
              </span>
            </div>
          </header>

          {/* Chat Window */}
          <div className="bg-white rounded-xl shadow-lg overflow-hidden">
            {/* Chat header bar */}
            <div className="bg-gradient-to-r from-blue-600 to-indigo-600 text-white p-6">
              <div className="flex items-center">
                <div className="w-12 h-12 bg-white/20 rounded-full flex items-center justify-center mr-4">
                  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                      d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
                  </svg>
                </div>
                <div>
                  <h1 className="text-xl font-bold">SIM Protection Agent</h1>
                  <p className="text-blue-100 text-sm">Powered by Digital Vault • ~30 min SIM recovery</p>
                </div>
              </div>
            </div>

            {/* Messages */}
            <div className="h-[420px] overflow-y-auto p-6 bg-gray-50 flex flex-col">
              {messages.map((msg) => (
                <div
                  key={msg.id}
                  className={`mb-4 flex ${msg.sender === 'user' ? 'justify-end' : 'justify-start'}`}
                >
                  {msg.sender === 'agent' && (
                    <div className="w-8 h-8 bg-blue-600 rounded-full flex items-center justify-center mr-2 flex-shrink-0 mt-1">
                      <span className="text-white text-xs font-bold">AI</span>
                    </div>
                  )}
                  <div
                    className={`max-w-xs lg:max-w-md px-4 py-3 rounded-2xl text-sm whitespace-pre-line ${
                      msg.sender === 'user'
                        ? 'bg-blue-600 text-white rounded-br-none'
                        : 'bg-white text-gray-800 border border-gray-200 rounded-bl-none shadow-sm'
                    }`}
                  >
                    {msg.text}
                    <p className={`text-xs mt-1 ${msg.sender === 'user' ? 'text-blue-100' : 'text-gray-400'}`}>
                      {msg.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </p>
                  </div>
                </div>
              ))}
              {isLoading && (
                <div className="flex justify-start mb-4">
                  <div className="w-8 h-8 bg-blue-600 rounded-full flex items-center justify-center mr-2 flex-shrink-0">
                    <span className="text-white text-xs font-bold">AI</span>
                  </div>
                  <div className="bg-white border border-gray-200 rounded-2xl rounded-bl-none px-4 py-3 shadow-sm">
                    <div className="flex space-x-1">
                      <div className="w-2 h-2 bg-blue-400 rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
                      <div className="w-2 h-2 bg-blue-400 rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
                      <div className="w-2 h-2 bg-blue-400 rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
                    </div>
                  </div>
                </div>
              )}
              <div ref={bottomRef} />
            </div>

            {/* Input area */}
            {!isFraud && currentStep !== 'blocked' && (
              <div className="p-4 border-t border-gray-200 bg-white">
                <div className="flex items-center space-x-3">
                  <input
                    type={currentStep === 'otp' ? 'tel' : 'text'}
                    value={inputValue}
                    onChange={(e) => setInputValue(e.target.value)}
                    onKeyPress={handleKeyPress}
                    placeholder={placeholderText()}
                    disabled={isLoading}
                    className="flex-1 px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent disabled:bg-gray-100"
                    maxLength={currentStep === 'otp' ? 6 : undefined}
                  />
                  <button
                    onClick={handleSend}
                    disabled={!inputValue.trim() || isLoading}
                    className="px-6 py-3 bg-blue-600 text-white rounded-xl hover:bg-blue-700 transition-colors disabled:bg-gray-300 disabled:cursor-not-allowed font-medium"
                  >
                    Send
                  </button>
                </div>
                {currentStep === 'otp' && (
                  <div className="mt-2 flex justify-between items-center">
                    <p className="text-xs text-gray-500">Didn't receive OTP?</p>
                    <button
                      className="text-xs text-blue-600 hover:text-blue-700 font-medium"
                      onClick={() => {
                        if (userData.did) {
                          sendVaultOTP(userData.did, contactMethod);
                          addAgentMessage('📤 Resending OTP...');
                        }
                      }}
                    >
                      Resend OTP
                    </button>
                  </div>
                )}
              </div>
            )}

            {/* Fraud alert panel */}
            {isFraud && (
              <div className="p-6 border-t border-gray-200 bg-red-50">
                <div className="flex items-center">
                  <svg className="w-6 h-6 text-red-600 mr-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                      d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                  </svg>
                  <div>
                    <h3 className="text-red-800 font-semibold">Security Alert</h3>
                    <p className="text-red-600 text-sm">This request has been flagged. Please visit a store with photo ID.</p>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Info panel */}
          <div className="mt-6 bg-white rounded-xl shadow-lg p-6">
            <h3 className="text-base font-semibold text-gray-900 mb-3">🔐 Security Information</h3>
            <div className="grid md:grid-cols-2 gap-2 text-sm text-gray-600">
              <p>• All conversations are end-to-end encrypted</p>
              <p>• Never share your OTP with anyone — including us</p>
              <p>• Verification is powered by Digital Vault blockchain</p>
              <p>• Suspicious activity is flagged automatically</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AgentChat;
