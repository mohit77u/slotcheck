const $ = id => document.getElementById(id)
const form = document.querySelector('form')
const key = 'slotcheck.week.v1'
const example = [
  {title:'Calculus',place:'East hall',start:'09:00',end:'10:00',walk:0},
  {title:'Physics lab',place:'West wing',start:'10:05',end:'11:00',walk:12},
  {title:'Design studio',place:'Arts block',start:'11:30',end:'12:30',walk:8}
]
let day = 0, week = days.map(()=>[]), editing = null
try {
  const saved = JSON.parse(localStorage.getItem(key) ?? 'null')
  const data = saved ?? [JSON.parse(localStorage.getItem('slotcheck.day.v1') ?? '[]'), ...week.slice(1)]
  if(data.length !== 7) throw Error()
  data.forEach(d=>plan(d))
  week = data
  if(!saved && week[0].length) $('notice').textContent = 'Previous single-day schedule shown on Monday.'
} catch { $('storage').textContent = 'Could not load saved week' }
let items = week[day]

function selectDay(i) {
  day = i
  items = week[i]
  editor(null)
  render()
}
function calendar(){
  let count=0, late=0
  $('week').replaceChildren()
  week.forEach((list,i)=>{
    const n = plan(list).filter(r=>r.spare<0).length
    count+=list.length
    late+=n
    const btn=node('button',days[i])
    btn.setAttribute('aria-pressed',String(i===day))
    const track=node('i',''), bar=node('em','')
    bar.style.width=(list.length ? 100*n/list.length : 0)+'%'
    track.append(bar)
    btn.append(node('b',list.length),track,node('small',n?n+' late':list.length?'Clear':'—'))
    btn.onclick=()=>selectDay(i)
    $('week').append(btn)
  })
  $('report').textContent=count+' classes this week · '+late+' delayed · Orange shows the share delayed each day.'
}

function time(n) {
  return [Math.floor(n/60),n%60].map(v=>String(v).padStart(2,'0')).join(':')
}
function node(tag,text) {
  const el = document.createElement(tag)
  el.textContent = text
  return el
}
function editor(item) {
  editing = item
  form.reset()
  $("target").value=day
  $('error').textContent = ''
  $('cancel').hidden = !item
  form.querySelector('h2').textContent = item ? 'Edit class' : 'Add a class'
  form.querySelector('[type=submit]').textContent = item ? 'Save changes' : 'Add class'
  if(item) {
    for(const field of form.querySelectorAll('input')) field.value = item[field.name]
    form.elements.namedItem('title').focus()
  }
}
function render() {
  calendar()
  dashboard()
  items.sort((a,b)=>minutes(a.start)-minutes(b.start))
  const rows = plan(items)
  const issues = rows.filter(r=>r.spare<0).length
  $('summary').textContent = days[day]+' · '+(rows.length ? rows.length+' scheduled · '+issues+' delayed' : 'Add a class or try the example')
  $('cards').replaceChildren()
  rows.forEach((r,i)=>{
    const card = node('article',''), info = node('div',r.start+' – '+r.end)
    info.append(node('strong',r.title),node('small',r.place))
    let message = i ? r.walk+' min walk · '+r.spare+' min spare' : 'First class'
    if(r.spare<0) {
      card.className = 'late'
      message = (r.overlap?'Time conflict':'Walk too long')+' · '+(-r.spare)+' min late · '
      message += r.finish>=1440 ? 'Cannot fit today' : 'Try '+time(r.earliest)+' – '+time(r.finish)
    }
    info.append(node('span',message))
    card.append(info)
    for(const label of ['Edit','Remove']) {
      const btn = node('button',label)
      btn.onclick = ()=>label==='Edit' ? editor(items[i]) : save(items.filter((_,j)=>j!==i))
      card.append(btn)
    }
    $('cards').append(card)
  })
}
function save(next) {
  remember()
  plan(next)
  items = week[day] = next
  try {
    localStorage.setItem(key,JSON.stringify(week))
    $('storage').textContent = 'Saved on this device'
  } catch { $('storage').textContent = 'Changes not saved' }
  editor(null)
  render()
}
form.onsubmit = e=>{
  e.preventDefault()
  const item = Object.fromEntries(new FormData(form))
  item.title = item.title.trim()
  item.walk = Number(item.walk)
  if(!item.title) return $('error').textContent = 'Enter a class name.'
  const dest=Number($('target').value)
  if(dest!==day){
    try { plan([item]) } catch(err){ $('error').textContent=err.message; return }
    transfer(editing,item,dest)
    return
  }
  try { save(editing ? items.map(x=>x===editing?item:x) : [...items,item]) }
  catch(err) { $('error').textContent = err.message }
}
$('cancel').onclick = ()=>editor(null)
$('sample').onclick = ()=>{if(!items.length || confirm('Replace this day with example classes?')) save([...example])}
$('clear').onclick = ()=>{if(confirm('Remove classes for '+days[day]+'?')) save([])}
render()

$('importBtn').onclick=()=>$('csv').click()
$('csv').onchange=async e=>{
  const file=e.target.files[0]
  if(!file) return
  e.target.value=''
  try {
    if(file.size>250000) throw Error('Max CSV size is 250 KB.')
    const incoming=parseWeek(await file.text())
    const size=incoming.flat().length
    if(!confirm('Replace the entire week with '+size+' classes?')) return
    remember()
    localStorage.setItem(key,JSON.stringify(incoming))
    week=incoming
    $('storage').textContent='Saved on this device'
    $('notice').textContent='Imported '+size+' classes.'
    selectDay(week.findIndex(d=>d.length))
  } catch(err){ $('notice').textContent='Import failed. '+err.message }
}

initDashboard()
