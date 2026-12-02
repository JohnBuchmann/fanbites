import * as firestore from '@react-native-firebase/firestore';
import * as messaging from '@react-native-firebase/messaging';

export function getMessagingModule(): typeof messaging {
  return messaging;
}

export function getFirestoreModule(): typeof firestore {
  return firestore;
}
