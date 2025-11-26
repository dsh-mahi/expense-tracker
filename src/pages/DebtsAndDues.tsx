import React, { useState, useContext } from "react";
import {
  IonContent,
  IonHeader,
  IonPage,
  IonTitle,
  IonToolbar,
  IonFab,
  IonFabButton,
  IonIcon,
  IonSegment,
  IonSegmentButton,
  IonLabel,
  IonButtons,
  IonButton,
} from "@ionic/react";
import { add, settings, calendar } from "ionicons/icons";
import { DebtsContext, Debt } from "../context/DebtsContext";
import { CurrencyContext } from "../context/CurrencyContext";
import { formatCurrency } from "../utils/currencyFormatter";
import AddDebtModal from "../components/AddDebtModal";
import CalendarSearchModal from "../components/CalendarSearchModal";
import DebtsList from "../components/DebtsList";
import BottomNav from "../components/BottomNav";
import "./DebtsAndDues.css";

const DebtsAndDues: React.FC = () => {
  const { state } = useContext(DebtsContext);
  const { selectedCurrency } = useContext(CurrencyContext);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isCalendarOpen, setIsCalendarOpen] = useState(false);
  const [selectedDate, setSelectedDate] = useState<string | null>(null);
  const [editingDebt, setEditingDebt] = useState<Debt | null>(null);
  const [activeTab, setActiveTab] = useState<"debt" | "due">("debt");

  const debts = state.debts.filter((d) => d.type === "debt");
  const dues = state.debts.filter((d) => d.type === "due");

  const totalOwed = debts.reduce(
    (sum, d) => (d.status !== "paid" ? sum + d.amount : sum),
    0
  );
  const totalToReceive = dues.reduce(
    (sum, d) => (d.status !== "paid" ? sum + d.amount : sum),
    0
  );

  const overdueDebts = debts.filter(
    (d) => d.status === "open" && new Date(d.dueDate) < new Date()
  ).length;

  const overdueDues = dues.filter(
    (d) => d.status === "open" && new Date(d.dueDate) < new Date()
  ).length;

  const handleEdit = (debt: Debt) => {
    setEditingDebt(debt);
    setIsModalOpen(true);
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setEditingDebt(null);
  };

  const handleAddNew = () => {
    setEditingDebt(null);
    setIsModalOpen(true);
  };

  return (
    <IonPage>
      <IonHeader className="ion-no-border">
        <IonToolbar>
          <IonTitle>Debts & Dues</IonTitle>
          <IonButtons slot="end">
            <IonButton routerLink="/settings">
              <IonIcon
                slot="icon-only"
                icon={settings}
                style={{ fontSize: "20px" }}
              />
            </IonButton>
          </IonButtons>
        </IonToolbar>
      </IonHeader>
      <IonContent fullscreen className="ion-padding">
        {/* Tab Toggle */}
        <IonSegment
          value={activeTab}
          onIonChange={(e) => setActiveTab(e.detail.value as "debt" | "due")}
          className="debt-tabs"
        >
          <IonSegmentButton value="debt">
            <IonLabel>Debts</IonLabel>
          </IonSegmentButton>
          <IonSegmentButton value="due">
            <IonLabel>Dues</IonLabel>
          </IonSegmentButton>
        </IonSegment>

        {/* Dashboard */}
        <div className="debts-dashboard">
          {activeTab === "debt" ? (
            <>
              <div className="dashboard-stat">
                <span className="stat-label">Total Owed</span>
                <span className="stat-value debt-color">
                  {formatCurrency(totalOwed, selectedCurrency)}
                </span>
              </div>
              {overdueDebts > 0 && (
                <div className="dashboard-stat">
                  <span className="stat-label">Overdue</span>
                  <span className="stat-value overdue">
                    {overdueDebts} item{overdueDebts > 1 ? "s" : ""}
                  </span>
                </div>
              )}
            </>
          ) : (
            <>
              <div className="dashboard-stat">
                <span className="stat-label">Total to Receive</span>
                <span className="stat-value due-color">
                  {formatCurrency(totalToReceive, selectedCurrency)}
                </span>
              </div>
              {overdueDues > 0 && (
                <div className="dashboard-stat">
                  <span className="stat-label">Overdue</span>
                  <span className="stat-value overdue">
                    {overdueDues} item{overdueDues > 1 ? "s" : ""}
                  </span>
                </div>
              )}
            </>
          )}
        </div>

        {/* List */}
        <div
          className="section-title"
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            padding: "0 16px",
            marginTop: "20px",
          }}
        >
          <h2 style={{ margin: 0, fontSize: "1.2rem", fontWeight: 600 }}>
            {activeTab === "debt" ? "Your Debts" : "Your Dues"}
          </h2>
          <div className="section-title-actions">
            <IonButton
              fill="clear"
              className="calendar-button"
              onClick={() => setIsCalendarOpen(true)}
            >
              <IonIcon
                slot="icon-only"
                icon={calendar}
                color={selectedDate ? "primary" : "medium"}
              />
            </IonButton>
            {selectedDate && (
              <IonButton
                fill="clear"
                size="small"
                onClick={() => setSelectedDate(null)}
              >
                Clear
              </IonButton>
            )}
          </div>
        </div>

        <DebtsList
          type={activeTab}
          onEdit={handleEdit}
          selectedDate={selectedDate}
        />

        <IonFab vertical="bottom" horizontal="end" slot="fixed">
          <IonFabButton onClick={handleAddNew}>
            <IonIcon icon={add} />
          </IonFabButton>
        </IonFab>

        <AddDebtModal
          isOpen={isModalOpen}
          onClose={handleCloseModal}
          editingDebt={editingDebt}
          defaultType={activeTab}
        />

        <CalendarSearchModal
          isOpen={isCalendarOpen}
          onClose={() => setIsCalendarOpen(false)}
          selectedDate={selectedDate}
          onDateSelect={setSelectedDate}
        />
      </IonContent>
      <BottomNav />
    </IonPage>
  );
};

export default DebtsAndDues;
