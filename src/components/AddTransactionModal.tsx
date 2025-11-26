import React, { useState, useContext, useEffect } from 'react';
import { IonModal, IonHeader, IonToolbar, IonTitle, IonButtons, IonButton, IonContent, IonItem, IonLabel, IonInput, IonSegment, IonSegmentButton, IonDatetime, IonTextarea, IonIcon, IonDatetimeButton, IonToast } from '@ionic/react';
import { close, checkmark, cashOutline, pricetagOutline, calendarOutline, documentTextOutline, addCircle } from 'ionicons/icons';
import { TransactionContext, Transaction } from '../context/TransactionContext';
import { CurrencyContext } from '../context/CurrencyContext';
import { v4 as uuidv4 } from 'uuid';
import './AddTransactionModal.css';

import DatePickerModal from './DatePickerModal';

interface Props {
  isOpen: boolean;
  onClose: () => void;
  editingTransaction?: Transaction | null;
}

const AddTransactionModal: React.FC<Props> = ({ isOpen, onClose, editingTransaction }) => {
  const { addTransaction, editTransaction } = useContext(TransactionContext);
  const { selectedCurrency } = useContext(CurrencyContext);
  
  // Separate state for income and expense
  const [incomeData, setIncomeData] = useState<{ amount: string | number; category: string; notes: string }>({ amount: '', category: '', notes: '' });
  const [expenseData, setExpenseData] = useState<{ amount: string | number; category: string; notes: string }>({ amount: '', category: '', notes: '' });
  
  const [type, setType] = useState<'income' | 'expense'>('expense');
  const [date, setDate] = useState(new Date().toISOString());
  const [showToast, setShowToast] = useState(false);
  const [showCalendar, setShowCalendar] = useState(false);

  // Computed values based on current type
  const amount = type === 'income' ? incomeData.amount : expenseData.amount;
  const category = type === 'income' ? incomeData.category : expenseData.category;
  const notes = type === 'income' ? incomeData.notes : expenseData.notes;

  const setAmount = (value: number | string) => {
    if (type === 'income') {
      setIncomeData(prev => ({ ...prev, amount: value }));
    } else {
      setExpenseData(prev => ({ ...prev, amount: value }));
    }
  };

  const setCategory = (value: string) => {
    if (type === 'income') {
      setIncomeData(prev => ({ ...prev, category: value }));
    } else {
      setExpenseData(prev => ({ ...prev, category: value }));
    }
  };

  const setNotes = (value: string) => {
    if (type === 'income') {
      setIncomeData(prev => ({ ...prev, notes: value }));
    } else {
      setExpenseData(prev => ({ ...prev, notes: value }));
    }
  };

  useEffect(() => {
    if (editingTransaction) {
      const data = {
        amount: editingTransaction.amount,
        category: editingTransaction.category,
        notes: editingTransaction.notes || ''
      };
      
      if (editingTransaction.type === 'income') {
        setIncomeData(data);
      } else {
        setExpenseData(data);
      }
      
      setType(editingTransaction.type);
      setDate(editingTransaction.date);
    } else {
      resetForm();
    }
  }, [editingTransaction, isOpen]);

  const resetForm = () => {
    setIncomeData({ amount: '', category: '', notes: '' });
    setExpenseData({ amount: '', category: '', notes: '' });
    setType('expense');
    setDate(new Date().toISOString());
  };

  const handleSave = (closeModal: boolean = true) => {
    if (editingTransaction) {
      // Edit mode: only save the current transaction
      if (!amount || !category) return;
      
      const transactionData: Transaction = {
        id: editingTransaction.id,
        amount: Number(amount),
        type,
        category,
        date,
        notes,
        baseCurrency: editingTransaction.baseCurrency,
      };
      
      editTransaction(transactionData);
      onClose();
      resetForm();
      return;
    }

    // Add mode: save both income and expense if both have data
    const hasIncomeData = incomeData.amount && incomeData.category;
    const hasExpenseData = expenseData.amount && expenseData.category;

    if (!hasIncomeData && !hasExpenseData) {
      // Nothing to save
      return;
    }

    // Save income transaction if it has data
    if (hasIncomeData) {
      const incomeTransaction: Transaction = {
        id: uuidv4(),
        amount: Number(incomeData.amount),
        type: 'income',
        category: incomeData.category,
        date,
        notes: incomeData.notes,
        baseCurrency: selectedCurrency,
      };
      addTransaction(incomeTransaction);
    }

    // Save expense transaction if it has data
    if (hasExpenseData) {
      const expenseTransaction: Transaction = {
        id: uuidv4(),
        amount: Number(expenseData.amount),
        type: 'expense',
        category: expenseData.category,
        date,
        notes: expenseData.notes,
        baseCurrency: selectedCurrency,
      };
      addTransaction(expenseTransaction);
    }
    
    if (closeModal) {
      onClose();
      resetForm();
    } else {
      // Clear both for "Save & Add Another"
      setIncomeData({ amount: '', category: '', notes: '' });
      setExpenseData({ amount: '', category: '', notes: '' });
      setShowToast(true);
    }
  };

  return (
    <IonModal isOpen={isOpen} onDidDismiss={onClose} className="add-transaction-modal">
      <IonHeader className="ion-no-border">
        <IonToolbar>
          <IonTitle>{editingTransaction ? 'Edit Transaction' : 'New Transaction'}</IonTitle>
          <IonButtons slot="end">
            <IonButton onClick={onClose}>
              <IonIcon icon={close} />
            </IonButton>
          </IonButtons>
        </IonToolbar>
      </IonHeader>
      <IonContent className="ion-padding">
        <div className="modal-content-wrapper">
          <IonSegment value={type} onIonChange={e => setType(e.detail.value as 'income' | 'expense')} className="type-segment">
            <IonSegmentButton value="income">
              <IonLabel>Income</IonLabel>
            </IonSegmentButton>
            <IonSegmentButton value="expense">
              <IonLabel>Expense</IonLabel>
            </IonSegmentButton>
          </IonSegment>

          <div className="input-group">
            <div className="input-label">Amount</div>
            <IonItem lines="none" className="custom-input">
              <IonIcon icon={cashOutline} slot="start" color={type === 'income' ? 'success' : 'danger'} />
              <IonInput 
                type="number" 
                value={amount} 
                onIonChange={e => setAmount(e.detail.value!)} 
                placeholder="0.00" 
                className="amount-input"
              />
            </IonItem>
          </div>

          <div className="input-group">
            <div className="input-label">Category</div>
            <IonItem lines="none" className="custom-input">
              <IonIcon icon={pricetagOutline} slot="start" color="medium" />
              <IonInput value={category} onIonChange={e => setCategory(e.detail.value!)} placeholder="e.g. Food, Salary" />
            </IonItem>
            
            {/* Category Chips */}
            <div className="category-chips">
              {Array.from(new Set(useContext(TransactionContext).state.transactions
                .filter(t => t.type === type)
                .map(t => t.category)))
                .filter(c => c && c.toLowerCase().includes(category.toLowerCase()) && c !== category)
                .slice(0, 5)
                .map(c => (
                  <div key={c} className="category-chip" onClick={() => setCategory(c)}>
                    {c}
                  </div>
                ))}
            </div>
          </div>

          <div className="input-group">
            <div className="input-label">Date</div>
            <IonItem lines="none" className="custom-input" button onClick={() => setShowCalendar(true)}>
              <IonIcon icon={calendarOutline} slot="start" color="medium" />
              <IonInput 
                value={new Date(date).toLocaleDateString()} 
                readonly 
                placeholder="Select date"
              />
            </IonItem>
            <DatePickerModal
              isOpen={showCalendar}
              onClose={() => setShowCalendar(false)}
              value={date}
              onChange={setDate}
              title="Transaction Date"
            />
          </div>

          <div className="input-group">
            <div className="input-label">Notes</div>
            <IonItem lines="none" className="custom-input">
              <IonIcon icon={documentTextOutline} slot="start" color="medium" />
              <IonTextarea value={notes} onIonChange={e => setNotes(e.detail.value!)} placeholder="Optional notes..." rows={3} />
            </IonItem>
          </div>

          <div className="action-buttons">
            {!editingTransaction && (
              <IonButton expand="block" fill="outline" className="secondary-button" onClick={() => handleSave(false)}>
                <IonIcon icon={addCircle} slot="start" />
                Save & Add Another
              </IonButton>
            )}
            <IonButton expand="block" className="primary-button" onClick={() => handleSave(true)}>
              <IonIcon icon={checkmark} slot="start" />
              {editingTransaction ? 'Update Transaction' : 'Save Transaction'}
            </IonButton>
          </div>
        </div>
        <IonToast
          isOpen={showToast}
          onDidDismiss={() => setShowToast(false)}
          message="Transaction saved! Add another one."
          duration={2000}
          color="success"
          position="top"
          icon={checkmark}
        />
      </IonContent>
    </IonModal>
  );
};

export default AddTransactionModal;
