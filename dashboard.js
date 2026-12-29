var snapshot
function remember(){
  snapshot={week:structuredClone(week),day}
  $('undo').disabled=false
}
function transfer(source,item,dest){
  if(dest===day && !source) return
  const next=week.map(list=>list.filter(x=>x!==source))
  next[dest].push(item)
  saveWeek(next,dest)
}
function saveWeek(next,dest){
  remember()
  week=next
  persist()
  selectDay(dest)
}
function persist(){
  try{
    localStorage.setItem(key,JSON.stringify(week))
    $('storage').textContent='Saved on this device'
  }catch{ $('storage').textContent='Changes not saved' }
}
function dashboard(){
  const rows=week.map(list=>plan(list))
  const all=rows.flat()
  const duration=all.reduce((n,x)=>n+minutes(x.end)-minutes(x.start),0)
  const walking=rows.reduce((n,list)=>n+list.slice(1).reduce((m,x)=>m+x.walk,0),0)
  const late=all.filter(x=>x.spare<0)
  $('metrics').replaceChildren()
  for(const [caption,value] of [
    ['Class time',Math.floor(duration/60)+'h '+duration%60+'m'],
    ['Walking',walking+' min'],['Delayed',late.length+' / '+all.length],
    ['Max delay',late.reduce((n,x)=>Math.max(n,-x.spare),0)+' min']
  ]){
    const box=node('div',caption)
    box.append(node('strong',value))
    $('metrics').append(box)
  }
  $('grid').replaceChildren()
  $('printout').replaceChildren()
  let drag=null
  rows.forEach((list,i)=>{
    const col=node('section',days[i])
    col.ondragover=e=>{if(drag)e.preventDefault()}
    col.ondrop=e=>{
      e.preventDefault()
      if(drag && drag.i!==i)transfer(drag.item,drag.item,i)
      drag=null
    }
    const paper=node('section','')
    paper.append(node('h2',days[i]))
    const sorted=[...week[i]].sort((a,b)=>minutes(a.start)-minutes(b.start))
    list.forEach((r,j)=>{
      const chip=node('button',r.title)
      chip.append(node('small',r.start+'–'+r.end))
      if(r.spare<0)chip.className='late'
      chip.draggable=true
      chip.ondragstart=e=>{drag={i,item:sorted[j]};e.dataTransfer.setData('text/plain',r.title)}
      chip.ondragend=()=>{drag=null}
      chip.onclick=()=>{selectDay(i);editor(sorted[j])}
      col.append(chip)
      paper.append(node('div',r.start+' – '+r.end+'   '+r.title+' · '+r.place+
        (j?' · walk '+r.walk+' min':'')+(r.spare<0?' · late '+(-r.spare)+' min':'')))
    })
    $('grid').append(col)
    if(list.length)$('printout').append(paper)
  })
  $('fix').disabled=!rows[day].some(r=>r.spare<0)
}
function initDashboard(){
  days.forEach((d,i)=>$('target').add(new Option(d,i)))
  $('undo').onclick=()=>{
    if(!snapshot)return
    week=snapshot.week
    persist()
    selectDay(snapshot.day)
    snapshot=null
    $('undo').disabled=true
    $('notice').textContent='Last schedule change undone.'
  }
  $('fix').onclick=()=>{
    try{
      const result=optimize(items)
      const preview=result.map((x,i)=>x.start===items[i].start?'':x.title+' → '+x.start+'–'+x.end).filter(Boolean)
      if(confirm('Shift flexible classes on '+days[day]+'?\n'+preview.join('\n')))save(result)
    }catch(e){$('notice').textContent=e.message}
  }
  $('export').onclick=()=>window.print()
  function theme(dark){
    document.body.classList.toggle('dark',dark)
    $('theme').textContent=dark?'Light mode':'Dark mode'
  }
  try{theme(localStorage.getItem('slotcheck.theme')==='dark')}catch{}
  $('theme').onclick=()=>{
    const dark=!document.body.classList.contains('dark')
    theme(dark)
    try{localStorage.setItem('slotcheck.theme',dark?'dark':'light')}catch{}
  }
}
