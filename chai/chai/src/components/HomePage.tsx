import React, { useState } from 'react';
import AgentChat from './AgentChat';
import SimReplacement from './SimReplacement';

interface User {
  id: string;
  name: string;
  phoneNumber: string;
  email: string;
  alternateNumber: string;
  digitalIdentifier: string;
}

const HomePage: React.FC = () => {
  const [currentView, setCurrentView] = useState<'home' | 'report' | 'replacement'>('home');
  const [user, setUser] = useState<User | null>(null);

  const handleReportLoss = () => {
    setCurrentView('report');
  };

  const handleRequestReplacement = () => {
    setCurrentView('replacement');
  };

  const handleBackToHome = () => {
    setCurrentView('home');
  };

  const handleSimBlocked = (userData: User) => {
    setUser(userData);
    setCurrentView('replacement');
  };

  if (currentView === 'report') {
    return <AgentChat onBack={handleBackToHome} onSimBlocked={handleSimBlocked} />;
  }

  if (currentView === 'replacement') {
    return <SimReplacement onBack={handleBackToHome} userData={user} />;
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
      <div className="container mx-auto px-4 py-8">
        <header className="text-center mb-12">
          <div className="flex justify-center items-center mb-6">
            <div className="bg-blue-600 text-white p-4 rounded-full">
              <svg className="w-12 h-12" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 18h.01M8 21h8a2 2 0 002-2V5a2 2 0 00-2-2H8a2 2 0 00-2 2v14a2 2 0 002 2z" />
              </svg>
            </div>
          </div>
          <h1 className="text-4xl font-bold text-gray-900 mb-4">SIM Agentic Platform</h1>
          <p className="text-xl text-gray-600 max-w-2xl mx-auto">
            Secure platform for reporting lost SIM cards and requesting replacements. 
            Our intelligent agent system ensures your account remains protected.
          </p>
        </header>

        <main className="max-w-4xl mx-auto">
          <div className="grid md:grid-cols-2 gap-8">
            <div className="bg-white rounded-xl shadow-lg p-8 hover:shadow-xl transition-shadow">
              <div className="text-center">
                <div className="bg-red-100 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
                  <svg className="w-8 h-8 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                  </svg>
                </div>
                <h2 className="text-2xl font-bold text-gray-900 mb-3">Report Lost SIM</h2>
                <p className="text-gray-600 mb-6">
                  Lost your phone? Report it immediately to block your SIM and prevent unauthorized access.
                </p>
                <button
                  onClick={handleReportLoss}
                  className="w-full bg-red-600 text-white py-3 px-6 rounded-lg font-semibold hover:bg-red-700 transition-colors"
                >
                  Report Loss
                </button>
              </div>
            </div>

            <div className="bg-white rounded-xl shadow-lg p-8 hover:shadow-xl transition-shadow">
              <div className="text-center">
                <div className="bg-green-100 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
                  <svg className="w-8 h-8 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                </div>
                <h2 className="text-2xl font-bold text-gray-900 mb-3">Request Replacement</h2>
                <p className="text-gray-600 mb-6">
                  Need a new SIM card? Request a replacement for your existing number quickly and easily.
                </p>
                <button
                  onClick={handleRequestReplacement}
                  className="w-full bg-green-600 text-white py-3 px-6 rounded-lg font-semibold hover:bg-green-700 transition-colors"
                >
                  Request Replacement
                </button>
              </div>
            </div>
          </div>

          <div className="mt-12 bg-white rounded-xl shadow-lg p-8">
            <h3 className="text-xl font-bold text-gray-900 mb-4">How It Works</h3>
            <div className="grid md:grid-cols-3 gap-6">
              <div className="text-center">
                <div className="bg-blue-100 w-12 h-12 rounded-full flex items-center justify-center mx-auto mb-3">
                  <span className="text-blue-600 font-bold">1</span>
                </div>
                <h4 className="font-semibold text-gray-900 mb-2">Verification</h4>
                <p className="text-gray-600 text-sm">
                  Our agent verifies your identity using digital identifiers and security questions.
                </p>
              </div>
              <div className="text-center">
                <div className="bg-blue-100 w-12 h-12 rounded-full flex items-center justify-center mx-auto mb-3">
                  <span className="text-blue-600 font-bold">2</span>
                </div>
                <h4 className="font-semibold text-gray-900 mb-2">Protection</h4>
                <p className="text-gray-600 text-sm">
                  Advanced fraud detection prevents unauthorized SIM blocking requests.
                </p>
              </div>
              <div className="text-center">
                <div className="bg-blue-100 w-12 h-12 rounded-full flex items-center justify-center mx-auto mb-3">
                  <span className="text-blue-600 font-bold">3</span>
                </div>
                <h4 className="font-semibold text-gray-900 mb-2">Quick Resolution</h4>
                <p className="text-gray-600 text-sm">
                  Get your SIM blocked instantly and request a replacement in minutes.
                </p>
              </div>
            </div>
          </div>
        </main>

        <footer className="mt-16 text-center text-gray-600">
          <p>&copy; 2024 SIM Agentic Platform. All rights reserved.</p>
          <p className="mt-2 text-sm">Your security is our priority</p>
        </footer>
      </div>
    </div>
  );
};

export default HomePage;
