const $ = id => document.getElementById(id)
const form = document.querySelector('form')
const key = 'slotcheck.day.v1'
const example = [
  {title:'Calculus',place:'East hall',start:'09:00',end:'10:00',walk:0},
  {title:'Physics lab',place:'West wing',start:'10:05',end:'11:00',walk:12},
  {title:'Design studio',place:'Arts block',start:'11:30',end:'12:30',walk:8}
]
let items = [], editing = null
try {
  const saved = JSON.parse(localStorage.getItem(key) ?? '[]')
  plan(saved)
  items = saved
} catch { $('storage').textContent = 'Could not load saved day' }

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
  items.sort((a,b)=>minutes(a.start)-minutes(b.start))
  const rows = plan(items)
  const issues = rows.filter(r=>r.spare<0).length
  $('summary').textContent = rows.length ? rows.length+' classes · '+issues+' with delays' : 'Add a class or try the example'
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
  plan(next)
  items = next
  try {
    localStorage.setItem(key,JSON.stringify(items))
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
  try { save(editing ? items.map(x=>x===editing?item:x) : [...items,item]) }
  catch(err) { $('error').textContent = err.message }
}
$('cancel').onclick = ()=>editor(null)
$('sample').onclick = ()=>{if(!items.length || confirm('Replace this day with example classes?')) save([...example])}
$('clear').onclick = ()=>{if(confirm('Remove all classes?')) save([])}
render()
