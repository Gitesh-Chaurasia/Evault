import React, { useState } from 'react';
import './App.css';
import AirtelHomePage from './components/AirtelHomePage';
import Recharge from './components/Recharge';
import ReportIssue from './components/ReportIssue';
import HelpSupport from './components/HelpSupport';
import AccountDashboard from './components/AccountDashboard';
import AgentChat from './components/AgentChat';
import SimReplacement from './components/SimReplacement';

interface UserData {
  id: string;
  name: string;
  phoneNumber: string;
  email: string;
  alternateNumber: string;
  digitalIdentifier: string;
  did: string;
}

type Page = 'home' | 'recharge' | 'report' | 'help' | 'account' | 'agent' | 'replacement';

function App() {
  const [currentPage, setCurrentPage] = useState<Page>('home');
  // Holds verified user data after SIM block — passed to SimReplacement
  const [blockedUserData, setBlockedUserData] = useState<UserData | null>(null);

  const handleSimBlocked = (userData: UserData) => {
    setBlockedUserData(userData);
    setCurrentPage('replacement');
  };

  const renderPage = () => {
    switch (currentPage) {
      case 'home':
        return (
          <AirtelHomePage
            onNavigate={(page) => {
              const routeMap: { [key: string]: Page } = {
                '/recharge': 'recharge',
                '/report': 'report',
                '/help': 'help',
                '/account': 'account',
                '/agent': 'agent',
                '/replacement': 'replacement',
                '/broadband': 'home',
                '/dth': 'home'
              };
              setCurrentPage(routeMap[page] || 'home');
            }}
          />
        );
      case 'recharge':
        return <Recharge onBack={() => setCurrentPage('home')} />;
      case 'report':
        return <ReportIssue onBack={() => setCurrentPage('home')} />;
      case 'help':
        return <HelpSupport onBack={() => setCurrentPage('home')} />;
      case 'account':
        return <AccountDashboard onBack={() => setCurrentPage('home')} />;
      case 'agent':
        return (
          <AgentChat
            onBack={() => setCurrentPage('home')}
            onSimBlocked={handleSimBlocked}
          />
        );
      case 'replacement':
        return (
          <SimReplacement
            onBack={() => setCurrentPage('home')}
            userData={blockedUserData}
          />
        );
      default:
        return <AirtelHomePage />;
    }
  };

  return (
    <div className="App">
      {renderPage()}
    </div>
  );
}

export default App;
