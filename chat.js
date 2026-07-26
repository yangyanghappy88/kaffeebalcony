/* ===========================
   firebase
=========================== */

import {

    auth,
    db

} from "./firebase.js";

import {

    onAuthStateChanged,
    signOut

} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";

import {

    doc,
    getDoc,
    updateDoc,
    collection,
    addDoc,
    serverTimestamp,
    query,
    orderBy,
    onSnapshot

} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";

/* ===========================
   current user
=========================== */

let currentUser = null;

let currentUserData = null;

let currentGroup = "general";

/* ===========================
   elements
=========================== */

const loadingScreen =
document.getElementById("loadingScreen");

const messageInput =
document.getElementById("messageInput");

const sendButton =
document.getElementById("sendButton");

const messages =
document.getElementById("messages");

const memberList =
document.getElementById("memberList");

const typingIndicator =
document.getElementById("typingIndicator");

const selfUsername =
document.getElementById("selfUsername");

const selfAvatar =
document.getElementById("selfAvatar");

const profileUsername =
document.getElementById("profileUsername");

const profileAvatar =
document.getElementById("profileAvatar");

const profileID =
document.getElementById("profileID");

const usernameDisplay =
document.getElementById("usernameDisplay");

const providerDisplay =
document.getElementById("providerDisplay");

/* templates */

const messageTemplate =
document.getElementById("messageTemplate");

const memberTemplate =
document.getElementById("memberTemplate");

/* ===========================
   helpers
=========================== */

function firstLetter(text){

    if(!text) return "?";

    return text.charAt(0).toUpperCase();

}

function hideLoading(){

    if(!loadingScreen) return;

    loadingScreen.style.display = "none";

}

function showLoading(){

    if(!loadingScreen) return;

    loadingScreen.style.display = "flex";

}

function scrollBottom(){

    messages.scrollTop =
    messages.scrollHeight;

}

function formatTime(timestamp){

    if(!timestamp){

        return "";

    }

    const date =
    timestamp.toDate();

    return date.toLocaleTimeString([],{

        hour:"numeric",
        minute:"2-digit"

    });

}

/* ===========================
   ui
=========================== */

function loadProfile(){

    selfUsername.textContent =
    currentUserData.username;

    selfAvatar.textContent =
    firstLetter(currentUserData.username);

    profileUsername.textContent =
    currentUserData.username;

    profileAvatar.textContent =
    firstLetter(currentUserData.username);

    profileID.textContent =
    currentUser.uid;

    usernameDisplay.value =
    currentUserData.username;

    providerDisplay.value =
    currentUserData.provider;

}

/* ===========================
   auth
=========================== */

onAuthStateChanged(

    auth,

    async(user)=>{

        if(!user){

            window.location.href =
            "index.html";

            return;

        }

        currentUser = user;

        const userRef =
        doc(db,"users",user.uid);

        const snap =
        await getDoc(userRef);

        if(!snap.exists()){

            alert(
                "User data was not found."
            );

            return;

        }

        currentUserData =
        snap.data();

        loadProfile();

        hideLoading();

        loadMessages();

        loadMembers();

    }

);

/* ===========================
   messages
=========================== */

let unsubscribeMessages = null;

/* render message */

function renderMessage(messageData){

    const clone =
    messageTemplate.content
    .cloneNode(true);

    const avatar =
    clone.querySelector(
        ".message-avatar"
    );

    const status =
    clone.querySelector(
        ".avatar-status"
    );

    const username =
    clone.querySelector(
        ".message-user"
    );

    const time =
    clone.querySelector(
        ".message-time"
    );

    const text =
    clone.querySelector(
        ".message-text"
    );

    avatar.textContent =
    firstLetter(
        messageData.username
    );

    username.textContent =
    messageData.username;

    text.textContent =
    messageData.text;

    time.textContent =
    formatTime(
        messageData.timestamp
    );

    status.classList.remove(
        "online",
        "offline"
    );

    if(messageData.online){

        status.classList.add(
            "online"
        );

    }else{

        status.classList.add(
            "offline"
        );

    }

    messages.appendChild(
        clone
    );

}

/* clear messages */

function clearMessages(){

    const oldMessages =
    messages.querySelectorAll(
        ".message"
    );

    oldMessages.forEach(

        item => item.remove()

    );

}

/* load messages */

function loadMessages(){

    if(unsubscribeMessages){

        unsubscribeMessages();

    }

    clearMessages();

    const messagesRef =
    collection(

        db,
        "groups",
        currentGroup,
        "messages"

    );

    const messagesQuery =
    query(

        messagesRef,
        orderBy(
            "timestamp",
            "asc"
        )

    );

    unsubscribeMessages =
    onSnapshot(

        messagesQuery,

        snapshot=>{

            clearMessages();

            snapshot.forEach(

                docSnapshot=>{

                    renderMessage(

                        docSnapshot.data()

                    );

                }

            );

            scrollBottom();

        }

    );

}

/* send message */

