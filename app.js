(function () {
  var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };

  // menú móvil
  var burger = $('.burger'), menu = $('#menu');
  if (burger) burger.addEventListener('click', function () {
    var a = burger.getAttribute('aria-expanded') === 'true';
    burger.setAttribute('aria-expanded', String(!a)); menu.classList.toggle('abierto', !a);
  });

  // cabecera al bajar
  var cab = $('.cab');
  function onCab() { cab.classList.toggle('sol', scrollY > 30); }
  addEventListener('scroll', onCab, { passive: true }); onCab();

  // aparición
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('visto'); io.unobserve(e.target); } }); }, { rootMargin: '0px 0px -8% 0px' });
    $$('[data-reveal]').forEach(function (el) { io.observe(el); });
  } else $$('[data-reveal]').forEach(function (el) { el.classList.add('visto'); });

  function prog(el) { var r = el.getBoundingClientRect(); var h = el.offsetHeight - innerHeight; return Math.min(1, Math.max(0, -r.top / (h || 1))); }

  var tareas = [];
  // escena del hero: las fotos se abren hacia fuera
  var esc = $('[data-esc]');
  if (esc && !reduce) {
    var fls = $$('.fl', esc), cc = $('.esc-c', esc);
    tareas.push(function () {
      var p = prog(esc), w = innerWidth, h = innerHeight;
      fls.forEach(function (f) {
        var cs = getComputedStyle(f), v = parseFloat(f.dataset.v), x = parseFloat(cs.getPropertyValue('--x')) / 100 - .45, y = parseFloat(cs.getPropertyValue('--y')) / 100 - .45;
        f.style.setProperty('--tx', (x * w * .3 * p * v).toFixed(1) + 'px');
        f.style.setProperty('--ty', (y * h * .35 * p * v - p * 120 * v).toFixed(1) + 'px');
        f.style.setProperty('--s', (1 + p * .12 * v).toFixed(3));
      });
      cc.style.setProperty('--cy', (-p * 40).toFixed(1) + 'px');
      cc.style.setProperty('--co', Math.max(0, 1 - Math.max(0, p - .8) * 4).toFixed(2));
    });
  }
  // manifiesto palabra a palabra
  var mani = $('[data-mani]');
  if (mani) {
    var ws = $$('span', mani);
    tareas.push(function () { var rr = mani.getBoundingClientRect(); var p = reduce ? 1 : (innerHeight * .55 - rr.top) / (rr.height - innerHeight * .6); var n = Math.round(p * ws.length); ws.forEach(function (w, i) { w.classList.toggle('on', i < n); }); });
  }
  // deslizadores horizontales
  $$('[data-desliza]').forEach(function (d) {
    if (reduce) return;
    tareas.push(function () {
      var r = d.parentNode.getBoundingClientRect(); if (r.bottom < 0 || r.top > innerHeight) return;
      var p = (innerHeight - r.top) / (innerHeight + r.height);
      var max = Math.max(0, d.scrollWidth - innerWidth + 40);
      d.style.setProperty('--dx', (-p * max).toFixed(1) + 'px');
    });
  });
  var pend = false;
  function tick() { pend = false; tareas.forEach(function (t) { t(); }); }
  function pedir() { if (!pend) { pend = true; requestAnimationFrame(tick); } }
  addEventListener('scroll', pedir, { passive: true }); addEventListener('resize', pedir); tick();

  // horario: hoy y abierto/cerrado
  var H = {}; try { H = JSON.parse($('#hor-datos').textContent); } catch (e) {}
  var ahora = new Date(), dia = ahora.getDay(), min = ahora.getHours() * 60 + ahora.getMinutes();
  $$('.hor li').forEach(function (li) { if (+li.dataset.dia === dia) li.classList.add('hoy'); });
  function hhmm(m) { return Math.floor(m / 60) + ':' + ('0' + m % 60).slice(-2); }
  $$('[data-estado]').forEach(function (e) {
    var tr = H[dia] || [], ab = tr.filter(function (t) { return min >= t[0] && min < t[1]; })[0], b = $('b', e), txt;
    if (ab) { e.classList.add('abierto'); txt = 'Abierto ahora · hasta las ' + hhmm(ab[1]); }
    else {
      e.classList.add('cerrado');
      var luego = tr.filter(function (t) { return t[0] > min; })[0];
      if (luego) txt = 'Cerrado · abrimos hoy a las ' + hhmm(luego[0]);
      else { var nombres = ['el domingo', 'el lunes', 'el martes', 'el miércoles', 'el jueves', 'el viernes', 'el sábado'];
        for (var k = 1; k <= 7; k++) { var dd = (dia + k) % 7; if ((H[dd] || []).length) { txt = 'Cerrado · abrimos ' + (k === 1 ? 'mañana' : nombres[dd]) + ' a las ' + hhmm(H[dd][0][0]); break; } } }
    }
    if (b && txt) b.textContent = txt;
  });

  // mapa bajo demanda
  $$('[data-cargar-mapa]').forEach(function (b) {
    b.addEventListener('click', function () {
      var m = b.closest('[data-mapa]'); var f = document.createElement('iframe');
      f.src = 'https://www.google.com/maps?q=42.1531227,-7.9569921&z=17&output=embed'; f.title = 'Mapa de la tienda'; f.loading = 'lazy'; f.referrerPolicy = 'no-referrer-when-downgrade';
      m.innerHTML = ''; m.appendChild(f);
    });
  });

  // galería: filtros + ampliar
  $$('.chip').forEach(function (c) {
    c.addEventListener('click', function () {
      $$('.chip').forEach(function (x) { x.setAttribute('aria-pressed', String(x === c)); });
      var f = c.dataset.f;
      $$('.gal-f').forEach(function (g) { g.hidden = !(f === 'todo' || g.dataset.t === f); });
    });
  });
  var lb = $('[data-lbox]');
  if (lb) {
    $$('[data-lb]').forEach(function (b) {
      b.addEventListener('click', function () {
        var n = b.dataset.lb, im = $('img', lb), alt = $('img', b).alt;
        im.src = 'img/v-' + n + '-1400.webp'; im.alt = alt; $('p', lb).textContent = alt;
        lb.showModal ? lb.showModal() : lb.setAttribute('open', '');
      });
    });
    $('.lb-x', lb).addEventListener('click', function () { lb.close(); });
    lb.addEventListener('click', function (e) { if (e.target === lb) lb.close(); });
  }

  // encargo
  var form = $('[data-form]');
  if (form) {
    var q = new URLSearchParams(location.search), mapa = { sombrerera: 'Sombrerera', ceremonia: 'Ceremonia o evento', corona: 'Corona o despedida' };
    if (mapa[q.get('tipo')]) { var r0 = form.querySelector('input[name=tipo][value="' + mapa[q.get('tipo')] + '"]'); if (r0) r0.checked = true; }
    var inDia = $('[data-dia]', form);
    function iso(d) { return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2); }
    var minD = new Date(); minD.setDate(minD.getDate() + 2); if (minD.getDay() === 0) minD.setDate(minD.getDate() + 1);
    inDia.min = iso(minD);
    var fmt = new Intl.DateTimeFormat('es-ES', { weekday: 'short', day: 'numeric', month: 'short' });
    $('[data-r=ahora]').textContent = new Intl.DateTimeFormat('es-ES', { day: '2-digit', month: '2-digit', year: '2-digit' }).format(new Date()) + ' ' + ('0' + new Date().getHours()).slice(-2) + ':' + ('0' + new Date().getMinutes()).slice(-2);
    function val(n) { var el = form.elements[n]; if (!el) return ''; if (el.length && el[0] && el[0].type === 'radio') { var c = form.querySelector('input[name=' + n + ']:checked'); return c ? c.value : ''; } return (el.value || '').trim(); }
    function diaTxt() { if (!inDia.value) return ''; var p = inDia.value.split('-'); return fmt.format(new Date(+p[0], +p[1] - 1, +p[2])); }
    function pinta() {
      ['tipo', 'tono', 'tam', 'franja', 'nombre', 'tel', 'ocasion', 'presu'].forEach(function (n) {
        var e = $('[data-r=' + n + ']'); if (!e) return; var v = val(n);
        if (n === 'presu' && v && !/€/.test(v)) v += ' €';
        e.textContent = v || (n === 'nombre' || n === 'tel' ? '—' : '');
      });
      $('[data-r=dia]').textContent = diaTxt() || 'Elige día';
      ['ocasion', 'tarjeta', 'presu'].forEach(function (n) { var f = $('[data-r-fila=' + n + ']'); if (f) f.hidden = !val(n); });
      var es = form.querySelector('select[name=franja]');
      if (inDia.value) { var p = inDia.value.split('-'), d = new Date(+p[0], +p[1] - 1, +p[2]).getDay(); es.options[1].disabled = d === 6; if (d === 6) es.value = 'Por la mañana'; }
    }
    form.addEventListener('input', pinta); form.addEventListener('change', pinta); pinta();
    var err = $('[data-error]', form);
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var m = '';
      if (!inDia.value) m = 'Elige el día de recogida.';
      else {
        var p = inDia.value.split('-'), d = new Date(+p[0], +p[1] - 1, +p[2]);
        if (inDia.value < inDia.min) m = 'Necesitamos al menos dos días de antelación. Elige a partir del ' + fmt.format(minD) + '.';
        else if (d.getDay() === 0) m = 'Los domingos está cerrado. Elige otro día.';
      }
      if (!m && !val('nombre')) m = 'Escribe tu nombre.';
      if (!m && val('tel').replace(/\D/g, '').length < 9) m = 'Escribe un teléfono de contacto.';
      if (m) { err.textContent = m; err.hidden = false; err.scrollIntoView({ block: 'center', behavior: reduce ? 'auto' : 'smooth' }); return; }
      err.hidden = true;
      var L = ['Hola, quiero hacer un encargo:',
        '• ' + val('tipo') + ' · tonos: ' + val('tono') + ' · tamaño: ' + val('tam'),
        '• Recogida en la tienda: ' + diaTxt() + ', ' + val('franja').toLowerCase()];
      if (val('ocasion')) L.push('• Ocasión: ' + val('ocasion'));
      if (val('tarjeta')) L.push('• Tarjeta: «' + val('tarjeta') + '»');
      if (val('presu')) L.push('• Presupuesto aprox.: ' + val('presu'));
      L.push('• Nombre: ' + val('nombre') + ' · Tel.: ' + val('tel'));
      window.open('https://wa.me/34613287650?text=' + encodeURIComponent(L.join('\n')), '_blank', 'noopener');
    });
  }
})();
(function () {
  var b = document.querySelector('[data-gal-mas]'); if (!b) return;
  b.addEventListener('click', function () { document.querySelector('[data-gal]').classList.add('todas'); });
  Array.prototype.forEach.call(document.querySelectorAll('.chip'), function (c) { c.addEventListener('click', function () { if (c.dataset.f !== 'todo') document.querySelector('[data-gal]').classList.add('todas'); }); });
})();
