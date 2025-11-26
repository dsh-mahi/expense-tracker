import React, { useContext, useState, useEffect } from "react";
import {
  IonContent,
  IonHeader,
  IonPage,
  IonTitle,
  IonToolbar,
  IonList,
  IonItem,
  IonLabel,
  IonIcon,
  IonToggle,
  IonButtons,
  IonBackButton,
  IonAlert,
  IonNote,
  IonListHeader,
  IonAccordionGroup,
  IonAccordion,
  IonSelect,
  IonSelectOption,
  IonButton,
} from "@ionic/react";
import {
  moon,
  documentText,
  trash,
  cashOutline,
  language,
  helpCircleOutline,
  personRemove,
  downloadOutline,
} from "ionicons/icons";
import { TransactionContext } from "../context/TransactionContext";
import { SavingsContext } from "../context/SavingsContext";
import { DebtsContext } from "../context/DebtsContext";
import { CurrencyContext } from "../context/CurrencyContext";
import {
  generateMonthlyReport,
  generateSavingsReport,
  generateDebtsReport,
} from "../utils/pdfGenerator";
import CurrencySelector from "../components/CurrencySelector";
import { getCurrencySymbol } from "../utils/currencyFormatter";
import { formatDistanceToNow } from "date-fns";
import BottomNav from "../components/BottomNav";
import "./Settings.css";

