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
  IonButtons,
  IonButton,
} from "@ionic/react";
import { add, settings, calendar } from "ionicons/icons";
import { SavingsContext, Saving } from "../context/SavingsContext";
import { CurrencyContext } from "../context/CurrencyContext";
import { formatCurrency } from "../utils/currencyFormatter";
import AddSavingsModal from "../components/AddSavingsModal";
import CalendarSearchModal from "../components/CalendarSearchModal";
import SavingsList from "../components/SavingsList";
import BottomNav from "../components/BottomNav";
import "./Savings.css";

const Savings: React.FC = () => {
  const { state } = useContext(SavingsContext);
  const { selectedCurrency } = useContext(CurrencyContext);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isCalendarOpen, setIsCalendarOpen] = useState(false);
  const [selectedDate, setSelectedDate] = useState<string | null>(null);
  const [editingSaving, setEditingSaving] = useState<Saving | null>(null);

  const totalSavings = state.savings.reduce(
    (sum, s) => sum + s.currentAmount,
    0
  );
  const totalGoal = state.savings.reduce(
    (sum, s) => sum + (s.goalAmount || 0),
    0
  );
  const goalProgress = totalGoal > 0 ? (totalSavings / totalGoal) * 100 : 0;

  // Calculate recent change (this month)
  const now = new Date();
  const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
  const recentChange = state.savings
    .filter((s) => new Date(s.dateCreated) >= startOfMonth)
    .reduce((sum, s) => sum + s.currentAmount, 0);

  const handleEdit = (saving: Saving) => {
    setEditingSaving(saving);
    setIsModalOpen(true);
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setEditingSaving(null);
  };

  return (
    <IonPage>
      <IonHeader className="ion-no-border">
        <IonToolbar>
          <IonTitle>Savings</IonTitle>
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
        {/* Savings Dashboard */}
        <div className="savings-dashboard">
          <div className="dashboard-stat">
            <span className="stat-label">Total Savings</span>
            <span className="stat-value">
              {formatCurrency(totalSavings, selectedCurrency)}
            </span>
          </div>
          {totalGoal > 0 && (
            <>
              <div className="dashboard-stat">
                <span className="stat-label">Goal Progress</span>
                <span className="stat-value">{goalProgress.toFixed(0)}%</span>
              </div>
              <div className="progress-bar">
                <div
                  className="progress-fill"
                  style={{ width: `${Math.min(goalProgress, 100)}%` }}
                ></div>
              </div>
            </>
          )}
          {recentChange > 0 && (
            <div className="dashboard-stat recent-change">
              <span className="stat-label">This Month</span>
              <span className="stat-value positive">
                +{formatCurrency(recentChange, selectedCurrency)}
              </span>
            </div>
          )}
        </div>

        {/* Savings List */}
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
            Your Savings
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

        <SavingsList onEdit={handleEdit} selectedDate={selectedDate} />

        <IonFab vertical="bottom" horizontal="end" slot="fixed">
          <IonFabButton onClick={() => setIsModalOpen(true)}>
            <IonIcon icon={add} />
          </IonFabButton>
        </IonFab>

        <AddSavingsModal
          isOpen={isModalOpen}
          onClose={handleCloseModal}
          editingSaving={editingSaving}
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

export default Savings;
