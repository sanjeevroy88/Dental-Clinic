
import React from 'react';
import { AppTab } from '../types';

interface LayoutProps {
  children: React.ReactNode;
  activeTab: AppTab;
  setActiveTab: (tab: AppTab) void;
}

const Layout: React.FC<LayoutProps> = ({ children, activeTab, setActiveTab }) => {
  return (
    <div className="min-h-screen flex flex-col md:flex-row bg-slate-50">
      {/* Sidebar - Desktop */}
      <aside className="hidden md:flex flex-col w-64 bg-white border-r border-slate-200 p-6 space-y-8">
        <div className="flex items-center space-x-3 mb-4">
          <div className="w-10 h-10 bg-blue-600 rounded-lg flex items-center justify-center text-white shadow-lg">
            <i className="fas fa-tooth text-xl"></i>
          </div>
          <h1 className="text-xl font-bold text-slate-800">BrightSmile</h1>
        </div>

        <nav className="flex-1 space-y-2">
          <button
            onClick={() => setActiveTab(AppTab.CHAT)}
            className={`w-full flex items-center space-x-3 px-4 py-3 rounded-xl transition-all ${
              activeTab === AppTab.CHAT ? 'bg-blue-50 text-blue-600 font-semibold' : 'text-slate-500 hover:bg-slate-100'
            }`}
          >
            <i className="fas fa-comments"></i>
            <span>Smart Concierge</span>
          </button>
          <button
            onClick={() => setActiveTab(AppTab.ANALYZE)}
            className={`w-full flex items-center space-x-3 px-4 py-3 rounded-xl transition-all ${
              activeTab === AppTab.ANALYZE ? 'bg-blue-50 text-blue-600 font-semibold' : 'text-slate-500 hover:bg-slate-100'
            }`}
          >
            <i className="fas fa-search-plus"></i>
            <span>Photo Analysis</span>
          </button>
          <button
            onClick={() => setActiveTab(AppTab.VISUALIZE)}
            className={`w-full flex items-center space-x-3 px-4 py-3 rounded-xl transition-all ${
              activeTab === AppTab.VISUALIZE ? 'bg-blue-50 text-blue-600 font-semibold' : 'text-slate-500 hover:bg-slate-100'
            }`}
          >
            <i className="fas fa-magic"></i>
            <span>Smile Visualizer</span>
          </button>
        </nav>

        <div className="p-4 bg-slate-900 rounded-2xl text-white text-sm">
          <p className="opacity-70 mb-2">Need Help? Call</p>
          <p className="font-medium text-blue-400">+91 7547000962</p>
        </div>
      </aside>

      {/* Mobile Nav */}
      <nav className="md:hidden sticky top-0 z-50 bg-white border-b border-slate-200 px-4 py-3 flex justify-around">
        <button onClick={() => setActiveTab(AppTab.CHAT)} className={`p-2 rounded-lg ${activeTab === AppTab.CHAT ? 'text-blue-600' : 'text-slate-400'}`}>
          <i className="fas fa-comments text-xl"></i>
        </button>
        <button onClick={() => setActiveTab(AppTab.ANALYZE)} className={`p-2 rounded-lg ${activeTab === AppTab.ANALYZE ? 'text-blue-600' : 'text-slate-400'}`}>
          <i className="fas fa-search-plus text-xl"></i>
        </button>
        <button onClick={() => setActiveTab(AppTab.VISUALIZE)} className={`p-2 rounded-lg ${activeTab === AppTab.VISUALIZE ? 'text-blue-600' : 'text-slate-400'}`}>
          <i className="fas fa-magic text-xl"></i>
        </button>
      </nav>

      {/* Main Content */}
      <main className="flex-1 flex flex-col h-[calc(100vh-60px)] md:h-screen overflow-hidden">
        <header className="hidden md:flex items-center justify-between px-8 py-6 bg-white border-b border-slate-200">
          <h2 className="text-xl font-bold text-slate-800 capitalize">{activeTab.replace('_', ' ')}</h2>
          <div className="flex items-center space-x-4">
            <div className="text-right">
              <p className="text-sm font-semibold text-slate-800">Welcome, Patient</p>
              <p className="text-xs text-slate-500">BrightSmile Health ID: 992-AI</p>
            </div>
            <div className="w-10 h-10 rounded-full bg-slate-200 flex items-center justify-center">
              <i className="fas fa-user text-slate-400"></i>
            </div>
          </div>
        </header>
        <div className="flex-1 overflow-y-auto p-4 md:p-8">
          {children}
        </div>
      </main>
    </div>
  );
};

export default Layout;
