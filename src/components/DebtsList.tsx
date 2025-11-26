import React, { useContext, useState } from "react";
import {
  IonList,
  IonListHeader,
  IonLabel,
  IonItem,
  IonNote,
  IonIcon,
  IonBadge,
  IonButton,
  IonActionSheet,
} from "@ionic/react";
import {
  trendingDown,
  trendingUp,
  person,
  createOutline,
  trashOutline,
  ellipsisVertical,
} from "ionicons/icons";
import { DebtsContext, Debt } from "../context/DebtsContext";
import { CurrencyContext } from "../context/CurrencyContext";
import { formatCurrency } from "../utils/currencyFormatter";
import "./DebtsList.css";

interface Props {
  type: "debt" | "due";
  onEdit: (debt: Debt) => void;
  selectedDate: string | null;
}

const DebtsList: React.FC<Props> = ({ type, onEdit, selectedDate }) => {
  const { state, deleteDebt } = useContext(DebtsContext);
  const { selectedCurrency } = useContext(CurrencyContext);
  const [activeDebtId, setActiveDebtId] = useState<string | null>(null);

  const filteredDebts = state.debts.filter((d) => {
    if (d.type !== type) return false;
    if (!selectedDate) return true;

    // Filter by dateCreated
    const debtDate = new Date(d.dateCreated);
    const filterDate = new Date(selectedDate);
    return (
      debtDate.getDate() === filterDate.getDate() &&
      debtDate.getMonth() === filterDate.getMonth() &&
      debtDate.getFullYear() === filterDate.getFullYear()
    );
  });

  if (filteredDebts.length === 0) {
    if (selectedDate) {
      return (
        <div className="empty-state">
          <IonIcon
            icon={type === "debt" ? trendingDown : trendingUp}
            style={{ fontSize: "64px", color: "#8e8e93" }}
          />
          <h3>No {type === "debt" ? "Debts" : "Dues"} Found</h3>
          <p>No records found for this date</p>
        </div>
      );
    }
    return (
      <div className="empty-state">
        <IonIcon
          icon={type === "debt" ? trendingDown : trendingUp}
          style={{ fontSize: "64px", color: "#8e8e93" }}
        />
        <h3>No {type === "debt" ? "Debts" : "Dues"} Yet</h3>
        <p>
          Add {type === "debt" ? "a debt" : "a due"} by tapping the + button
          below
        </p>
      </div>
    );
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case "paid":
        return "success";
      case "partially-paid":
        return "warning";
      default:
        return "danger";
    }
  };

  const getStatusText = (status: string) => {
    switch (status) {
      case "paid":
        return "Paid";
      case "partially-paid":
        return "Partial";
      default:
        return "Open";
    }
  };

  const isOverdue = (dueDate: string, status: string) => {
    return status === "open" && new Date(dueDate) < new Date();
  };

  const handleDelete = (id: string) => {
    deleteDebt(id);
    setActiveDebtId(null);
  };

  return (
    <IonList lines="none" className="debts-list">
      <IonListHeader>
        <IonLabel>{type === "debt" ? "Your Debts" : "Your Dues"}</IonLabel>
      </IonListHeader>
      {filteredDebts.map((debt) => (
        <React.Fragment key={debt.id}>
          <IonItem className="debt-item">
            <div className={`icon-box ${type}`}>
              <IonIcon icon={person} />
            </div>
            <div className="debt-details">
              <h2>{debt.name}</h2>
              <p className="counterparty">{debt.counterparty}</p>
              <p className="due-date">
                Due: {new Date(debt.dueDate).toLocaleDateString()}
                {isOverdue(debt.dueDate, debt.status) && (
                  <span className="overdue-badge"> • Overdue</span>
                )}
              </p>
            </div>
            <div className="debt-amount-status">
              <IonNote
                className={type === "debt" ? "debt-amount" : "due-amount"}
              >
                {formatCurrency(debt.amount, selectedCurrency)}
              </IonNote>
              <IonBadge
                color={getStatusColor(debt.status)}
                className="status-badge"
              >
                {getStatusText(debt.status)}
              </IonBadge>
            </div>
            <IonButton
              slot="end"
              fill="clear"
              onClick={() => setActiveDebtId(debt.id)}
              aria-label="More options"
            >
              <IonIcon icon={ellipsisVertical} />
            </IonButton>
          </IonItem>

          <IonActionSheet
            isOpen={activeDebtId === debt.id}
            onDidDismiss={() => setActiveDebtId(null)}
            buttons={[
              {
                text: "Edit",
                icon: createOutline,
                handler: () => {
                  onEdit(debt);
                  setActiveDebtId(null);
                },
              },
              {
                text: "Delete",
                role: "destructive",
                icon: trashOutline,
                handler: () => handleDelete(debt.id),
              },
              {
                text: "Cancel",
                role: "cancel",
              },
            ]}
          />
        </React.Fragment>
      ))}
    </IonList>
  );
};

export default DebtsList;
