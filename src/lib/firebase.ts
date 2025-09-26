
import { initializeApp, getApps, getApp, type FirebaseApp } from 'firebase/app';
import { getAuth, type Auth } from 'firebase/auth';

const firebaseConfig = {
  apiKey: "AIzaSyCW62XFd6TANo81wf7N4e3-Jppu8E3GAYc",
  authDomain: "studio-8113201509-60659.firebaseapp.com",
  projectId: "studio-8113201509-60659",
  appId: "1:163501449359:web:9a70ac8b821ba8004e10fa",
  messagingSenderId: "163501449359",
  measurementId: ""
};

// Initialize Firebase
let app: FirebaseApp;
if (!getApps().length) {
  app = initializeApp(firebaseConfig);
} else {
  app = getApp();
}

const auth: Auth = getAuth(app);

export { app, auth };
