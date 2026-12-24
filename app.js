const $ = id => document.getElementById(id);

let playerCount = 4;
let dealer = 0;
let round = 1;
let rollHistory = [];
let current = null;
let locked = false;

function updateCount(){ $('count').textContent = playerCount; }
$('minus').addEventListener('click',()=>{playerCount=Math.max(2,playerCount-1);updateCount();});
$('plus').addEventListener('click',()=>{playerCount=Math.min(20,playerCount+1);updateCount();});

// Weight of the lowest and highest numbers compared with the exact middle.
// Raise it for more extremes, lower it for fewer (1 = every number equal).
const EDGE_WEIGHT = 0.25;

// Chill/Chaos: weight of the least likely end compared with the most likely end.
const LEAN_WEIGHT = 0.15;
let mode = 'normal';

function numberWeight(n, max){
  const position = (n-1)/(max-1); // 0 = lowest, 1 = highest
  if(mode==='chill') return Math.pow(LEAN_WEIGHT, position);
  if(mode==='chaos') return Math.pow(LEAN_WEIGHT, 1-position);
  const middle = (max+1)/2;
  const distance = Math.abs(n-middle)/((max-1)/2); // 0 = middle, 1 = extreme
  return Math.pow(EDGE_WEIGHT, distance*distance); // bell-shaped curve
}

function weightedRoll(){
  const options = [];
  for(let n=1;n<=playerCount;n++){
    if(!rollHistory.includes(n)) options.push({n,weight:numberWeight(n,playerCount)});
  }
  let r = Math.random()*options.reduce((sum,x)=>sum+x.weight,0);
  for(const option of options){r-=option.weight;if(r<=0)return option.n;}
  return options[options.length-1].n;
}

function beginGame(){
  mode=document.querySelector('input[name="mode"]:checked').value;
  dealer=0;round=1;
  $('home').classList.add('hidden');
  $('round').classList.remove('hidden');
  startRound();
}
$('start').addEventListener('click',beginGame);

function startRound(){
  rollHistory=[];current=null;locked=false;
  $('round-number').textContent=`ROUND ${String(round).padStart(2,'0')}`;
  $('dealer').textContent=`DEALER ${dealer+1}`;
  $('player-total').textContent=`${playerCount} PLAYERS, ${mode.toUpperCase()} MODE`;
  $('number').textContent='—';
  $('number-caption').textContent='READY';
  $('rolls-used').textContent='0 / 3';
  $('history').innerHTML='<span class="history-empty">Your rolls will appear here</span>';
  $('roll').disabled=false;$('reroll').disabled=true;$('keep').disabled=true;
  $('roll').classList.remove('hidden');
  $('kept-card').classList.add('hidden');
  $('hint').textContent=`Player ${(dealer+1)%playerCount+1} rolls first. Up to three rolls; rerolled numbers are removed.`;
}

function renderHistory(){
  $('history').innerHTML='';
  rollHistory.forEach((n,i)=>{
    const chip=document.createElement('span');
    chip.className='roll-chip'+(i<rollHistory.length-1?' discarded':' active');
    chip.textContent=`${i+1}: ${n}`;
    $('history').appendChild(chip);
  });
}

function doRoll(){
  if(locked || current!==null || rollHistory.length>=3)return;
  current=weightedRoll();
  rollHistory.push(current);
  $('number').textContent=current;
  $('number-caption').textContent=lastRoll?'FINAL ROLL':'NEW NUMBER';
  $('rolls-used').textContent=`${rollHistory.length} / 3`;
  $('roll').disabled=true;
  const lastRoll=rollHistory.length>=Math.min(3,playerCount);
  $('reroll').disabled=lastRoll;
  $('keep').disabled=false;
  renderHistory();
  $('hint').textContent=lastRoll?'Keep this result to lock it in.':'Keep this result or reroll. Rerolling permanently removes this number.';
}
$('roll').addEventListener('click',doRoll);

function doReroll(){
  if(locked || current===null || rollHistory.length>=3)return;
  // The current result remains in rollHistory, so weightedRoll excludes it.
  current=null;
  $('number').textContent='—';
  $('number-caption').textContent='REROLLING';
  $('roll').disabled=false;
  $('reroll').disabled=true;
  $('keep').disabled=true;
  $('hint').textContent='Previous number removed. Roll again.';
  renderHistory();
}
$('reroll').addEventListener('click',doReroll);

function keepResult(){
  if(current===null || locked)return;
  locked=true;
  $('kept-number').textContent=current;
  $('kept-card').classList.remove('hidden');
  $('roll').disabled=true;$('reroll').disabled=true;$('keep').disabled=true;
  $('hint').textContent='Number locked. Set out the glasses and let everyone choose in person.';
}
$('keep').addEventListener('click',keepResult);

$('next').addEventListener('click',()=>{
  dealer=(dealer+1)%playerCount;
  round++;
  startRound();
});
$('reset').addEventListener('click',()=>{
  if(!confirm('Reset the game?'))return;
  $('round').classList.add('hidden');
  $('home').classList.remove('hidden');
  dealer=0;round=1;rollHistory=[];current=null;locked=false;
});