async function sendMessage(){

    const text =
    messageInput.value.trim();

    if(!text){

        return;

    }

    if(text.length > 2000){

        alert(
            "Message too long."
        );

        return;

    }

    try{

        const messagesRef =
        collection(

            db,
            "groups",
            currentGroup,
            "messages"

        );

        await addDoc(

            messagesRef,

            {

                senderUID:
                currentUser.uid,

                username:
                currentUserData.username,

                text:

                text,

                online:true,

                timestamp:
                serverTimestamp()

            }

        );

        messageInput.value = "";

    }

    catch(error){

        console.error(
            error
        );

    }

}

/* ===========================
   send listeners
=========================== */

sendButton?.addEventListener(

    "click",

    sendMessage

);

messageInput?.addEventListener(

    "keydown",

    event=>{

        if(

            event.key === "Enter"

        ){

            event.preventDefault();

            sendMessage();

        }

    }

);

/* ===========================
   members
=========================== */

import{

    setDoc,
    deleteDoc

}from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";

let unsubscribeMembers = null;

/* clear members */

function clearMembers(){

    const members =

    memberList.querySelectorAll(

        ".member.dynamic"

    );

    members.forEach(

        member=>member.remove()

    );

}

/* render member */

function renderMember(uid,data){

    if(uid===currentUser.uid){

        return;

    }

    const clone=

    memberTemplate.content

    .cloneNode(true);

    const card=

    clone.querySelector(".member");

    card.classList.add("dynamic");

    const avatar=

    clone.querySelector(".member-avatar");

    const username=

    clone.querySelector(".member-name");

    const rank=

    clone.querySelector(".member-rank");

    const status=

    clone.querySelector(".avatar-status");

    avatar.textContent=

    firstLetter(data.username);

    username.textContent=

    data.username;

    rank.textContent="Student";

    status.classList.remove(

        "online",

        "offline"

    );

    if(data.online){

        status.classList.add(

            "online"

        );

    }

    else{

        status.classList.add(

            "offline"

        );

    }

    memberList.appendChild(

        clone

    );

}

/* realtime members */

function loadMembers(){

    if(unsubscribeMembers){

        unsubscribeMembers();

    }

    clearMembers();

    unsubscribeMembers=

    onSnapshot(

        collection(db,"users"),

        snapshot=>{

            clearMembers();

            snapshot.forEach(docSnap=>{

                renderMember(

                    docSnap.id,

                    docSnap.data()

                );

            });

        }

    );

}

/* ===========================
   presence
=========================== */

async function setPresence(

    online

){

    if(!currentUser){

        return;

    }

    try{

        await updateDoc(

            doc(

                db,

                "users",

                currentUser.uid

            ),

            {

                online:online,

                lastSeen:

                serverTimestamp()

            }

        );

    }

    catch(error){

        console.error(error);

    }

}

/* user connected */

window.addEventListener(

    "load",

    ()=>{

        setPresence(true);

    }

);

/* tab closes */

window.addEventListener(

    "beforeunload",

    ()=>{

        setPresence(false);

    }

);

/* page hidden */

document.addEventListener(

    "visibilitychange",

    ()=>{

        if(document.hidden){

            setPresence(false);

        }

        else{

            setPresence(true);

        }

    }

);

/* ===========================
   logout
=========================== */

const logoutButton=

document.getElementById(

    "logoutButton"

);

logoutButton?.addEventListener(

    "click",

    async()=>{

        await setPresence(false);

        await signOut(auth);

        window.location.href=

        "index.html";

    }

);

/* ===========================
   settings
=========================== */

const settingsModal=

document.getElementById(

    "settingsModal"

);

const settingsButton=

document.getElementById(

    "settingsButton"

);

const closeSettings=

document.getElementById(

    "closeSettings"

);

settingsButton?.addEventListener(

    "click",

    ()=>{

        settingsModal.classList.add(

            "active"

        );

    }

);

closeSettings?.addEventListener(

    "click",

    ()=>{

        settingsModal.classList.remove(

            "active"

        );

    }

);

/* ===========================
   profile
=========================== */

const profileModal=

document.getElementById(

    "profileModal"

);

const closeProfile=

document.getElementById(

    "closeProfile"

);

selfAvatar?.addEventListener(

    "click",

    ()=>{

        profileModal.classList.add(

            "active"

        );

    }

);

closeProfile?.addEventListener(

    "click",

    ()=>{

        profileModal.classList.remove(

            "active"

        );

    }

);

/* ===========================
   groups
=========================== */

import {

    getDocs

} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";

const groupList =
document.getElementById("groupList");

const groupModal =
document.getElementById("groupModal");

const groupName =
document.getElementById("groupName");

const confirmGroup =
document.getElementById("confirmGroup");

const cancelGroup =
document.getElementById("cancelGroup");

const createGroupButton =
document.getElementById("createGroupButton");

const newGroup =
document.getElementById("newGroup");

let unsubscribeGroups = null;

/* ===========================
   helpers
=========================== */

function closeGroupModal(){

    groupModal.classList.remove(
        "active"
    );

    groupName.value = "";

}

function openGroupModal(){

    groupModal.classList.add(
        "active"
    );

    groupName.focus();

}

/* ===========================
   create group
=========================== */

