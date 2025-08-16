
// -------- Page Transitions Manager (non-breaking) --------
(function(){
  const ACTIVE_CLASS = 'active';

  function currentPage(){
    // prefer element with .page.active, fallback to most visible .page
    let p = document.querySelector('.page.'+ACTIVE_CLASS);
    if(p) return p;
    const pages = Array.from(document.querySelectorAll('.page'));
    // pick the one not hidden (display!=none)
    return pages.find(el => getComputedStyle(el).display!=='none') || pages[0] || null;
  }

  function showInstant(id){
    document.querySelectorAll('.page').forEach(p=>p.classList.remove(ACTIVE_CLASS));
    const t = document.getElementById(id);
    if(t){ t.classList.add(ACTIVE_CLASS); }
  }

  function animateTo(id, style='slide'){
    const from = currentPage();
    const to = document.getElementById(id);
    if(!to){ showInstant(id); return; }
    if(from===to) return;

    // Ensure target visible for animation
    to.classList.add(ACTIVE_CLASS);

    // Apply exit/enter classes
    const exitCls = style==='fade' ? 'fade-exit' : 'page-exit';
    const enterCls= style==='fade' ? 'fade-enter': 'page-enter';

    from && from.classList.add(exitCls);
    to.classList.add(enterCls);

    function cleanup(){
      from && from.classList.remove(exitCls, ACTIVE_CLASS);
      to.classList.remove(enterCls);
    }
    const done = ()=>{ cleanup(); from && from.removeEventListener('animationend', done); };
    if(from){ from.addEventListener('animationend', done); }
    else { setTimeout(cleanup, 380); }
  }

  // Expose safe API
  window.KPTRANS = { animateTo, showInstant };

  // If app has a global showPage, we wrap it
  const oldShow = window.showPage;
  if(typeof oldShow === 'function'){
    window.showPage = function(id){
      animateTo(id, 'slide');
    }
  }

  // Generic click handler for [data-nav]
  document.addEventListener('click', e=>{
    const btn = e.target.closest('[data-nav]');
    if(!btn) return;
    const to = btn.getAttribute('data-nav');
    if(!to) return;
    e.preventDefault();
    animateTo(to, btn.dataset.transition || 'slide');
  });
})();
