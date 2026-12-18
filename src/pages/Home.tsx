import {
  IonContent,
  IonHeader,
  IonPage,
  IonTitle,
  IonToolbar,
} from '@ionic/react';
import { UMA_ROSTER } from '../data/umas';
import { UmaSprite } from '../components/UmaSprite';
import './Home.css';


const Home: React.FC = () => {
  return (
    <IonPage>
      <IonHeader>
        <IonToolbar>
          <IonTitle>Uma: Pretty Choice</IonTitle>
        </IonToolbar>
      </IonHeader>
      <IonContent fullscreen className="ion-padding">
        <div
          style={{
            display: 'flex',
            gap: '24px',
            justifyContent: 'center',
            alignItems: 'center',
            paddingTop: '40px',
          }}
        >
          {UMA_ROSTER.map((uma) => (
            <div key={uma.id} style={{ textAlign: 'center' }}>
              <UmaSprite uma={uma} state="run" size={120} fps={24} />
              <p>{uma.name}</p>
            </div>
          ))}
        </div>
      </IonContent>
    </IonPage>
  );
};

export default Home;
