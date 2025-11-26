import React, { useContext } from 'react';
import { IonCard, IonCardContent, IonGrid, IonRow, IonCol, IonText, IonIcon } from '@ionic/react';
import { trendingUp, trendingDown } from 'ionicons/icons';
import { TransactionContext } from '../context/TransactionContext';
import { startOfMonth, endOfMonth, subMonths, isWithinInterval, parseISO } from 'date-fns';

const ComparisonCard: React.FC = () => {
  const { state } = useContext(TransactionContext);
  const { transactions } = state;

  const now = new Date();
  const currentMonthStart = startOfMonth(now);
  const currentMonthEnd = endOfMonth(now);
  const prevMonthStart = startOfMonth(subMonths(now, 1));
  const prevMonthEnd = endOfMonth(subMonths(now, 1));

  const getTotals = (start: Date, end: Date) => {
    const filtered = transactions.filter(t => 
      isWithinInterval(parseISO(t.date), { start, end })
    );
    
    const income = filtered
      .filter(t => t.type === 'income')
      .reduce((acc, t) => acc + t.amount, 0);
      
    const expense = filtered
      .filter(t => t.type === 'expense')
      .reduce((acc, t) => acc + t.amount, 0);

    return { income, expense };
  };

  const current = getTotals(currentMonthStart, currentMonthEnd);
  const prev = getTotals(prevMonthStart, prevMonthEnd);

  const calculateChange = (curr: number, prev: number) => {
    if (prev === 0) return curr > 0 ? 100 : 0;
    return ((curr - prev) / prev) * 100;
  };

  const incomeChange = calculateChange(current.income, prev.income);
  const expenseChange = calculateChange(current.expense, prev.expense);

  // Helper to determine color and icon
  // Income: Increase = Good (Green), Decrease = Bad (Red)
  // Expense: Increase = Bad (Red), Decrease = Good (Green)
  const getTrend = (change: number, type: 'income' | 'expense') => {
    const isPositive = change > 0;
    const isZero = change === 0;
    
    if (isZero) return { color: 'medium', icon: null, text: 'No Change' };

    if (type === 'income') {
      return {
        color: isPositive ? 'success' : 'danger',
        icon: isPositive ? trendingUp : trendingDown,
        text: `${Math.abs(change).toFixed(1)}% ${isPositive ? 'Higher' : 'Lower'}`
      };
    } else {
      return {
        color: isPositive ? 'danger' : 'success',
        icon: isPositive ? trendingUp : trendingDown,
        text: `${Math.abs(change).toFixed(1)}% ${isPositive ? 'Higher' : 'Lower'}`
      };
    }
  };

  const incomeTrend = getTrend(incomeChange, 'income');
  const expenseTrend = getTrend(expenseChange, 'expense');

  return (
    <IonCard className="comparison-card">
      <IonCardContent className="ion-no-padding">
        <IonGrid>
          <IonRow>
            <IonCol size="6" className="ion-text-center border-right">
              <div className="comparison-item">
                <IonText className="comparison-label">Income vs Last Month</IonText>
                <div className="comparison-value">
                  {incomeTrend.icon && <IonIcon icon={incomeTrend.icon} color={incomeTrend.color} />}
                  <IonText color={incomeTrend.color}>
                    {incomeTrend.text}
                  </IonText>
                </div>
              </div>
            </IonCol>
            <IonCol size="6" className="ion-text-center">
              <div className="comparison-item">
                <IonText className="comparison-label">Expense vs Last Month</IonText>
                <div className="comparison-value">
                  {expenseTrend.icon && <IonIcon icon={expenseTrend.icon} color={expenseTrend.color} />}
                  <IonText color={expenseTrend.color}>
                    {expenseTrend.text}
                  </IonText>
                </div>
              </div>
            </IonCol>
          </IonRow>
        </IonGrid>
      </IonCardContent>
    </IonCard>
  );
};

export default ComparisonCard;
