import {test} from 'node:test';
import assert from 'node:assert/strict';
import {screenText} from '../src/screening.js';
const text = Array.from({length:60},(_,i)=>`science${i}`).join(' ');
const source = {_id:'1',title:'Sample',fullText:text};
test('identical manuscript matches at 100%',()=>assert.equal(screenText(text,[source]).internalMatches[0].similarityPercent,100));
test('short manuscript is ineligible',()=>assert.equal(screenText('short',[]).eligible,false));
test('unrelated text does not match',()=>assert.equal(screenText(text,[{...source,fullText:'unrelated'}]).internalMatches.length,0));
test('counts shared manuscript words once and shows original source excerpts', () => {
  const slice = text.split(' ').slice(48).join(' ');
  const report = screenText(text, [{ _id: 'a', abstract: slice }, { _id: 'b', fullText: slice.toUpperCase() }]);
  assert.equal(report.matchedWords, 12);
  assert.equal(report.coveragePercent, 20);
  assert.equal(report.sourceCount, 2);
  assert.equal(report.internalMatches[1].evidence[0].source, slice.toUpperCase());
  assert.equal(report.internalMatches[0].evidence[0].word, 49);
});
test('Tamil combining marks preserve distinct words', () => {
  const words = Array.from({length:45}, (_, i) => 'கால்' + i).join(' ');
  assert.equal(screenText(words, [{_id:1, fullText:words}]).coveragePercent,100);
  assert.equal(screenText(words, [{_id:1, fullText:words.replaceAll('கால்','கல்')}]).coveragePercent,0);
});
