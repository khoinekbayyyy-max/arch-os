/* ARCH Competition — two-module static UI. Source metadata only; no invented deadlines. */
(function () {
  'use strict';
  var app=document.getElementById('app'),metrics=document.getElementById('metrics');
  var state={view:'radar',filter:'all',query:'',month:null,selected:null,catalog:[],discoveries:[],userSubmissions:[],socialSources:[],socialFindings:[],socialCheckedAt:null,intelligence:null,status:null,catalogDate:null,calendarOnlyYear3:false,saved:[],cacheUsed:false,cacheSavedAt:null};
  var VIETNAM='Asia/Ho_Chi_Minh';
  try { state.saved=JSON.parse(localStorage.getItem('arch_competition_saved')||'[]');if(!Array.isArray(state.saved))state.saved=[]; } catch(_){state.saved=[];}
  function saveContest(id){var idx=state.saved.indexOf(id);if(idx>=0)state.saved.splice(idx,1);else state.saved.push(id);try{localStorage.setItem('arch_competition_saved',JSON.stringify(state.saved));}catch(_){}renderRadar()}
  function isSaved(id){return state.saved.includes(id)}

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
  function eligibilityLabel(x){return x.eligibilityClass==='year3_eligible'?'PHÙ HỢP NĂM 3':x.eligibilityClass==='not_year3'?'KHÔNG DÀNH CHO NĂM 3':'CHỜ XÁC MINH'}
  function dateInVietnam(x){return x.deadline&&x.deadline.isoUtc?vietnamDay(x.deadline.isoUtc):(x.deadline&&x.deadline.date)||''}
  function deadlineDisplay(x){return x.deadline&&x.deadline.isoUtc?vietnamTime(x.deadline.isoUtc):x.deadline&&x.deadline.date?dateText(x.deadline.date)+' · chưa rõ giờ':'Chưa công bố'}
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
  function contestCard(x,i){
    var tone=eligibilityClass(x),isOfficial=validDeadline(x),isReported=reportedDeadline(x),hasDate=isOfficial||isReported,upcomingDate=current(x);
    var status=isReported?'THEO BÀI ĐĂNG MỚI · CHỜ BTC XÁC NHẬN':isOfficial?(upcomingDate?'CÓ NGÀY ĐÃ XÁC MINH':'ĐÃ QUA HẠN'):x.historicalDeadline?'MÙA MỚI CHƯA CÔNG BỐ':'CHƯA CÓ HẠN MỚI';
    var dateTextHtml=hasDate?deadlineDisplay(x):(x.historicalDeadline?
      ('Khoảng '+dateText(String(Number(x.historicalDeadline.date.slice(0,4))+1)+x.historicalDeadline.date.slice(4))+' · DỰ KIẾN'):
      ((x.watchMonths||[]).length?'Theo dõi tháng '+monthText(x):'Chưa rõ tháng'));
    var timeTone=isReported?'reported':isOfficial?'official':(x.historicalDeadline?'tentative':'pending');
    var actionLabel=isSaved(x.id)?'★ Đang theo dõi':'☆ Theo dõi';
    return '<article class="contest '+tone+'">'+
      '<div class="contest-summary"><div class="contest-head"><span class="contest-index">COMPETITION / '+pad(i+1)+'</span>'+
      '<span class="status '+tone+'">'+eligibilityLabel(x)+'</span></div>'+
      '<div class="contest-qualifier '+timeTone+'">'+e(status)+'</div>'+
      '<h3>'+e(x.name)+'</h3><p>'+e(x.theme||'Thiết kế kiến trúc')+'</p>'+
      '<div class="tags">'+tag(x.region||'Quốc tế')+tag(x.type||'Cuộc thi')+'</div>'+
      '<details class="contest-detail"><summary>Xem điều kiện dự thi</summary><p><b>Điều kiện:</b> '+e(x.eligibilityBasis||x.eligibility||'Chưa đủ dữ liệu xác minh điều kiện năm học.')+'</p></details>'+
      (x.dateConflict?'<p class="dispute">⚠ Thông báo cũ và bài đăng mới có deadline khác nhau. Cần kiểm tra lại với BTC trước khi nộp.</p>':'')+
      ((x.milestoneMonths||[]).length?'<p class="stage-note">Giai đoạn tiếp theo: '+e(x.milestoneMonths.map(function(m){return m.month+" · "+m.label}).join("; "))+'</p>':'')+
      '</div><div class="contest-deadline"><div class="contest-bottom"><div class="time"><span>'+e(hasDate?deadlineKind(x):'Lịch dự kiến / chưa xác nhận')+'</span><br><strong class="'+timeTone+'">'+e(dateTextHtml)+'</strong></div>'+
      '<a class="button-link" href="'+e(link(x.source))+'" target="_blank" rel="noopener noreferrer">Nguồn ↗</a></div>'+
      '<div class="contest-actions"><button type="button" class="secondary-action" data-save="'+e(x.id)+'" aria-pressed="'+isSaved(x.id)+'">'+actionLabel+'</button>'+
      (x.eligibilitySource&&x.eligibilitySource!==x.source?'<a href="'+e(link(x.eligibilitySource))+'" target="_blank" rel="noopener noreferrer">Thể lệ đối tượng ↗</a>':'')+
      '</div></div></article>';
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
  function renderRadar(){
    var q=state.query.toLocaleLowerCase('vi-VN').trim();
    var all=state.catalog.filter(function(x){return !x.hiddenFromCompetitions&&!x.archived});
    var filters={all:function(x){return true},year3:function(x){return x.eligibilityClass==='year3_eligible'},official:function(x){return validDeadline(x)&&current(x)},reported:function(x){return reportedDeadline(x)},tentative:function(x){return !hasDatedDeadline(x)},ineligible:function(x){return x.eligibilityClass==='not_year3'},saved:function(x){return isSaved(x.id)}};
    var predicate=filters[state.filter]||filters.all;
    var show=all.filter(predicate).filter(function(x){
      return !q||[x.name,x.theme,x.region,x.eligibilityBasis].join(' ').toLocaleLowerCase('vi-VN').includes(q)
    });
    show.sort(function(a,b){
      var rank=function(x){return hasDatedDeadline(x)&&current(x)?0:hasDatedDeadline(x)?1:x.historicalDeadline?2:3};
      var d=rank(a)-rank(b);if(d)return d;
      if(hasDatedDeadline(a)&&hasDatedDeadline(b))return deadline(a)-deadline(b);
      return a.name.localeCompare(b.name,'vi');
    });
    var tabs=[['all','Tất cả'],['year3','Phù hợp năm 3'],['official','Có hạn chính thức'],['reported','Theo bài đăng · chờ BTC'],['tentative','Chưa có lịch mới'],['ineligible','Không phù hợp']];
    var savedTab='<button type="button" class="saved-card '+(state.filter==='saved'?'active':'')+'" data-filter="saved" aria-pressed="'+(state.filter==='saved')+'"><span>Đã lưu</span><span>'+state.saved.length+' mục</span></button>';
    var upcomingRows=upcoming().filter(function(x){return validDeadline(x)&&!x.archived&&!x.hiddenFromCompetitions}).slice(0,5).map(function(x){
      return '<a class="upcoming-row" href="'+e(link(x.source))+'" target="_blank" rel="noopener noreferrer"><span class="upcoming-date">'+e(dateText(dateInVietnam(x)))+'</span><span><strong>'+e(x.name)+'</strong><small>'+e(deadlineKind(x))+' · '+e(eligibilityLabel(x))+'</small></span></a>';
    }).join('');
    app.innerHTML='<div class="radar-layout">'+
      '<section class="glass-panel competition-panel" aria-label="Danh sách cuộc thi"><div class="workspace-header"><div><h2 class="section-heading">Cuộc thi kiến trúc</h2><span class="count-text">'+show.length+' / '+all.length+' mục</span></div><button type="button" class="secondary-action" id="refresh">Làm mới</button></div>'+
      '<div class="search-row"><input id="search" class="search" aria-label="Tìm cuộc thi" placeholder="Tìm tên, địa điểm, chủ đề..." value="'+e(state.query)+'"></div>'+
      (show.length?'<div class="contest-list">'+show.map(contestCard).join('')+'</div>':'<div class="empty">Không có cuộc thi phù hợp. Thử đổi bộ lọc hoặc từ khóa.</div>')+
      '<p class="small panel-note">Màu đối tượng dựa trên thể lệ được ghi nhận. Lịch xanh lá là tham khảo; kiểm tra lại mùa mới trước khi đăng ký.</p></section>'+
      '<aside class="radar-sidebar" aria-label="Bộ lọc và lịch sắp tới">'+
      '<section class="glass-panel filter-panel"><h2 class="section-heading">Bộ lọc</h2><div class="toolbar">'+tabs.map(function(t){return '<button type="button" class="pill '+(state.filter===t[0]?'active':'')+'" data-filter="'+t[0]+'" aria-pressed="'+(state.filter===t[0])+'">'+e(t[1])+'</button>'}).join('')+'</div></section>'+
      '<section class="glass-panel saved-panel">'+savedTab+'</section>'+
      '<section class="glass-panel upcoming-panel"><h2 class="section-heading">Hạn sắp tới</h2><p class="small">Chỉ mốc đã xác minh</p>'+(upcomingRows||'<p class="small">Chưa có hạn tương lai đã xác minh.</p>')+'</section>'+
      '<section class="glass-panel health-panel"><h2 class="section-heading">Tình trạng Radar</h2>'+statusPanel()+'<a class="queue-link" href="#source-queue">Xem thông báo và nguồn tin</a></section>'+
      '</aside></div>'+
      '<section class="glass-panel source-queue" id="source-queue"><h2 class="section-heading">Thông báo mới cần rà soát</h2>'+
      intelligenceUI()+candidatesUI()+userSubmissionsUI()+socialRadarUI()+
      '<div class="note"><b>Nguyên tắc an toàn:</b> ngày xanh lá không phải hạn nộp thật, nguồn 403/404 không chứng minh giải bị hủy. Dữ liệu các mùa đã kiểm chứng cập nhật lần cuối '+e(dateText(state.catalogDate))+'. Các cuộc thi đã ngừng tổ chức không được đưa vào lịch.</div></section>';
    document.getElementById('search').addEventListener('input',function(ev){state.query=ev.target.value;var pos=ev.target.selectionStart;renderRadar();var inp=document.getElementById('search');inp.focus();inp.setSelectionRange(pos,pos)});
    document.querySelectorAll('[data-filter]').forEach(function(b){b.addEventListener('click',function(){state.filter=b.dataset.filter;renderRadar()})});
    document.querySelectorAll('[data-save]').forEach(function(b){b.addEventListener('click',function(){saveContest(b.dataset.save)})});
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
      list.push({contest:x,day:dateInVietnam(x),label:deadlineKind(x),isoUtc:x.deadline.isoUtc||null,kind:x.deadline.kind,tentative:false,reported:reportedDeadline(x)});
      (x.milestones||[]).forEach(function(d){
        if(d.date&&/^\d{4}-\d{2}-\d{2}$/.test(d.date))list.push({contest:x,day:d.date,label:d.label||'Mốc nộp bài',isoUtc:null,kind:d.kind,tentative:false});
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
    var items=details.map(function(o){var c=o.contest;return '<div class="deadline-item '+(o.tentative?'tentative':eligibilityClass(c))+'"><span class="status '+(o.tentative?'tentative':eligibilityClass(c))+'">'+(o.tentative?'DỰ KIẾN · MÙA TRƯỚC':o.reported?'BÀI ĐĂNG · CHỜ BTC XÁC NHẬN':eligibilityLabel(c))+'</span><small>'+e(o.label)+' · '+e(c.region||'')+'</small>'+
      '<strong>'+e(c.name)+'</strong><small>'+e(o.tentative?('Ngày tham khảo: '+dateText(o.day)+' — CHƯA XÁC NHẬN'):eventTime(o))+'</small><br>'+(o.reported?'<small class="reported-note">BÀI ĐĂNG TRUYỀN THÔNG — CHƯA ĐỐI CHIẾU BTC; khác thông báo cũ</small>':'')+'<small>Điều kiện: '+e(eligibilityLabel(c))+'</small><a href="'+e(link(o.tentative?o.source:c.source))+'" target="_blank" rel="noopener noreferrer">'+(o.tentative?'Nguồn mùa trước ↗':o.reported?'Xem bài đăng mới ↗':'Thể lệ chính thức ↗')+'</a></div>'}).join('');
    // Months from the reference document are hints only, never deadlines.
    var watchers=state.catalog.filter(function(x){return !hasDatedDeadline(x)&&!x.hiddenFromCompetitions&&!x.archived&&(!state.calendarOnlyYear3||x.eligibilityClass==='year3_eligible')});
    var thisMonth=watchers.filter(function(x){return (x.watchMonths||[]).includes(m+1)});
    var others=watchers.filter(function(x){return !(x.watchMonths||[]).includes(m+1)});
    var stats={red:0,blue:0,gray:0};
    watchers.forEach(function(x){stats[eligibilityClass(x)]++});
    app.innerHTML='<section class="glass-panel calendar-shell">'+statusPanel()+'<div class="workspace-header"><div><div class="eyebrow">02 / COMPETITION CALENDAR</div><h2 class="section-heading">Lịch cuộc thi & mùa theo dõi</h2><div class="small">Ngày chính thức: đỏ/xanh biển. Ngày hoặc khoảng tháng tham khảo mùa trước: xanh lá.</div></div></div>'+
      calLegend()+
      '<div class="note">Mốc từ bài đăng truyền thông chưa đối chiếu được văn bản cập nhật của BTC sẽ hiển thị theo điều kiện năm học, kèm cảnh báo riêng. Không xuất các mốc này vào lịch .ics chính thức.</div>'+
      '<div class="calendar-options"><label><input id="onlyYear3" type="checkbox" '+(state.calendarOnlyYear3?'checked':'')+'> Chỉ cuộc thi phù hợp năm 3</label><button type="button" class="secondary-action" id="exportICS">↓ Tải lịch chính thức (.ics)</button><span class="small">Chỉ xuất các mốc có giờ xác minh</span></div>'+
      '<div class="calendar-layout"><section class="calendar-panel"><div class="monthhead"><h2 class="monthtitle">Tháng '+pad(m+1)+' / '+year+'</h2>'+
      '<div class="month-controls"><label class="month-jump-label" for="jumpMonth">Tháng</label><select id="jumpMonth" class="month-jump" aria-label="Chọn tháng">'+
      Array.from({length:12},function(_,i){var v=pad(i+1);return '<option value="'+v+'"'+(i===m?' selected':'')+'>'+v+'</option>'}).join('')+
      '</select><label class="month-jump-label" for="jumpYear">Năm</label><select id="jumpYear" class="month-jump" aria-label="Chọn năm">'+
      Array.from({length:6},function(_,i){var y=2026+i;return '<option value="'+y+'"'+(year===y?' selected':'')+'>'+y+'</option>'}).join('')+
      '</select><button id="prev" class="monthbtn" aria-label="Tháng trước">←</button> <button id="current" class="monthbtn">Tháng này</button> <button id="next" class="monthbtn" aria-label="Tháng sau">→</button></div></div>'+
      monthOnlyMilestones(year,m+1)+tentativeStrip(year,m+1)+'<div class="cal-grid">'+days+'</div><div class="note">Mốc xanh lá là ngày hoặc khoảng tháng tham khảo theo mùa trước, chưa phải lịch chính thức. Mốc đỏ/xanh dương/xám trên ngày có thể là hạn chính thức hoặc mốc bài đăng còn cần xác minh (xem nhãn chi tiết).</div></section>'+
      '<aside class="calendar-side"><div class="eyebrow">DEADLINE SOURCES · VERIFIED / REPORTED</div><h2 class="section-heading">'+e(title)+'</h2>'+
      (items||'<div class="empty">Không có deadline tương lai đã được xác minh.</div>')+
      '<p class="small" style="margin-top:18px">* Màu đỏ dựa trên quy định hạng mục đã kiểm tra, có thể thay đổi ở mùa mới. Trước khi đăng ký luôn xem thể lệ gốc.</p></aside></div>'+
      '<div class="section-divider" id="season-watch"></div><div class="eyebrow">FOLLOW BY SEASON / NOT A DEADLINE</div><h2 class="section-heading">Các cuộc thi theo dõi tháng '+pad(m+1)+'</h2>'+
      '<div class="note">Màu xanh lá đánh dấu khoảng tháng dự kiến theo mùa trước. Không có nghĩa cuộc thi đã mở đăng ký. Mốc chính thức sẽ thay thế mốc xanh sau khi kiểm tra lại BTC.</div>'+
      (thisMonth.length?'<div class="watch-grid">'+thisMonth.map(watchCard).join('')+'</div>':'<div class="empty">Chưa có nguồn theo dõi đặc trưng cho tháng này.</div>')+
      '<details class="fold" id="otherWatchers" open><summary>TẤT CẢ CUỘC THI KHÁC CHƯA CÓ NGÀY / '+others.length+'</summary><div class="watch-grid">'+others.map(watchCard).join('')+'</div></details></section>';
    document.getElementById('onlyYear3').onchange=function(ev){state.calendarOnlyYear3=ev.target.checked;state.selected=null;calendarView()};
    document.getElementById('exportICS').onclick=exportICS;
    var jump=function(){var y=document.getElementById('jumpYear').value,v=document.getElementById('jumpMonth').value;if(/^20\d{2}$/.test(y)&&/^(0[1-9]|1[0-2])$/.test(v)){state.month=y+'-'+v;state.selected=null;calendarView()}};
    document.getElementById('jumpMonth').onchange=jump;
    document.getElementById('jumpYear').onchange=jump;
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
  load();
}());
