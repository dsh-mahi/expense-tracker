import React from 'react';
import { IonIcon } from '@ionic/react';
import { home, wallet, cashOutline } from 'ionicons/icons';
import { useHistory, useLocation } from 'react-router-dom';
import './BottomNav.css';

const BottomNav: React.FC = () => {
  const history = useHistory();
  const location = useLocation();

  const isActive = (path: string) => location.pathname === path;

  return (
    <div className="bottom-nav">
      <button
        className={`nav-button ${isActive('/home') ? 'active' : ''}`}
        onClick={() => history.push('/home')}
      >
        <IonIcon icon={home} />
        <span>Home</span>
      </button>
      <button
        className={`nav-button ${isActive('/savings') ? 'active' : ''}`}
        onClick={() => history.push('/savings')}
      >
        <IonIcon icon={wallet} />
        <span>Savings</span>
      </button>
      <button
        className={`nav-button ${isActive('/debts-dues') ? 'active' : ''}`}
        onClick={() => history.push('/debts-dues')}
      >
        <IonIcon icon={cashOutline} />
        <span>Debts & Dues</span>
      </button>
    </div>
  );
};

export default BottomNav;