async function createGroup(){

    const name =
    groupName.value.trim();

    if(!name){

        alert(
            "Please enter a group name."
        );

        return;

    }

    try{

        const groupRef =
        await addDoc(

            collection(db,"groups"),

            {

                name:name,

                owner:
                currentUser.uid,

                createdAt:
                serverTimestamp()

            }

        );

        /* creator joins */

        await setDoc(

            doc(

                db,

                "groups",

                groupRef.id,

                "members",

                currentUser.uid

            ),

            {

                joinedAt:
                serverTimestamp()

            }

        );

        closeGroupModal();

    }

    catch(error){

        console.error(error);

    }

}

/* ===========================
   render group
=========================== */

function renderGroup(id,data){

    const item =
    document.createElement("div");

    item.className =

    "channel";

    if(id===currentGroup){

        item.classList.add(
            "active"
        );

    }

    item.innerHTML =

    `
    <div class="channel-icon">

    #

    </div>

    ${data.name}
    `;

    item.addEventListener(

        "click",

        ()=>{

            switchGroup(id);

        }

    );

    groupList.appendChild(item);

}

/* ===========================
   load groups
=========================== */

function loadGroups(){

    if(unsubscribeGroups){

        unsubscribeGroups();

    }

    unsubscribeGroups =

    onSnapshot(

        collection(db,"groups"),

        snapshot=>{

            groupList.innerHTML = "";

            snapshot.forEach(

                group=>{

                    renderGroup(

                        group.id,

                        group.data()

                    );

                }

            );

        }

    );

}

/* ===========================
   switch group
=========================== */

function switchGroup(groupID){

    currentGroup = groupID;

    loadGroups();

    loadMessages();

    loadMembers();

}

/* ===========================
   listeners
=========================== */

confirmGroup?.addEventListener(

    "click",

    createGroup

);

cancelGroup?.addEventListener(

    "click",

    closeGroupModal

);

createGroupButton?.addEventListener(

    "click",

    openGroupModal

);

newGroup?.addEventListener(

    "click",

    openGroupModal

);

groupName?.addEventListener(

    "keydown",

    event=>{

        if(event.key==="Enter"){

            event.preventDefault();

            createGroup();

        }

    }

);

/* ===========================
   startup
=========================== */

loadGroups();

/* ===========================
   typing
=========================== */

import{

    writeBatch

}from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";

let typingTimeout=null;

function typingRef(){

    return doc(

        db,

        "groups",

        currentGroup,

        "typing",

        currentUser.uid

    );

}

async function setTyping(state){

    if(!currentUser){

        return;

    }

    try{

        if(state){

            await setDoc(

                typingRef(),

                {

                    username:currentUserData.username,

                    timestamp:serverTimestamp()

                }

            );

        }

        else{

            await deleteDoc(

                typingRef()

            );

        }

    }

    catch(error){

        console.error(error);

    }

}

function watchTyping(){

    onSnapshot(

        collection(

            db,

            "groups",

            currentGroup,

            "typing"

        ),

        snapshot=>{

            const names=[];

            snapshot.forEach(docSnap=>{

                if(docSnap.id!==currentUser.uid){

                    names.push(

                        docSnap.data().username

                    );

                }

            });

            if(names.length===0){

                typingIndicator.textContent="";

                return;

            }

            if(names.length===1){

                typingIndicator.textContent=

                `${names[0]} is typing...`;

                return;

            }

            typingIndicator.textContent=

            `${names.length} students are typing...`;

        }

    );

}

messageInput?.addEventListener(

    "input",

    ()=>{

        setTyping(true);

        clearTimeout(

            typingTimeout

        );

        typingTimeout=

        setTimeout(

            ()=>{

                setTyping(false);

            },

            2000

        );

    }

);

/* ===========================
   modal closing
=========================== */

document.querySelectorAll(

    ".modal"

).forEach(modal=>{

    modal.addEventListener(

        "click",

        event=>{

            if(

                event.target===modal

            ){

                modal.classList.remove(

                    "active"

                );

            }

        }

    );

});

/* ===========================
   escape key
=========================== */

document.addEventListener(

    "keydown",

    event=>{

        if(event.key==="Escape"){

            document

            .querySelectorAll(

                ".modal"

            )

            .forEach(

                modal=>{

                    modal.classList.remove(

                        "active"

                    );

                }

            );

        }

    }

);

/* ===========================
   group cleanup
=========================== */

async function leaveTyping(){

    try{

        await deleteDoc(

            typingRef()

        );

    }

    catch(error){

        console.error(error);

    }

}

window.addEventListener(

    "beforeunload",

    leaveTyping

);

/* ===========================
   initialization
=========================== */

async function initializeChat(){

    showLoading();

    loadGroups();

    loadMessages();

    loadMembers();

    watchTyping();

    hideLoading();

}

initializeChat();

/* ===========================
   cleanup
=========================== */

function cleanup(){

    if(unsubscribeGroups){

        unsubscribeGroups();

    }

    if(unsubscribeMessages){

        unsubscribeMessages();

    }

    if(unsubscribeMembers){

        unsubscribeMembers();

    }

    leaveTyping();

}

window.addEventListener(

    "unload",

    cleanup

);