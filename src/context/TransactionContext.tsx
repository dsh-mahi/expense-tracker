import React, { createContext, useReducer, useEffect, ReactNode } from 'react';

export interface Transaction {
  id: string;
  amount: number;
  type: 'income' | 'expense';
  category: string;
  date: string;
  notes?: string;
  baseCurrency: string; // Currency in which the transaction was recorded
}

interface TransactionState {
  transactions: Transaction[];
}

type Action =
  | { type: 'ADD_TRANSACTION'; payload: Transaction }
  | { type: 'DELETE_TRANSACTION'; payload: string }
  | { type: 'EDIT_TRANSACTION'; payload: Transaction }
  | { type: 'LOAD_TRANSACTIONS'; payload: Transaction[] }
  | { type: 'CLEAR_TRANSACTIONS' };

const initialState: TransactionState = {
  transactions: [],
};

const transactionReducer = (state: TransactionState, action: Action): TransactionState => {
  switch (action.type) {
    case 'ADD_TRANSACTION':
      return { ...state, transactions: [action.payload, ...state.transactions] };
    case 'DELETE_TRANSACTION':
      return { ...state, transactions: state.transactions.filter(t => t.id !== action.payload) };
    case 'EDIT_TRANSACTION':
      return {
        ...state,
        transactions: state.transactions.map(t => (t.id === action.payload.id ? action.payload : t)),
      };
    case 'LOAD_TRANSACTIONS':
      return { ...state, transactions: action.payload };
    case 'CLEAR_TRANSACTIONS':
      return { ...state, transactions: [] };
    default:
      return state;
  }
};

export const TransactionContext = createContext<{
  state: TransactionState;
  addTransaction: (transaction: Transaction) => void;
  deleteTransaction: (id: string) => void;
  editTransaction: (transaction: Transaction) => void;
  clearTransactions: () => void;
}>({
  state: initialState,
  addTransaction: () => {},
  deleteTransaction: () => {},
  editTransaction: () => {},
  clearTransactions: () => {},
});

export const TransactionProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [state, dispatch] = useReducer(transactionReducer, initialState);

  // Load from local storage on init
  useEffect(() => {
    const stored = localStorage.getItem('transactions');
    if (stored) {
      const transactions: Transaction[] = JSON.parse(stored);
      
      // Migration: Add baseCurrency to old transactions that don't have it
      const migratedTransactions = transactions.map(t => ({
        ...t,
        baseCurrency: t.baseCurrency || 'USD', // Default to USD for existing transactions
      }));
      
      dispatch({ type: 'LOAD_TRANSACTIONS', payload: migratedTransactions });
    }
  }, []);

  // Save to local storage on change
  useEffect(() => {
    localStorage.setItem('transactions', JSON.stringify(state.transactions));
  }, [state.transactions]);

  const addTransaction = (transaction: Transaction) => {
    dispatch({ type: 'ADD_TRANSACTION', payload: transaction });
  };

  const deleteTransaction = (id: string) => {
    dispatch({ type: 'DELETE_TRANSACTION', payload: id });
  };

  const editTransaction = (transaction: Transaction) => {
    dispatch({ type: 'EDIT_TRANSACTION', payload: transaction });
  };

  const clearTransactions = () => {
    dispatch({ type: 'CLEAR_TRANSACTIONS' });
  };

  return (
    <TransactionContext.Provider value={{ state, addTransaction, deleteTransaction, editTransaction, clearTransactions }}>
      {children}
    </TransactionContext.Provider>
  );
};
