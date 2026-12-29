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
