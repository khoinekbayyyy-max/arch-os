/* Browser logic smoke tests without third-party packages.
   These run against the actual app.js, with a minimal DOM stand-in. */
const fs=require('node:fs');
const vm=require('node:vm');
const assert=require('node:assert/strict');
const {test}=require('node:test');
const catalog=JSON.parse(fs.readFileSync('data/catalog.json','utf8'));
const submitted=JSON.parse(fs.readFileSync('data/submitted-links.json','utf8'));
const socialSources=JSON.parse(fs.readFileSync('data/social-sources.json','utf8'));
const socialFeed=JSON.parse(fs.readFileSync('data/social-discoveries.json','utf8'));
const source=fs.readFileSync('app.js','utf8');
const el=new Map(),handlers=new Map(),memory=new Map();
const element=id=>{
  if (!el.has(id)) el.set(id,{
    id,innerHTML:'',textContent:'',dataset:{},value:'',checked:false,selectionStart:0,
    classList:{toggle(){}},setAttribute(){},focus(){},setSelectionRange(){},
    addEventListener(name,fn){handlers.set(id+':'+name,fn)},
  });
  return el.get(id);
};
const nav=['radar','calendar','sources'].map(view=>({dataset:{view},classList:{toggle(){}},setAttribute(){},addEventListener(name,fn){handlers.set('nav:'+view,fn)}}));
const document={
  getElementById:element,
  querySelectorAll(s){return s==='.nav-tab'?nav:[]},
  body:{append(){}},
};
const fakeFetch=async path=>({ok:true,json:async()=>{
  if(path.includes('catalog.json'))return catalog;
  if(path.includes('social-discoveries.json'))return socialFeed;
  if(path.includes('discoveries.json'))return {items:[]};
  if(path.includes('submitted-links.json'))return submitted;
  if(path.includes('social-sources.json'))return socialSources;
  return {checkedAt:'2026-12-02T17:33:11Z',sourcesChecked:13,ok:7,errors:[{source:'Test'}]};
}});
const storage={getItem:k=>memory.get(k)||null,setItem:(k,v)=>memory.set(k,v)};
const qaSource=source.replace(/\}\(\)\);\s*$/, 'globalThis.__qa={state,renderRadar,renderSources,calendarView,eventEntries,vietnamDay,eligibilityClass,validDeadline,saveContest,filteredCatalog,normalizeSearch,daysLabel};}());');
assert.notEqual(qaSource,source,'QA hooks injected for tests');
const sandbox={document,fetch:fakeFetch,window:{scrollTo(){}},URL,Date,Intl,Blob,localStorage:storage,console,globalThis:null};
sandbox.globalThis=sandbox;
vm.runInNewContext(qaSource,sandbox,{filename:'app.js'});
const ready=new Promise(resolve=>setImmediate(async()=>{for(let i=0;i<30;i++)await Promise.resolve();resolve()}));
test('Reviewed Facebook submission is reconciled with Cao Bang and not pending',async()=>{
  await ready;
  const item=submitted.items.find(x=>x.id==='facebook-share-1Mn76F1TEM');
  assert.ok(item);
  assert.equal(item.verified,false);
  assert.equal(item.status,'content_supplied_reviewed');
  assert.equal(item.deadline,'2027-01-31');
  assert.equal(item.contestId,'cao-bang-public-toilet-2026');
  assert.ok(catalog.items.some(x=>x.id===item.contestId));
  const q=sandbox.__qa;q.state.view='radar';q.state.filter='all';q.renderRadar();
  assert.match(element('app').innerHTML,/THEO BÀI ĐĂNG MỚI/);
  assert.doesNotMatch(element('app').innerHTML,/Bài đăng đang chờ kiểm tra/);
});
test('Facebook Source Radar shows real pages and separates results from new candidates',async()=>{
  await ready;
  const q=sandbox.__qa;q.state.view='radar';q.state.filter='all';q.renderRadar();
  q.state.view='sources';q.renderSources();
  const h=element('app').innerHTML;
  assert.match(h,/FACEBOOK SOURCE RADAR/);
  assert.match(h,/Architectural Innovation Fund/);
  assert.match(h,/VNbamboocompetition/);
  assert.match(h,/kientrucviet/);
  assert.match(h,/Ứng viên mới chờ xác minh · 0/);
  assert.match(h,/NHẬT KÝ PHÂN LOẠI/);
  assert.equal(q.state.socialSources.length,socialSources.sources.length);
  assert.ok(!socialFeed.items.some(x=>x.status==='needs_review'));
  assert.equal(socialFeed.items.find(x=>x.contestId==='bamboo').status,'closed_deadline_passed');
});
test('Radar loads complete catalog, not only dated rows',async()=>{
  await ready;
  sandbox.__qa.state.view='radar';sandbox.__qa.state.filter='all';sandbox.__qa.renderRadar();
  assert.equal(sandbox.__qa.state.catalog.length,catalog.items.length);
  assert.ok(catalog.items.length>=20,'Expected a useful multi-season competition catalog');
  const html=element('app').innerHTML;
  assert.match(html,/ASDA/);
  assert.match(html,/NZ Timber Design Awards/);
  assert.match(html,/Chưa có lịch mới/);
  assert.match(html,/monitor-panel/);
});
test('Eligibility filter shows year-3 options only',async()=>{
  await ready;const s=sandbox.__qa.state;s.filter='year3';sandbox.__qa.renderRadar();
  const h=element('app').innerHTML;
  assert.match(h,/ASDA/);assert.doesNotMatch(h,/NZ Timber Design Awards/);
  s.filter='all';
});
test('Saved competitions are user-owned and persisted locally',async()=>{
  await ready;const q=sandbox.__qa;
  q.saveContest('asda');assert.ok(q.state.saved.includes('asda'));
  assert.match(memory.get('arch_competition_saved'),/asda/);
  q.saveContest('asda');assert.ok(!q.state.saved.includes('asda'));
});
test('Calendar shows separate confirmed and tentative entries',async()=>{
  await ready;const q=sandbox.__qa;
  q.state.view='calendar';q.state.month='2027-01';q.calendarView();
  assert.match(element('app').innerHTML,/cal-chip tentative/);
  assert.match(element('app').innerHTML,/ASDA/);
  assert.match(element('app').innerHTML,/DỰ KIẾN/);
  q.state.month='2027-02';q.calendarView();
  assert.match(element('app').innerHTML,/cal-chip red/);
  assert.match(element('app').innerHTML,/ArchDaily/);
});
test('Cao Bang follows updated January post, not stale November announcement',async()=>{
  await ready;
  const record=catalog.items.find(x=>x.id==='cao-bang-public-toilet-2026');
  assert.ok(record);
  assert.equal(record.deadline.isoUtc,'2027-01-31T10:00:00Z');
  assert.equal(record.deadline.date,'2027-01-31');
  assert.equal(record.verified,false);
  assert.equal(record.deadlineReported,true);
  assert.equal(record.eligibilityClass,'year3_eligible');
  assert.equal(record.supersededAnnouncement.deadline.date,'2026-11-09');
  assert.ok(record.milestoneMonths.some(x=>x.month==='2027-02'&&x.kind==='judging'));
  assert.ok(record.milestoneMonths.some(x=>x.month==='2027-03'&&x.kind==='award'));
  const q=sandbox.__qa;
  q.state.calendarOnlyYear3=true;
  q.state.view='calendar';
  q.state.month='2027-01';q.calendarView();
  const jan=element('app').innerHTML;
  assert.match(jan,/cal-chip red/);
  assert.match(jan,/BÀI ĐĂNG · CHỜ BTC XÁC NHẬN/);
  assert.match(jan,/31\/01\/2027/);
  assert.doesNotMatch(jan,/DỰ KIẾN chấm thi, lựa chọn phương án/);
  q.state.month='2027-02';q.calendarView();
  const feb=element('app').innerHTML;
  assert.match(feb,/milestone-month-panel/);
  assert.match(feb,/15\/02 đến 28\/02\/2027/);
  q.state.month='2027-03';q.calendarView();
  assert.match(element('app').innerHTML,/triển lãm và trao giải/);
  q.state.calendarOnlyYear3=false;
});
test('Calendar month picker jumps directly to November 2027',async()=>{
  await ready;
  const q=sandbox.__qa;
  q.state.view='calendar';q.state.month='2027-01';q.calendarView();
  assert.equal(typeof element('jumpMonth').onchange,'function');
  element('jumpYear').value='2027';
  element('jumpMonth').value='11';
  element('jumpMonth').onchange();
  assert.equal(q.state.month,'2027-11');
  const h=element('app').innerHTML;
  assert.match(h,/Tháng 11 \/ 2027/);
  assert.match(h,/Bamboo Expo/);
  assert.match(h,/cal-chip tentative/);
});
test('Bamboo 2026 deadline has passed and 2027 is tentative',async()=>{
  await ready;
  const b=catalog.items.find(x=>x.id==='bamboo');
  assert.equal(b.verified,false);
  assert.equal(b.eligibilityClass,'year3_eligible');
  assert.equal(b.historicalDeadline.date,'2026-11-30');
  const q=sandbox.__qa;
  q.state.view='calendar';q.state.month='2027-11';q.state.calendarOnlyYear3=true;q.calendarView();
  const html=element('app').innerHTML;
  assert.match(html,/Bamboo Expo/);
  assert.match(html,/cal-chip tentative/);
  q.state.calendarOnlyYear3=false;
});
test('AIF Facebook appears as manual channel and 2027 green date remains unconfirmed',async()=>{
  await ready;
  const p=catalog.items.find(x=>x.id==='psp');
  assert.ok(p);
  assert.equal(p.historicalDeadline.date,'2026-08-20');
  assert.equal(p.verified,false);
  assert.equal(p.eligibilityClass,'year3_eligible');
  const q=sandbox.__qa;
  q.state.view='radar';q.state.filter='all';q.renderRadar();
  q.state.view='sources';q.renderSources();
  const radar=element('app').innerHTML;
  assert.match(radar,/Cuộc thi từ Facebook/);
  assert.match(radar,/https:\/\/www.facebook.com\/ArchitecturalInnovationFund/);
  assert.match(radar,/ĐÃ ĐỌC THỬ QUA FACEBOOK/);
  q.state.view='calendar';q.state.month='2027-08';q.state.calendarOnlyYear3=true;q.calendarView();
  const calendar=element('app').innerHTML;
  assert.match(calendar,/AIF Competition/);
  assert.match(calendar,/cal-chip tentative/);
  assert.match(calendar,/DỰ KIẾN/);
  q.state.calendarOnlyYear3=false;
});
test('Vietnam timezone moves CET deadlines to next day',async()=>{
  await ready;const q=sandbox.__qa;
  assert.equal(q.vietnamDay('2027-01-31T22:59:00Z'),'2027-02-01');
  assert.equal(q.vietnamDay('2027-02-03T22:59:00Z'),'2027-02-04');
});
test('No green forecast on archived contests or second future year',async()=>{
  await ready;const q=sandbox.__qa;
  const projected=q.eventEntries(2027).filter(x=>x.tentative);
  assert.ok(projected.length>=3);
  assert.ok(!projected.some(x=>x.contest.id==='holcim'));
  assert.equal(q.eventEntries(2028).filter(x=>x.tentative).length,0);
});
test('Year-3 calendar view excludes graduation-only entries',async()=>{
  await ready;const q=sandbox.__qa;
  q.state.month='2027-09';q.state.calendarOnlyYear3=true;q.calendarView();
  const html=element('app').innerHTML;
  assert.match(html,/Architecture MasterPrize/);
  assert.doesNotMatch(html,/Tamayouz — International Graduation/);
  q.state.calendarOnlyYear3=false;
});

