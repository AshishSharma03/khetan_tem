'use client';
import {useEffect} from 'react';
import './popup.css';
export type PopupState={tone:'success'|'error'|'confirm';title:string;message:string;field?:HTMLElement;confirmLabel?:string;onConfirm?:()=>void};
// Finds the first invalid field so forms can report it here instead of the browser's validation bubble.
export function formProblem(form:HTMLFormElement):PopupState|null{
 const bad=form.querySelector<HTMLInputElement>('input:invalid,textarea:invalid,select:invalid');if(!bad)return null;
 const label=bad.closest('label')?.firstChild?.textContent?.replace(' *','').trim()||'this field';
 return {tone:'error',title:'Please check '+label,message:bad.validity.valueMissing?'This field is required.':bad.title||bad.validationMessage,field:bad};
}
export default function Popup({popup,onClose}:{popup:PopupState|null;onClose:()=>void}){
 const close=()=>{popup?.field?.focus();onClose()};
 useEffect(()=>{if(!popup)return;const key=(e:KeyboardEvent)=>{if(e.key==='Escape')close()};addEventListener('keydown',key);return()=>removeEventListener('keydown',key)});
 if(!popup)return null;
 return <div className="site-popup" onClick={e=>{if(e.target===e.currentTarget)close()}}><div className={`is-${popup.tone}`} role="alertdialog" aria-modal="true" aria-labelledby="site-popup-title" aria-describedby="site-popup-message"><span aria-hidden="true">{popup.tone==='success'?'✓':'!'}</span><h3 id="site-popup-title">{popup.title}</h3><p id="site-popup-message">{popup.message}</p><div>{popup.onConfirm&&<button type="button" className="site-popup-button is-quiet" onClick={close}>Cancel</button>}<button type="button" className="site-popup-button" autoFocus onClick={()=>{if(popup.onConfirm){popup.onConfirm();onClose()}else close()}}>{popup.confirmLabel||'OK'}</button></div></div></div>;
}
