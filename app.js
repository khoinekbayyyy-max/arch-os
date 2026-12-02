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
  function deadline(x){return x.deadline&&x.deadline.isoUtc?new Date(x.deadline.isoUtc):null}
  function validDeadline(x){var d=deadline(x);return x.verified===true&&d&&!isNaN(d.getTime())}
  function current(x){var d=deadline(x);return validDeadline(x)&&d.getTime()>Date.now()}
  function byDeadline(a,b){return deadline(a)-deadline(b)}
  function verified(){return state.catalog.filter(validDeadline).sort(byDeadline)}
  function upcoming(){return verified().filter(current)}
  function remaining(x){var d=deadline(x);if(!d)return '';var days=Math.ceil((d.getTime()-Date.now())/86400000);return days>0?'Còn khoảng '+days+' ngày':'Đã qua hạn'}
  function openSource(item){return '<a class="button-link" href="'+e(link(item.source))+'" target="_blank" rel="noopener noreferrer">Nguồn chính thức ↗</a>'}
  function tag(text){return '<span class="tag">'+e(text)+'</span>'}
  function renderMeta(){
    var count=upcoming().length;var watch=state.catalog.filter(function(x){return !x.verified&&!x.hiddenFromCompetitions}).length;
    var candidates=state.discoveries.length;
    metrics.innerHTML='<div class="metric"><strong>'+count+'</strong><span>Deadline còn hiệu lực*</span></div>'+
      '<div class="metric"><strong>'+watch+'</strong><span>Nguồn cần theo dõi</span></div>'+
      '<div class="metric"><strong>'+candidates+'</strong><span>Liên kết đang thẩm định</span></div>';
    document.getElementById('todayText').textContent='VIETNAM / '+dateText(nowVN());
    document.getElementById('heroTitle').innerHTML=state.view==='radar'?'Competition<br><em>Radar.</em>':'Opportunity<br><em>Calendar.</em>';
    document.getElementById('heroDescription').textContent=state.view==='radar'?
      'Tập trung những mùa thi đã có thông báo chính thức. Các nguồn chưa có mùa thi mới được tách riêng; không gán deadline suy đoán.':
      'Lịch hạn nộp đã xác minh, quy đổi sang giờ Việt Nam (UTC+7). Không có hạn nộp được dự đoán từ mùa trước.';
    document.querySelectorAll('.nav-tab').forEach(function(b){var on=b.dataset.view===state.view;b.classList.toggle('active',on);b.setAttribute('aria-pressed',String(on))});
  }
  function contestCard(x,i){
    var d=x.deadline,ct=current(x);
    return '<article class="contest">'+
      '<div class="contest-head"><span class="contest-index">COMPETITION / '+pad(i+1)+'</span>'+
      '<span class="status '+(ct?'':'pending')+'">'+(ct?'CHƯA QUA HẠN':'ĐÃ QUA HẠN')+'</span></div>'+
      '<h3>'+e(x.name)+'</h3><p>'+e(x.theme||'Thiết kế kiến trúc')+'</p>'+
      '<div class="tags">'+tag(x.region||'Quốc tế')+tag(x.type||'Cuộc thi')+tag(x.fee||'Phí: cần xem nguồn')+'</div>'+
      '<p><b>Đối tượng:</b> '+e(x.eligibility||'Xem thể lệ trên nguồn chính thức.')+'</p>'+
      '<div class="contest-bottom"><div class="time"><span>Hạn nộp giờ Việt Nam</span><br><strong>'+e(vietnamTime(d.isoUtc))+'</strong>'+
      '<br><span>Gốc: '+e(dateText(d.date)+' '+d.time+' '+d.timezone)+'</span></div>'+openSource(x)+'</div></article>';
  }
  function watcherRow(x){return '<div class="source-row"><div><strong>'+e(x.name)+'</strong><small>'+e(x.region||'')+' / CHƯA XÁC MINH MÙA MỚI</small></div><a href="'+e(link(x.source))+'" target="_blank" rel="noopener noreferrer">Xem nguồn ↗</a></div>'}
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
    var watch=state.catalog.filter(function(x){return !x.verified&&!x.hiddenFromCompetitions});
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
      '<details class="fold" id="watchers"><summary>XEM '+watch.length+' NGUỒN CHỜ XÁC MINH</summary><div class="source-list">'+watch.map(watcherRow).join('')+'</div></details>'+
      candidatesUI()+'<div class="note">Hệ thống lấy dữ liệu từ GitHub theo các đợt rà soát nguồn. Quét web tự động chỉ phát hiện thông báo, không thể thay thế việc đọc thể lệ ban tổ chức. Dữ liệu đã xác minh có ngày kiểm tra '+e(dateText(state.catalogDate))+'.</div>';
    document.getElementById('search').addEventListener('input',function(ev){state.query=ev.target.value;var pos=ev.target.selectionStart;renderRadar();document.getElementById('search').focus();document.getElementById('search').setSelectionRange(pos,pos)});
    document.querySelectorAll('[data-filter]').forEach(function(b){b.addEventListener('click',function(){state.filter=b.dataset.filter;renderRadar()})});
    document.getElementById('refresh').addEventListener('click',load);
  }
  function monthStart(){if(state.month)return state.month;var u=upcoming()[0];return u?vietnamDay(u.deadline.isoUtc).slice(0,7):nowVN().slice(0,7)}
  function addMonth(ym,by){var a=ym.split('-').map(Number);var d=new Date(Date.UTC(a[0],a[1]-1+by,1));return d.getUTCFullYear()+'-'+pad(d.getUTCMonth()+1)}
  function calendarView(){
    var month=monthStart(),a=month.split('-').map(Number),year=a[0],m=a[1]-1,first=(new Date(Date.UTC(year,m,1)).getUTCDay()+6)%7;
    var total=new Date(Date.UTC(year,m+1,0)).getUTCDate(),weeks=Math.ceil((first+total)/7),index={};
    verified().forEach(function(x){var k=vietnamDay(x.deadline.isoUtc);(index[k]||(index[k]=[])).push(x)});
    var days=['T2','T3','T4','T5','T6','T7','CN'].map(function(x){return '<div class="cal-dow">'+x+'</div>'}).join('');
    for(var i=0;i<weeks*7;i++){
      var n=i-first+1,inside=n>0&&n<=total,day=year+'-'+pad(m+1)+'-'+pad(n),entries=inside?(index[day]||[]):[];
      var selected=entries.length&&state.selected===day;
      days+='<button type="button" '+(!inside?'disabled ':'')+'class="cal-day '+(!inside?'muted ':'')+(entries.length?'has ':'')+(selected?'selected ':'')+(day===nowVN()?'today':'')+'" data-day="'+(inside?day:'')+'">'+
        (inside?'<span class="day-number">'+n+'</span>':'')+
        entries.slice(0,2).map(function(c){return '<span class="cal-chip">'+e(c.name.length>23?c.name.slice(0,23)+'…':c.name)+'</span>'}).join('')+
        '</button>';
    }
    var upcomingList=verified().filter(function(x){return x.deadline.isoUtc>=new Date(Date.now()-86400000).toISOString()});
    var selection=state.selected?(index[state.selected]||[]):[];
    var details=(selection.length?selection:upcomingList).slice(0,7);
    var title=selection.length?'Hạn nộp ngày '+dateText(state.selected):'Deadline sắp tới';
    var items=details.map(function(c){return '<div class="deadline-item"><small>'+e(c.region)+' · '+e(c.deadline.timezone)+'</small>'+
      '<strong>'+e(c.name)+'</strong><small>Giờ Việt Nam: '+e(vietnamTime(c.deadline.isoUtc))+'</small><br><a href="'+e(link(c.source))+'" target="_blank" rel="noopener noreferrer">Xem thể lệ chính thức ↗</a></div>'}).join('');
    app.innerHTML='<div class="workspace-header"><div><div class="eyebrow">02 / VERIFIED DEADLINES</div><h2 class="section-heading">Lịch nộp bài</h2></div></div>'+
      '<div class="calendar-layout"><section class="calendar-panel"><div class="monthhead"><h2 class="monthtitle">Tháng '+pad(m+1)+' / '+year+'</h2>'+
      '<div><button id="prev" class="monthbtn" aria-label="Tháng trước">←</button> <button id="current" class="monthbtn">Gần nhất</button> <button id="next" class="monthbtn" aria-label="Tháng sau">→</button></div></div>'+
      '<div class="cal-grid">'+days+'</div><div class="note">Mốc trên lịch đã quy đổi về giờ Việt Nam (UTC+7). Ví dụ deadline 23:59 CET ở châu Âu sẽ sang sáng ngày hôm sau tại Việt Nam.</div></section>'+
      '<aside class="calendar-side"><div class="eyebrow">DEADLINE INDEX</div><h2 class="section-heading">'+e(title)+'</h2>'+
      (items||'<div class="empty">Chưa có deadline xác minh trong thời gian này.</div>')+
      '<p class="small" style="margin-top:18px">Luôn bấm vào nguồn chính thức trước khi nộp hồ sơ; hạn và điều kiện có thể được ban tổ chức điều chỉnh.</p></aside></div>';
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