test('Radar layout has separate list, filter, saved, upcoming and source panels',async()=>{
  await ready;
  const q=sandbox.__qa;q.state.view='radar';q.state.filter='all';q.renderRadar();
  const h=element('app').innerHTML;
  for(const c of ['competition-panel','filter-panel','saved-panel','upcoming-panel','health-panel','contest-summary','contest-deadline'])assert.ok(h.includes(c),c);
  assert.equal((h.match(/id="search"/g)||[]).length,1);
  assert.match(h,/data-filter="saved"/);
  assert.match(h,/Chỉ mốc đã xác minh/);
  q.state.view='calendar';q.calendarView();
  assert.match(element('app').innerHTML,/calendar-shell/);
});

test('Search normalizes Vietnamese diacritics and combines independent filters',async()=>{
  await ready;const q=sandbox.__qa,s=q.state;
  s.filter='all';s.region='vn';s.audience='year3_eligible';s.query='cao bang';
  const found=q.filteredCatalog();
  assert.equal(found[0].id,'cao-bang-public-toilet-2026');
  assert.ok(found.every(x=>x.eligibilityClass==='year3_eligible'&&x.region.startsWith('Việt Nam')));
  assert.equal(q.normalizeSearch('Đồ Án Kiến Trúc'),'do an kien truc');
  s.filter='all';s.region='all';s.audience='all';s.query='';
});
test('Unverified deadlines never get a countdown',async()=>{
  await ready;const q=sandbox.__qa;
  assert.equal(q.daysLabel(catalog.items.find(x=>x.id==='cao-bang-public-toilet-2026')),'');
  assert.equal(q.daysLabel(catalog.items.find(x=>x.id==='asda')),'');
});

