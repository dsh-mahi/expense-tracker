import React, { useContext, useState } from "react";
import {
  IonList,
  IonListHeader,
  IonLabel,
  IonItem,
  IonNote,
  IonIcon,
  IonButton,
  IonActionSheet,
} from "@ionic/react";
import {
  wallet,
  trendingUp,
  createOutline,
  trashOutline,
  ellipsisVertical,
} from "ionicons/icons";
import { SavingsContext, Saving } from "../context/SavingsContext";
import { CurrencyContext } from "../context/CurrencyContext";
import { formatCurrency } from "../utils/currencyFormatter";
import "./SavingsList.css";

interface Props {
  onEdit: (saving: Saving) => void;
  selectedDate: string | null;
}

const SavingsList: React.FC<Props> = ({ onEdit, selectedDate }) => {
  const { state, deleteSaving } = useContext(SavingsContext);
  const { selectedCurrency } = useContext(CurrencyContext);
  const [activeSavingId, setActiveSavingId] = useState<string | null>(null);

  const filteredSavings = state.savings.filter((saving) => {
    if (!selectedDate) return true;
    const savingDate = new Date(saving.dateCreated);
    const filterDate = new Date(selectedDate);
    return (
      savingDate.getDate() === filterDate.getDate() &&
      savingDate.getMonth() === filterDate.getMonth() &&
      savingDate.getFullYear() === filterDate.getFullYear()
    );
  });

  if (filteredSavings.length === 0) {
    if (selectedDate) {
      return (
        <div className="empty-state">
          <IonIcon
            icon={wallet}
            style={{ fontSize: "64px", color: "#8e8e93" }}
          />
          <h3>No Savings Found</h3>
          <p>No savings records found for this date</p>
        </div>
      );
    }
    return (
      <div className="empty-state">
        <IonIcon icon={wallet} style={{ fontSize: "64px", color: "#8e8e93" }} />
        <h3>No Savings Yet</h3>
        <p>Start building your savings by tapping the + button below</p>
      </div>
    );
  }

  const handleDelete = (id: string) => {
    deleteSaving(id);
    setActiveSavingId(null);
  };

  return (
    <IonList lines="none" className="savings-list">
      {/* <IonListHeader>
        <IonLabel color="primary">Your Savings</IonLabel>
      </IonListHeader> */}
      {filteredSavings.map((saving) => {
        const progress = saving.goalAmount
          ? (saving.currentAmount / saving.goalAmount) * 100
          : 0;
        return (
          <React.Fragment key={saving.id}>
            <IonItem className="saving-item">
              <div className="icon-box savings">
                <IonIcon icon={trendingUp} />
              </div>
              <div className="saving-details">
                <h2>{saving.name}</h2>
                <p>
                  {formatCurrency(saving.currentAmount, selectedCurrency)}
                  {saving.goalAmount &&
                    ` / ${formatCurrency(saving.goalAmount, selectedCurrency)}`}
                </p>
                {saving.goalAmount && (
                  <div className="mini-progress-bar">
                    <div
                      className="mini-progress-fill"
                      style={{ width: `${Math.min(progress, 100)}%` }}
                    ></div>
                  </div>
                )}
              </div>
              {saving.targetDate && (
                <IonNote slot="end">
                  {new Date(saving.targetDate).toLocaleDateString()}
                </IonNote>
              )}
              <IonButton
                slot="end"
                fill="clear"
                onClick={() => setActiveSavingId(saving.id)}
                aria-label="More options"
              >
                <IonIcon icon={ellipsisVertical} />
              </IonButton>
            </IonItem>

            <IonActionSheet
              isOpen={activeSavingId === saving.id}
              onDidDismiss={() => setActiveSavingId(null)}
              buttons={[
                {
                  text: "Edit",
                  icon: createOutline,
                  handler: () => {
                    onEdit(saving);
                    setActiveSavingId(null);
                  },
                },
                {
                  text: "Delete",
                  role: "destructive",
                  icon: trashOutline,
                  handler: () => handleDelete(saving.id),
                },
                {
                  text: "Cancel",
                  role: "cancel",
                },
              ]}
            />
          </React.Fragment>
        );
      })}
    </IonList>
  );
};

export default SavingsList;
