/* ARCH Competition — two-module static UI. Source metadata only; no invented deadlines. */
(function () {
  'use strict';
  var app=document.getElementById('app'),metrics=document.getElementById('metrics');
  var state={view:'radar',filter:'all',region:'all',audience:'all',fee:'all',query:'',month:null,selected:null,catalog:[],discoveries:[],userSubmissions:[],socialSources:[],socialFindings:[],socialCheckedAt:null,intelligence:null,status:null,catalogDate:null,calendarOnlyYear3:false,saved:[],cacheUsed:false,cacheSavedAt:null};
  var VIETNAM='Asia/Ho_Chi_Minh';
  var countries={cn:'Trung Quốc',jp:'Nhật Bản'};
  var feeOptions={all:'Tất cả',free:'Không có phí',paid:'Có phí',unknown:'Chưa xác minh'};
  if(window.location){
    var params=new URL(window.location.href).searchParams;
    var initialCountry=params.get('country'),initialFee=params.get('fee');
    if(Object.prototype.hasOwnProperty.call(countries,initialCountry))state.region=initialCountry;
    if(Object.prototype.hasOwnProperty.call(feeOptions,initialFee))state.fee=initialFee;
  }
  function syncFilterLink(){
    if(!window.history||!window.location||!/^https?:$/.test(window.location.protocol))return;
    var url=new URL(window.location.href);
    if(state.fee==='all')url.searchParams.delete('fee');else url.searchParams.set('fee',state.fee);
    if(countries[state.region])url.searchParams.set('country',state.region);else url.searchParams.delete('country');
    window.history.replaceState(window.history.state,'',url);
  }
  try { state.saved=JSON.parse(localStorage.getItem('arch_competition_saved')||'[]');if(!Array.isArray(state.saved))state.saved=[]; } catch(_){state.saved=[];}
  function saveContest(id){var idx=state.saved.indexOf(id);if(idx>=0)state.saved.splice(idx,1);else state.saved.push(id);try{localStorage.setItem('arch_competition_saved',JSON.stringify(state.saved));}catch(_){}if(state.view==='radar'){if(state.filter==='saved')updateResults();else syncBookmarks();}else if(state.view==='calendar')calendarView();}
  function isSaved(id){return state.saved.includes(id)}
  function normalizeSearch(s){return String(s||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLocaleLowerCase('vi-VN').replace(/đ/g,'d').trim()}
  function regionGroup(x){return /^Việt Nam/.test(x.region||'')?'vn':x.region==='Châu Á'?'asia':'international'}
  function regionLabel(x){return countries[x.country]||x.region||''}
  function searchText(x){
    return normalizeSearch([x.name,x.nativeName,x.theme,x.region,regionLabel(x),x.eligibilityBasis,x.type].join(' '));
  }
  function activeCatalog(){return state.catalog.filter(function(x){return !x.hiddenFromCompetitions&&!x.archived})}
  function filteredCatalog(){
    var q=normalizeSearch(state.query);
    var filters={all:function(){return true},year3:function(x){return x.eligibilityClass==='year3_eligible'},official:function(x){return validDeadline(x)&&current(x)},reported:reportedDeadline,tentative:function(x){return !hasDatedDeadline(x)},ineligible:function(x){return x.eligibilityClass==='not_year3'},saved:function(x){return isSaved(x.id)}};
    return activeCatalog().filter(filters[state.filter]||filters.all).filter(function(x){
      var inRegion=state.region==='all'||state.region===regionGroup(x)||state.region===x.country;
      var audience=x.eligibilityClass==='year3_eligible'||x.eligibilityClass==='not_year3'?x.eligibilityClass:'unknown';
      if(!inRegion||(state.audience!=='all'&&state.audience!==audience))return false;
      if(!matchesFee(x))return false;
      if(!q)return true;
      var haystack=searchText(x);
      return q.split(/\s+/).every(function(term){return haystack.includes(term)});
    }).sort(function(a,b){
      function rank(x){return validDeadline(x)&&current(x)?0:reportedDeadline(x)&&current(x)?1:!hasDatedDeadline(x)?2:3}
      if(q){function relevance(x){return normalizeSearch(x.name).includes(q)?0:normalizeSearch(regionLabel(x)).includes(q)?1:searchText(x).includes(q)?2:3}var relevanceDiff=relevance(a)-relevance(b);if(relevanceDiff)return relevanceDiff;}
      var d=rank(a)-rank(b);if(d)return d;
      if(hasDatedDeadline(a)&&hasDatedDeadline(b))return deadline(a)-deadline(b);
      return a.name.localeCompare(b.name,'vi');
    });
  }
  function syncBookmarks(){
    document.querySelectorAll('[data-save]').forEach(function(b){var on=isSaved(b.dataset.save);b.setAttribute('aria-pressed',String(on));b.setAttribute('aria-label',on?'Bỏ lưu cuộc thi':'Lưu cuộc thi');b.title=on?'Bỏ lưu':'Lưu';});
    var n=document.getElementById('savedCount');if(n)n.textContent=state.saved.length+' mục';
  }
  function daysLabel(x){
    if(!validDeadline(x)||!current(x))return '';
    var days=Math.round((Date.parse(dateInVietnam(x)+'T00:00:00Z')-Date.parse(nowVN()+'T00:00:00Z'))/86400000);
    return days===0?'Hôm nay':days>0?'Còn '+days+' ngày':'';
  }
  function dateInfo(x){
    if(validDeadline(x))return {tone:'official',label:current(x)?'Ngày đã xác minh':'Đã qua hạn',date:dateText(dateInVietnam(x)),detail:deadlineDisplay(x)};
    if(reportedDeadline(x))return {tone:'reported',label:'THEO BÀI ĐĂNG MỚI · CHỜ BTC',date:dateText(dateInVietnam(x)),detail:deadlineDisplay(x)};
    if(x.historicalDeadline)return {tone:'tentative',label:'Dự kiến · mùa trước',date:'Tháng '+monthText(x),detail:'Chưa công bố mùa mới. Mốc tham khảo từ mùa trước: '+dateText(x.historicalDeadline.date)};
    return {tone:'pending',label:'Chưa công bố',date:(x.watchMonths||[]).length?'Tháng '+monthText(x):'Chưa rõ',detail:'Chưa có hạn nộp chính thức'};
  }
  function bookmark(x){return '<button type="button" class="bookmark" data-save="'+e(x.id)+'" aria-pressed="'+isSaved(x.id)+'" aria-label="'+(isSaved(x.id)?'Bỏ lưu cuộc thi':'Lưu cuộc thi')+'" title="'+(isSaved(x.id)?'Bỏ lưu':'Lưu')+'"><svg aria-hidden="true" viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"><path d="M6 4h12v16l-6-4-6 4z"/></svg></button>'}
  function extraSources(x){
    var links=[
      ['organizerUrl','Trang ban tổ chức'],['announcementUrl','Thông báo trên WeChat'],
      ['alternateRules','Thể lệ bổ sung'],['feeSource','Nguồn tra cứu phí'],
      ['previousFeeSource','Phí mùa cũ'],['previousSchedule','Lịch mùa trước'],['resultSource','Kết quả mùa trước']
    ];
    return links.filter(function(pair){return x[pair[0]]&&link(x[pair[0]])!=='#'}).map(function(pair){
      return '<p><a target="_blank" rel="noopener noreferrer" href="'+e(link(x[pair[0]]))+'">'+e(pair[1])+' ↗</a></p>';
    }).join('');
  }
  function openDetails(id){
    var x=state.catalog.find(function(c){return c.id===id});if(!x)return;
    var d=dateInfo(x),panel=document.getElementById('contestDialog'),content=document.getElementById('detailContent');
    if(!panel||!content)return;
    var registration=(x.milestones||[]).find(function(m){return m.kind==='registration'&&m.date});
    content.innerHTML='<p class="detail-overline">'+e(regionLabel(x))+' · '+e(x.type||'Cuộc thi')+'</p><h2 id="detailTitle">'+e(x.name)+'</h2>'+
    (x.nativeName?'<p class="small">'+e(x.nativeName)+'</p>':'')+
    '<div class="detail-labels"><span class="status '+eligibilityClass(x)+'">'+eligibilityLabel(x)+'</span><span class="date-status '+d.tone+'">'+e(d.label)+'</span></div><dl class="detail-data">'+
    (registration?'<dt>Hạn đăng ký</dt><dd>'+e(datedText(registration))+'</dd>':'')+
    '<dt>'+e(hasDatedDeadline(x)?deadlineKind(x):'Thời hạn')+'</dt><dd>'+e(d.detail)+'</dd><dt>Đối tượng</dt><dd>'+e(x.eligibility||x.eligibilityBasis||'Chưa rõ')+'</dd><dt>Chủ đề</dt><dd>'+e(x.theme||'Chưa rõ')+'</dd><dt>Lệ phí</dt><dd>'+e(x.fee||feeLabel(x))+'</dd></dl>'+
    (x.dateConflict?'<p class="dispute">Thông báo cũ và bài đăng mới có deadline khác nhau. Kiểm tra với BTC.</p>':'')+
    ((x.milestoneMonths||[]).length?'<p class="stage-note">Giai đoạn tiếp theo: '+e(x.milestoneMonths.map(function(m){return m.month+' · '+m.label}).join('; '))+'</p>':'')+
    (x.notes?'<p class="small">'+e(x.notes)+'</p>':'')+'<div class="detail-actions"><a class="primary-link" href="'+e(link(x.source))+'" target="_blank" rel="noopener noreferrer">'+(reportedDeadline(x)?'Mở bài đăng gốc':'Mở nguồn gốc')+' ↗</a>'+(x.registrationUrl?'<a class="primary-link" href="'+e(link(x.registrationUrl))+'" target="_blank" rel="noopener noreferrer">Đăng ký ↗</a>':'')+bookmark(x)+'</div>'+
    (x.eligibilitySource&&x.eligibilitySource!==x.source?'<p><a href="'+e(link(x.eligibilitySource))+'" target="_blank" rel="noopener noreferrer">Thể lệ đối tượng ↗</a></p>':'')+
    (x.historicalDeadline&&x.historicalDeadline.source?'<p><a href="'+e(link(x.historicalDeadline.source))+'" target="_blank" rel="noopener noreferrer">Nguồn mùa trước ↗</a></p>':'')+
    extraSources(x);
    content.querySelectorAll('[data-save]').forEach(function(btn){btn.onclick=function(){saveContest(btn.dataset.save);syncBookmarks()}});
    if(!panel.open)panel.showModal();
  }
  function updateResults(){
    var target=document.getElementById('contestResults'),count=document.getElementById('resultCount');
    var show=filteredCatalog();
    if(!target)return;
    target.innerHTML=resultsMarkup(show);
    if(count)count.textContent=show.length+' / '+activeCatalog().length+' cuộc thi';
    updateFilterSummary();
    document.getElementById('upcomingResults').innerHTML=upcomingMarkup(show);
    wireResults();
    syncBookmarks();
  }
  function resultsMarkup(show){return show.length?'<div class="list-head"><span>Cuộc thi</span><span>Thời hạn (giờ VN)</span><span></span></div><div class="contest-list">'+show.map(contestCard).join('')+'</div>':'<div class="empty"><strong>Không có cuộc thi phù hợp</strong><p>Thử đổi từ khóa hoặc bỏ bớt bộ lọc.</p><button type="button" class="secondary-action" id="clearResults">Xóa bộ lọc</button></div>'}
  function wireResults(){
    document.querySelectorAll('#contestResults [data-save]').forEach(function(b){b.onclick=function(){saveContest(b.dataset.save)}});
    document.querySelectorAll('[data-detail]').forEach(function(b){b.onclick=function(){openDetails(b.dataset.detail)}});
    var clear=document.getElementById('clearResults');if(clear)clear.onclick=resetFilters;
  }
  function resetFilters(){state.filter='all';state.region='all';state.audience='all';state.fee='all';state.query='';syncFilterLink();renderRadar()}


  function e(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]});}
  function link(url){try{var x=new URL(url);return x.protocol==='https:'?x.href:'#'}catch(_){return '#'}}
  function pad(x){return String(x).padStart(2,'0')}
  function nowVN(){return vietnamDay(new Date().toISOString())}
  function vietnamDay(utc){if(!utc)return '';var d=new Date(utc);if(isNaN(d))return '';var f=new Intl.DateTimeFormat('en-GB',{timeZone:VIETNAM,year:'numeric',month:'2-digit',day:'2-digit'});var p={};f.formatToParts(d).forEach(function(v){p[v.type]=v.value});return p.year+'-'+p.month+'-'+p.day}
  function vietnamTime(utc){if(!utc)return 'Chưa công bố';var d=new Date(utc);return isNaN(d)?'Chưa công bố':new Intl.DateTimeFormat('vi-VN',{timeZone:VIETNAM,day:'2-digit',month:'2-digit',year:'numeric',hour:'2-digit',minute:'2-digit',hourCycle:'h23'}).format(d)}
  function dateText(day){if(!day)return 'Chưa công bố';var a=day.split('-');return a[2]+'/'+a[1]+'/'+a[0]}
  function deadline(x){return x.deadline&&x.deadline.isoUtc?new Date(x.deadline.isoUtc):x.deadline&&x.deadline.date?new Date(x.deadline.date+'T12:00:00Z'):null}
  function validDeadline(x){var d=deadline(x);return x.verified===true&&x.deadline&&/^\d{4}-\d{2}-\d{2}$/.test(x.deadline.date||'')&&d&&!isNaN(d.getTime())}
  function reportedDeadline(x){var d=deadline(x);return x.deadlineReported===true&&x.verified!==true&&x.deadline&&/^\d{4}-\d{2}-\d{2}$/.test(x.deadline.date||'')&&d&&!isNaN(d.getTime())}
  function hasDatedDeadline(x){return validDeadline(x)||reportedDeadline(x)}
  function current(x){if(!hasDatedDeadline(x))return false;return x.deadline.isoUtc?new Date(x.deadline.isoUtc).getTime()>Date.now():x.deadline.date>=nowVN()}
  function byDeadline(a,b){return deadline(a)-deadline(b)}
  function verified(){return state.catalog.filter(hasDatedDeadline).sort(byDeadline)}
  function upcoming(){return verified().filter(current)}
  function remaining(x){var d=deadline(x);if(!d)return '';var days=Math.ceil((d.getTime()-Date.now())/86400000);return days>0?'Còn khoảng '+days+' ngày':'Đã qua hạn'}
  function eligibilityClass(x){return x.eligibilityClass==='year3_eligible'?'red':x.eligibilityClass==='not_year3'?'blue':'gray'}
  function eligibilityLabel(x){return x.eligibilityClass==='year3_eligible'?'PHÙ HỢP NĂM 3':x.eligibilityClass==='not_year3'?'KHÔNG DÀNH CHO NĂM 3':'CẦN KIỂM TRA ĐIỀU KIỆN'}
  function dateInVietnam(x){return x.deadline&&x.deadline.isoUtc?vietnamDay(x.deadline.isoUtc):(x.deadline&&x.deadline.date)||''}
  function datedText(d){
    if(d.isoUtc)return vietnamTime(d.isoUtc);
    return dateText(d.date)+' · '+(d.clockNote||'chưa rõ giờ');
  }
  function deadlineDisplay(x){return x.deadline&&x.deadline.date?datedText(x.deadline):'Chưa công bố'}
  function deadlineKind(x){return x.deadline&&x.deadline.kind==='registration'?'Hạn đăng ký':'Hạn nộp bài'}
  function monthText(x){return (x.watchMonths||[]).length?(x.watchMonths||[]).map(function(n){return pad(n)}).join(', ') : 'Chưa rõ thời điểm'}

  function openSource(item){return '<a class="button-link" href="'+e(link(item.source))+'" target="_blank" rel="noopener noreferrer">Nguồn chính thức ↗</a>'}
  function tag(text){return '<span class="tag">'+e(text)+'</span>'}
  function renderMeta(){
    var count=upcoming().length;
    var red=state.catalog.filter(function(x){return x.eligibilityClass==='year3_eligible'&&!x.hiddenFromCompetitions&&!x.archived}).length;
    var blue=state.catalog.filter(function(x){return x.eligibilityClass==='not_year3'&&!x.hiddenFromCompetitions&&!x.archived}).length;
    metrics.innerHTML='<div class="metric"><strong>'+count+'</strong><span>Cuộc thi có mốc chưa qua hạn</span></div>'+
      '<div class="metric"><strong>'+red+'</strong><span>Tiềm năng phù hợp năm 3*</span></div>'+
      '<div class="metric"><strong>'+blue+'</strong><span>Không phù hợp năm 3</span></div>';
    document.getElementById('todayText').textContent='VIETNAM / '+dateText(nowVN());
    document.getElementById('heroTitle').innerHTML=state.view==='radar'?'Competition<br><em>Radar.</em>':'Opportunity<br><em>Calendar.</em>';
    document.getElementById('heroDescription').textContent=state.view==='radar'?
      'Cuộc thi kiến trúc cho sinh viên năm 3 tại Việt Nam. Mọi cơ hội được tách thành thời hạn đã kiểm chứng và thông tin tham khảo.':
      'Đỏ/xanh dương: điều kiện tham gia của mốc chính thức. Xanh lá: thời gian dự kiến theo mùa cũ; tuyệt đối không phải hạn nộp đã công bố.';
    document.querySelectorAll('.nav-tab').forEach(function(b){var on=b.dataset.view===state.view;b.classList.toggle('active',on);b.setAttribute('aria-pressed',String(on))});
  }
  function feeType(x){
    var fee=String(x.fee||'').trim(),notes=String(x.notes||'').trim();
    if(/^CHƯA XÁC MINH LỆ PHÍ/i.test(notes)||/^(Chưa xác minh|Chưa kiểm|Chưa công bố|Chưa có)/i.test(fee))return 'unknown';
    if(/^CÓ ĐIỀU KIỆN TRẢ PHÍ/i.test(notes)||/^Có điều kiện trả phí|thuê bao.*Campus/i.test(fee))return 'conditional';
    if(/^CÓ LỆ PHÍ/i.test(notes)||/^(Có lệ phí|Có phí)/i.test(fee))return 'paid';
    if(/^MIỄN PHÍ/i.test(notes)||/^Miễn phí/i.test(fee))return 'free';
    return 'unknown';
  }
  function feeLabel(x){
    return {unknown:'Chưa xác minh lệ phí',conditional:'Có điều kiện trả phí',paid:'Có lệ phí',free:'Miễn phí'}[feeType(x)];
  }
  function matchesFee(x){
    if(state.fee==='all')return true;
    var type=feeType(x);
    return state.fee===type||(state.fee==='paid'&&type==='conditional');
  }
  function feeRow(x){
    var label=feeLabel(x),fee=String(x.fee||'').trim();
    var detail=label==='Có lệ phí'?fee.replace(/^(Có lệ phí|Có phí)\s*[—:–.-]?\s*/i,'').split(/;|\.\s/)[0].trim():'';
    if(detail.length>32||!/(?:[€$£]|\b(?:USD|EUR|VND|GBP|CNY|JPY)\b|₫)/i.test(detail)||/^(Có phí|Có lệ phí)/i.test(detail))detail='';
    return '<p class="row-meta contest-fee">Lệ phí: '+e(label)+(detail?' · '+e(detail):'')+'</p>';
  }
  function contestCard(x){
    var d=dateInfo(x),tone=eligibilityClass(x),days=daysLabel(x);
    return '<article class="contest '+tone+'"><div class="contest-summary">'+
      '<button type="button" class="contest-name" data-detail="'+e(x.id)+'">'+e(x.name)+'</button>'+
      '<p class="row-meta">'+e(regionLabel(x))+' · '+e(x.type||'Cuộc thi')+'</p>'+
      feeRow(x)+
      '<span class="status '+tone+'">'+eligibilityLabel(x)+'</span>'+
      (x.dateConflict?'<span class="conflict-label">Cần kiểm tra hạn</span>':'')+'</div>'+
      '<div class="contest-deadline"><span class="deadline-kind">'+e(hasDatedDeadline(x)?deadlineKind(x):'Theo dõi mùa')+'</span><strong class="date-value '+d.tone+'">'+e(d.date)+'</strong><span class="date-meta"><span class="date-status '+d.tone+'">'+e(d.label)+'</span>'+(days?'<span class="days-left"> · '+e(days)+'</span>':'')+'</span></div>'+
      '<div class="row-actions">'+bookmark(x)+'<button type="button" class="detail-arrow" data-detail="'+e(x.id)+'" aria-label="Chi tiết '+e(x.name)+'">›</button></div></article>';
  }
  function watcherRow(x){return '<div class="source-row '+eligibilityClass(x)+'"><div><span class="status '+eligibilityClass(x)+'">'+eligibilityLabel(x)+'</span><strong>'+e(x.name)+'</strong><small>'+e(x.region||'')+' · '+(x.archived?'ĐÃ NGỪNG CHU KỲ':'CHƯA XÁC MINH DEADLINE MÙA MỚI')+'</small></div><a href="'+e(link(x.source))+'" target="_blank" rel="noopener noreferrer">Xem nguồn ↗</a></div>'}
  function statusPanel(){
    var scan=state.status||{},hours=scan.checkedAt?(Date.now()-new Date(scan.checkedAt).getTime())/3600000:Infinity;
    var stale=!Number.isFinite(hours)||hours>48,ok=Number(scan.ok||0),total=Number(scan.sourcesChecked||0);
    var failures=(scan.errors||[]).length,conflicts=state.catalog.filter(function(x){return Array.isArray(x.dateConflict)&&x.dateConflict.length}).length;
    var tone=state.cacheUsed||stale?'alert-danger':failures?'alert-warning':'alert-ok';
    return '<aside class="monitor-panel '+tone+'" role="status" aria-live="polite">'+
      '<div><strong>'+ (state.cacheUsed?'ĐANG DÙNG DỮ LIỆU LƯU TRÊN MÁY':stale?'CHƯA CẬP NHẬT GẦN ĐÂY':failures?'RÀ SOÁT CHƯA ĐẦY ĐỦ':'ĐÃ KIỂM TRA NGUỒN')+'</strong>'+
      '<span>'+(scan.checkedAt?'Lần quét: '+e(vietnamTime(scan.checkedAt)):'Chưa có lần quét thành công')+
      ' · '+ok+'/'+total+' nguồn truy cập được</span></div>'+
      '<div class="monitor-actions"><span>'+failures+' nguồn lỗi · '+conflicts+' lịch xung đột</span>'+
      '<a href="https://github.com/khoinekbayyyy-max/arch-os/actions" target="_blank" rel="noopener noreferrer">Nhật ký quét ↗</a></div></aside>';
  }
  function intelligenceUI(){
    var data=state.intelligence;
    if(!data||!data.checkedAt)return '<section class="monitor-panel alert-warning"><div><strong>RADAR V2 · CHƯA CÓ KẾT QUẢ ĐỌC CHỨNG CỨ</strong><span>Chờ lần chạy GitHub Actions thành công.</span></div></section>';
    var rows=Array.isArray(data.items)?data.items:[],changes=Array.isArray(data.changes)?data.changes:[];
    var good=rows.filter(function(x){return x.status!=='source_error'}).length;
    var pending=rows.filter(function(x){return x.kind==='candidate'||x.status==='source_error'}).sort(function(a,b){return Number(b.status==='evidence_found')-Number(a.status==='evidence_found')});
    function evidence(x){
      var groups=x.evidence||{};
      return ['deadline','eligibility','other'].map(function(k){
        var label={deadline:'Thời hạn được nhắc',eligibility:'Đối tượng được nhắc',other:'Lệ phí / giải thưởng'}[k];
        return (groups[k]||[]).slice(0,2).map(function(q){return '<p class="small"><b>'+label+':</b> '+e(q)+'</p>'}).join('');
      }).join('');
    }
    var cards=pending.slice(0,30).map(function(x){return '<article class="update"><small>'+e(x.status==='source_error'?'NGUỒN LỖI · CHỨNG CỨ CŨ NẾU CÓ':x.status==='evidence_found'?'CÓ TRÍCH ĐOẠN · CHỜ XÁC MINH':'CHƯA TÌM THẤY CHỨNG CỨ')+'</small><h3>'+e(x.title)+'</h3>'+evidence(x)+(x.ai&&x.ai.status==='reviewed_unverified'?'<p class="small">AI gợi ý (chưa xác minh): '+e(x.ai.summary)+'</p>':'')+'<a href="'+e(link(x.url))+'" target="_blank" rel="noopener noreferrer">Đối chiếu nguồn ↗</a></article>'}).join('');
    var alerts=changes.slice(0,12).map(function(x){return '<article class="update"><small>THAY ĐỔI CẦN KIỂM TRA · '+e(vietnamTime(x.detectedAt))+'</small><h3>'+e(x.title)+'</h3><details><summary>So sánh trích đoạn trước / sau</summary><p><b>Trước</b></p>'+evidence({evidence:x.before})+'<p><b>Sau</b></p>'+evidence({evidence:x.after})+'</details><a href="'+e(link(x.url))+'" target="_blank" rel="noopener noreferrer">Kiểm tra thay đổi ↗</a></article>'}).join('');
    return '<section class="social-radar" aria-label="Radar v2"><div class="eyebrow">RADAR 2.0 / EVIDENCE INTELLIGENCE</div><h2 class="section-heading">Rà soát thể lệ & thay đổi</h2><p class="small">Lần đọc: '+e(vietnamTime(data.checkedAt))+' · '+good+'/'+rows.length+' trang đọc được · AI: '+(data.aiConfigured?'đã cấu hình':'chưa cấu hình')+'. Trích đoạn tự động không phải hạn chính thức.</p><details class="fold" open><summary>NHẬT KÝ THAY ĐỔI · '+changes.length+'</summary>'+(alerts?'<div class="update-list">'+alerts+'</div>':'<p class="small">Chưa có thay đổi chứng cứ được ghi nhận.</p>')+'</details><details class="fold"><summary>HÀNG CHỜ ĐỌC CHỨNG CỨ · '+pending.length+'</summary>'+(cards?'<div class="update-list">'+cards+'</div>':'<p class="small">Chưa có ứng viên cần rà soát.</p>')+'</details></section>';
  }
  function candidatesUI(){
    var items=state.discoveries.filter(function(c){return c.verified===false}).slice(0,24);
    var cards=items.map(function(c){return '<article class="update"><small>'+e(c.publisher||'Nguồn internet')+' · CHƯA ĐỌC THỂ LỆ</small>'+
      '<h3>'+e(c.title)+'</h3><p class="small">Cần xác minh: mùa hiện tại, điều kiện năm 3, hạn đăng ký và nguồn gốc.</p>'+
      '<a href="'+e(link(c.url))+'" target="_blank" rel="noopener noreferrer">Đọc thông báo ↗</a></article>'}).join('');
    return '<details class="fold feed-candidates" id="feed" open><summary>PHÁT HIỆN TRÊN MẠNG · '+state.discoveries.length+' ỨNG VIÊN CHƯA XÁC MINH</summary>'+
      '<div class="updates"><p>Đây là hàng chờ rà soát, <b>không phải danh sách cuộc thi đang mở</b>. Tin mới chỉ được đưa vào lịch chính thức sau khi đối chiếu thể lệ.</p>'+
      (items.length?'<div class="update-list">'+cards+'</div>':'<div class="empty">Chưa có liên kết tiềm năng mới.</div>')+'</div></details>';
  }
  function manualOfficialSourcesUI(){
    var entries=state.catalog.filter(function(x){return x.monitoringMethod&&x.monitoringSource&&!x.archived});
    if(!entries.length)return '';
    return '<section class="manual-sources" aria-label="Nguồn ban tổ chức cần kiểm tra thủ công">'+
      '<div class="eyebrow">03 / ORGANIZER CHANNELS</div><h2 class="section-heading">Kênh ban tổ chức cần kiểm tra trực tiếp</h2>'+
      '<p class="small">Một số fanpage không cho truy xuất bài viết tự động. Những kênh này được lưu để theo dõi, <b>không tính vào số website quét thành công</b>.</p>'+
      '<div class="manual-sources-list">'+entries.map(function(x){
        return '<article class="manual-source-item"><div><strong>'+e(x.name)+'</strong>'+
        '<p class="small">Facebook của đơn vị tổ chức · kiểm tra thủ công khi có mùa hoặc thông báo gia hạn mới</p>'+
        '<a href="'+e(link(x.monitoringSource))+'" target="_blank" rel="noopener noreferrer">Mở Facebook ban tổ chức ↗</a></div>'+
        (x.eligibilitySource?'<a href="'+e(link(x.eligibilitySource))+'" target="_blank" rel="noopener noreferrer">Thông báo mùa trước đã đối chiếu ↗</a>':'')+
        '</article>';
      }).join('')+'</div></section>';
  }
  function socialRadarUI(){
    var pages=state.socialSources||[],findings=state.socialFindings||[];
    if(!pages.length)return manualOfficialSourcesUI();
    var awaiting=findings.filter(function(x){return x.status==='needs_review'});
    var history=findings.filter(function(x){return x.status!=='needs_review'});
    var sourceNames={};pages.forEach(function(x){sourceNames[x.id]=x.name});
    var sources=pages.map(function(x){
      return '<article class="social-source"><small>'+(x.access==='authenticated_read_tested'?'ĐÃ ĐỌC THỬ QUA FACEBOOK':'CHƯA THỬ TRUY CẬP')+'</small>'+
        '<strong>'+e(x.name)+'</strong><p class="small">'+e(x.notes||'Chưa kiểm chứng.')+'</p>'+
        '<a href="'+e(link(x.url))+'" target="_blank" rel="noopener noreferrer">Mở fanpage ↗</a></article>';
    }).join('');
    var posts=awaiting.map(function(x){
      return '<article class="social-post"><span class="social-post-status">CẦN XÁC MINH VỚI BTC</span>'+
        '<strong>'+e(x.title)+'</strong><p class="small">'+e(sourceNames[x.sourceId]||x.sourceId)+
        (x.postedAt?' · '+dateText(x.postedAt):'')+'</p>'+
        (x.deadline?'<p class="small">Bài đăng nhắc tới ngày '+e(dateText(x.deadline))+' — chưa xác minh</p>':'')+
        '<a href="'+e(link(x.postUrl))+'" target="_blank" rel="noopener noreferrer">Xem bài đăng ↗</a></article>';
    }).join('');
    var historyHtml=history.map(function(x){
      var label=x.status==='closed'||x.status==='closed_deadline_passed'?'ĐÃ KẾT THÚC / QUA HẠN':'ĐÃ GHI NHẬN TRONG DANH MỤC';
      return '<div class="social-review-row"><span>'+e(label)+'</span><strong>'+e(x.title)+'</strong>'+
        '<a href="'+e(link(x.postUrl))+'" target="_blank" rel="noopener noreferrer">Bài gốc ↗</a></div>';
    }).join('');
    return '<section class="social-radar" aria-label="Nguồn Facebook đã rà soát">'+
      '<div class="eyebrow">03 / FACEBOOK SOURCE RADAR</div><h2 class="section-heading">Cuộc thi từ Facebook</h2>'+
      '<p class="small">Lần rà soát qua TinyFish: '+e(dateText(state.socialCheckedAt))+'. Đây là bản ghi đã kiểm tra, <b>không phải Facebook thời gian thực</b>. GitHub Actions không sở hữu phiên Facebook đăng nhập.</p>'+
      '<div class="social-source-grid">'+sources+'</div>'+
      '<h3 class="social-subhead">Ứng viên mới chờ xác minh · '+awaiting.length+'</h3>'+
      (awaiting.length?'<div class="social-post-list">'+posts+'</div>':'<div class="empty">Chưa phát hiện cuộc thi mới ngoài danh mục trong những bài Facebook đã xem.</div>')+
      (history.length?'<details class="fold social-review-history"><summary>NHẬT KÝ PHÂN LOẠI · '+history.length+' BÀI</summary><div class="social-review-list">'+historyHtml+'</div></details>':'')+
      '<p class="small">Lời mời dự thi, gia hạn và kết quả được phân loại riêng. Ngày bài Facebook chưa thay thế thể lệ chính thức của ban tổ chức.</p></section>';
  }
  function userSubmissionsUI(){
    var items=state.userSubmissions.filter(function(x){return x&&x.status==='needs_source_content'});
    if(!items.length)return '';
    return '<section class="user-submissions" aria-label="Liên kết đang chờ đọc nội dung">'+
      '<div class="eyebrow">USER SUBMISSIONS / CHƯA XÁC MINH</div>'+
      '<h2 class="section-heading">Bài đăng đang chờ kiểm tra</h2>'+
      '<p class="small">Các đường dẫn do người dùng cung cấp nhưng Facebook chưa cho đọc nội dung. Không đưa vào danh sách cuộc thi chính thức hay Calendar.</p>'+
      '<div class="update-list">'+items.map(function(x){return '<article class="update"><small>FACEBOOK · CHỜ NỘI DUNG GỐC</small>'+
      '<h3>'+e(x.title||'Liên kết chưa đọc được')+'</h3>'+
      '<p class="small">Chưa xác minh tên cuộc thi, thể lệ, hạn nộp hoặc đối tượng tham gia.</p>'+
      '<a href="'+e(link(x.url))+'" target="_blank" rel="noopener noreferrer">Mở bài viết ↗</a></article>'}).join('')+'</div></section>';
  }
  function sourceQueue(){return '<section class="glass-panel source-queue" id="source-queue"><div class="workspace-header"><div><h2 class="section-heading">Nguồn tin & Radar</h2><p class="small">Thông báo mới, nguồn theo dõi và chứng cứ cần đối chiếu.</p></div><button type="button" id="refresh" class="secondary-action">Làm mới</button></div>'+statusPanel()+intelligenceUI()+candidatesUI()+userSubmissionsUI()+socialRadarUI()+'<div class="note"><b>Nguyên tắc an toàn:</b> mốc dự kiến không phải hạn nộp thật. Nguồn lỗi không chứng minh cuộc thi bị hủy. Luôn kiểm tra thể lệ gốc trước khi dự thi.</div></section>'}
  function renderSources(){app.innerHTML=sourceQueue();document.getElementById('refresh').onclick=load}
  function selectOptions(list,value){return list.map(function(o){return '<option value="'+e(o[0])+'"'+(o[0]===value?' selected':'')+'>'+e(o[1])+'</option>'}).join('')}
  function updateFilterSummary(){
    var collapsed=!document.getElementById('mobileFilters').open;
    var value=collapsed&&state.fee!=='all'?' · '+feeOptions[state.fee]:'';
    document.getElementById('filterSummary').textContent='Bộ lọc nâng cao'+value;
  }
  function upcomingMarkup(show){
    var rows=show.filter(function(x){return validDeadline(x)&&current(x)}).sort(byDeadline).slice(0,3);
    return rows.map(function(x){return '<button type="button" class="upcoming-row" data-detail="'+e(x.id)+'"><span class="upcoming-date">'+e(dateText(dateInVietnam(x)))+'</span><span><strong>'+e(x.name)+'</strong><small>'+e(daysLabel(x)||deadlineKind(x))+'</small><small>Lệ phí: '+e(feeLabel(x))+'</small></span></button>'}).join('')||'<p class="small">Chưa có hạn sắp tới phù hợp.</p>';
  }
  function renderRadar(){
    var show=filteredCatalog(),all=activeCatalog();
    var tabs=[['all','Tất cả'],['official','Có hạn chính thức'],['reported','Theo bài đăng · chờ BTC'],['tentative','Chưa có lịch mới'],['saved','Đã lưu']];
    app.innerHTML='<div class="radar-layout">'+
      '<section class="glass-panel competition-panel" aria-label="Danh sách cuộc thi"><div class="workspace-header"><div><h1 class="section-heading">Cuộc thi</h1><span class="count-text" id="resultCount" role="status">'+show.length+' / '+all.length+' cuộc thi</span></div><button type="button" class="secondary-action" id="refresh">Làm mới</button></div>'+
      '<div class="search-row"><svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"><circle cx="10.5" cy="10.5" r="6.5"/><path d="m16 16 5 5"/></svg><input id="search" class="search" aria-label="Tìm cuộc thi" placeholder="Tìm cuộc thi, chủ đề..." value="'+e(state.query)+'"></div>'+
      '<div id="contestResults">'+resultsMarkup(show)+'</div><p class="small panel-note">Điều kiện theo thể lệ đã ghi nhận. Mốc dự kiến cần kiểm tra lại.</p></section>'+
      '<aside class="radar-sidebar" aria-label="Bộ lọc và lịch sắp tới">'+
      '<section class="glass-panel filter-panel"><div class="filter-heading"><h2 class="section-heading">Bộ lọc</h2><button type="button" id="resetFilters" class="text-button">Đặt lại</button></div>'+
      '<details class="filter-disclosure" id="mobileFilters" open><summary id="filterSummary">Bộ lọc nâng cao</summary><div class="filter-fields">'+
      '<label for="feeFilter">Lệ phí</label><select id="feeFilter">'+selectOptions(Object.entries(feeOptions),state.fee)+'</select>'+
      '<label for="audienceFilter">Đối tượng</label><select id="audienceFilter">'+selectOptions([['all','Tất cả'],['year3_eligible','Phù hợp năm 3'],['not_year3','Không phù hợp năm 3'],['unknown','Chờ xác minh']],state.audience)+'</select>'+
      '<label for="statusFilter">Thời hạn</label><select id="statusFilter">'+selectOptions(tabs,state.filter)+'</select>'+
      '<label for="regionFilter">Khu vực</label><select id="regionFilter">'+selectOptions([['all','Tất cả khu vực'],['vn','Việt Nam'],['asia','Châu Á'],['cn',countries.cn],['jp',countries.jp],['international','Quốc tế']],state.region)+'</select></div></details></section>'+
      '<section class="glass-panel saved-panel"><button type="button" class="saved-card '+(state.filter==='saved'?'active':'')+'" data-filter="saved" id="showSaved" aria-pressed="'+(state.filter==='saved')+'"><span>Đã lưu</span><span id="savedCount">'+state.saved.length+' mục</span><span aria-hidden="true">›</span></button></section>'+
      '<section class="glass-panel upcoming-panel"><h2 class="section-heading">Hạn sắp tới</h2><p class="small">Chỉ mốc đã xác minh</p><div id="upcomingResults">'+upcomingMarkup(show)+'</div></section>'+
      '<section class="glass-panel health-panel"><h2 class="section-heading">Tình trạng Radar</h2>'+statusPanel()+'<button type="button" class="text-button queue-link" id="openSources">Xem nguồn tin ›</button></section>'+
      '</aside></div>';
    var mobileFilters=document.getElementById('mobileFilters');if(typeof window.matchMedia==='function'&&window.matchMedia('(max-width: 780px)').matches)mobileFilters.open=false;
    mobileFilters.ontoggle=updateFilterSummary;
    updateFilterSummary();
    var input=document.getElementById('search'),composing=false;
    input.addEventListener('compositionstart',function(){composing=true});
    input.addEventListener('compositionend',function(ev){composing=false;state.query=ev.target.value;updateResults()});
    input.addEventListener('input',function(ev){state.query=ev.target.value;if(!composing&&!ev.isComposing)updateResults()});
    document.getElementById('audienceFilter').onchange=function(ev){state.audience=ev.target.value;updateResults()};
    document.getElementById('regionFilter').onchange=function(ev){state.region=ev.target.value;syncFilterLink();updateResults()};
    document.getElementById('feeFilter').onchange=function(ev){state.fee=ev.target.value;syncFilterLink();updateResults()};
    document.getElementById('statusFilter').onchange=function(ev){state.filter=ev.target.value;updateResults();var s=document.getElementById('showSaved');s.setAttribute('aria-pressed',String(state.filter==='saved'));s.classList.toggle('active',state.filter==='saved')};
    document.getElementById('showSaved').onclick=function(){state.filter=state.filter==='saved'?'all':'saved';state.region='all';state.audience='all';state.query='';syncFilterLink();renderRadar()};
    document.getElementById('resetFilters').onclick=resetFilters;
    document.getElementById('openSources').onclick=function(){state.view='sources';render();window.scrollTo(0,0)};
    document.getElementById('refresh').addEventListener('click',load);
    wireResults();
  }
  function monthStart(){
    if(state.month)return state.month;
    return nowVN().slice(0,7);
  }
  function addMonth(ym,by){var a=ym.split('-').map(Number);var d=new Date(Date.UTC(a[0],a[1]-1+by,1));return d.getUTCFullYear()+'-'+pad(d.getUTCMonth()+1)}
  function eventEntries(targetYear){
    var list=[];
    verified().forEach(function(x){
      list.push({contest:x,day:dateInVietnam(x),label:deadlineKind(x),isoUtc:x.deadline.isoUtc||null,clockNote:x.deadline.clockNote,kind:x.deadline.kind,tentative:false,reported:reportedDeadline(x)});
      (x.milestones||[]).forEach(function(d){
        if(d.date&&/^\d{4}-\d{2}-\d{2}$/.test(d.date))list.push({contest:x,day:d.date,label:d.label||'Mốc nộp bài',isoUtc:null,clockNote:d.clockNote,kind:d.kind,tentative:false,reported:reportedDeadline(x)});
      });
    });
    // Green markers are historical analogies, NOT official future deadlines.
    // Never fabricate a day when we only know the approximate month.
    state.catalog.forEach(function(x){
      if(x.archived||x.hiddenFromCompetitions||hasDatedDeadline(x)||!x.historicalDeadline)return;
      var historic=x.historicalDeadline;
      if(!/^\d{4}-\d{2}-\d{2}$/.test(historic.date||''))return;
      var oldYear=Number(historic.date.slice(0,4));
      if(targetYear!==oldYear+1)return;
      list.push({
        contest:x,day:String(targetYear)+historic.date.slice(4),
        label:'DỰ KIẾN — theo ngày '+dateText(historic.date)+' của mùa '+oldYear,
        sourceDate:historic.date,source:historic.source,kind:historic.kind,
        isoUtc:null,tentative:true
      });
    });
    return list.sort(function(a,b){return a.day.localeCompare(b.day)});
  }
  function tentativeMonth(x,month){
    return !x.archived&&!x.hiddenFromCompetitions&&!hasDatedDeadline(x)&&(x.watchMonths||[]).includes(month)&&(!state.calendarOnlyYear3||x.eligibilityClass==='year3_eligible');
  }
  function tentativeStrip(year,month){
    var entries=state.catalog.filter(function(x){return tentativeMonth(x,month)});
    if(!entries.length)return '<div class="month-tentative empty-strip">Chưa có khoảng tháng tham khảo từ mùa trước.</div>';
    return '<div class="month-tentative"><div class="tentative-head"><span class="tentative-symbol"></span>'+
      '<strong>DỰ KIẾN / THÁNG '+pad(month)+' · '+year+'</strong>'+
      '<span>'+entries.length+' cuộc thi cần theo dõi</span></div>'+
      '<p>Khoảng tháng của mùa trước, <b>không phải hạn nộp chính thức</b> và không gắn vào một ngày cụ thể.</p>'+
      '<div class="tentative-tags">'+entries.map(function(x){
        return '<a href="#season-watch" class="tentative-tag" title="'+e(x.name+' · '+eligibilityLabel(x))+'">'+e(x.name)+'</a>';
      }).join('')+'</div></div>';
  }
  function monthOnlyMilestones(year,month){
    var ym=String(year)+'-'+pad(month);
    var found=[];
    state.catalog.forEach(function(contest){
      if(contest.hiddenFromCompetitions||contest.archived||(state.calendarOnlyYear3&&contest.eligibilityClass!=='year3_eligible'))return;
      (contest.milestoneMonths||[]).forEach(function(m){
        if(m.month===ym&&m.confirmedDate===false)found.push({contest:contest,m:m});
      });
    });
    if(!found.length)return '';
    return '<div class="milestone-month-panel" role="note"><strong>HOẠT ĐỘNG DỰ KIẾN TRONG THÁNG '+pad(month)+'/'+year+' — KHÔNG PHẢI DEADLINE</strong>'+
      found.map(function(o){return '<div class="milestone-month-entry"><span class="status '+eligibilityClass(o.contest)+'">'+eligibilityLabel(o.contest)+'</span>'+
        '<div><b>'+e(o.contest.name)+'</b><p>'+e(o.m.label)+'</p>'+
        '<a href="'+e(link(o.contest.source))+'" target="_blank" rel="noopener noreferrer">Xem thông báo gốc ↗</a></div></div>'}).join('')+'</div>';
  }
  function eventTime(o){
    return datedText({date:o.day,isoUtc:o.isoUtc,clockNote:o.clockNote});
  }
  function calLegend(){
    return '<div class="legend" aria-label="Màu phân loại cuộc thi">'+
      '<span><i class="legend-color green"></i>Dự kiến theo mùa trước — chưa công bố</span>'+
      '<span><i class="legend-color red"></i>Sinh viên năm 3 được tham gia*</span>'+
      '<span><i class="legend-color blue"></i>Đồ án tốt nghiệp / không đủ điều kiện</span>'+
      '<span><i class="legend-color gray"></i>Chưa rõ điều kiện</span></div>';
  }
  function watchCard(x){
    return '<article class="watch-card provisional '+eligibilityClass(x)+'">'+
      '<div class="watch-head"><span class="status tentative">DỰ KIẾN · MÙA CŨ</span><span class="status '+eligibilityClass(x)+'">'+eligibilityLabel(x)+'</span>'+
      '<span class="watch-period">'+(x.archived?'Đã kết thúc chương trình':'Theo dõi tháng '+e(monthText(x)))+'</span></div>'+
      '<strong>'+e(x.name)+'</strong>'+
      feeRow(x)+'<p>'+e(x.eligibilityBasis||x.notes||'Cần kiểm tra thể lệ mùa tiếp theo.')+'</p>'+
      (x.dateConflict?'<p class="dispute">⚠ Hai mốc từ nguồn khác nhau: '+x.dateConflict.map(dateText).join(' và ')+'. Cần xác minh lại.</p>':'')+
      '<a href="'+e(link(x.eligibilitySource||x.source))+'" target="_blank" rel="noopener noreferrer">Đối chiếu nguồn ↗</a></article>';
  }
  function exportICS(){
    // Time-precise official deadlines only; unknown time dates are excluded.
    var entries=verified().filter(function(x){return validDeadline(x)&&x.deadline&&x.deadline.isoUtc&&current(x)});
    var escapeICS=function(value){return String(value||'').replace(/\\/g,'\\\\').replace(/[\r\n]+/g,' ').replace(/,/g,'\\,').replace(/;/g,'\\;')};
    var lines=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//ARCH Competition//VN student architecture calendar//VI','CALSCALE:GREGORIAN','METHOD:PUBLISH'];
    entries.forEach(function(x){
      var iso=x.deadline.isoUtc,dt=iso.replace(/[-:]/g,'').replace('.000','');
      lines.push('BEGIN:VEVENT','UID:'+escapeICS(x.id)+'@arch-competition',
        'DTSTAMP:'+new Date().toISOString().replace(/[-:]/g,'').replace(/\.\d{3}/,''),
        'DTSTART:'+dt,'DURATION:PT1M',
        'SUMMARY:'+escapeICS('Hạn nộp: '+x.name),
        'DESCRIPTION:'+escapeICS('Hạn CHÍNH THỨC (mùa đã xác minh). Kiểm tra BTC trước khi nộp. '+(x.eligibilityBasis||'')),
        'URL:'+x.source,'END:VEVENT');
    });
    lines.push('END:VCALENDAR');
    var data=lines.join('\r\n')+'\r\n',url=URL.createObjectURL(new Blob([data],{type:'text/calendar;charset=utf-8'}));
    var a=document.createElement('a');a.href=url;a.download='ARCH-Competition-deadlines.ics';document.body.append(a);a.click();a.remove();setTimeout(function(){URL.revokeObjectURL(url)},1000);
  }
  function calendarView(){
    var month=monthStart(),a=month.split('-').map(Number),year=a[0],m=a[1]-1,first=(new Date(Date.UTC(year,m,1)).getUTCDay()+6)%7;
    var total=new Date(Date.UTC(year,m+1,0)).getUTCDate(),weeks=Math.ceil((first+total)/7),allEvents=eventEntries(year).filter(function(o){return !state.calendarOnlyYear3||o.contest.eligibilityClass==='year3_eligible'}),index={};
    allEvents.forEach(function(o){(index[o.day]||(index[o.day]=[])).push(o)});
    var days=['T2','T3','T4','T5','T6','T7','CN'].map(function(x){return '<div class="cal-dow">'+x+'</div>'}).join('');
    for(var i=0;i<weeks*7;i++){
      var n=i-first+1,inside=n>0&&n<=total,day=year+'-'+pad(m+1)+'-'+pad(n),entries=inside?(index[day]||[]):[];
      var selected=inside&&state.selected===day;
      var dayLabel=inside?dateText(day)+(entries.length?' · '+entries.length+' mốc: '+entries.map(function(o){return o.contest.name+' ('+(o.tentative?'dự kiến':o.reported?'chờ xác minh':o.label)+')'}).join('; '):' · không có mốc'):'';
      days+='<button type="button" '+(!inside?'disabled ':'')+'class="cal-day '+(!inside?'muted ':'')+(entries.length?'has ':'')+(selected?'selected ':'')+(day===nowVN()?'today':'')+'" data-day="'+(inside?day:'')+'" aria-label="'+e(dayLabel)+'" aria-pressed="'+Boolean(selected)+'">'+
        (inside?'<span class="day-number">'+n+'</span>':'')+
        entries.slice(0,3).map(function(o){return '<span class="cal-chip '+(o.tentative?'tentative':eligibilityClass(o.contest))+(o.reported?' reported-chip':'')+'" title="'+e(o.label+' - '+o.contest.name)+'">'+e(o.contest.name.length>23?o.contest.name.slice(0,23)+'…':o.contest.name)+'</span>'}).join('')+
        (entries.length?'<span class="cal-count">'+entries.length+' mốc</span>':'')+(entries.length>3?'<span class="more-chip">+'+(entries.length-3)+'</span>':'')+
        '</button>';
    }
    var upcomingList=allEvents.filter(function(x){return x.day.slice(0,7)===month});
    var selection=state.selected?(index[state.selected]||[]):[];
    var details=state.selected?selection:upcomingList;
    var title=state.selected?'Ngày '+dateText(state.selected):'Mốc trong tháng';
    var items=details.map(function(o){var c=o.contest;return '<div class="deadline-item '+(o.tentative?'tentative':eligibilityClass(c))+'"><span class="status '+(o.tentative?'tentative':eligibilityClass(c))+'">'+(o.tentative?'DỰ KIẾN · MÙA TRƯỚC':o.reported?'BÀI ĐĂNG · CHỜ BTC XÁC NHẬN':eligibilityLabel(c))+'</span><small>'+e(o.label)+' · '+e(regionLabel(c))+'</small>'+
      '<strong>'+e(c.name)+'</strong><small>'+e(o.tentative?('Ngày tham khảo: '+dateText(o.day)+' — CHƯA XÁC NHẬN'):eventTime(o))+'</small><br>'+
      (o.reported?'<small class="reported-note">'+(c.dateConflict?'Hạn trong bài đăng khác thông báo cũ. ':'')+'Cần đối chiếu với ban tổ chức.</small>':'')+
      '<small>Điều kiện: '+e(eligibilityLabel(c))+'</small>'+feeRow(c)+'<a href="'+e(link(o.tentative?o.source:c.source))+'" target="_blank" rel="noopener noreferrer">'+(o.tentative?'Nguồn mùa trước ↗':o.reported?'Xem bài đăng mới ↗':'Thể lệ chính thức ↗')+'</a></div>'}).join('');
    // Months from the reference document are hints only, never deadlines.
    var watchers=state.catalog.filter(function(x){return !hasDatedDeadline(x)&&!x.hiddenFromCompetitions&&!x.archived&&(!state.calendarOnlyYear3||x.eligibilityClass==='year3_eligible')});
    var thisMonth=watchers.filter(function(x){return (x.watchMonths||[]).includes(m+1)});
    var others=watchers.filter(function(x){return !(x.watchMonths||[]).includes(m+1)});
    var stats={red:0,blue:0,gray:0};
    watchers.forEach(function(x){stats[eligibilityClass(x)]++});
    app.innerHTML='<section class="glass-panel calendar-shell"><div class="workspace-header calendar-heading"><div><h1 class="section-heading">Lịch cuộc thi</h1><div class="small">Giờ Việt Nam · mốc chính thức và dự kiến</div></div><button type="button" class="text-button" id="calendarSources">Nguồn tin ↗</button></div>'+
      '<div class="calendar-options"><label><input id="onlyYear3" type="checkbox" '+(state.calendarOnlyYear3?'checked':'')+'> Chỉ cuộc thi phù hợp năm 3</label><button type="button" class="secondary-action" id="exportICS">↓ Tải lịch chính thức (.ics)</button> </div>'+
      '<div class="calendar-layout"><section class="calendar-panel"><div class="monthhead"><h2 class="monthtitle">Tháng '+pad(m+1)+' / '+year+'</h2>'+
      '<div class="month-controls"><label class="month-jump-label" for="jumpMonth">Tháng</label><select id="jumpMonth" class="month-jump" aria-label="Chọn tháng">'+
      Array.from({length:12},function(_,i){var v=pad(i+1);return '<option value="'+v+'"'+(i===m?' selected':'')+'>'+v+'</option>'}).join('')+
      '</select><label class="month-jump-label" for="jumpYear">Năm</label><select id="jumpYear" class="month-jump" aria-label="Chọn năm">'+
      Array.from({length:Math.max(year,Number(nowVN().slice(0,4))+5)-Math.min(year,Number(nowVN().slice(0,4))-1)+1},function(_,i){var y=Math.min(year,Number(nowVN().slice(0,4))-1)+i;return '<option value="'+y+'"'+(year===y?' selected':'')+'>'+y+'</option>'}).join('')+
      '</select><button id="prev" class="monthbtn" aria-label="Tháng trước">←</button> <button id="current" class="monthbtn">Tháng này</button> <button id="next" class="monthbtn" aria-label="Tháng sau">→</button></div></div>'+
      '<div class="cal-grid">'+days+'</div><p class="small cal-hint">Chọn một ngày để xem chi tiết. Mốc có viền nét đứt cần đối chiếu nguồn.</p></section>'+
      '<aside class="calendar-side" id="calendarAgenda" tabindex="-1"><div class="eyebrow">DEADLINE SOURCES · VERIFIED / REPORTED</div><h2 class="section-heading">'+e(title)+'</h2>'+
      (items||'<div class="empty">Không có mốc '+(state.selected?'trong ngày này.':'trong tháng này.')+'</div>')+
      (state.selected?'<button type="button" class="secondary-action" id="monthAgenda">Xem cả tháng</button>':'')+'</aside></div>'+
      '<details class="fold calendar-explainer"><summary>Chú giải màu & xác minh thời hạn</summary>'+calLegend()+'<p class="small">Màu xanh lá là mốc dự kiến theo mùa trước. Màu đỏ/xanh dương/xám thể hiện điều kiện tham gia, không phải độ tin cậy. Mốc viền nét đứt chưa xác minh hoặc dự kiến; chỉ xuất các mốc chính thức có giờ xác minh vào lịch .ics. Luôn kiểm tra thể lệ gốc.</p>'+statusPanel()+'</details>'+
      '<section class="season-context" aria-label="Mốc theo dõi trong tháng">'+monthOnlyMilestones(year,m+1)+tentativeStrip(year,m+1)+'</section>'+
      '<div class="section-divider" id="season-watch"></div><div class="eyebrow">FOLLOW BY SEASON / NOT A DEADLINE</div><h2 class="section-heading">Các cuộc thi theo dõi tháng '+pad(m+1)+'</h2>'+
      '<div class="note">Màu xanh lá đánh dấu khoảng tháng dự kiến theo mùa trước. Không có nghĩa cuộc thi đã mở đăng ký. Mốc chính thức sẽ thay thế mốc xanh sau khi kiểm tra lại BTC.</div>'+
      (thisMonth.length?'<div class="watch-grid">'+thisMonth.map(watchCard).join('')+'</div>':'<div class="empty">Chưa có nguồn theo dõi đặc trưng cho tháng này.</div>')+
      '<details class="fold" id="otherWatchers"><summary>TẤT CẢ CUỘC THI KHÁC CHƯA CÓ NGÀY / '+others.length+'</summary><div class="watch-grid">'+others.map(watchCard).join('')+'</div></details></section>';
    document.getElementById('onlyYear3').onchange=function(ev){state.calendarOnlyYear3=ev.target.checked;state.selected=null;calendarView()};
    document.getElementById('exportICS').onclick=exportICS;
    var jump=function(){var y=document.getElementById('jumpYear').value,v=document.getElementById('jumpMonth').value;if(/^20\d{2}$/.test(y)&&/^(0[1-9]|1[0-2])$/.test(v)){state.month=y+'-'+v;state.selected=null;calendarView()}};
    document.getElementById('jumpMonth').onchange=jump;
    document.getElementById('jumpYear').onchange=jump;
    document.getElementById('prev').onclick=function(){state.month=addMonth(month,-1);state.selected=null;calendarView()};
    document.getElementById('next').onclick=function(){state.month=addMonth(month,1);state.selected=null;calendarView()};
    document.getElementById('current').onclick=function(){state.month=null;state.selected=null;calendarView()};
    document.getElementById('calendarSources').onclick=function(){state.view='sources';render();window.scrollTo(0,0)};
    if(state.selected)document.getElementById('monthAgenda').onclick=function(){state.selected=null;calendarView()};
    document.querySelectorAll('.cal-day:not([disabled])').forEach(function(b){b.onclick=function(){state.selected=b.dataset.day;calendarView();if(typeof document.querySelector==='function'){var next=document.querySelector('.cal-day[data-day="'+state.selected+'"]');if(next)next.focus({preventScroll:true});}if(typeof window.matchMedia==='function'&&window.matchMedia('(max-width: 780px)').matches){var agenda=document.getElementById('calendarAgenda');if(agenda&&agenda.scrollIntoView)agenda.scrollIntoView({block:'start',behavior:'auto'});}}});
  }
  function render(){renderMeta();if(state.view==='calendar')calendarView();else if(state.view==='sources')renderSources();else renderRadar()}
  async function fetchData(p){var r=await fetch('./data/'+p+'?v='+Date.now(),{cache:'no-store'});if(!r.ok)throw new Error('HTTP '+r.status);return r.json()}
  async function load(){
    app.innerHTML='<div class="loading">Đang đọc dữ liệu từ ARCH Competition...</div>';
    try{
      var catalog=await fetchData('catalog.json');
      if(!Array.isArray(catalog.items)||catalog.items.length===0)throw Error('Catalog không hợp lệ');
      state.catalog=catalog.items;
      state.catalogDate=catalog.verifiedAt||null;
      var extra=await Promise.allSettled([fetchData('discoveries.json'),fetchData('status.json'),fetchData('submitted-links.json'),fetchData('social-sources.json'),fetchData('social-discoveries.json'),fetchData('intelligence.json')]);
      state.discoveries=extra[0].status==='fulfilled'&&Array.isArray(extra[0].value.items)?extra[0].value.items:state.discoveries;
      state.status=extra[1].status==='fulfilled'?extra[1].value:state.status;
      state.userSubmissions=extra[2].status==='fulfilled'&&Array.isArray(extra[2].value.items)?extra[2].value.items:state.userSubmissions;
      state.socialSources=extra[3].status==='fulfilled'&&Array.isArray(extra[3].value.sources)?extra[3].value.sources:state.socialSources;
      state.socialFindings=extra[4].status==='fulfilled'&&Array.isArray(extra[4].value.items)?extra[4].value.items:state.socialFindings;
      state.socialCheckedAt=extra[4].status==='fulfilled'?extra[4].value.updatedAt:state.socialCheckedAt;
      state.intelligence=extra[5].status==='fulfilled'?extra[5].value:null;
      state.cacheUsed=false;state.cacheSavedAt=new Date().toISOString();
      try{
        localStorage.setItem('arch_competition_cache_v1',JSON.stringify({catalog:catalog,discoveries:state.discoveries,status:state.status,userSubmissions:state.userSubmissions,socialSources:state.socialSources,socialFindings:state.socialFindings,socialCheckedAt:state.socialCheckedAt,intelligence:state.intelligence,savedAt:state.cacheSavedAt}));
      }catch(_){}
      render();
    }catch(err){
      // Fail transparently: offline cached data is labeled and never claimed fresh.
      if(!state.catalog.length){
        try {
          var cached=JSON.parse(localStorage.getItem('arch_competition_cache_v1')||'null');
          if(cached&&Array.isArray(cached.catalog.items)&&cached.catalog.items.length){
            state.catalog=cached.catalog.items;state.catalogDate=cached.catalog.verifiedAt||null;
            state.discoveries=cached.discoveries||[];state.status=cached.status||null;
            state.userSubmissions=Array.isArray(cached.userSubmissions)?cached.userSubmissions:[];
            state.socialSources=Array.isArray(cached.socialSources)?cached.socialSources:[];
            state.socialFindings=Array.isArray(cached.socialFindings)?cached.socialFindings:[];
            state.socialCheckedAt=cached.socialCheckedAt||null;
            state.intelligence=cached.intelligence||null;
            state.cacheSavedAt=cached.savedAt||null;
          }
        }catch(_){}
      }
      if(state.catalog.length){state.cacheUsed=true;render();}
      else app.innerHTML='<div class="empty" role="alert">Không thể tải dữ liệu từ GitHub Pages và chưa có bản lưu trên máy. Kiểm tra kết nối Internet hoặc tải lại trang.<br><br>'+e(err.message)+'</div>';
    }
  }
  document.querySelectorAll('.nav-tab').forEach(function(b){b.addEventListener('click',function(){state.view=b.dataset.view;render();window.scrollTo(0,0)})});
  var bgToggle=document.getElementById('backgroundToggle');
  function applyFocus(on){document.body.classList.toggle('focus-mode',on);bgToggle.setAttribute('aria-pressed',String(on));bgToggle.textContent=on?'Hiện nền':'Tập trung'}
  if(bgToggle&&document.body.classList){
    var focusMode=false;try{focusMode=localStorage.getItem('arch_focus_mode')==='1'}catch(_){}
    applyFocus(focusMode);
    bgToggle.onclick=function(){focusMode=!focusMode;applyFocus(focusMode);try{localStorage.setItem('arch_focus_mode',focusMode?'1':'0')}catch(_){}};
  }
  load();
}());
