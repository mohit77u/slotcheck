const test = require('node:test')
const assert = require('node:assert/strict')
const check = require('./check')
for (const [end,start,walk,result] of [
  ['10:00','10:05',12,'Short 7 min'],
  ['10:00','10:12',12,'Spare 0 min'],
  ['10:10','10:00',2,'Overlap 10 min'],
  ['09:55','10:10',5,'Spare 10 min']
]) test(result, () => assert.equal(check(end,start,walk),result))
test('invalid time',()=>assert.throws(()=>check('24:00','10:00',2),/Invalid time/))
test('negative walk',()=>assert.throws(()=>check('10:00','10:00',-1),/Invalid walk/))
