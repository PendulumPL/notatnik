(() => {
  const native = window.chrome.webview.hostObjects.sync.store;
  window.NotebookAndroid = {
    pinMaterial: value=>native.pinMaterial(value),
    cancelPreview: ()=>{},
    privateView: ()=>{},
    load: () => native.load(),
    save: data => native.save(data),
    clipboard: () => native.clipboard(),
    openLink: url => native.openLink(url),
    canNotify: () => true,
    canScheduleExactly: () => true,
    requestNotificationsIfNeeded() {}
  };
  window.flushDesktopDraft = () => document.dispatchEvent(new Event('desktop-flush'));
  window.addEventListener('DOMContentLoaded', () => {
    const q = s => document.querySelector(s);
    const home = () => !q('.np-home').hidden;
    const quick = q('[data-action=write]');
    const hint = document.createElement('span');
    hint.className = 'shortcuts';
    hint.textContent = 'Ctrl + F   Szukaj     ·     Ctrl + N   Nowa notatka';
    q('.np-notes-head h2').after(hint);
    for (const panel of document.querySelectorAll('.np-reminder')) {
      const info=document.createElement('small');
      info.textContent='Przypomnienia działają, gdy Notatnik jest otwarty lub zminimalizowany.';
      panel.append(info);
    }
    document.addEventListener('keydown', e => {
      if(e.defaultPrevented||q('dialog[open]'))return;
      let action;
      if(e.ctrlKey && !e.altKey) {
        if(e.code==='KeyS' && ((home()&&!q('.np-entry').hidden) || !q('[data-view=write]').hidden))action=()=>q('.np-compose .np-save').click();
        if(e.code==='KeyF')action=()=>window.notebookIntent('search');
        if(e.code==='KeyN' && home())action=()=>quick.click();
      } else if(e.key==='Escape')action=window.notebookBack;
      else if(!q('[data-view=detail]').hidden && !e.target.closest('input,select,textarea')) {
        if(e.key==='ArrowRight')action=()=>q('[data-step="1"]').click();
        if(e.key==='ArrowLeft')action=()=>q('[data-step="-1"]').click();
      }
      if(action){e.preventDefault();action();}
    });
    let last=0;
    q('.np-notes').addEventListener('wheel',e=>{
      if(!e.ctrlKey || q('.np-zoom').hidden)return;
      e.preventDefault();
      if(Date.now()-last<170)return;
      last=Date.now();
      q('.np-zoom').children[e.deltaY<0?1:0].click();
    },{passive:false});
  });
})();
