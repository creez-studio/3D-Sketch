// ============================================================
//  White theme
//
//  Goal: a clean white sheet instead of the stock off-white / tan
//  paper — while leaving the app's colour language intact.
//
//  Deliberately NOT monochrome. The axis colours (X red, Y green,
//  Z blue), the navigation gizmo, the colour swatches and the pen
//  colour are all part of how the tool communicates, so they stay
//  exactly as the base app draws them. Only surfaces change:
//  the 3D viewport, the page, the toolbars and the panels go white.
//
//  This builds on the app's own 'light' theme rather than its 'eink'
//  theme, because 'eink' deliberately strips colour out of the grid
//  and the controls — which is the opposite of what we want here.
// ============================================================
(function(){
  'use strict';

  function ready(){
    if(typeof setUITheme!=='function' || typeof setBgColor!=='function' ||
       typeof scene==='undefined'){
      return setTimeout(ready,60);
    }
    init();
  }
  if(document.readyState==='complete'||document.readyState==='interactive') ready();
  else document.addEventListener('DOMContentLoaded',ready);

  function init(){
    injectCSS();
    apply();
    // The app restores its own theme/background from storage a moment after
    // boot, so re-assert ours a few times while that settles.
    [120, 400, 900, 1800, 3000].forEach(function(t){ setTimeout(apply, t); });
  }

  function apply(){
    try{
      setUITheme('light');            // keeps colour, light chrome
      setBgColor('#ffffff','white');  // white 3D viewport
      if(scene) scene.background = new THREE.Color(0xffffff);
      if(typeof markDirty==='function') markDirty();
    }catch(e){ console.warn('[theme-white]', e); }
  }

  function injectCSS(){
    var css = ''+
      // Surfaces only: white paper, white panels. Ink stays the app's
      // dark navy so text and icons keep their intended weight, and
      // every accent colour in the UI is left untouched.
      ':root, body, body[data-theme="light"]{'+
        '--bg:#ffffff !important;'+
        '--pan:#ffffff !important;'+
      '}'+
      'html,body{background:#fff !important}'+
      '#cc{background:#fff !important}'+
      // the stock paper-grain overlay reads as beige on white
      '#cc::after{display:none !important}'+
      // flat white panels with a soft grey rule instead of the tan border
      '.card{background:#fff !important;border-color:#d8d8dd !important;'+
        'box-shadow:0 1px 6px rgba(0,0,0,.06) !important}';

    var s = document.createElement('style');
    s.id = 'theme-white';
    s.textContent = css;
    document.head.appendChild(s);
  }

  window._themeWhite = { apply: apply };
})();
