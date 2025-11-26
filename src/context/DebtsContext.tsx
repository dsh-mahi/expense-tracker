import React, { createContext, useReducer, useEffect } from 'react';

export interface Debt {
  id: string;
  type: 'debt' | 'due';
  name: string;
  amount: number;
  counterparty: string;
  dueDate: string;
  dateCreated: string;
  category?: string;
  status: 'open' | 'paid' | 'partially-paid';
  contact?: string;
  notes?: string;
}

interface DebtsState {
  debts: Debt[];
}

type DebtsAction =
  | { type: 'ADD_DEBT'; payload: Debt }
  | { type: 'EDIT_DEBT'; payload: Debt }
  | { type: 'DELETE_DEBT'; payload: string }
  | { type: 'LOAD_DEBTS'; payload: Debt[] };

interface DebtsContextType {
  state: DebtsState;
  addDebt: (debt: Debt) => void;
  editDebt: (debt: Debt) => void;
  deleteDebt: (id: string) => void;
}

const initialState: DebtsState = {
  debts: [],
};

const DebtsContext = createContext<DebtsContextType>({
  state: initialState,
  addDebt: () => {},
  editDebt: () => {},
  deleteDebt: () => {},
});

const debtsReducer = (state: DebtsState, action: DebtsAction): DebtsState => {
  switch (action.type) {
    case 'ADD_DEBT':
      return { ...state, debts: [...state.debts, action.payload] };
    case 'EDIT_DEBT':
      return {
        ...state,
        debts: state.debts.map(d => d.id === action.payload.id ? action.payload : d),
      };
    case 'DELETE_DEBT':
      return {
        ...state,
        debts: state.debts.filter(d => d.id !== action.payload),
      };
    case 'LOAD_DEBTS':
      return { ...state, debts: action.payload };
    default:
      return state;
  }
};

export const DebtsProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [state, dispatch] = useReducer(debtsReducer, initialState);

  // Load from localStorage on mount
  useEffect(() => {
    const stored = localStorage.getItem('debts');
    if (stored) {
      try {
        const debts = JSON.parse(stored);
        dispatch({ type: 'LOAD_DEBTS', payload: debts });
      } catch (e) {
        console.error('Failed to load debts:', e);
      }
    }
  }, []);

  // Save to localStorage whenever debts change
  useEffect(() => {
    localStorage.setItem('debts', JSON.stringify(state.debts));
  }, [state.debts]);

  const addDebt = (debt: Debt) => {
    dispatch({ type: 'ADD_DEBT', payload: debt });
  };

  const editDebt = (debt: Debt) => {
    dispatch({ type: 'EDIT_DEBT', payload: debt });
  };

  const deleteDebt = (id: string) => {
    dispatch({ type: 'DELETE_DEBT', payload: id });
  };

  return (
    <DebtsContext.Provider value={{ state, addDebt, editDebt, deleteDebt }}>
      {children}
    </DebtsContext.Provider>
  );
};

export { DebtsContext };
