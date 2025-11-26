import React, { useState, useContext } from 'react';
import { IonModal, IonHeader, IonToolbar, IonTitle, IonContent, IonList, IonItem, IonLabel, IonSearchbar, IonButtons, IonButton, IonIcon } from '@ionic/react';
import { checkmark } from 'ionicons/icons';
import { CurrencyContext } from '../context/CurrencyContext';
import { CURRENCIES, Currency } from '../utils/currencyFormatter';
import './CurrencySelector.css';

interface CurrencySelectorProps {
  isOpen: boolean;
  onClose: () => void;
}

const CurrencySelector: React.FC<CurrencySelectorProps> = ({ isOpen, onClose }) => {
  const { selectedCurrency, setSelectedCurrency } = useContext(CurrencyContext);
  const [searchText, setSearchText] = useState('');

  const filteredCurrencies = CURRENCIES.filter(
    (currency) =>
      currency.code.toLowerCase().includes(searchText.toLowerCase()) ||
      currency.name.toLowerCase().includes(searchText.toLowerCase())
  );

  const handleSelect = (currencyCode: string) => {
    setSelectedCurrency(currencyCode);
    onClose();
  };

  return (
    <IonModal isOpen={isOpen} onDidDismiss={onClose}>
      <IonHeader>
        <IonToolbar>
          <IonTitle>Select Currency</IonTitle>
          <IonButtons slot="end">
            <IonButton onClick={onClose}>Close</IonButton>
          </IonButtons>
        </IonToolbar>
        <IonToolbar>
          <IonSearchbar
            value={searchText}
            onIonInput={(e) => setSearchText(e.detail.value || '')}
            placeholder="Search currency..."
          />
        </IonToolbar>
      </IonHeader>
      <IonContent>
        <IonList>
          {filteredCurrencies.map((currency: Currency) => (
            <IonItem
              key={currency.code}
              button
              onClick={() => handleSelect(currency.code)}
              detail={false}
            >
              <div className="currency-item">
                <div className="currency-info">
                  <div className="currency-symbol">{currency.symbol}</div>
                  <div className="currency-details">
                    <div className="currency-code">{currency.code}</div>
                    <div className="currency-name">{currency.name}</div>
                  </div>
                </div>
                {selectedCurrency === currency.code && (
                  <IonIcon icon={checkmark} color="primary" />
                )}
              </div>
            </IonItem>
          ))}
        </IonList>
      </IonContent>
    </IonModal>
  );
};

export default CurrencySelector;
