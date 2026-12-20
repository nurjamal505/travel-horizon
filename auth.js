(function(){
"use strict";
const $=s=>document.querySelector(s);
const dialog=$("#authDialog"), form=$("#authForm"), msg=$("#authMessage");
if(!dialog||!form)return;
let mode="login",auth=null;
function message(text,type=""){msg.textContent=text;msg.className=type}
function configured(){const c=window.TH_FIREBASE_CONFIG||{};return c.apiKey&&c.projectId&&c.appId&&!String(c.apiKey).startsWith("PASTE_")&&!String(c.projectId).startsWith("PASTE_")&&!String(c.appId).startsWith("PASTE_")}
function setMode(next){mode=next;$("#authTabLogin").classList.toggle("active",mode==="login");$("#authTabSignup").classList.toggle("active",mode==="signup");$("#authNameWrap").hidden=mode!=="signup";form.elements.name.required=mode==="signup";form.elements.password.autocomplete=mode==="signup"?"new-password":"current-password";$("#authSubmit").textContent=mode==="signup"?"Создать аккаунт":"Войти";$("#authForgot").hidden=mode==="signup";message("")}
function showUser(user){$("#authSignedOut").hidden=!!user;$("#authSignedIn").hidden=!user;if(user){$("#authUserName").textContent=user.displayName||"Путешественник";$("#authUserEmail").textContent=user.email||"";$("#authVerified").textContent=user.emailVerified?"Email подтверждён":"Подтвердите email по ссылке, отправленной на почту."}$("#authOpen").textContent=user?(user.displayName||"Мой аккаунт"):"Войти / Регистрация"}
function friendly(e){const map={"auth/email-already-in-use":"Этот email уже зарегистрирован.","auth/invalid-email":"Проверьте адрес электронной почты.","auth/weak-password":"Пароль должен содержать не менее 8 символов.","auth/invalid-credential":"Неверный email или пароль.","auth/user-not-found":"Аккаунт с таким email не найден.","auth/wrong-password":"Неверный email или пароль.","auth/too-many-requests":"Слишком много попыток. Попробуйте позже.","auth/popup-closed-by-user":"Окно Google было закрыто.","auth/unauthorized-domain":"Домен сайта не добавлен в Firebase Authorized domains."};return map[e.code]||e.message||"Не удалось выполнить вход."}
function open(){if(!dialog.open)dialog.showModal();message("")}
$("#authOpen").addEventListener("click",open);$("#authClose").addEventListener("click",()=>dialog.close());dialog.addEventListener("click",e=>{if(e.target===dialog)dialog.close()});
$("#authTabLogin").addEventListener("click",()=>setMode("login"));$("#authTabSignup").addEventListener("click",()=>setMode("signup"));
setMode("login");
if(!configured()){$("#authSubmit").disabled=true;$("#authGoogle").disabled=true;message("Регистрация пока не подключена: владелец сайта должен добавить настройки Firebase и включить Email/Password и Google в Firebase Console.","error")}
else{
 try{if(!firebase.apps.length)firebase.initializeApp(window.TH_FIREBASE_CONFIG);auth=firebase.auth();auth.useDeviceLanguage();auth.setPersistence(firebase.auth.Auth.Persistence.LOCAL);auth.onAuthStateChanged(showUser)}
 catch(e){message("Ошибка инициализации авторизации: "+friendly(e),"error")}
}
form.addEventListener("submit",async e=>{e.preventDefault();if(!auth)return;const b=$("#authSubmit");b.disabled=true;message("Обрабатываю запрос…");
 const email=form.elements.email.value.trim(),password=form.elements.password.value;
 try{
  if(mode==="signup"){const name=form.elements.name.value.trim();if(name.length<2)throw new Error("Введите имя (не менее 2 символов).");const cred=await auth.createUserWithEmailAndPassword(email,password);await cred.user.updateProfile({displayName:name});await cred.user.sendEmailVerification();message("Аккаунт создан. Проверьте почту и подтвердите email.","success")}
  else{const cred=await auth.signInWithEmailAndPassword(email,password);if(!cred.user.emailVerified){await cred.user.sendEmailVerification();await auth.signOut();throw new Error("Подтвердите email по ссылке из письма. Мы отправили письмо повторно.")}message("Вы вошли в аккаунт.","success")}
 }catch(err){message(friendly(err),"error")}finally{b.disabled=false}
});
$("#authGoogle").addEventListener("click",async()=>{if(!auth)return;const b=$("#authGoogle");b.disabled=true;message("Открываю Google…");try{const provider=new firebase.auth.GoogleAuthProvider();provider.setCustomParameters({prompt:"select_account"});await auth.signInWithPopup(provider);message("Вход через Google выполнен.","success")}catch(err){if(err.code==="auth/popup-blocked"){try{await auth.signInWithRedirect(new firebase.auth.GoogleAuthProvider());return}catch(e){err=e}}message(friendly(err),"error")}finally{b.disabled=false}});
$("#authForgot").addEventListener("click",async()=>{if(!auth)return;const email=form.elements.email.value.trim();if(!email){message("Сначала введите email в поле выше.","error");form.elements.email.focus();return}try{await auth.sendPasswordResetEmail(email);message("Ссылка для сброса пароля отправлена на email.","success")}catch(e){message(friendly(e),"error")}});
$("#authLogout").addEventListener("click",async()=>{try{await auth.signOut();message("Вы вышли из аккаунта.","success")}catch(e){message(friendly(e),"error")}});
})();
