/* =========================================
   PANADERÍA EL TRIGAL - Interactividad
   ========================================= */

document.addEventListener('DOMContentLoaded', () => {

  /* ---------- 1. Menú hamburguesa (móvil) ---------- */
  const navToggle = document.getElementById('navToggle');
  const navMenu = document.getElementById('navMenu');
  if (navToggle) {
    navToggle.addEventListener('click', () => {
      const abierto = navMenu.classList.toggle('open');
      navToggle.classList.toggle('open');
      navToggle.setAttribute('aria-expanded', abierto);
    });
    // Cerrar menú al hacer clic en un enlace
    navMenu.querySelectorAll('a').forEach(link =>
      link.addEventListener('click', () => {
        navMenu.classList.remove('open');
        navToggle.classList.remove('open');
      })
    );
  }

  /* ---------- 2. Cambio de tema claro / oscuro ---------- */
  const themeBtn = document.getElementById('themeBtn');
  const guardarTema = (valor) => { try { localStorage.setItem('tema', valor); } catch (e) {} };
  const leerTema = () => { try { return localStorage.getItem('tema'); } catch (e) { return null; } };

  if (leerTema() === 'dark') {
    document.body.classList.add('dark');
    themeBtn.textContent = '☀️';
  }
  themeBtn.addEventListener('click', () => {
    const oscuro = document.body.classList.toggle('dark');
    themeBtn.textContent = oscuro ? '☀️' : '🌙';
    guardarTema(oscuro ? 'dark' : 'light');
  });

  /* ---------- 3. Sombra del header y botón "volver arriba" ---------- */
  const header = document.querySelector('.header');
  const toTop = document.getElementById('toTop');
  window.addEventListener('scroll', () => {
    header.classList.toggle('scrolled', window.scrollY > 20);
    toTop.classList.toggle('show', window.scrollY > 400);
  });
  toTop.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));

  /* ---------- 4. Año automático en el footer ---------- */
  document.getElementById('year').textContent = new Date().getFullYear();

  /* ---------- 5. Animaciones al hacer scroll ---------- */
  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.15 });
  document.querySelectorAll('.reveal').forEach(el => observer.observe(el));

  /* ---------- 6. Slideshow (página de inicio) ---------- */
  const slider = document.getElementById('slider');
  if (slider) {
    const slides = slider.querySelector('.slides');
    const total = slides.children.length;
    const dotsBox = document.getElementById('dots');
    let actual = 0;

    // Crear los puntos indicadores
    for (let i = 0; i < total; i++) {
      const dot = document.createElement('button');
      dot.className = 'dot';
      dot.setAttribute('aria-label', 'Ir al slide ' + (i + 1));
      dot.addEventListener('click', () => { irA(i); reiniciar(); });
      dotsBox.appendChild(dot);
    }

    function irA(n) {
      actual = (n + total) % total;
      slides.style.transform = `translateX(-${actual * 100}%)`;
      dotsBox.querySelectorAll('.dot').forEach((d, i) => d.classList.toggle('active', i === actual));
    }

    document.getElementById('nextBtn').addEventListener('click', () => { irA(actual + 1); reiniciar(); });
    document.getElementById('prevBtn').addEventListener('click', () => { irA(actual - 1); reiniciar(); });

    // Avance automático cada 4 segundos
    let auto = setInterval(() => irA(actual + 1), 4000);
    function reiniciar() { clearInterval(auto); auto = setInterval(() => irA(actual + 1), 4000); }
    slider.addEventListener('mouseenter', () => clearInterval(auto));
    slider.addEventListener('mouseleave', reiniciar);

    irA(0);
  }

  /* ---------- 7. Contadores animados ---------- */
  const counters = document.querySelectorAll('.counter strong');
  const counterObs = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      const el = entry.target;
      const objetivo = +el.dataset.target;
      let valor = 0;
      const paso = Math.ceil(objetivo / 60);
      const timer = setInterval(() => {
        valor += paso;
        if (valor >= objetivo) { valor = objetivo; clearInterval(timer); }
        el.textContent = valor.toLocaleString('es-EC') + '+';
      }, 25);
      counterObs.unobserve(el);
    });
  }, { threshold: 0.5 });
  counters.forEach(c => counterObs.observe(c));

  /* ---------- 8. Filtro y buscador de productos ---------- */
  const productos = document.querySelectorAll('.product');
  if (productos.length) {
    const filtros = document.querySelectorAll('.filter');
    const buscador = document.getElementById('search');
    const noResults = document.getElementById('noResults');
    let categoria = 'todos';

    function aplicarFiltros() {
      const texto = buscador.value.toLowerCase().trim();
      let visibles = 0;
      productos.forEach(p => {
        const nombre = p.querySelector('h3').textContent.toLowerCase();
        const coincideCat = categoria === 'todos' || p.dataset.cat === categoria;
        const coincideTexto = nombre.includes(texto);
        const mostrar = coincideCat && coincideTexto;
        p.classList.toggle('hide', !mostrar);
        if (mostrar) visibles++;
      });
      noResults.hidden = visibles !== 0;
    }

    filtros.forEach(btn => btn.addEventListener('click', () => {
      filtros.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      categoria = btn.dataset.cat;
      aplicarFiltros();
    }));
    buscador.addEventListener('input', aplicarFiltros);

    /* Carrito simple */
    const cart = document.getElementById('cart');
    const cartCount = document.getElementById('cartCount');
    const cartTotal = document.getElementById('cartTotal');
    const toast = document.getElementById('toast');
    let cantidad = 0, total = 0;

    document.querySelectorAll('.add-btn').forEach(btn => btn.addEventListener('click', () => {
      const card = btn.closest('.product');
      const nombre = card.querySelector('h3').textContent;
      const precio = parseFloat(card.querySelector('strong').textContent.replace('$', ''));
      cantidad++;
      total += precio;
      cartCount.textContent = cantidad;
      cartTotal.textContent = total.toFixed(2);
      cart.classList.remove('bump'); void cart.offsetWidth; cart.classList.add('bump');
      mostrarToast(`✅ ${nombre} agregado al carrito`);
    }));

    let toastTimer;
    function mostrarToast(msg) {
      toast.textContent = msg;
      toast.classList.add('show');
      clearTimeout(toastTimer);
      toastTimer = setTimeout(() => toast.classList.remove('show'), 2200);
    }
  }

  /* ---------- 9. Acordeón (preguntas frecuentes) ---------- */
  document.querySelectorAll('.acc-header').forEach(header => {
    header.addEventListener('click', () => {
      const item = header.parentElement;
      const body = item.querySelector('.acc-body');
      const abierto = item.classList.contains('open');
      // Cerrar todos
      document.querySelectorAll('.acc-item').forEach(i => {
        i.classList.remove('open');
        i.querySelector('.acc-body').style.maxHeight = null;
      });
      // Abrir el seleccionado
      if (!abierto) {
        item.classList.add('open');
        body.style.maxHeight = body.scrollHeight + 'px';
      }
    });
  });

  /* ---------- 10. Galería con lightbox ---------- */
  const lightbox = document.getElementById('lightbox');
  if (lightbox) {
    const lbEmoji = document.getElementById('lbEmoji');
    const lbCaption = document.getElementById('lbCaption');
    document.querySelectorAll('.g-item').forEach(item => {
      item.addEventListener('click', () => {
        lbEmoji.textContent = item.textContent;
        lbCaption.textContent = item.dataset.caption;
        lightbox.hidden = false;
      });
    });
    const cerrar = () => { lightbox.hidden = true; };
    document.getElementById('lbClose').addEventListener('click', cerrar);
    lightbox.addEventListener('click', e => { if (e.target === lightbox) cerrar(); });
    document.addEventListener('keydown', e => { if (e.key === 'Escape') cerrar(); });
  }

  /* ---------- 11. Validación del formulario de contacto ---------- */
  const form = document.getElementById('contactForm');
  if (form) {
    const campos = {
      nombre: document.getElementById('nombre'),
      email: document.getElementById('email'),
      telefono: document.getElementById('telefono'),
      motivo: document.getElementById('motivo'),
      mensaje: document.getElementById('mensaje'),
      terminos: document.getElementById('terminos'),
    };
    const charCount = document.getElementById('charCount');
    const exito = document.getElementById('formSuccess');

    // Reglas de validación: devuelven un mensaje de error o '' si es válido
    const reglas = {
      nombre: v => {
        if (!v.trim()) return 'El nombre es obligatorio.';
        if (!/^[A-Za-zÁÉÍÓÚáéíóúÑñ ]{3,50}$/.test(v.trim())) return 'Solo letras (mínimo 3 caracteres).';
        return '';
      },
      email: v => {
        if (!v.trim()) return 'El correo es obligatorio.';
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim())) return 'Ingresa un correo válido.';
        return '';
      },
      telefono: v => {
        if (!v.trim()) return 'El teléfono es obligatorio.';
        if (!/^09\d{8}$/.test(v.trim())) return 'Debe tener 10 dígitos y empezar con 09.';
        return '';
      },
      motivo: v => v ? '' : 'Selecciona un motivo.',
      mensaje: v => {
        if (!v.trim()) return 'Escribe tu mensaje.';
        if (v.trim().length < 10) return 'El mensaje debe tener al menos 10 caracteres.';
        return '';
      },
      terminos: (_, el) => el.checked ? '' : 'Debes aceptar para continuar.',
    };

    function validar(nombreCampo) {
      const el = campos[nombreCampo];
      const field = el.closest('.field');
      const error = reglas[nombreCampo](el.value, el);
      field.querySelector('.error').textContent = error;
      field.classList.toggle('invalid', !!error);
      field.classList.toggle('valid', !error && nombreCampo !== 'terminos');
      return !error;
    }

    // Validación en tiempo real
    Object.keys(campos).forEach(n => {
      const evento = (n === 'motivo' || n === 'terminos') ? 'change' : 'input';
      campos[n].addEventListener(evento, () => validar(n));
      campos[n].addEventListener('blur', () => validar(n));
    });

    // Contador de caracteres
    campos.mensaje.addEventListener('input', () => {
      charCount.textContent = `${campos.mensaje.value.length}/300`;
    });

    form.addEventListener('submit', e => {
      e.preventDefault();
      const resultados = Object.keys(campos).map(validar);
      if (resultados.every(Boolean)) {
        exito.hidden = false;
        form.reset();
        charCount.textContent = '0/300';
        form.querySelectorAll('.field').forEach(f => f.classList.remove('valid', 'invalid'));
        setTimeout(() => { exito.hidden = true; }, 5000);
      } else {
        // Llevar al usuario al primer campo con error
        form.querySelector('.invalid input, .invalid select, .invalid textarea')?.focus();
      }
    });
  }
});
