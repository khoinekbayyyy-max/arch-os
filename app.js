/* ARCH Competition — two-module static UI. Source metadata only; no invented deadlines. */
(function () {
  'use strict';
  var app=document.getElementById('app'),metrics=document.getElementById('metrics');
  var state={view:'radar',filter:'current',query:'',month:null,selected:null,catalog:[],discoveries:[],status:null,catalogDate:null};
  var VIETNAM='Asia/Ho_Chi_Minh';
  function e(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]});}
  function link(url){try{var x=new URL(url);return x.protocol==='https:'?x.href:'#'}catch(_){return '#'}}
  function pad(x){return String(x).padStart(2,'0')}
  function nowVN(){return vietnamDay(new Date().toISOString())}
  function vietnamDay(utc){if(!utc)return '';var d=new Date(utc);if(isNaN(d))return '';var f=new Intl.DateTimeFormat('en-GB',{timeZone:VIETNAM,year:'numeric',month:'2-digit',day:'2-digit'});var p={};f.formatToParts(d).forEach(function(v){p[v.type]=v.value});return p.year+'-'+p.month+'-'+p.day}
  function vietnamTime(utc){if(!utc)return 'Chưa công bố';var d=new Date(utc);return isNaN(d)?'Chưa công bố':new Intl.DateTimeFormat('vi-VN',{timeZone:VIETNAM,day:'2-digit',month:'2-digit',year:'numeric',hour:'2-digit',minute:'2-digit',hourCycle:'h23'}).format(d)}
  function dateText(day){if(!day)return 'Chưa công bố';var a=day.split('-');return a[2]+'/'+a[1]+'/'+a[0]}
  function deadline(x){return x.deadline&&x.deadline.isoUtc?new Date(x.deadline.isoUtc):x.deadline&&x.deadline.date?new Date(x.deadline.date+'T12:00:00Z'):null}
  function validDeadline(x){var d=deadline(x);return x.verified===true&&x.deadline&&/^\d{4}-\d{2}-\d{2}$/.test(x.deadline.date||'')&&d&&!isNaN(d.getTime())}
  function current(x){if(!validDeadline(x))return false;return x.deadline.isoUtc?new Date(x.deadline.isoUtc).getTime()>Date.now():x.deadline.date>=nowVN()}
  function byDeadline(a,b){return deadline(a)-deadline(b)}
  function verified(){return state.catalog.filter(validDeadline).sort(byDeadline)}
  function upcoming(){return verified().filter(current)}
  function remaining(x){var d=deadline(x);if(!d)return '';var days=Math.ceil((d.getTime()-Date.now())/86400000);return days>0?'Còn khoảng '+days+' ngày':'Đã qua hạn'}
  function eligibilityClass(x){return x.eligibilityClass==='year3_eligible'?'red':x.eligibilityClass==='not_year3'?'blue':'gray'}
  function eligibilityLabel(x){return x.eligibilityClass==='year3_eligible'?'PHÙ HỢP NĂM 3':x.eligibilityClass==='not_year3'?'KHÔNG DÀNH CHO NĂM 3':'CHỜ XÁC MINH'}
  function dateInVietnam(x){return x.deadline&&x.deadline.isoUtc?vietnamDay(x.deadline.isoUtc):(x.deadline&&x.deadline.date)||''}
  function deadlineDisplay(x){return x.deadline&&x.deadline.isoUtc?vietnamTime(x.deadline.isoUtc):x.deadline&&x.deadline.date?dateText(x.deadline.date)+' · chưa rõ giờ':'Chưa công bố'}
  function deadlineKind(x){return x.deadline&&x.deadline.kind==='registration'?'Hạn đăng ký':'Hạn nộp bài'}
  function monthText(x){return (x.watchMonths||[]).length?(x.watchMonths||[]).map(function(n){return pad(n)}).join(', ') : 'Chưa rõ thời điểm'}

  function openSource(item){return '<a class="button-link" href="'+e(link(item.source))+'" target="_blank" rel="noopener noreferrer">Nguồn chính thức ↗</a>'}
  function tag(text){return '<span class="tag">'+e(text)+'</span>'}
  function renderMeta(){
    var count=upcoming().length;
    var red=state.catalog.filter(function(x){return x.eligibilityClass==='year3_eligible'&&!x.hiddenFromCompetitions}).length;
    var blue=state.catalog.filter(function(x){return x.eligibilityClass==='not_year3'&&!x.hiddenFromCompetitions}).length;
    metrics.innerHTML='<div class="metric"><strong>'+count+'</strong><span>Mốc thời hạn còn hiệu lực</span></div>'+
      '<div class="metric"><strong>'+red+'</strong><span>Phù hợp sinh viên năm 3*</span></div>'+
      '<div class="metric"><strong>'+blue+'</strong><span>Đồ án tốt nghiệp / Không đủ điều kiện</span></div>';
    document.getElementById('todayText').textContent='VIETNAM / '+dateText(nowVN());
    document.getElementById('heroTitle').innerHTML=state.view==='radar'?'Competition<br><em>Radar.</em>':'Opportunity<br><em>Calendar.</em>';
    document.getElementById('heroDescription').textContent=state.view==='radar'?
      'Tất cả cuộc thi trong danh mục, kèm đối tượng sinh viên năm 3 tại Việt Nam. Thông tin từng mùa cần xác minh trước khi nộp.':
      'Đỏ: có thể tham gia từ năm 3; xanh biển: không phù hợp hoặc yêu cầu đồ án tốt nghiệp; xám: còn phải xác minh. Chỉ gắn ngày khi có nguồn đáng tin cậy.';
    document.querySelectorAll('.nav-tab').forEach(function(b){var on=b.dataset.view===state.view;b.classList.toggle('active',on);b.setAttribute('aria-pressed',String(on))});
  }
  function contestCard(x,i){
    var ct=current(x),tone=eligibilityClass(x),d=x.deadline||{};
    return '<article class="contest '+tone+'">'+
      '<div class="contest-head"><span class="contest-index">COMPETITION / '+pad(i+1)+'</span>'+
      '<span class="status '+tone+'">'+eligibilityLabel(x)+'</span></div>'+
      '<h3>'+e(x.name)+'</h3><p>'+e(x.theme||'Thiết kế kiến trúc')+'</p>'+
      '<div class="tags">'+tag(x.region||'Quốc tế')+tag(x.type||'Cuộc thi')+tag(x.fee||'Phí: xem thể lệ')+'</div>'+
      '<p><b>Điều kiện:</b> '+e(x.eligibilityBasis||x.eligibility||'Chưa đủ thông tin để xác nhận năm 3.')+'</p>'+
      '<div class="contest-bottom"><div class="time"><span>'+deadlineKind(x)+' · giờ Việt Nam</span><br><strong>'+e(deadlineDisplay(x))+'</strong>'+
      '<br><span>'+e(ct?'Chưa tới hạn':'Mùa đã qua hoặc chưa mở')+'</span></div>'+openSource(x)+'</div></article>';
  }
  function watcherRow(x){return '<div class="source-row '+eligibilityClass(x)+'"><div><span class="status '+eligibilityClass(x)+'">'+eligibilityLabel(x)+'</span><strong>'+e(x.name)+'</strong><small>'+e(x.region||'')+' · '+(x.archived?'ĐÃ NGỪNG CHU KỲ':'CHƯA XÁC MINH DEADLINE MÙA MỚI')+'</small></div><a href="'+e(link(x.source))+'" target="_blank" rel="noopener noreferrer">Xem nguồn ↗</a></div>'}
  function candidatesUI(){
    var scan=state.status||{},s=scan.checkedAt?vietnamTime(scan.checkedAt):'Chưa có lần chạy tự động';
    var note=scan.sourcesChecked?('Nguồn truy xuất được: '+(scan.ok||0)+'/'+scan.sourcesChecked+'.'):'Chưa có báo cáo kiểm tra.';
    var items=state.discoveries.slice(0,14);
    var cards=items.map(function(c){return '<article class="update"><small>'+e(c.publisher||'Nguồn internet')+' · CHƯA XÁC MINH</small><h3>'+e(c.title)+'</h3><a href="'+e(link(c.url))+'" target="_blank" rel="noopener noreferrer">Xem thông báo ↗</a></article>'}).join('');
    return '<details class="fold" id="feed"><summary>PHÁT HIỆN TRÊN MẠNG / '+state.discoveries.length+' LIÊN KẾT</summary>'+
      '<div class="updates"><p>Quét tự động từ các website được chọn. Đây mới là <b>ứng viên cần đối chiếu</b>: chưa xác nhận quyền dự thi, năm, phí hoặc deadline. Không đưa tự động vào lịch.</p>'+
      '<p><b>Kiểm tra gần nhất:</b> '+e(s)+'. '+e(note)+'</p>'+
      (items.length?'<div class="update-list">'+cards+'</div>':'<div class="empty">Chưa phát hiện liên kết mới đủ điều kiện lọc sơ bộ.</div>')+
      (scan.errors&&scan.errors.length?'<p>Có '+scan.errors.length+' nguồn không truy xuất được. Lần quét sau sẽ thử lại.</p>':'')+
      '</div></details>';
  }
  function renderRadar(){
    var show=verified().filter(function(x){return state.filter==='all'||current(x)});
    var q=state.query.toLocaleLowerCase('vi-VN').trim();
    if(q)show=show.filter(function(x){return (x.name+' '+x.theme+' '+x.region).toLocaleLowerCase('vi-VN').includes(q)});
    var watch=state.catalog.filter(function(x){return !validDeadline(x)&&!x.hiddenFromCompetitions});
    if(q)watch=watch.filter(function(x){return (x.name+' '+x.theme+' '+x.region).toLocaleLowerCase('vi-VN').includes(q)});
    app.innerHTML='<div class="workspace-header"><div><div class="eyebrow">01 / VERIFIED EDITIONS</div><h2 class="section-heading">Danh sách cuộc thi</h2>'+
      '<div class="small">* “Chưa qua hạn” nghĩa là chưa đến deadline đã công bố, không bảo đảm ban tổ chức chưa thay đổi thể lệ.</div></div>'+
      '<button type="button" class="secondary-action" id="refresh">↻ Tải lại dữ liệu</button></div>'+
      '<div class="toolbar"><input id="search" class="search" aria-label="Tìm cuộc thi" placeholder="Tìm tên cuộc thi, chủ đề..." value="'+e(state.query)+'">'+
      '<button class="pill '+(state.filter==='current'?'active':'')+'" type="button" data-filter="current">Chưa qua hạn</button>'+
      '<button class="pill '+(state.filter==='all'?'active':'')+'" type="button" data-filter="all">Tất cả mùa đã xác minh</button>'+
      '<span class="count-text">'+show.length+' KẾT QUẢ</span></div>'+
      (show.length?'<div class="contest-list">'+show.map(contestCard).join('')+'</div>':'<div class="empty">Không có cuộc thi phù hợp với bộ lọc hiện tại.</div>')+
      '<div class="section-divider"></div><div class="eyebrow">02 / SOURCES TO WATCH</div><h2 class="section-heading">Nguồn theo dõi</h2>'+
      '<p class="small">Các cuộc thi có trong danh mục gốc nhưng chưa tìm thấy thông báo mùa hiện tại. Chỉ dẫn đến nguồn, không gắn mác “đang mở”.</p>'+
      '<details class="fold" id="watchers" open><summary>XEM '+watch.length+' CUỘC THI CHƯA CÓ DEADLINE XÁC MINH</summary><div class="source-list">'+watch.map(watcherRow).join('')+'</div></details>'+
      candidatesUI()+'<div class="note">Hệ thống lấy dữ liệu từ GitHub theo các đợt rà soát nguồn. Quét web tự động chỉ phát hiện thông báo, không thể thay thế việc đọc thể lệ ban tổ chức. Dữ liệu đã xác minh có ngày kiểm tra '+e(dateText(state.catalogDate))+'.</div>';
    document.getElementById('search').addEventListener('input',function(ev){state.query=ev.target.value;var pos=ev.target.selectionStart;renderRadar();document.getElementById('search').focus();document.getElementById('search').setSelectionRange(pos,pos)});
    document.querySelectorAll('[data-filter]').forEach(function(b){b.addEventListener('click',function(){state.filter=b.dataset.filter;renderRadar()})});
    document.getElementById('refresh').addEventListener('click',load);
  }
  function monthStart(){
    if(state.month)return state.month;
    return nowVN().slice(0,7);
  }
  function addMonth(ym,by){var a=ym.split('-').map(Number);var d=new Date(Date.UTC(a[0],a[1]-1+by,1));return d.getUTCFullYear()+'-'+pad(d.getUTCMonth()+1)}
  function eventEntries(targetYear){
    var list=[];
    verified().forEach(function(x){
      list.push({contest:x,day:dateInVietnam(x),label:deadlineKind(x),isoUtc:x.deadline.isoUtc||null,kind:x.deadline.kind,tentative:false});
      (x.milestones||[]).forEach(function(d){
        if(d.date&&/^\d{4}-\d{2}-\d{2}$/.test(d.date))list.push({contest:x,day:d.date,label:d.label||'Mốc nộp bài',isoUtc:null,kind:d.kind,tentative:false});
      });
    });
    // Green markers are historical analogies, NOT official future deadlines.
    // Never fabricate a day when we only know the approximate month.
    state.catalog.forEach(function(x){
      if(x.archived||x.hiddenFromCompetitions||validDeadline(x)||!x.historicalDeadline)return;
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
    return !x.archived&&!x.hiddenFromCompetitions&&!validDeadline(x)&&(x.watchMonths||[]).includes(month);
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
  function eventTime(o){
    return o.isoUtc?vietnamTime(o.isoUtc):dateText(o.day)+' · chưa công bố giờ chốt';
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
      '<p>'+e(x.eligibilityBasis||x.notes||'Cần kiểm tra thể lệ mùa tiếp theo.')+'</p>'+
      (x.dateConflict?'<p class="dispute">⚠ Hai mốc từ nguồn khác nhau: '+x.dateConflict.map(dateText).join(' và ')+'. Cần xác minh lại.</p>':'')+
      '<a href="'+e(link(x.eligibilitySource||x.source))+'" target="_blank" rel="noopener noreferrer">Đối chiếu nguồn ↗</a></article>';
  }
  function calendarView(){
    var month=monthStart(),a=month.split('-').map(Number),year=a[0],m=a[1]-1,first=(new Date(Date.UTC(year,m,1)).getUTCDay()+6)%7;
    var total=new Date(Date.UTC(year,m+1,0)).getUTCDate(),weeks=Math.ceil((first+total)/7),allEvents=eventEntries(year),index={};
    allEvents.forEach(function(o){(index[o.day]||(index[o.day]=[])).push(o)});
    var days=['T2','T3','T4','T5','T6','T7','CN'].map(function(x){return '<div class="cal-dow">'+x+'</div>'}).join('');
    for(var i=0;i<weeks*7;i++){
      var n=i-first+1,inside=n>0&&n<=total,day=year+'-'+pad(m+1)+'-'+pad(n),entries=inside?(index[day]||[]):[];
      var selected=entries.length&&state.selected===day;
      days+='<button type="button" '+(!inside?'disabled ':'')+'class="cal-day '+(!inside?'muted ':'')+(entries.length?'has ':'')+(selected?'selected ':'')+(day===nowVN()?'today':'')+'" data-day="'+(inside?day:'')+'">'+
        (inside?'<span class="day-number">'+n+'</span>':'')+
        entries.slice(0,3).map(function(o){return '<span class="cal-chip '+(o.tentative?'tentative':eligibilityClass(o.contest))+'" title="'+e(o.label+' - '+o.contest.name)+'">'+e(o.contest.name.length>23?o.contest.name.slice(0,23)+'…':o.contest.name)+'</span>'}).join('')+
        (entries.length>3?'<span class="more-chip">+'+(entries.length-3)+'</span>':'')+
        '</button>';
    }
    var upcomingList=allEvents.filter(function(x){return x.day>=nowVN()});
    var selection=state.selected?(index[state.selected]||[]):[];
    var details=(selection.length?selection:upcomingList).slice(0,12);
    var title=selection.length?'Ngày '+dateText(state.selected):'Các mốc sắp tới';
    var items=details.map(function(o){var c=o.contest;return '<div class="deadline-item '+(o.tentative?'tentative':eligibilityClass(c))+'"><span class="status '+(o.tentative?'tentative':eligibilityClass(c))+'">'+(o.tentative?'DỰ KIẾN · MÙA TRƯỚC':eligibilityLabel(c))+'</span><small>'+e(o.label)+' · '+e(c.region||'')+'</small>'+
      '<strong>'+e(c.name)+'</strong><small>'+e(o.tentative?('Ngày tham khảo: '+dateText(o.day)+' — CHƯA XÁC NHẬN'):eventTime(o))+'</small><br><small>Điều kiện: '+e(eligibilityLabel(c))+'</small><a href="'+e(link(o.tentative?o.source:c.source))+'" target="_blank" rel="noopener noreferrer">Xem nguồn mùa trước ↗</a></div>'}).join('');
    // Months from the reference document are hints only, never deadlines.
    var watchers=state.catalog.filter(function(x){return !validDeadline(x)&&!x.hiddenFromCompetitions&&!x.archived});
    var thisMonth=watchers.filter(function(x){return (x.watchMonths||[]).includes(m+1)});
    var others=watchers.filter(function(x){return !(x.watchMonths||[]).includes(m+1)});
    var stats={red:0,blue:0,gray:0};
    watchers.forEach(function(x){stats[eligibilityClass(x)]++});
    app.innerHTML='<div class="workspace-header"><div><div class="eyebrow">02 / COMPETITION CALENDAR</div><h2 class="section-heading">Lịch cuộc thi & mùa theo dõi</h2><div class="small">Ngày chính thức: đỏ/xanh biển. Ngày hoặc khoảng tháng tham khảo mùa trước: xanh lá.</div></div></div>'+
      calLegend()+
      '<div class="calendar-layout"><section class="calendar-panel"><div class="monthhead"><h2 class="monthtitle">Tháng '+pad(m+1)+' / '+year+'</h2>'+
      '<div><button id="prev" class="monthbtn" aria-label="Tháng trước">←</button> <button id="current" class="monthbtn">Tháng này</button> <button id="next" class="monthbtn" aria-label="Tháng sau">→</button></div></div>'+
      tentativeStrip(year,m+1)+'<div class="cal-grid">'+days+'</div><div class="note">Mốc xanh lá là ngày hoặc khoảng tháng tham khảo theo mùa trước, chưa phải lịch chính thức. Mốc đỏ/xanh dương/xám trên ngày là hạn đã công bố; điều kiện năm 3 xem ở nhãn của từng cuộc thi.</div></section>'+
      '<aside class="calendar-side"><div class="eyebrow">VERIFIED DATES</div><h2 class="section-heading">'+e(title)+'</h2>'+
      (items||'<div class="empty">Không có deadline tương lai đã được xác minh.</div>')+
      '<p class="small" style="margin-top:18px">* Màu đỏ dựa trên quy định hạng mục đã kiểm tra, có thể thay đổi ở mùa mới. Trước khi đăng ký luôn xem thể lệ gốc.</p></aside></div>'+
      '<div class="section-divider" id="season-watch"></div><div class="eyebrow">FOLLOW BY SEASON / NOT A DEADLINE</div><h2 class="section-heading">Các cuộc thi theo dõi tháng '+pad(m+1)+'</h2>'+
      '<div class="note">Màu xanh lá đánh dấu khoảng tháng dự kiến theo mùa trước. Không có nghĩa cuộc thi đã mở đăng ký. Mốc chính thức sẽ thay thế mốc xanh sau khi kiểm tra lại BTC.</div>'+
      (thisMonth.length?'<div class="watch-grid">'+thisMonth.map(watchCard).join('')+'</div>':'<div class="empty">Chưa có nguồn theo dõi đặc trưng cho tháng này.</div>')+
      '<details class="fold" id="otherWatchers" open><summary>TẤT CẢ CUỘC THI KHÁC CHƯA CÓ NGÀY / '+others.length+'</summary><div class="watch-grid">'+others.map(watchCard).join('')+'</div></details>';
    document.getElementById('prev').onclick=function(){state.month=addMonth(month,-1);state.selected=null;calendarView()};
    document.getElementById('next').onclick=function(){state.month=addMonth(month,1);state.selected=null;calendarView()};
    document.getElementById('current').onclick=function(){state.month=null;state.selected=null;calendarView()};
    document.querySelectorAll('.cal-day.has').forEach(function(b){b.onclick=function(){state.selected=b.dataset.day;calendarView()}});
  }
  function render(){renderMeta();if(state.view==='calendar')calendarView();else renderRadar()}
  async function fetchData(p){var r=await fetch('./data/'+p+'?v='+Date.now(),{cache:'no-store'});if(!r.ok)throw new Error('HTTP '+r.status);return r.json()}
  async function load(){
    app.innerHTML='<div class="loading">Đang đọc dữ liệu từ ARCH Competition...</div>';
    try{
      var catalog=await fetchData('catalog.json');
      state.catalog=Array.isArray(catalog.items)?catalog.items:[];
      state.catalogDate=catalog.verifiedAt||null;
      var extra=await Promise.allSettled([fetchData('discoveries.json'),fetchData('status.json')]);
      state.discoveries=extra[0].status==='fulfilled'&&Array.isArray(extra[0].value.items)?extra[0].value.items:[];
      state.status=extra[1].status==='fulfilled'?extra[1].value:null;
      render();
    }catch(err){
      app.innerHTML='<div class="empty">Không thể tải dữ liệu từ GitHub Pages. Vui lòng thử tải lại trang hoặc kiểm tra các file trong thư mục data.<br><br>'+e(err.message)+'</div>';
    }
  }
  document.querySelectorAll('.nav-tab').forEach(function(b){b.addEventListener('click',function(){state.view=b.dataset.view;render();window.scrollTo(0,0)})});
  load();
}());