const Settings: React.FC = () => {
  const { state: transactionState, clearTransactions } =
    useContext(TransactionContext);
  const { state: savingsState } = useContext(SavingsContext);
  const { state: debtsState } = useContext(DebtsContext);
  const { selectedCurrency, lastUpdated, error } = useContext(CurrencyContext);

  const [darkMode, setDarkMode] = useState(
    document.body.classList.contains("dark")
  );
  const [showResetAlert, setShowResetAlert] = useState(false);
  const [showDeleteAccountAlert, setShowDeleteAccountAlert] = useState(false);
  const [showCurrencySelector, setShowCurrencySelector] = useState(false);
  const [selectedLanguage, setSelectedLanguage] = useState(
    localStorage.getItem("language") || "ar"
  );

  const toggleDarkMode = (ev: any) => {
    setDarkMode(ev.detail.checked);
    document.body.classList.toggle("dark", ev.detail.checked);
    localStorage.setItem("darkMode", ev.detail.checked.toString());
  };

  const handleLanguageChange = (lang: string) => {
    setSelectedLanguage(lang);
    localStorage.setItem("language", lang);
    // In a real app, this would trigger i18n translation updates
  };

  const handleDownloadTransactionsReport = () => {
    const now = new Date();
    generateMonthlyReport(
      transactionState.transactions,
      now.getMonth(),
      now.getFullYear()
    );
  };

  const handleDownloadSavingsReport = () => {
    const currencySymbol = getCurrencySymbol(selectedCurrency);
    generateSavingsReport(savingsState.savings, currencySymbol);
  };

  const handleDownloadDebtsReport = () => {
    const currencySymbol = getCurrencySymbol(selectedCurrency);
    generateDebtsReport(debtsState.debts, currencySymbol);
  };

  const handleResetData = () => {
    clearTransactions();
    setShowResetAlert(false);
  };

  const handleDeleteAccount = () => {
    // Clear all data
    clearTransactions();
    localStorage.clear();
    setShowDeleteAccountAlert(false);
    // In a real app, this would also delete the user's account from the backend
  };

  const getLastUpdateText = () => {
    if (!lastUpdated) return "Never updated";
    try {
      return formatDistanceToNow(lastUpdated, { addSuffix: true });
    } catch {
      return "Recently";
    }
  };

  const faqItems = [
    {
      question: "How do I add a transaction?",
      answer:
        "Tap the + button at the bottom right of the Home screen, fill in the details, and tap Save.",
    },
    {
      question: "Can I edit or delete transactions?",
      answer:
        "Yes! Tap on any transaction in the list to edit it. You can also swipe left on a transaction to delete it.",
    },
    {
      question: "How do savings goals work?",
      answer:
        "When adding a saving, you can set a goal amount and target date. The app will track your progress with a visual progress bar.",
    },
    {
      question: "What's the difference between debts and dues?",
      answer:
        "Debts are money you owe to others. Dues are money others owe to you. Use the toggle to switch between them.",
    },
    {
      question: "How do I change the currency?",
      answer:
        "Go to Settings > Currency and select your preferred currency. Exchange rates are updated automatically.",
    },
  ];

  return (
    <IonPage>
      <IonHeader className="ion-no-border">
        <IonToolbar>
          <IonButtons slot="start">
            <IonBackButton defaultHref="/home" />
          </IonButtons>
          <IonTitle>Settings</IonTitle>
        </IonToolbar>
      </IonHeader>
      <IonContent className="ion-padding settings-content">
        {/* General Settings */}
        <IonList className="settings-section">
          <IonListHeader>
            <IonLabel>General</IonLabel>
          </IonListHeader>

          <IonItem
            button
            onClick={() => setShowCurrencySelector(true)}
            lines="full"
            detail={true}
            className="settings-item"
          >
            <IonIcon slot="start" icon={cashOutline} color="primary" />
            <IonLabel>
              <h3>Currency</h3>
              <p>
                {getCurrencySymbol(selectedCurrency)} {selectedCurrency}
              </p>
              {error && (
                <IonNote color="danger" style={{ fontSize: "11px" }}>
                  Using cached rates
                </IonNote>
              )}
              {!error && lastUpdated && (
                <IonNote color="medium" style={{ fontSize: "11px" }}>
                  Updated {getLastUpdateText()}
                </IonNote>
              )}
            </IonLabel>
          </IonItem>

          <IonItem lines="full" className="settings-item">
            <IonIcon slot="start" icon={language} color="primary" />
            <IonLabel>Language</IonLabel>
            <IonSelect
              value={selectedLanguage}
              onIonChange={(e) => handleLanguageChange(e.detail.value)}
              interface="popover"
            >
              <IonSelectOption value="en">English</IonSelectOption>
              <IonSelectOption value="bn">বাংলা (Bangla)</IonSelectOption>
              <IonSelectOption value="ar">العربية (Arabic)</IonSelectOption>
            </IonSelect>
          </IonItem>

          <IonItem lines="full" className="settings-item">
            <IonIcon slot="start" icon={moon} color="primary" />
            <IonLabel>Dark Mode</IonLabel>
            <IonToggle
              slot="end"
              checked={darkMode}
              onIonChange={toggleDarkMode}
            />
          </IonItem>
        </IonList>

        {/* Export Data */}
        <IonList className="settings-section">
          <IonListHeader>
            <IonLabel>Export Data</IonLabel>
          </IonListHeader>

          <IonItem
            button
            onClick={handleDownloadTransactionsReport}
            lines="full"
            className="settings-item"
          >
            <IonIcon slot="start" icon={downloadOutline} color="success" />
            <IonLabel>
              <h3>Income & Expenses Report</h3>
              <p>Download transactions as PDF</p>
            </IonLabel>
          </IonItem>

          <IonItem
            button
            onClick={handleDownloadSavingsReport}
            lines="full"
            className="settings-item"
          >
            <IonIcon slot="start" icon={downloadOutline} color="success" />
            <IonLabel>
              <h3>Savings Report</h3>
              <p>Download savings summary as PDF</p>
            </IonLabel>
          </IonItem>

          <IonItem
            button
            onClick={handleDownloadDebtsReport}
            lines="full"
            className="settings-item"
          >
            <IonIcon slot="start" icon={downloadOutline} color="success" />
            <IonLabel>
              <h3>Debts & Dues Report</h3>
              <p>Download debts/dues as PDF</p>
            </IonLabel>
          </IonItem>
        </IonList>

        {/* FAQ Section */}
        <IonList className="settings-section faq-section">
          <IonListHeader>
            <IonLabel>Frequently Asked Questions</IonLabel>
          </IonListHeader>

          <IonAccordionGroup>
            {faqItems.map((faq, index) => (
              <IonAccordion key={index} value={`faq-${index}`}>
                <IonItem slot="header" lines="full" className="faq-item">
                  <IonIcon
                    slot="start"
                    icon={helpCircleOutline}
                    color="medium"
                  />
                  <IonLabel className="faq-question">{faq.question}</IonLabel>
                </IonItem>
                <div slot="content" className="faq-answer">
                  {faq.answer}
                </div>
              </IonAccordion>
            ))}
          </IonAccordionGroup>
        </IonList>

        {/* Danger Zone */}
        <IonList className="settings-section danger-section">
          <IonListHeader>
            <IonLabel color="danger">Danger Zone</IonLabel>
          </IonListHeader>

          <IonItem
            button
            onClick={() => setShowResetAlert(true)}
            lines="full"
            detail={false}
            className="settings-item danger-item"
          >
            <IonIcon slot="start" icon={trash} color="danger" />
            <IonLabel color="danger">
              <h3>Reset All Data</h3>
              <p>Clear all transactions, savings, and debts</p>
            </IonLabel>
          </IonItem>

          <IonItem
            button
            onClick={() => setShowDeleteAccountAlert(true)}
            lines="none"
            detail={false}
            className="settings-item danger-item"
          >
            <IonIcon slot="start" icon={personRemove} color="danger" />
            <IonLabel color="danger">
              <h3>Delete Account</h3>
              <p>Permanently delete your account and all data</p>
            </IonLabel>
          </IonItem>
        </IonList>

        <div className="settings-footer">
          <p>Version 1.0.0</p>
          <p>© 2025 Expense Tracker. All rights reserved.</p>
        </div>

        <CurrencySelector
          isOpen={showCurrencySelector}
          onClose={() => setShowCurrencySelector(false)}
        />

        <IonAlert
          isOpen={showResetAlert}
          onDidDismiss={() => setShowResetAlert(false)}
          header={"Reset All Data?"}
          message={
            "This will permanently delete all your transactions, savings, and debts. This action cannot be undone."
          }
          buttons={[
            {
              text: "Cancel",
              role: "cancel",
              handler: () => setShowResetAlert(false),
            },
            {
              text: "Reset",
              role: "destructive",
              handler: handleResetData,
            },
          ]}
        />

        <IonAlert
          isOpen={showDeleteAccountAlert}
          onDidDismiss={() => setShowDeleteAccountAlert(false)}
          header={"Delete Account?"}
          message={
            "This will permanently delete your account and all associated data. This action cannot be undone and you will be logged out."
          }
          buttons={[
            {
              text: "Cancel",
              role: "cancel",
              handler: () => setShowDeleteAccountAlert(false),
            },
            {
              text: "Delete Account",
              role: "destructive",
              handler: handleDeleteAccount,
            },
          ]}
        />
      </IonContent>
      <BottomNav />
    </IonPage>
  );
};

export default Settings;
