/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { ORProvider, useOR } from './context/ORContext';
import { Sidebar } from './components/Sidebar';
import { PatientRecordView } from './components/PatientRecordView';
import { ProceduresView } from './components/ProceduresView';
import { FollowUpView } from './components/FollowUpView';
import { DashboardView } from './components/DashboardView';
import { SpecialtyReportView } from './components/SpecialtyReportView';
import { WoundClassReportView } from './components/WoundClassReportView';
import { OperationsReportView } from './components/OperationsReportView';
import { NotificationToast } from './components/NotificationToast';
import { Header } from './components/Header';
import { HospitalLogo } from './components/HospitalLogo';
import { ErrorBoundary } from './components/ErrorBoundary';
import { Cloud, LogIn, Menu, X } from 'lucide-react';

const AppContent: React.FC = () => {
  const { activeTab, authReady, cloudUser, signInWithGoogle } = useOR();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Render view based on active menu item
  const renderView = () => {
    switch (activeTab) {
      case 'patient':
        return <PatientRecordView />;
      case 'procedures':
        return <ProceduresView />;
      case 'followup':
        return <FollowUpView />;
      case 'stats_monthly':
        return <DashboardView />;
      case 'specialty':
        return <SpecialtyReportView />;
      case 'wound':
        return <WoundClassReportView />;
      case 'operations_list':
        return <OperationsReportView />;
      default:
        return <PatientRecordView />;
    }
  };

  return (
    <div className={`min-h-screen flex flex-col md:flex-row bg-[#f4f8f5] dark:bg-[#f4f8f5] text-[#1a2d1f] dark:text-[#1a2d1f] font-sans transition-colors duration-150`}>
      {/* Mobile Top Header */}
      <div className="md:hidden flex items-center justify-between p-3.5 bg-white dark:bg-white text-[#17341e] dark:text-[#17341e] border-b border-[#d8ebd9] dark:border-[#d8ebd9] z-30">
        <div className="flex items-center gap-2.5">
          <HospitalLogo size="sm" />
          <div>
            <div className="text-sm font-black text-[#17341e] dark:text-[#17341e] font-display">OR TPP HUB 4.0</div>
            <div className="text-[10px] text-[#3d6546] dark:text-[#3d6546]">รพ.ทองผาภูมิ กาญจนบุรี</div>
          </div>
        </div>

        <button
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          className="p-2 rounded-lg bg-[#eaf4ec] dark:bg-[#eaf4ec] text-[#244b2c] dark:text-[#244b2c] cursor-pointer"
        >
          {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>
      </div>

      {/* Sidebar for Desktop & Mobile Overlay */}
      <div className={`fixed inset-y-0 left-0 z-40 transform transition-transform duration-200 md:static md:translate-x-0 ${
        mobileMenuOpen ? 'translate-x-0' : '-translate-x-full'
      }`}>
        <Sidebar />
      </div>

      {/* Backdrop for mobile */}
      {mobileMenuOpen && (
        <div
          onClick={() => setMobileMenuOpen(false)}
          className="fixed inset-0 bg-[#2d5236]/20 z-30 md:hidden"
        />
      )}

      {/* Main Content Area */}
      <main className="flex-1 flex flex-col min-w-0 min-h-screen bg-[#f4f8f5] dark:bg-[#f4f8f5]">
        <Header onOpenMobileMenu={() => setMobileMenuOpen(true)} />
        {authReady && !cloudUser && (
          <div className="px-4 lg:px-7 py-2.5 bg-[#e8f6eb] border-b border-[#c3e4ca] flex flex-wrap items-center justify-between gap-2 text-xs text-[#194f25]">
            <div className="flex items-center gap-2">
              <Cloud className="w-4 h-4 text-[#2d8a42] shrink-0" />
              <span className="font-medium">
                เข้าสู่ระบบด้วยบัญชี Google เพื่อให้ข้อมูลทุกอย่างที่พิมพ์บันทึกตรงลงฐานข้อมูลคลาวด์อัตโนมัติและเปิดใช้งานต่อได้ทุกเครื่อง
              </span>
            </div>
            <button
              type="button"
              onClick={signInWithGoogle}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-[#2c8a42] hover:bg-[#227134] text-white font-bold text-xs shadow-xs transition-colors cursor-pointer shrink-0"
            >
              <LogIn className="w-3.5 h-3.5" />
              <span>เข้าสู่ระบบ Google</span>
            </button>
          </div>
        )}
        <div className="flex-1 flex flex-col min-w-0">
          {renderView()}
        </div>
      </main>

      {/* Global Notification Toast */}
      <NotificationToast />
    </div>
  );
};

export default function App() {
  return (
    <ErrorBoundary>
      <ORProvider>
        <AppContent />
      </ORProvider>
    </ErrorBoundary>
  );
}
