import { initializeApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";

const firebaseConfig = {
  projectId: "flourishing-map-2-14d72", 
};

const app = initializeApp(firebaseConfig);
export const db = getFirestore(app);