
import { initializeApp, getApps, getApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';

const firebaseConfig = {
  "projectId": "studio-8113201509-60659",
  "appId": "1:163501449359:web:9a70ac8b821ba8004e10fa",
  "apiKey": "AIzaSyCW62XFd6TANo81wf7N4e3-Jppu8E3GAYc",
  "authDomain": "studio-8113201509-60659.firebaseapp.com",
  "measurementId": "",
  "messagingSenderId": "163501449359"
};

// Initialize Firebase
const app = !getApps().length ? initializeApp(firebaseConfig) : getApp();
const auth = getAuth(app);

export { app, auth };
