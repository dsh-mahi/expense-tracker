import React, { useContext, useState } from 'react';
import { IonList, IonListHeader, IonSegment, IonSegmentButton, IonLabel } from '@ionic/react';
import { TransactionContext, Transaction } from '../context/TransactionContext';
import TransactionItem from './TransactionItem';

interface Props {
  onEdit: (transaction: Transaction) => void;
  selectedDate: string | null;
  selectedCategory: string | null;
  onCategoryChange: (category: string | null) => void;
}

const TransactionList: React.FC<Props> = ({ onEdit, selectedDate, selectedCategory, onCategoryChange }) => {
  const { state } = useContext(TransactionContext);
  const [filter, setFilter] = useState<'all' | 'income' | 'expense'>('all');

  // Get unique categories based on current filter
  const incomeCategories = Array.from(
    new Set(state.transactions.filter(t => t.type === 'income').map(t => t.category))
  ).sort();
  
  const expenseCategories = Array.from(
    new Set(state.transactions.filter(t => t.type === 'expense').map(t => t.category))
  ).sort();

  // Determine which categories to show
  const categoriesToShow = filter === 'income' 
    ? incomeCategories 
    : filter === 'expense' 
    ? expenseCategories 
    : [...incomeCategories, ...expenseCategories];

  const filteredTransactions = state.transactions
    .filter(t => {
      const matchesType = filter === 'all' || t.type === filter;
      const matchesDate = selectedDate 
        ? new Date(t.date).toDateString() === new Date(selectedDate).toDateString()
        : true;
      const matchesCategory = selectedCategory
        ? t.category === selectedCategory
        : true;
      return matchesType && matchesDate && matchesCategory;
    })
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

  const getCategoryType = (category: string): 'income' | 'expense' | 'unknown' => {
    if (incomeCategories.includes(category)) return 'income';
    if (expenseCategories.includes(category)) return 'expense';
    return 'unknown';
  };

  return (
    <>
      <IonSegment value={filter} onIonChange={e => setFilter(e.detail.value as any)} className="filter-segment">
        <IonSegmentButton value="all">
          <IonLabel>All</IonLabel>
        </IonSegmentButton>
        <IonSegmentButton value="income">
          <IonLabel>Income</IonLabel>
        </IonSegmentButton>
        <IonSegmentButton value="expense">
          <IonLabel>Expense</IonLabel>
        </IonSegmentButton>
      </IonSegment>

      {/* Category Filter Chips */}
      {categoriesToShow.length > 0 && (
        <div className="category-filter-chips">
          <div 
            className={`category-chip ${!selectedCategory ? 'active' : ''}`}
            onClick={() => onCategoryChange(null)}
          >
            ALL
          </div>
          {categoriesToShow.map(category => {
            const categoryType = getCategoryType(category);
            return (
              <div 
                key={category}
                className={`category-chip ${selectedCategory === category ? 'active' : ''} ${filter === 'all' ? categoryType : ''}`}
                onClick={() => onCategoryChange(selectedCategory === category ? null : category)}
              >
                {category}
              </div>
            );
          })}
        </div>
      )}

      <IonList lines="none" className="transaction-list">
        {/* <IonListHeader>
          <IonLabel>Recent Transactions</IonLabel>
        </IonListHeader> */}
        {filteredTransactions.map(t => (
          <TransactionItem key={t.id} transaction={t} onEdit={onEdit} />
        ))}
        {filteredTransactions.length === 0 && (
          <div className="empty-state">
            <p>No transactions found.</p>
          </div>
        )}
      </IonList>
    </>
  );
};

export default TransactionList;
