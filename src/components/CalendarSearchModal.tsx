import React from "react";
import {
  IonModal,
  IonHeader,
  IonToolbar,
  IonTitle,
  IonButtons,
  IonButton,
  IonContent,
  IonDatetime,
  IonIcon,
} from "@ionic/react";
import { close } from "ionicons/icons";
import "./CalendarSearchModal.css";

interface CalendarSearchModalProps {
  isOpen: boolean;
  onClose: () => void;
  selectedDate: string | null;
  onDateSelect: (date: string | null) => void;
}

const CalendarSearchModal: React.FC<CalendarSearchModalProps> = ({
  isOpen,
  onClose,
  selectedDate,
  onDateSelect,
}) => {
  const handleDateChange = (e: CustomEvent) => {
    // We don't auto-close here to let user confirm
    // But we could update a local state if we wanted "Apply" logic
    // For now, let's just pass it up or keep it simple
    // The previous implementation updated state immediately
  };

  const handleApply = (date: string) => {
    onDateSelect(date);
    onClose();
  };

  const handleClear = () => {
    onDateSelect(null);
    onClose();
  };

  return (
    <IonModal
      isOpen={isOpen}
      onDidDismiss={onClose}
      className="calendar-search-modal"
      initialBreakpoint={0.6}
      breakpoints={[0, 0.6, 0.9]}
    >
      <IonContent className="ion-padding calendar-modal-content">
        <div className="calendar-header">
          <h2>Select Date</h2>
          <IonButton fill="clear" onClick={onClose} className="close-button">
            <IonIcon icon={close} />
          </IonButton>
        </div>

        <div className="calendar-wrapper">
          <IonDatetime
            presentation="date"
            value={selectedDate || new Date().toISOString()}
            onIonChange={(e) => onDateSelect(e.detail.value as string)}
            size="cover"
            className="custom-datetime"
          />
        </div>

        <div className="modal-actions">
          <IonButton
            expand="block"
            className="apply-button"
            onClick={onClose}
            fill="solid"
          >
            Done
          </IonButton>
          <IonButton
            expand="block"
            className="clear-button"
            fill="solid"
            onClick={handleClear}
          >
            Clear Filter
          </IonButton>
        </div>
      </IonContent>
    </IonModal>
  );
};

export default CalendarSearchModal;
