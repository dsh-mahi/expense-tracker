
import React, { useState, useContext } from 'react';
import { IonContent, IonHeader, IonPage, IonTitle, IonToolbar, IonFab, IonFabButton, IonIcon, IonButtons, IonButton, IonModal, IonSegment, IonSegmentButton, IonLabel } from '@ionic/react';
import { add, calendar, settings } from 'ionicons/icons';
import Dashboard from '../components/Dashboard';
import TransactionList from '../components/TransactionList';
import AddTransactionModal from '../components/AddTransactionModal';
import CalendarSearchModal from '../components/CalendarSearchModal';
import ComparisonCard from '../components/ComparisonCard';
import BottomNav from '../components/BottomNav';
import { TransactionContext, Transaction } from '../context/TransactionContext';

import './Home.css';
import '../components/ComparisonCard.css';

const Home: React.FC = () => {
  const { state } = useContext(TransactionContext);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isCalendarOpen, setIsCalendarOpen] = useState(false);
  const [editingTransaction, setEditingTransaction] = useState<Transaction | null>(null);
  const [selectedDate, setSelectedDate] = useState<string | null>(null);
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [activeSection, setActiveSection] = useState<'dashboard' | 'transactions'>('dashboard');

  const handleEdit = (transaction: Transaction) => {
    setEditingTransaction(transaction);
    setIsModalOpen(true);
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setEditingTransaction(null);
  };



  return (
    <IonPage>
      <IonHeader className="ion-no-border">
        <IonToolbar>
          <IonTitle>Expense Tracker</IonTitle>
          <IonButtons slot="end" className="header-buttons">
            <IonButton routerLink="/settings">
              <IonIcon slot="icon-only" icon={settings} style={{ fontSize: '20px' }} />
            </IonButton>
          </IonButtons>
        </IonToolbar>
      </IonHeader>
      <IonContent fullscreen className="ion-padding">
        <IonSegment value={activeSection} onIonChange={e => setActiveSection(e.detail.value as 'dashboard' | 'transactions')} className="section-toggle">
          <IonSegmentButton value="dashboard">
            <IonLabel>Dashboard</IonLabel>
          </IonSegmentButton>
          <IonSegmentButton value="transactions">
            <IonLabel>Transactions</IonLabel>
          </IonSegmentButton>
        </IonSegment>

        {activeSection === 'dashboard' && (
          <>
            <Dashboard />
            <ComparisonCard />
          </>
        )}

        {activeSection === 'transactions' && (
          <>
            <div className="section-title">
              <h2> Recent Transactions</h2>
              <div className="section-title-actions">
                <IonButton fill="clear" className="calendar-button" onClick={() => setIsCalendarOpen(true)}>
                  <IonIcon slot="icon-only" icon={calendar} color={selectedDate ? 'primary' : 'medium'} />
                </IonButton>
                {selectedDate && (
                  <IonButton fill="clear" size="small" onClick={() => setSelectedDate(null)}>
                    Clear Date
                  </IonButton>
                )}
              </div>
            </div>
            
            <TransactionList 
              onEdit={handleEdit} 
              selectedDate={selectedDate} 
              selectedCategory={selectedCategory}
              onCategoryChange={setSelectedCategory}
            />
          </>
        )}

        <IonFab vertical="bottom" horizontal="end" slot="fixed">
          <IonFabButton onClick={() => setIsModalOpen(true)}>
            <IonIcon icon={add} />
          </IonFabButton>
        </IonFab>

        <AddTransactionModal 
          isOpen={isModalOpen} 
          onClose={handleCloseModal} 
          editingTransaction={editingTransaction} 
        />

        <CalendarSearchModal
          isOpen={isCalendarOpen}
          onClose={() => setIsCalendarOpen(false)}
          selectedDate={selectedDate}
          onDateSelect={setSelectedDate}
        />
      </IonContent>
      <BottomNav />
    </IonPage>
  );
};

export default Home;