test('Calendar grid precedes explanatory content and month milestones',async()=>{
  await ready;const q=sandbox.__qa;q.state.view='calendar';q.state.month='2027-02';q.state.selected=null;q.calendarView();
  const h=element('app').innerHTML;
  assert.ok(h.indexOf('class="cal-grid"')<h.indexOf('calendar-explainer'));
  assert.ok(h.indexOf('class="cal-grid"')<h.indexOf('milestone-month-panel'));
  assert.match(h,/aria-label="01\/02\/2027/);
});

test('Fee status is explicit in radar and calendar agenda',async()=>{
  await ready;const q=sandbox.__qa;
  q.state.view='radar';q.state.filter='all';q.state.region='all';q.state.audience='all';q.state.query='';q.renderRadar();
  const h=element('app').innerHTML;
  assert.match(h,/Lệ phí: Có lệ phí/);
  assert.match(h,/Lệ phí: Miễn phí/);
  assert.match(h,/Lệ phí: Có điều kiện trả phí/);
  assert.match(h,/Lệ phí: Chưa xác minh lệ phí/);
  assert.match(h,/€120 sinh viên/);
  q.state.view='calendar';q.state.month='2027-02';q.state.selected=null;q.state.calendarOnlyYear3=false;q.calendarView();
  const agenda=element('app').innerHTML;
  assert.match(agenda,/Lệ phí: Có lệ phí/);
  assert.match(agenda,/Lệ phí: Miễn phí/);
});

test('Fee filter partitions visible contests and keeps mandatory costs out of free entries',async()=>{
  await ready;
  const q=sandbox.__qa,s=q.state;
  Object.assign(s,{view:'radar',filter:'all',region:'all',audience:'all',fee:'all',query:''});
  q.renderRadar();
  const choose=value=>{
    element('feeFilter').onchange({target:{value}});
    return Array.from(q.filteredCatalog(),x=>x.id);
  };
  const all=choose('all'),free=choose('free'),paid=choose('paid'),unknown=choose('unknown');
  assert.ok(free.includes('if-student-2027'));
  assert.ok(paid.includes('buildner-museum-emotions-9'));
  assert.ok(paid.includes('archdaily-2027')&&paid.includes('teamzero-2026'));
  assert.ok(unknown.includes('asda')&&unknown.includes('zhonglian-cup'));
  assert.deepEqual([...free,...paid,...unknown].sort(),all.sort());
  s.region='jp';s.audience='year3_eligible';s.query='aoyama';
  assert.deepEqual(choose('free'),['adf-design-2027']);
  assert.deepEqual(choose('paid'),[]);
  assert.match(element('contestResults').innerHTML,/Không có cuộc thi phù hợp/);
  element('clearResults').onclick();
  assert.equal(s.fee,'all');
  assert.equal(q.filteredCatalog().length,all.length);
});

test('Country filters retain Asia, native names and independent eligibility',async()=>{
  await ready;
  const q=sandbox.__qa,s=q.state;
  Object.assign(s,{view:'radar',region:'cn',query:'',audience:'all',filter:'all'});
  const find=()=>q.filteredCatalog();
  const ids=()=>Array.from(find(),c=>c.id);
  assert.ok(ids().includes('uia-hyp-cup'));
  assert.ok(find().every(c=>c.country==='cn'));
  s.query='天作奖';
  assert.deepEqual(ids(),['teamzero-2026']);
  s.query='trung quoc';
  assert.ok(ids().includes('sday-shenzhen-7'));
  Object.assign(s,{region:'jp',query:'nhat ban'});
  assert.ok(ids().includes('polus-14'));
  assert.ok(find().every(c=>c.country==='jp'));
  s.audience='year3_eligible';
  assert.ok(ids().includes('nikken-garden-2027'));
  assert.ok(!ids().includes('polus-14'));
  Object.assign(s,{region:'asia',query:'',audience:'all'});
  for(const country of ['cn','jp'])assert.ok(find().some(c=>c.country===country));
  s.region='all';
});

test('Reported deadlines stay separate from official dates and do not get countdowns',async()=>{
  await ready;
  const q=sandbox.__qa,s=q.state;
  Object.assign(s,{region:'cn',filter:'reported',query:'',audience:'all'});
  const reported=q.filteredCatalog();
  assert.ok(reported.some(c=>c.id==='teamzero-2026'));
  for(const c of reported){
    assert.equal(q.validDeadline(c),false);
    assert.equal(q.daysLabel(c),'');
  }
  const events=q.eventEntries(2027);
  assert.ok(events.some(o=>o.contest.id==='ssdc-green-journey-2027'&&o.reported));
  assert.ok(!events.some(o=>o.contest.id==='zhonglian-cup'&&!o.tentative));
  Object.assign(s,{view:'calendar',month:'2027-03',selected:null,calendarOnlyYear3:false,region:'all',filter:'all'});
  q.calendarView();
  const html=element('app').innerHTML;
  assert.match(html,/5\.000 JPY/);
  assert.match(html,/22\/03\/2027/);
  assert.match(html,/31\/03\/2027/);
  assert.match(html,/21:59 giờ Việt Nam/);
  s.month='2027-04';
  q.calendarView();
  assert.match(element('app').innerHTML,/Giờ chốt chưa thống nhất/);
  s.month='2027-07';
  q.calendarView();
  assert.match(element('app').innerHTML,/100 CNY\/bảng/);
});
