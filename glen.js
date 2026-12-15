(function(){
  // Tabs live in the URL hash (#coffee, #noncoffee, ...). Item data comes from menu.json.
  // Coffee is hidden for now; add 'coffee' back here and drop `hidden` on its link in index.html.
  var TABS = ['menu','noncoffee','bites'];
  var DEFAULT_TAB = 'menu';
  var data = null;
  var list = document.getElementById('tab-list');
  var board = document.getElementById('tab-menu');

  function nameHtml(n){
    var p = String(n).split(' | ');
    if (p.length < 2) return esc(n);
    return esc(p[0]) + ' <span class="th">| ' + esc(p.slice(1).join(' | ')) + '</span>';
  }
  function esc(s){
    return String(s).replace(/[&<>"]/g, function(c){
      return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c];
    });
  }

  function priceHtml(it){
    var out = [];
    if (it.hot != null) out.push('<span class="p hot"><i>hot</i>' + esc(it.hot) + '</span>');
    if (it.cold != null) out.push('<span class="p cold"><i>iced</i>' + esc(it.cold) + '</span>');
    if (it.price != null) out.push('<span class="p">' + esc(it.price) + '</span>');
    return out.join('');
  }

  function render(key){
    var t = data && data.tabs[key];
    if (!t){ list.innerHTML = '<p class="tab-intro">Loading…</p>'; return; }
    var h = '<h2 class="tab-title">' + esc(t.title) + '</h2>';
    if (t.intro) h += '<p class="tab-intro">' + esc(t.intro) + '</p>';
    h += '<svg class="flourish" viewBox="0 0 150 14" aria-hidden="true"><path d="M2 8 Q38 1 75 7 T148 6" fill="none" stroke="rgba(243,239,228,.45)" stroke-width="2" stroke-linecap="round"/></svg>';
    if (t.placeholder){
      h += '<div class="draft-note"><b>Coming soon</b>The real ' + esc(t.title.toLowerCase()) + ' list is on its way. These lines are placeholders.</div>';
    }
    (t.sections || []).forEach(function(s){
      h += '<div class="sec"><div class="sec-head"><h3>' + esc(s.title) + '</h3></div>';
      var withImg = (s.items || []).some(function(it){ return it.img && !it.hidden; });
      (s.items || []).forEach(function(it){
        if (it.hidden) return;
        var thumb = '';
        if (withImg){
          thumb = it.img
            ? '<img class="thumb" src="' + esc(it.img) + '" alt="' + esc(it.name) + '" loading="lazy">'
            : '<span class="thumb blank" aria-hidden="true"></span>';
        }
        h += '<div class="row' + (it.placeholder ? ' ph' : '') + (withImg ? ' has-thumb' : '') + '">' + thumb +
          '<span class="name">' + nameHtml(it.name) +
          (it.note ? '<span class="note">(' + esc(it.note) + ')</span>' : '') +
          (it.check ? '<span class="check" title="Price to confirm">check</span>' : '') +
          '</span><span class="dots"></span><span class="prices">' + priceHtml(it) + '</span></div>';
      });
      h += '</div>';
    });
    if (t.sweetness){
      h += '<div class="sweet"><b>Choose your sweetness</b><ol>';
      t.sweetness.forEach(function(s){
        h += '<li' + (s.default ? ' class="def"' : '') + '><span>' + esc(s.label) + '</span><strong>' + esc(s.ml) + '</strong></li>';
      });
      h += '</ol></div>';
    }
    if (t.footer){
      h += '<div class="sec-foot"><b>Make it yours</b>' + esc(t.footer) + '</div>';
    }
    list.innerHTML = h;
  }

  function show(){
    var key = (location.hash || '#' + DEFAULT_TAB).slice(1);
    if (TABS.indexOf(key) < 0) key = DEFAULT_TAB;
    document.querySelectorAll('.tabs a').forEach(function(a){
      if (a.getAttribute('data-tab') === key) a.setAttribute('aria-current','page');
      else a.removeAttribute('aria-current');
    });
    board.hidden = key !== 'menu';
    list.hidden = key === 'menu';
    if (key !== 'menu') render(key);
    var cur = document.querySelector('.tabs a[aria-current]');
    if (cur && cur.scrollIntoView) cur.scrollIntoView({block:'nearest', inline:'center'});
  }

  window.addEventListener('hashchange', function(){ show(); window.scrollTo(0,0); });
  show();

  fetch('menu.json?v=' + Math.floor(Date.now() / 60000))
    .then(function(r){ if (!r.ok) throw new Error(r.status); return r.json(); })
    .then(function(d){ data = d; show(); })
    .catch(function(){ list.innerHTML = '<p class="tab-intro">Menu could not load. Please refresh.</p>'; });
})();
