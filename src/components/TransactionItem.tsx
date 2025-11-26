import React, { useContext, useState } from "react";
import {
  IonItem,
  IonLabel,
  IonNote,
  IonIcon,
  IonButton,
  IonActionSheet,
} from "@ionic/react";
import { createOutline, trashOutline, ellipsisVertical } from "ionicons/icons";
import { Transaction, TransactionContext } from "../context/TransactionContext";
import { CurrencyContext } from "../context/CurrencyContext";
import { formatCurrency } from "../utils/currencyFormatter";
import { format } from "date-fns";
import "./TransactionItem.css";

interface Props {
  transaction: Transaction;
  onEdit: (transaction: Transaction) => void;
}

const TransactionItem: React.FC<Props> = ({ transaction, onEdit }) => {
  const { deleteTransaction } = useContext(TransactionContext);
  const { selectedCurrency, convert } = useContext(CurrencyContext);
  const [showActions, setShowActions] = useState(false);

  const handleDelete = () => {
    deleteTransaction(transaction.id);
    setShowActions(false);
  };

  // Convert amount to selected currency
  const convertedAmount = convert(transaction.amount, transaction.baseCurrency);
  const showOriginalCurrency = transaction.baseCurrency !== selectedCurrency;

  return (
    <>
      <IonItem className="transaction-item">
        <div className={`icon-box ${transaction.type}`}>
          <IonIcon
            icon={transaction.type === "income" ? "arrow-up" : "arrow-down"}
          />
        </div>
        <IonLabel>
          <h2>{transaction.category}</h2>
          <p>{format(new Date(transaction.date), "MMM dd, yyyy")}</p>
          {transaction.notes && <p className="notes">{transaction.notes}</p>}
          {showOriginalCurrency && (
            <p style={{ fontSize: "11px", color: "#8e8e93", marginTop: "2px" }}>
              Original:{" "}
              {formatCurrency(transaction.amount, transaction.baseCurrency)}
            </p>
          )}
        </IonLabel>
        <IonNote
          slot="end"
          color={transaction.type === "income" ? "success" : "danger"}
        >
          {formatCurrency(convertedAmount, selectedCurrency)}
        </IonNote>
        <IonButton
          slot="end"
          fill="clear"
          onClick={() => setShowActions(true)}
          aria-label="More options"
        >
          <IonIcon icon={ellipsisVertical} />
        </IonButton>
      </IonItem>

      <IonActionSheet
        isOpen={showActions}
        onDidDismiss={() => setShowActions(false)}
        buttons={[
          {
            text: "Edit",
            icon: createOutline,
            handler: () => {
              onEdit(transaction);
              setShowActions(false);
            },
          },
          {
            text: "Delete",
            role: "destructive",
            icon: trashOutline,
            handler: handleDelete,
          },
          {
            text: "Cancel",
            role: "cancel",
          },
        ]}
      />
    </>
  );
};

export default TransactionItem;
