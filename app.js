(()=>{
"use strict";
const $=id=>document.getElementById(id), boardEl=$("board"), pad=$("numberPad");
$("undoBtn")?.remove();
let solution=[], puzzle=[], values=[], notes=[], selected=-1, noteMode=false;
let mistakes=0, seconds=0, history=[], timerId=null;
let countedMistakes=new Set();
const clues={easy:38,medium:32,hard:27,expert:23};
const shuffle=a=>{for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
function candidates(g,r,c){const used=new Set();for(let i=0;i<9;i++){used.add(g[r*9+i]);used.add(g[i*9+c])}const br=Math.floor(r/3)*3,bc=Math.floor(c/3)*3;for(let y=0;y<3;y++)for(let x=0;x<3;x++)used.add(g[(br+y)*9+bc+x]);return [1,2,3,4,5,6,7,8,9].filter(n=>!used.has(n))}
function solve(g,random=false){let best=-1,opts=null;for(let i=0;i<81;i++)if(!g[i]){const c=candidates(g,Math.floor(i/9),i%9);if(!opts||c.length<opts.length){best=i;opts=c;if(c.length<=1)break}}if(best<0)return true;if(!opts.length)return false;if(random)shuffle(opts);for(const n of opts){g[best]=n;if(solve(g,random))return true;g[best]=0}return false}
function countSolutions(g,limit=2){let best=-1,opts=null;for(let i=0;i<81;i++)if(!g[i]){const c=candidates(g,Math.floor(i/9),i%9);if(!opts||c.length<opts.length){best=i;opts=c;if(c.length<=1)break}}if(best<0)return 1;if(!opts.length)return 0;let count=0;for(const n of opts){g[best]=n;count+=countSolutions(g,limit-count);g[best]=0;if(count>=limit)return count}return count}
function fmt(s){return String(Math.floor(s/60)).padStart(2,"0")+":"+String(s%60).padStart(2,"0")}
function finishGame(){
 clearInterval(timerId);
 let feedback="";
 if(mistakes===0){
  feedback="Perfect! Try the next difficulty level.";
 }else if(mistakes<=2){
  feedback="Excellent accuracy! Keep challenging yourself.";
 }else if(mistakes<=5){
  feedback="Good job! Check rows and columns carefully next time.";
 }else{
  feedback="Well done! Take more time to scan each 3x3 box.";
 }
 $("status").textContent="🏆 COMPLETED! Time: "+fmt(seconds)+" | Mistakes: "+mistakes+" | "+feedback;
 persist();
}
function startTimer(){clearInterval(timerId);timerId=setInterval(()=>{seconds++;$("timer").textContent=fmt(seconds);persist()},1000)}
function generate(){
 const full=Array(81).fill(0);solve(full,true);solution=full.slice();const target=clues[$("difficulty").value];puzzle=full.slice();
 for(const i of shuffle([...Array(81).keys()])){if(puzzle.filter(Boolean).length<=target)break;const old=puzzle[i];puzzle[i]=0;if(countSolutions(puzzle.slice())!==1)puzzle[i]=old}
 values=puzzle.slice();notes=Array.from({length:81},()=>new Set());selected=-1;mistakes=0;countedMistakes=new Set();seconds=0;noteMode=false;
 $("levelLabel").textContent=$("difficulty").selectedOptions[0].text;$("timer").textContent="00:00";$("mistakes").textContent="0";$("notesBtn").setAttribute("aria-pressed","false");$("status").textContent="Select a cell, then choose a number.";startTimer();render();persist();
}
function render(){
 boardEl.innerHTML="";
 for(let i=0;i<81;i++){
  const b=document.createElement("button");b.className="cell";b.type="button";
  b.setAttribute("aria-label",`Row ${Math.floor(i/9)+1}, column ${i%9+1}, ${values[i]||"empty"}`);
  if(puzzle[i])b.classList.add("given");if(i===selected)b.classList.add("selected");
  if(selected>=0){const r=Math.floor(selected/9),c=selected%9;if(Math.floor(i/9)===r||i%9===c||(Math.floor(i/27)===Math.floor(selected/27)&&Math.floor(i%9/3)===Math.floor(selected%9/3)))b.classList.add("related");if(values[selected]&&values[i]===values[selected])b.classList.add("same")}
  if(values[i]){b.textContent=values[i];if(!puzzle[i]&&values[i]!==solution[i])b.classList.add("error")}
  else if(notes[i].size){const n=document.createElement("span");n.className="notes";for(let k=1;k<=9;k++){const s=document.createElement("span");s.textContent=notes[i].has(k)?k:"";n.append(s)}b.append(n)}
  b.addEventListener("click",()=>{selected=selected===i?-1:i;render()});boardEl.append(b)
 }
 pad.innerHTML="";for(let n=1;n<=9;n++){const b=document.createElement("button");b.className="key";b.textContent=n;b.disabled=values.filter(v=>v===n).length>=9;b.addEventListener("click",()=>enter(n));pad.append(b)}
}
function persist(){try{localStorage.setItem("obsidian-sudoku-save",JSON.stringify({puzzle,values,notes:notes.map(s=>[...s]),solution,seconds,mistakes,difficulty:$("difficulty").value,selected,noteMode,countedMistakes:[...countedMistakes]}))}catch(e){}}
function restore(){
 try{
  const d=JSON.parse(localStorage.getItem("obsidian-sudoku-save"));
  if(!d||![d.puzzle,d.values,d.notes,d.solution].every(a=>Array.isArray(a)&&a.length===81))return false;
  puzzle=d.puzzle;values=d.values;solution=d.solution;notes=d.notes.map(a=>new Set(a));
  seconds=d.seconds||0;mistakes=d.mistakes||0;selected=d.selected??-1;noteMode=!!d.noteMode;
  countedMistakes=new Set(d.countedMistakes||[]);
  $("difficulty").value=d.difficulty;$("levelLabel").textContent=$("difficulty").selectedOptions[0].text;
  $("timer").textContent=fmt(seconds);$("mistakes").textContent=String(mistakes);
  $("notesBtn").setAttribute("aria-pressed",String(noteMode));
  $("status").textContent="Game restored.";render();
  if(values.every((v,i)=>v===solution[i]))finishGame();else startTimer();
  return true;
 }catch(e){return false}
}
function enter(n){
 if(selected<0){$("status").textContent="Choose a cell first.";return}
 if(puzzle[selected])return;
 if(!noteMode&&values[selected]===n)return;

 if(noteMode){
  notes[selected].has(n)?notes[selected].delete(n):notes[selected].add(n);
 }else{
  values[selected]=n;
  notes[selected].clear();
  if(n!==solution[selected]){
   const mistakeKey=selected+":"+n;
   if(!countedMistakes.has(mistakeKey)){
    countedMistakes.add(mistakeKey);
    mistakes++;
   }
   $("mistakes").textContent=String(mistakes);
   $("status").textContent="That number doesn't fit. Check its row, column and box.";
  }else{
   $("status").textContent="Good move.";
  }
 }
 render();
 persist();
 if(!noteMode&&values.every((v,i)=>v===solution[i]))finishGame();
}
function erase(){if(selected<0||puzzle[selected])return;values[selected]=0;notes[selected].clear();render();persist()}
function hint(){if(selected<0){$("status").textContent="Choose a cell first.";return}if(puzzle[selected]){$("status").textContent="That is a starting number.";return}values[selected]=solution[selected];notes[selected].clear();$("status").textContent="Hint filled in.";render();persist();if(values.every((v,i)=>v===solution[i]))finishGame()}
$("newGame").onclick=generate;$("difficulty").onchange=generate;
let lastNotesTap=0;
$("notesBtn").onclick=()=>{
 const now=Date.now();
 if(lastNotesTap&&now-lastNotesTap<350){
  lastNotesTap=0;notes.forEach(n=>n.clear());$("status").textContent="All notes cleared.";render();persist();return;
 }
 lastNotesTap=now;noteMode=!noteMode;$("notesBtn").setAttribute("aria-pressed",String(noteMode));$("status").textContent=noteMode?"Notes mode on. Double-tap to clear all notes.":"Notes mode off. Double-tap to clear all notes.";persist();
};
$("eraseBtn").onclick=erase;$("hintBtn").onclick=hint;
$("resetBtn").onclick=()=>{values=puzzle.slice();notes=Array.from({length:81},()=>new Set());mistakes=0;seconds=0;history=[];countedMistakes=new Set();$("mistakes").textContent="0";$("timer").textContent="00:00";$("status").textContent="Puzzle restarted.";startTimer();render();persist()};
$("checkBtn").onclick=()=>{$("status").textContent=values.some((v,i)=>v&&v!==solution[i])?"Some filled numbers need checking.":values.every(Boolean)?"All cells are filled correctly!":"So far, all filled numbers are correct."};
document.addEventListener("keydown",e=>{if(e.key>="1"&&e.key<="9")enter(+e.key);if(e.key==="Backspace"||e.key==="Delete")erase();if(e.key==="ArrowRight"&&selected<80){selected++;render()}if(e.key==="ArrowLeft"&&selected>0){selected--;render()}});
if("serviceWorker" in navigator && location.protocol!=="file:"){window.addEventListener("load",()=>navigator.serviceWorker.register("./sw.js").catch(()=>{}))}
// Lock the page and size the board once per viewport change.
const style=document.createElement("style");
style.textContent=`
html,body{height:100%;height:100dvh;min-height:0;overflow:hidden!important;overscroll-behavior:none;touch-action:none}
body{position:fixed;inset:0;width:100%;margin:0}
#board{width:var(--fit-board,100%)!important;height:auto!important;aspect-ratio:1;max-width:100%;margin-inline:auto;grid-template-rows:repeat(9,minmax(0,1fr));touch-action:none}
#numberPad{max-width:100%}
button{touch-action:none}
#status{overflow:hidden;max-height:2.8em}
`;
document.head.append(style);
let fitFrame;
function fitBoard(){
 cancelAnimationFrame(fitFrame);
 boardEl.style.removeProperty("--fit-board");
 fitFrame=requestAnimationFrame(()=>{
  const bottomButtons=[$("checkBtn"),$("resetBtn")].filter(Boolean);
  if(!bottomButtons.length)return;
  const board=boardEl.getBoundingClientRect();
  const bottom=Math.max(...bottomButtons.map(b=>b.getBoundingClientRect().bottom));
  const viewport=document.documentElement.clientHeight;
  const extra=Math.max(0,bottom-viewport+8);
  if(extra>0){
   boardEl.style.setProperty("--fit-board",Math.max(120,Math.floor(board.width-extra))+"px");
  }
 });
}
window.addEventListener("resize",fitBoard);
window.addEventListener("load",fitBoard);
fitBoard();
window.addEventListener("pagehide",persist);
if(!restore())generate();
})();