
import React, { useState } from 'react';
import Layout from './components/Layout';
import ChatBot from './components/ChatBot';
import ImageAnalysis from './components/ImageAnalysis';
import ImageEditor from './components/ImageEditor';
import { AppTab } from './types';

const App: React.FC = () => {
  const [activeTab, setActiveTab] = useState<AppTab>(AppTab.CHAT);

  const renderContent = () => {
    switch (activeTab) {
      case AppTab.CHAT:
        return <ChatBot />;
      case AppTab.ANALYZE:
        return <ImageAnalysis />;
      case AppTab.VISUALIZE:
        return <ImageEditor />;
      default:
        return <ChatBot />;
    }
  };

  return (
    <Layout activeTab={activeTab} setActiveTab={setActiveTab}>
      <div className="h-full max-w-7xl mx-auto">
        {renderContent()}
      </div>
    </Layout>
  );
};

export default App;
