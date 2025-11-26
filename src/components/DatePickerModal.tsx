import React from 'react';
import { 
  IonModal, 
  IonContent, 
  IonDatetime,
  IonButton,
  IonIcon
} from '@ionic/react';
import { close } from 'ionicons/icons';
import './DatePickerModal.css';

interface DatePickerModalProps {
  isOpen: boolean;
  onClose: () => void;
  value: string | null;
  onChange: (date: string) => void;
  title?: string;
}

const DatePickerModal: React.FC<DatePickerModalProps> = ({ 
  isOpen, 
  onClose, 
  value, 
  onChange,
  title = "Select Date"
}) => {
  
  const handleDateChange = (e: CustomEvent) => {
    onChange(e.detail.value as string);
  };

  return (
    <IonModal 
      isOpen={isOpen} 
      onDidDismiss={onClose}
      className="date-picker-modal"
      initialBreakpoint={0.6}
      breakpoints={[0, 0.6]}
    >
      <IonContent className="ion-padding date-picker-content">
        <div className="date-picker-header">
          <h2>{title}</h2>
          <IonButton fill="clear" onClick={onClose} className="close-button">
            <IonIcon icon={close} />
          </IonButton>
        </div>

        <div className="calendar-wrapper">
          <IonDatetime
            presentation="date"
            value={value || new Date().toISOString()}
            onIonChange={handleDateChange}
            size="cover"
            className="custom-datetime"
            preferWheel={true}
          />
        </div>

        <div className="modal-actions">
          <IonButton 
            expand="block" 
            className="apply-button"
            onClick={onClose}
          >
            Done
          </IonButton>
        </div>
      </IonContent>
    </IonModal>
  );
};

export default DatePickerModal;
