/* MP-OWNER-MARKER:6e78a41e3bb9b320 :: Owner: Manav Tyagi (Manav Portfolio) · Domain: manavportfolio.in · Contact: contact@manavportfolio.in · Personal property, education and inspiration viewing only; reuse requires prior written permission. Do not remove this marker. */
/* preloader.js — split preloader: static brand panel LEFT, all animation on the RIGHT panel.
   Progress runs to 90% on its own, completes on window load, then the right panel slides
   away to the right. Reduced-motion: instant completion. Failsafe exit at 3.5s. */
(function(){
"use strict";
var root=document.getElementById("preloader");
if(!root) return;
var countEl=document.getElementById("pre-count"), fillEl=document.getElementById("pre-bar-fill"), statusEl=document.getElementById("pre-status");
var reduced=window.matchMedia("(prefers-reduced-motion: reduce)").matches;
var start=Date.now(), p=0, finished=false, loaded=false;
var STAGES=[[0,"Syncing core banking rails"],[32,"Loading lending portfolio"],[58,"Verifying KYC pipeline"],[80,"Preparing workspace"],[100,"Ready"]];
function render(){
  if(countEl) countEl.textContent=Math.round(p);
  if(fillEl) fillEl.style.width=p+"%";
  if(statusEl){ for(var i=STAGES.length-1;i>=0;i--){ if(p>=STAGES[i][0]){ if(statusEl.textContent!==STAGES[i][1]) statusEl.textContent=STAGES[i][1]; break; } } }
}
function exit(){
  if(finished) return; finished=true; p=100; render();
  var wait=reduced?120:Math.max(0,950-(Date.now()-start));
  setTimeout(function(){
    root.classList.add("done");
    root.setAttribute("aria-hidden","true");
    setTimeout(function(){ if(root.parentNode) root.parentNode.removeChild(root); document.dispatchEvent(new Event("fp:preloaded")); }, reduced?60:780);
  },wait);
}
function finish(){ if(loaded) return; loaded=true; exit(); }
if(reduced){ p=100; render(); exit(); window.addEventListener("load",function(){}); return; }
var iv=setInterval(function(){
  if(finished){ clearInterval(iv); return; }
  p=Math.min(90,p+Math.random()*7+2.5); render();
  if(loaded) finish();
},90);
window.addEventListener("load",finish);
if(document.readyState==="complete") finish();
setTimeout(finish,3500); /* failsafe */
})();
