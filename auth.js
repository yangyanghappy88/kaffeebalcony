/* ===========================
   imports
=========================== */

import {

    auth,
    db

} from "./firebase.js";

import{

    GoogleAuthProvider,
    signInWithPopup,
    createUserWithEmailAndPassword,
    signInWithEmailAndPassword,
    onAuthStateChanged,
    signOut

}from "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";

import{

    doc,
    getDoc,
    setDoc,
    getDocs,
    collection,
    query,
    where,
    serverTimestamp

}from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";

/* ===========================
   provider
=========================== */

const googleProvider=

new GoogleAuthProvider();

/* ===========================
   elements
=========================== */

const googleLogin=

document.getElementById(

    "googleLogin"

);

const loginForm=

document.getElementById(

    "loginForm"

);

const signupForm=

document.getElementById(

    "signupForm"

);

/* ===========================
   username
=========================== */

const characters=

"ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789";

function randomUsername(){

    let username="";

    for(

        let i=0;

        i<8;

        i++

    ){

        username+=

        characters.charAt(

            Math.floor(

                Math.random()

                *

                characters.length

            )

        );

    }

    return username;

}

/* ===========================
   unique username
=========================== */

async function generateUsername(){

    while(true){

        const username=

        randomUsername();

        const usernameQuery=

        query(

            collection(

                db,

                "users"

            ),

            where(

                "usernameLower",

                "==",

                username.toLowerCase()

            )

        );

        const results=

        await getDocs(

            usernameQuery

        );

        if(results.empty){

            return username;

        }

    }

}

/* ===========================
   user document
=========================== */

async function createUserDocument(

    user,

    providerName

){

    const userRef=

    doc(

        db,

        "users",

        user.uid

    );

    const existing=

    await getDoc(

        userRef

    );

    if(

        existing.exists()

    ){

        return existing.data();

    }

    const username=

    await generateUsername();

    const userData={

        uid:user.uid,

        email:user.email,

        username:username,

        usernameLower:

        username.toLowerCase(),

        provider:

        providerName,

        role:"student",

        online:true,

        createdAt:

        serverTimestamp(),

        lastSeen:

        serverTimestamp()

    };

    await setDoc(

        userRef,

        userData

    );

    return userData;

}

/* ===========================
   redirect
=========================== */

function goToChat(){

    window.location.href=

    "chat.html";

}

/* ===========================
   errors
=========================== */

function authError(error){

    switch(error.code){

        case "auth/email-already-in-use":
            return "That email is already registered.";

        case "auth/invalid-email":
            return "Please enter a valid email address.";

        case "auth/user-not-found":
            return "No account was found with that email.";

        case "auth/wrong-password":
        case "auth/invalid-credential":
            return "Incorrect email or password.";

        case "auth/weak-password":
            return "Password must be at least 6 characters.";

        case "auth/popup-closed-by-user":
            return "Google sign-in was cancelled.";

        case "auth/network-request-failed":
            return "Network error. Please try again.";

        default:
            console.error(error);
            return "Something went wrong.";
    }

}

/* ===========================
   google sign in
=========================== */

googleLogin?.addEventListener(

    "click",

    async()=>{

        try{

            const result=

            await signInWithPopup(

                auth,

                googleProvider

            );

            await createUserDocument(

                result.user,

                "google"

            );

            goToChat();

        }

        catch(error){

            alert(

                authError(error)

            );

        }

    }

);

/* ===========================
   email sign up
=========================== */

signupForm?.addEventListener(

    "submit",

    async(event)=>{

        event.preventDefault();

        const email=

        document

        .getElementById(

            "signupEmail"

        )

        .value

        .trim();

        const password=

        document

        .getElementById(

            "signupPassword"

        )

        .value;

        const confirm=

        document

        .getElementById(

            "confirmPassword"

        )

        .value;

        if(password!==confirm){

            alert(

                "Passwords do not match."

            );

            return;

        }

        try{

            const result=

            await createUserWithEmailAndPassword(

                auth,

                email,

                password

            );

            await createUserDocument(

                result.user,

                "password"

            );

            goToChat();

        }

        catch(error){

            alert(

                authError(error)

            );

        }

    }

);

/* ===========================
   email login
=========================== */

loginForm?.addEventListener(

    "submit",

    async(event)=>{

        event.preventDefault();

        const email=

        document

        .getElementById(

            "loginEmail"

        )

        .value

        .trim();

        const password=

        document

        .getElementById(

            "loginPassword"

        )

        .value;

        try{

            await signInWithEmailAndPassword(

                auth,

                email,

                password

            );

            goToChat();

        }

        catch(error){

            alert(

                authError(error)

            );

        }

    }

);

/* ===========================
   session
=========================== */

onAuthStateChanged(

    auth,

    async(user)=>{

        const page=

        window.location.pathname

        .split("/")

        .pop()

        .toLowerCase();

        if(user){

            try{

                const userRef=

                doc(

                    db,

                    "users",

                    user.uid

                );

                await setDoc(

                    userRef,

                    {

                        online:true,

                        lastSeen:

                        serverTimestamp()

                    },

                    {

                        merge:true

                    }

                );

            }

            catch(error){

                console.error(error);

            }

            if(

                page==="index.html" ||

                page==="signup.html" ||

                page===""

            ){

                goToChat();

            }

        }

        else{

            if(

                page==="chat.html"

            ){

                window.location.href=

                "index.html";

            }

        }

    }

);

/* ===========================
   logout
=========================== */

export async function logout(){

    try{

        if(auth.currentUser){

            await setDoc(

                doc(

                    db,

                    "users",

                    auth.currentUser.uid

                ),

                {

                    online:false,

                    lastSeen:

                    serverTimestamp()

                },

                {

                    merge:true

                }

            );

        }

        await signOut(auth);

    }

    catch(error){

        console.error(error);

    }

}

/* ===========================
   disconnect
=========================== */

window.addEventListener(

    "beforeunload",

    async()=>{

        if(auth.currentUser){

            try{

                await setDoc(

                    doc(

                        db,

                        "users",

                        auth.currentUser.uid

                    ),

                    {

                        online:false,

                        lastSeen:

                        serverTimestamp()

                    },

                    {

                        merge:true

                    }

                );

            }

            catch(error){

                console.error(error);

            }

        }

    }

);

/* ===========================
   startup
=========================== */

(function(){

    console.log(

        "ANHS - COTE Authentication Ready"

    );

})();