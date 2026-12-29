function minutes(value) {
  if (!/^([01]\d|2[0-3]):[0-5]\d$/.test(value)) throw Error("Invalid time")
  return Number(value.slice(0,2))*60 + Number(value.slice(3))
}

function check(end, start, walk) {
  if (!Number.isInteger(walk) || walk < 0) throw Error("Invalid walk")
  const gap = minutes(start) - minutes(end)
  if (gap < 0) return 'Overlap ' + (-gap) + ' min'
  const spare = gap - walk
  return (spare < 0 ? 'Short ' : 'Spare ') + Math.abs(spare) + ' min'
}

if (typeof module !== 'undefined') module.exports = check

function plan(items) {
  let arrival = 0
  return [...items].sort((a,b)=>minutes(a.start)-minutes(b.start)).map((item,i)=>{
    const start = minutes(item.start), end = minutes(item.end)
    if (end <= start) throw Error('End time must be later than start.')
    if (!Number.isInteger(item.walk) || item.walk < 0 || item.walk > 1440)
      throw Error('Enter a walk of 0 to 1440 whole minutes.')
    const spare = i ? start - arrival - item.walk : 0
    const delay = Math.max(0, -spare)
    const overlap = i > 0 && start < arrival
    arrival = end + delay
    return {...item, spare, overlap, earliest:start+delay, finish:arrival}
  })
}
if (typeof module !== 'undefined') module.exports.plan = plan
