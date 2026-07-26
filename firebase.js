/* ===========================
   firebase imports
=========================== */

import {

    initializeApp

} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js";

import {

    getAuth

} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";

import {

    getFirestore

} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";

/* ===========================
   firebase config
=========================== */

const firebaseConfig = {

    apiKey: "AIzaSyAuyAVRlWtJwC8wDijUOLKqiAQhUZZbRmw",

    authDomain: "apocchat.firebaseapp.com",

    projectId: "apocchat",

    storageBucket: "apocchat.firebasestorage.app",

    messagingSenderId: "927086783227",

    appId: "1:927086783227:web:da413297c55becea321e5e",

    measurementId: "G-PGLP6JCMEJ"


};

/* ===========================
   initialize
=========================== */

const app =

initializeApp(

    firebaseConfig

);

/* ===========================
   services
=========================== */

const auth =

getAuth(app);

const db =

getFirestore(app);

/* ===========================
   exports
=========================== */

export {

    app,

    auth,

    db

};