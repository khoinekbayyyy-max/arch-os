(function(){
  'use strict';
  var dialog=document.getElementById('donateDialog');
  if(!dialog)return;
  var opener=null;
  function open(event){if(dialog.open)return;opener=event.currentTarget;dialog.showModal();}
  document.querySelectorAll('#donateToggle,[data-donate-open]').forEach(function(button){button.addEventListener('click',open);});
  dialog.addEventListener('close',function(){if(opener&&opener.isConnected)opener.focus({preventScroll:true});});
}());
