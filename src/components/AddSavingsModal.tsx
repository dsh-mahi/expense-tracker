import React, { useState, useContext, useEffect } from 'react';
import { IonModal, IonHeader, IonToolbar, IonTitle, IonButtons, IonButton, IonContent, IonItem, IonLabel, IonInput, IonDatetime, IonTextarea, IonIcon } from '@ionic/react';
import { close, checkmark, cashOutline, pricetagOutline, calendarOutline, documentTextOutline, trendingUp } from 'ionicons/icons';
import { SavingsContext, Saving } from '../context/SavingsContext';
import { v4 as uuidv4 } from 'uuid';
import './AddSavingsModal.css';

import DatePickerModal from './DatePickerModal';

interface Props {
  isOpen: boolean;
  onClose: () => void;
  editingSaving?: Saving | null;
}

const AddSavingsModal: React.FC<Props> = ({ isOpen, onClose, editingSaving }) => {
  const { addSaving, editSaving } = useContext(SavingsContext);
  
  const [name, setName] = useState('');
  const [currentAmount, setCurrentAmount] = useState<string | number>('');
  const [goalAmount, setGoalAmount] = useState<string | number>('');
  const [targetDate, setTargetDate] = useState('');
  const [category, setCategory] = useState('');
  const [notes, setNotes] = useState('');
  const [showCalendar, setShowCalendar] = useState(false);

  useEffect(() => {
    if (editingSaving) {
      setName(editingSaving.name);
      setCurrentAmount(editingSaving.currentAmount);
      setGoalAmount(editingSaving.goalAmount || '');
      setTargetDate(editingSaving.targetDate || '');
      setCategory(editingSaving.category || '');
      setNotes(editingSaving.notes || '');
    } else {
      resetForm();
    }
  }, [editingSaving, isOpen]);

  const resetForm = () => {
    setName('');
    setCurrentAmount('');
    setGoalAmount('');
    setTargetDate('');
    setCategory('');
    setNotes('');
  };

  const handleSave = () => {
    if (!name || !currentAmount) return;

    const savingData: Saving = {
      id: editingSaving?.id || uuidv4(),
      name,
      currentAmount: Number(currentAmount),
      goalAmount: goalAmount ? Number(goalAmount) : undefined,
      targetDate: targetDate || undefined,
      dateCreated: editingSaving?.dateCreated || new Date().toISOString(),
      category: category || undefined,
      notes: notes || undefined,
    };

    if (editingSaving) {
      editSaving(savingData);
    } else {
      addSaving(savingData);
    }

    onClose();
    resetForm();
  };

  return (
    <IonModal isOpen={isOpen} onDidDismiss={onClose} className="add-savings-modal">
      <IonHeader className="ion-no-border">
        <IonToolbar>
          <IonTitle>{editingSaving ? 'Edit Saving' : 'Add Saving'}</IonTitle>
          <IonButtons slot="end">
            <IonButton onClick={onClose}>
              <IonIcon icon={close} />
            </IonButton>
          </IonButtons>
        </IonToolbar>
      </IonHeader>
      <IonContent className="ion-padding">
        <div className="modal-content-wrapper">
          <div className="input-group">
            <div className="input-label">Name</div>
            <IonItem lines="none" className="custom-input">
              <IonIcon icon={trendingUp} slot="start" color="medium" />
              <IonInput value={name} onIonChange={e => setName(e.detail.value!)} placeholder="e.g. Emergency Fund" />
            </IonItem>
          </div>

          <div className="input-group">
            <div className="input-label">Current Amount</div>
            <IonItem lines="none" className="custom-input">
              <IonIcon icon={cashOutline} slot="start" color="primary" />
              <IonInput 
                type="number" 
                value={currentAmount} 
                onIonChange={e => setCurrentAmount(e.detail.value!)} 
                placeholder="0.00" 
                className="amount-input"
              />
            </IonItem>
          </div>

          <div className="input-group">
            <div className="input-label">Goal Amount (Optional)</div>
            <IonItem lines="none" className="custom-input">
              <IonIcon icon={trendingUp} slot="start" color="success" />
              <IonInput 
                type="number" 
                value={goalAmount} 
                onIonChange={e => setGoalAmount(e.detail.value!)} 
                placeholder="Target amount" 
              />
            </IonItem>
          </div>

          <div className="input-group">
            <div className="input-label">Target Date (Optional)</div>
            <IonItem lines="none" className="custom-input" button onClick={() => setShowCalendar(true)}>
              <IonIcon icon={calendarOutline} slot="start" color="medium" />
              <IonInput 
                value={targetDate ? new Date(targetDate).toLocaleDateString() : ''} 
                readonly 
                placeholder="Select date" 
              />
            </IonItem>
            <DatePickerModal
              isOpen={showCalendar}
              onClose={() => setShowCalendar(false)}
              value={targetDate}
              onChange={setTargetDate}
              title="Target Date"
            />
          </div>

          <div className="input-group">
            <div className="input-label">Category (Optional)</div>
            <IonItem lines="none" className="custom-input">
              <IonIcon icon={pricetagOutline} slot="start" color="medium" />
              <IonInput value={category} onIonChange={e => setCategory(e.detail.value!)} placeholder="e.g. Education, Vacation" />
            </IonItem>
          </div>

          <div className="input-group">
            <div className="input-label">Notes (Optional)</div>
            <IonItem lines="none" className="custom-input">
              <IonIcon icon={documentTextOutline} slot="start" color="medium" />
              <IonTextarea value={notes} onIonChange={e => setNotes(e.detail.value!)} placeholder="Additional notes..." rows={3} />
            </IonItem>
          </div>

          <div className="action-buttons">
            <IonButton expand="block" className="primary-button" onClick={handleSave}>
              <IonIcon icon={checkmark} slot="start" />
              {editingSaving ? 'Update Saving' : 'Save'}
            </IonButton>
          </div>
        </div>
      </IonContent>
    </IonModal>
  );
};

export default AddSavingsModal;
