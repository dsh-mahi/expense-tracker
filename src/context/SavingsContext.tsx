import React, { createContext, useReducer, useEffect } from 'react';

export interface Saving {
  id: string;
  name: string;
  currentAmount: number;
  goalAmount?: number;
  targetDate?: string;
  dateCreated: string;
  category?: string;
  notes?: string;
}

interface SavingsState {
  savings: Saving[];
}

type SavingsAction =
  | { type: 'ADD_SAVING'; payload: Saving }
  | { type: 'EDIT_SAVING'; payload: Saving }
  | { type: 'DELETE_SAVING'; payload: string }
  | { type: 'LOAD_SAVINGS'; payload: Saving[] };

interface SavingsContextType {
  state: SavingsState;
  addSaving: (saving: Saving) => void;
  editSaving: (saving: Saving) => void;
  deleteSaving: (id: string) => void;
}

const initialState: SavingsState = {
  savings: [],
};

const SavingsContext = createContext<SavingsContextType>({
  state: initialState,
  addSaving: () => {},
  editSaving: () => {},
  deleteSaving: () => {},
});

const savingsReducer = (state: SavingsState, action: SavingsAction): SavingsState => {
  switch (action.type) {
    case 'ADD_SAVING':
      return { ...state, savings: [...state.savings, action.payload] };
    case 'EDIT_SAVING':
      return {
        ...state,
        savings: state.savings.map(s => s.id === action.payload.id ? action.payload : s),
      };
    case 'DELETE_SAVING':
      return {
        ...state,
        savings: state.savings.filter(s => s.id !== action.payload),
      };
    case 'LOAD_SAVINGS':
      return { ...state, savings: action.payload };
    default:
      return state;
  }
};

export const SavingsProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [state, dispatch] = useReducer(savingsReducer, initialState);
  const [isLoaded, setIsLoaded] = React.useState(false);

  // Load from localStorage on mount
  useEffect(() => {
    const stored = localStorage.getItem('savings');
    if (stored) {
      try {
        const savings = JSON.parse(stored);
        dispatch({ type: 'LOAD_SAVINGS', payload: savings });
      } catch (e) {
        console.error('Failed to load savings:', e);
      }
    }
    setIsLoaded(true);
  }, []);

  // Save to localStorage whenever savings change (but not on initial mount)
  useEffect(() => {
    if (isLoaded) {
      localStorage.setItem('savings', JSON.stringify(state.savings));
    }
  }, [state.savings, isLoaded]);

  const addSaving = (saving: Saving) => {
    dispatch({ type: 'ADD_SAVING', payload: saving });
  };

  const editSaving = (saving: Saving) => {
    dispatch({ type: 'EDIT_SAVING', payload: saving });
  };

  const deleteSaving = (id: string) => {
    dispatch({ type: 'DELETE_SAVING', payload: id });
  };

  return (
    <SavingsContext.Provider value={{ state, addSaving, editSaving, deleteSaving }}>
      {children}
    </SavingsContext.Provider>
  );
};

export { SavingsContext };
