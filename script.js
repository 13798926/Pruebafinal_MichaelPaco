// script.js - funcionalidad principal (sin JSX)
/* Clave para localStorage */
const STORAGE_KEY = 'prueba_final_usuarios_v1';

// ---------- React widget (sin JSX) ----------
(function mountReactWidget(){
  const e = React.createElement;
  function CounterWidget(){
    const [count, setCount] = React.useState(() => {
      const data = localStorage.getItem(STORAGE_KEY);
      return data ? JSON.parse(data).length : 0;
    });

    React.useEffect(() => {
      function handler() {
        const data = localStorage.getItem(STORAGE_KEY);
        setCount(data ? JSON.parse(data).length : 0);
      }
      window.addEventListener('usuariosActualizados', handler);
      return () => window.removeEventListener('usuariosActualizados', handler);
    }, []);

    return e('div', { style: { padding: '8px', borderRadius: 8, background: 'rgba(0,0,0,0.03)' } },
      e('strong', null, 'Total de usuarios: '), String(count)
    );
  }

  try {
    const root = ReactDOM.createRoot(document.getElementById('react-count'));
    root.render(e(CounterWidget));
  } catch (err) {
    // si no se monta por alguna razón, fallar silenciosamente
    console.error('Error montando widget React:', err);
  }
})();

// ---------- Lógica principal (DOM) ----------
(function(){
  const form = document.getElementById('form-registro');
  const nombre = document.getElementById('nombre');
  const correo = document.getElementById('correo');
  const password = document.getElementById('password');
  const pais = document.getElementById('pais');
  const tbody = document.querySelector('#tabla-usuarios tbody');
  const msgGlobal = document.getElementById('msg-global');
  const toggleBtn = document.getElementById('btn-toggle-theme');
  const menuToggle = document.getElementById('menu-toggle');

  // menú móvil
  menuToggle.addEventListener('click', ()=>{
    const nav = document.querySelector('.nav-list');
    const expanded = menuToggle.getAttribute('aria-expanded') === 'true';
    menuToggle.setAttribute('aria-expanded', String(!expanded));
    nav.style.display = expanded ? 'none' : 'flex';
  });

  // theme toggle
  toggleBtn.addEventListener('click', ()=>{
    const current = document.documentElement.getAttribute('data-theme');
    const next = current === 'dark' ? '' : 'dark';
    document.documentElement.setAttribute('data-theme', next);
    toggleBtn.textContent = next === 'dark' ? 'Modo Claro' : 'Modo Oscuro';
  });

  function showError(field, text){
    const el = document.querySelector(`.error[data-for="${field}"]`);
    if(el) el.textContent = text;
  }
  function clearErrors(){
    document.querySelectorAll('.error').forEach(e=>e.textContent='');
    msgGlobal.textContent='';
  }

  function getStored(){
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : [];
  }
  function saveStored(arr){
    localStorage.setItem(STORAGE_KEY, JSON.stringify(arr));
    // emitir evento para React y otros listeners
    window.dispatchEvent(new Event('usuariosActualizados'));
    // custom event (opcional)
    window.dispatchEvent(new CustomEvent('usuariosActualizados'));
  }

  function renderTable(){
    const arr = getStored();
    tbody.innerHTML = '';
    arr.forEach(u=>{
      const tr = document.createElement('tr');
      tr.innerHTML = `<td>${escapeHtml(u.nombre)}</td><td>${escapeHtml(u.correo)}</td><td>${escapeHtml(u.pais)}</td>`;
      tbody.appendChild(tr);
    });
  }

  function escapeHtml(s){
    // reemplazos sencillos (compatible con navegadores modernos)
    return String(s)
      .replaceAll('&','&amp;')
      .replaceAll('<','&lt;')
      .replaceAll('>','&gt;')
      .replaceAll('"','&quot;');
  }

  form.addEventListener('submit', (e)=>{
    e.preventDefault();
    clearErrors();
    let valid = true;

    // ✅ Validación del nombre: solo letras, espacios, ñ y acentos
    if(!nombre.value.trim()){
      showError('nombre','El nombre es obligatorio');
      valid = false;
    } else if(!/^[A-Za-zÁÉÍÓÚáéíóúÜüÑñ\s]+$/.test(nombre.value.trim())){
      showError('nombre','Solo se permiten letras y espacios');
      valid = false;
    }

    if(!correo.value.trim()){
      showError('correo','El correo es obligatorio');
      valid=false;
    } else if(!correo.value.includes('@')){
      showError('correo','El correo debe contener "@".');
      valid=false;
    }

    if(!password.value){
      showError('password','La contraseña es obligatoria');
      valid=false;
    } else if(password.value.length < 6){
      showError('password','La contraseña debe tener al menos 6 caracteres');
      valid=false;
    }

    if(!pais.value){
      showError('pais','Selecciona un país');
      valid=false;
    }

    if(!valid){
      msgGlobal.textContent = 'Corrige los errores y vuelve a intentar.';
      msgGlobal.style.color = '#c53030';
      return;
    }

    // guardar usuario
    const usuarios = getStored();
    usuarios.push({
      nombre: nombre.value.trim(),
      correo: correo.value.trim(),
      pais: pais.value
    });
    saveStored(usuarios);
    renderTable();

    // mensaje éxito
    msgGlobal.textContent = 'Registro exitoso ✅';
    msgGlobal.style.color = '#2f855a';

    form.reset();
    nombre.focus();
  });

  // render inicial
  renderTable();
})();
