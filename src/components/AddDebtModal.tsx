import React, { useState, useContext, useEffect } from 'react';
import { IonModal, IonHeader, IonToolbar, IonTitle, IonButtons, IonButton, IonContent, IonItem, IonLabel, IonInput, IonDatetime, IonTextarea, IonIcon, IonSegment, IonSegmentButton, IonSelect, IonSelectOption, IonToast } from '@ionic/react';
import { close, checkmark, cashOutline, pricetagOutline, calendarOutline, documentTextOutline, person } from 'ionicons/icons';
import { DebtsContext, Debt } from '../context/DebtsContext';
import { v4 as uuidv4 } from 'uuid';
import './AddDebtModal.css';
import DatePickerModal from './DatePickerModal';

interface Props {
  isOpen: boolean;
  onClose: () => void;
  editingDebt?: Debt | null;
  defaultType: 'debt' | 'due';
}

const AddDebtModal: React.FC<Props> = ({ isOpen, onClose, editingDebt, defaultType }) => {
  const { addDebt, editDebt } = useContext(DebtsContext);
  
  const [type, setType] = useState<'debt' | 'due'>(defaultType);

  const initialFormState = {
    name: '',
    amount: '' as string | number,
    counterparty: '',
    dueDate: '',
    category: '',
    status: 'open' as 'open' | 'paid' | 'partially-paid',
    contact: '',
    notes: ''
  };

  const [debtForm, setDebtForm] = useState(initialFormState);
  const [dueForm, setDueForm] = useState(initialFormState);

  const [showCalendar, setShowCalendar] = useState(false);
  const [showToast, setShowToast] = useState(false);
  const [toastMessage, setToastMessage] = useState('');

  // Helper to get current form data
  const currentForm = type === 'debt' ? debtForm : dueForm;
  
  // Helper to update current form data
  const updateForm = (field: keyof typeof initialFormState, value: any) => {
    if (type === 'debt') {
      setDebtForm(prev => ({ ...prev, [field]: value }));
    } else {
      setDueForm(prev => ({ ...prev, [field]: value }));
    }
  };

  useEffect(() => {
    if (editingDebt) {
      setType(editingDebt.type);
      const formData = {
        name: editingDebt.name,
        amount: editingDebt.amount,
        counterparty: editingDebt.counterparty,
        dueDate: editingDebt.dueDate,
        category: editingDebt.category || '',
        status: editingDebt.status,
        contact: editingDebt.contact || '',
        notes: editingDebt.notes || ''
      };
      
      if (editingDebt.type === 'debt') {
        setDebtForm(formData);
        setDueForm(initialFormState); // Reset the other one
      } else {
        setDueForm(formData);
        setDebtForm(initialFormState); // Reset the other one
      }
    } else {
      // Only reset if opening fresh, not when switching types internally
      if (isOpen) {
         // If we want to persist data across opens, we wouldn't reset here. 
         // But usually "Add" starts fresh. The user's issue is switching TABS.
         // So we reset both when the modal OPENS for a new entry.
         // However, checking isOpen in useEffect might trigger on every render if not careful.
         // Better to rely on the parent passing a prop or just reset when opening.
         // For now, let's assume we reset when isOpen becomes true and !editingDebt.
      }
    }
  }, [editingDebt, isOpen]);

  // We need a separate effect to reset when opening fresh
  useEffect(() => {
    if (isOpen && !editingDebt) {
        setDebtForm(initialFormState);
        setDueForm(initialFormState);
        setType(defaultType);
    }
  }, [isOpen, editingDebt, defaultType]);


  const handleSave = () => {
    const { name, amount, counterparty, dueDate, category, status, contact, notes } = currentForm;

    if (!name || !amount || !counterparty || !dueDate) {
      setToastMessage('Please fill in all required fields');
      setShowToast(true);
      return;
    }

    const debtData: Debt = {
      id: editingDebt?.id || uuidv4(),
      type,
      name,
      amount: Number(amount),
      counterparty,
      dueDate,
      dateCreated: editingDebt?.dateCreated || new Date().toISOString(),
      category: category || undefined,
      status,
      contact: contact || undefined,
      notes: notes || undefined,
    };

    if (editingDebt) {
      editDebt(debtData);
    } else {
      addDebt(debtData);
    }

    onClose();
    // We don't strictly need to reset here since we reset on open, but it's good practice.
    setDebtForm(initialFormState);
    setDueForm(initialFormState);
  };

  return (
    <IonModal isOpen={isOpen} onDidDismiss={onClose} className="add-debt-modal">
      <IonHeader className="ion-no-border">
        <IonToolbar>
          <IonTitle>{editingDebt ? 'Edit' : 'Add'} {type === 'debt' ? 'Debt' : 'Due'}</IonTitle>
          <IonButtons slot="end">
            <IonButton onClick={onClose}>
              <IonIcon icon={close} />
            </IonButton>
          </IonButtons>
        </IonToolbar>
      </IonHeader>
      <IonContent className="ion-padding">
        <div className="modal-content-wrapper">
          {/* Type Toggle */}
          <IonSegment value={type} onIonChange={e => setType(e.detail.value as 'debt' | 'due')} className="type-segment">
            <IonSegmentButton value="debt">
              <IonLabel>Debt</IonLabel>
            </IonSegmentButton>
            <IonSegmentButton value="due">
              <IonLabel>Due</IonLabel>
            </IonSegmentButton>
          </IonSegment>

          <div className="input-group">
            <div className="input-label">Name/Description <span className="required">*</span></div>
            <IonItem lines="none" className="custom-input">
              <IonIcon icon={pricetagOutline} slot="start" color="medium" />
              <IonInput value={currentForm.name} onIonChange={e => updateForm('name', e.detail.value!)} placeholder="e.g. Loan from John" />
            </IonItem>
          </div>

          <div className="input-group">
            <div className="input-label">Amount <span className="required">*</span></div>
            <IonItem lines="none" className="custom-input">
              <IonIcon icon={cashOutline} slot="start" color={type === 'debt' ? 'danger' : 'success'} />
              <IonInput 
                type="number" 
                value={currentForm.amount} 
                onIonChange={e => updateForm('amount', e.detail.value!)} 
                placeholder="0.00" 
                className="amount-input"
              />
            </IonItem>
          </div>

          <div className="input-group">
            <div className="input-label">Counterparty <span className="required">*</span></div>
            <IonItem lines="none" className="custom-input">
              <IonIcon icon={person} slot="start" color="medium" />
              <IonInput value={currentForm.counterparty} onIonChange={e => updateForm('counterparty', e.detail.value!)} placeholder="Person or entity" />
            </IonItem>
          </div>

          <div className="input-group">
            <div className="input-label">Due Date <span className="required">*</span></div>
            <IonItem lines="none" className="custom-input" button onClick={() => setShowCalendar(true)}>
              <IonIcon icon={calendarOutline} slot="start" color="medium" />
              <IonInput 
                value={currentForm.dueDate ? new Date(currentForm.dueDate).toLocaleDateString() : ''} 
                readonly 
                placeholder="Select date"
              />
            </IonItem>
            <DatePickerModal
              isOpen={showCalendar}
              onClose={() => setShowCalendar(false)}
              value={currentForm.dueDate}
              onChange={(date) => updateForm('dueDate', date)}
              title="Select Date"
            />
          </div>

          <div className="input-group">
            <div className="input-label">Status</div>
            <IonItem lines="none" className="custom-input">
              <IonSelect value={currentForm.status} onIonChange={e => updateForm('status', e.detail.value)} placeholder="Select status">
                <IonSelectOption value="open">Open</IonSelectOption>
                <IonSelectOption value="partially-paid">Partially Paid</IonSelectOption>
                <IonSelectOption value="paid">Paid</IonSelectOption>
              </IonSelect>
            </IonItem>
          </div>

          <div className="input-group">
            <div className="input-label">Category (Optional)</div>
            <IonItem lines="none" className="custom-input">
              <IonIcon icon={pricetagOutline} slot="start" color="medium" />
              <IonInput value={currentForm.category} onIonChange={e => updateForm('category', e.detail.value!)} placeholder="e.g. Personal, Business" />
            </IonItem>
          </div>

          <div className="input-group">
            <div className="input-label">Contact (Optional)</div>
            <IonItem lines="none" className="custom-input">
              <IonIcon icon={person} slot="start" color="medium" />
              <IonInput value={currentForm.contact} onIonChange={e => updateForm('contact', e.detail.value!)} placeholder="Phone or email" />
            </IonItem>
          </div>

          <div className="input-group">
            <div className="input-label">Notes (Optional)</div>
            <IonItem lines="none" className="custom-input">
              <IonIcon icon={documentTextOutline} slot="start" color="medium" />
              <IonTextarea value={currentForm.notes} onIonChange={e => updateForm('notes', e.detail.value!)} placeholder="Additional notes..." rows={3} />
            </IonItem>
          </div>

          <div className="action-buttons">
            <IonButton expand="block" className="primary-button" onClick={handleSave}>
              <IonIcon icon={checkmark} slot="start" />
              {editingDebt ? 'Update' : 'Save'}
            </IonButton>
          </div>
        </div>
      </IonContent>
      <IonToast
        isOpen={showToast}
        onDidDismiss={() => setShowToast(false)}
        message={toastMessage}
        duration={2000}
        color="danger"
        position="top"
      />
    </IonModal>
  );
};

export default AddDebtModal;
