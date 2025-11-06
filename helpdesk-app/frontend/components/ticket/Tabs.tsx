'use client';

import { useState } from 'react';
import { TicketDetails, User } from '@/lib/types';
import { permissions } from '@/lib/permissions';
import OverviewTab from './OverviewTab';
import ActivityTab from './ActivityTab';
import SlaTab from './SlaTab';
import AuditTab from './AuditTab';
import styles from './tabs.module.css';

interface TabsProps {
  ticket: TicketDetails;
  currentUser: User;
  onCommentAdd: (content: string, isInternal: boolean, attachments?: File[]) => void;
  className?: string;
}

type TabId = 'overview' | 'activity' | 'sla' | 'audit';

interface Tab {
  id: TabId;
  label: string;
  icon: string;
  visible: boolean;
}

export default function Tabs({
  ticket,
  currentUser,
  onCommentAdd,
  className = ''
}: TabsProps) {
  const [activeTab, setActiveTab] = useState<TabId>('overview');

  const tabs: Tab[] = [
    {
      id: 'overview',
      label: 'Overview',
      icon: '📋',
      visible: true
    },
    {
      id: 'activity',
      label: 'Activity',
      icon: '📈',
      visible: true
    },
    {
      id: 'sla',
      label: 'SLA',
      icon: '⏱️',
      visible: permissions.canViewSLA(currentUser)
    },
    {
      id: 'audit',
      label: 'Audit',
      icon: '🔍',
      visible: permissions.canViewAuditTrail(currentUser)
    }
  ];

  const visibleTabs = tabs.filter(tab => tab.visible);

  const renderTabContent = () => {
    switch (activeTab) {
      case 'overview':
        return (
          <OverviewTab
            ticket={ticket}
            currentUser={currentUser}
            onCommentAdd={onCommentAdd}
          />
        );
      case 'activity':
        return (
          <ActivityTab
            ticket={ticket}
            currentUser={currentUser}
          />
        );
      case 'sla':
        return (
          <SlaTab
            ticket={ticket}
            currentUser={currentUser}
          />
        );
      case 'audit':
        return (
          <AuditTab
            ticket={ticket}
            currentUser={currentUser}
          />
        );
      default:
        return null;
    }
  };

  return (
    <div className={`${styles.container} ${className}`}>
      {/* Tab Navigation */}
      <div className={styles.tabNav} role="tablist">
        {visibleTabs.map((tab) => (
          <button
            key={tab.id}
            type="button"
            role="tab"
            aria-selected={activeTab === tab.id}
            aria-controls={`tabpanel-${tab.id}`}
            onClick={() => setActiveTab(tab.id)}
            className={`${styles.tab} ${activeTab === tab.id ? styles.active : ''}`}
          >
            <span className={styles.tabIcon} aria-hidden="true">
              {tab.icon}
            </span>
            <span className={styles.tabLabel}>
              {tab.label}
            </span>
          </button>
        ))}
      </div>

      {/* Tab Content */}
      <div 
        className={styles.tabContent}
        role="tabpanel"
        id={`tabpanel-${activeTab}`}
        aria-labelledby={`tab-${activeTab}`}
      >
        {renderTabContent()}
      </div>
    </div>
  );
}
