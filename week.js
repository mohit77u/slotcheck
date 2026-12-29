const days = ['Mon','Tue','Wed','Thu','Fri','Sat','Sun']
const validateDay = typeof require === 'function' ? require('./check').plan : plan

function parseWeek(text) {
  // One record per line. Quoted fields can contain commas and escaped quotes.
  const [header,...lines] = text.trim().split(/\r?\n/)
  if (header !== 'day,title,place,start,end,walk') throw Error('Use the exact header from the sample CSV.')
  const week = days.map(()=>[])
  if (!lines.length || lines.length > 500) throw Error('Import 1 to 500 rows.')
  lines.forEach((line,i)=>{
    const fail = msg=>{throw Error('Row '+(i+2)+': '+msg)}
    const fields = []
    const field = /(?:"((?:[^"]|"")*)"|([^",]*)),/y
    const row = line+','
    while(field.lastIndex < row.length) {
      const m = field.exec(row)
      if (!m) fail('Check quotes and commas.')
      fields.push((m[1] ?? m[2]).replaceAll('""','"').trim())
    }
    const [day,title,place,start,end,walk] = fields
    if(fields.length!==6 || !days.includes(day)) fail('Use six fields and a day from Mon to Sun.')
    if(!title || title.length>60 || place.length>60) fail('Check name and location (60 characters max).')
    if(!/^\d+$/.test(walk)) fail('Walk must be whole minutes.')
    const item = {title,place,start,end,walk:Number(walk)}
    try { validateDay([item]) } catch(e) { fail(e.message) }
    week[days.indexOf(day)].push(item)
  })
  return week
}
if(typeof module !== 'undefined') module.exports = parseWeek

// Keep the original sequence, even if moving a class past its successor.
function optimize(list) {
  const clock = n => [Math.floor(n/60),n%60].map(v=>String(v).padStart(2,'0')).join(':')
  return validateDay(list).map(({title,place,walk,earliest,finish})=>{
    if(finish>=1440) throw Error('This day cannot fit before midnight. Move a class to another day.')
    return {title,place,walk,start:clock(earliest),end:clock(finish)}
  })
}
if(typeof module !== 'undefined') module.exports.optimize = optimize
