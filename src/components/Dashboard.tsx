import React, { useContext, useState } from 'react';
import { IonCard, IonCardContent, IonCardHeader, IonCardSubtitle, IonCardTitle, IonGrid, IonRow, IonCol, IonText, IonIcon } from '@ionic/react';
import { arrowUp, arrowDown } from 'ionicons/icons';
import { TransactionContext } from '../context/TransactionContext';
import { CurrencyContext } from '../context/CurrencyContext';
import { formatCurrency } from '../utils/currencyFormatter';
import { format } from 'date-fns';

const Dashboard: React.FC = () => {
  const { state } = useContext(TransactionContext);
  const { selectedCurrency, convert } = useContext(CurrencyContext);
  const { transactions } = state;
  const [timeFilter, setTimeFilter] = useState<'month' | 'all'>('month');

  const currentMonthName = format(new Date(), 'MMM');

  // Filter transactions based on time selection
  const filteredTransactions = transactions.filter(t => {
    if (timeFilter === 'all') return true;
    const transactionDate = new Date(t.date);
    const now = new Date();
    return transactionDate.getMonth() === now.getMonth() && 
           transactionDate.getFullYear() === now.getFullYear();
  });

  // Calculate totals with currency conversion
  const totalIncome = filteredTransactions
    .filter(t => t.type === 'income')
    .reduce((acc, t) => acc + convert(t.amount, t.baseCurrency), 0);

  const totalExpense = filteredTransactions
    .filter(t => t.type === 'expense')
    .reduce((acc, t) => acc + convert(t.amount, t.baseCurrency), 0);

  const balance = totalIncome - totalExpense;

  return (
    <div className="dashboard-container">
      <div className="dashboard-header">
        <div className="balance-section">
          <IonCardSubtitle>Total Balance</IonCardSubtitle>
          <IonCardTitle className="balance-amount">{formatCurrency(balance, selectedCurrency)}</IonCardTitle>
        </div>
        
        <div className="time-filter-wrapper">
          <div className="time-filter-toggle">
            <div 
              className={`filter-option ${timeFilter === 'month' ? 'active' : ''}`}
              onClick={() => setTimeFilter('month')}
            >
              {currentMonthName}
            </div>
            <div 
              className={`filter-option ${timeFilter === 'all' ? 'active' : ''}`}
              onClick={() => setTimeFilter('all')}
            >
              All Time
            </div>
          </div>
        </div>
      </div>

      <div className="stats-container">
        <IonGrid className="ion-no-padding">
          <IonRow>
            <IonCol size="6">
              <IonCard className="stat-card income">
                <IonCardContent>
                  <div className="stat-icon-wrapper income">
                    <IonIcon icon={arrowUp} />
                  </div>
                  <IonText color="success">
                    <h3>Income</h3>
                    <p>{formatCurrency(totalIncome, selectedCurrency)}</p>
                  </IonText>
                </IonCardContent>
              </IonCard>
            </IonCol>
            <IonCol size="6">
              <IonCard className="stat-card expense">
                <IonCardContent>
                  <div className="stat-icon-wrapper expense">
                    <IonIcon icon={arrowDown} />
                  </div>
                  <IonText color="danger">
                    <h3>Expense</h3>
                    <p>{formatCurrency(totalExpense, selectedCurrency)}</p>
                  </IonText>
                </IonCardContent>
              </IonCard>
            </IonCol>
          </IonRow>
        </IonGrid>
      </div>
    </div>
  );
};

export default Dashboard;
