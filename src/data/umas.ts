import { UmaCharacter } from '../types/uma';



export const UMA_ROSTER: UmaCharacter[] = [
  {
    id: 'gold-ship',
    name: 'Gold Ship',
    color: '#e74c3c',
    secondaryColor: '#f39c12',
    style: 'end',
    sprite: {
      folder: 'GoldShip',
      frameWidth: 350,
      frameHeight: 350,
      columns: 10,
      frames: {
        idle: 340,
        run: 18,
        runIdle: 138,
        win: 25,
        lose: 25,
      },
    },
  },
  
  {
    id: 'mambo',
    name: 'Matikanetannhauser',
    color: '#3498db',
    secondaryColor: '#f1c40f',
    style: 'late',
    sprite: {
      folder: 'Mambo',
      frameWidth: 300,
      frameHeight: 300,
      columns: 10,
      frames: {
        idle: 340,
        run: 18,
        runIdle: 60,
        win: 55,
        lose: 60,
      },
    },
  },
];
