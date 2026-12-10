const SUPABASE_URL = "https://fugpwgvhimfhxxtjqcxrs.supabase.co";
const SUPABASE_KEY = "sb_publishable_5Y7ds1IcGBq6dy4fjCsfQQ_r1UmzTd5";
const supabaseClient = window.supabase.createClient(SUPABASE_URL, SUPABASE_KEY);
const CLAVE_USUARIOS = "valoclips_usuarios_v1";
const CLAVE_SESION = "valoclips_sesion_v1";
const CLAVE_POSTS = "valoclips_posts_v1";

const authScreen = document.getElementById("auth-screen");
const appScreen = document.getElementById("app-screen");
const tabLogin = document.getElementById("tab-login");
const tabRegistro = document.getElementById("tab-registro");
const formLogin = document.getElementById("form-login");
const formRegistro = document.getElementById("form-registro");
const authMensaje = document.getElementById("auth-mensaje");

const sesionUsuarioEl = document.getElementById("sesion-usuario");
const cambiarRangoSelect = document.getElementById("cambiar-rango");
const badgeRangoActual = document.getElementById("badge-rango-actual");
const btnLogout = document.getElementById("btn-logout");

const formSubir = document.getElementById("form-subir");
const inputArchivo = document.getElementById("input-archivo");
const nombreArchivoEl = document.getElementById("nombre-archivo");
const previewBox = document.getElementById("preview-box");
const inputAgente = document.getElementById("input-agente");
const inputTitulo = document.getElementById("input-titulo");
const inputCaption = document.getElementById("input-caption");
const filtroRangoSelect = document.getElementById("filtro-rango");
const feedLista = document.getElementById("feed-lista");

let archivoData = null;
let tipoArchivo = null;
let ultimoLikeId = null;

function crearFondo() {
  if (document.querySelector(".fondo-anime")) return;

  const portadas = [
    "https://cdn.myanimelist.net/images/anime/10/47347l.jpg",
    "https://cdn.myanimelist.net/images/anime/1015/138006l.jpg",
    "https://cdn.myanimelist.net/images/anime/1171/109222l.jpg",
    "https://cdn.myanimelist.net/images/anime/1286/99889l.jpg",
    "https://cdn.myanimelist.net/images/anime/1806/126216l.jpg",
    "https://cdn.myanimelist.net/images/anime/1244/138851l.jpg",
    "https://cdn.myanimelist.net/images/anime/13/17405l.jpg",
    "https://cdn.myanimelist.net/images/anime/5/87048l.jpg"
  ];

  const fondo = document.createElement("div");
  fondo.className = "fondo-anime";
  portadas.forEach((url) => {
    const img = document.createElement("img");
    img.src = url;
    img.alt = "";
    fondo.appendChild(img);
  });

  const velo = document.createElement("div");
  velo.className = "velo-marino";

  document.body.prepend(velo);
  document.body.prepend(fondo);
}

function obtenerUsuarios() {
  return JSON.parse(localStorage.getItem(CLAVE_USUARIOS) || "[]");
}

function guardarUsuarios(lista) {
  localStorage.setItem(CLAVE_USUARIOS, JSON.stringify(lista));
}

function obtenerSesionNombre() {
  return localStorage.getItem(CLAVE_SESION);
}

function guardarSesionNombre(usuario) {
  localStorage.setItem(CLAVE_SESION, usuario);
}

function obtenerUsuarioActivo() {
  const nombre = obtenerSesionNombre();
  if (!nombre) return null;
  return obtenerUsuarios().find((u) => u.usuario === nombre) || null;
}

function aplicarEstiloRango(elemento, rango) {
  elemento.textContent = rango;
  elemento.className = "rango-badge";
  const r = rango.toLowerCase();
  if (r === "radiante" || r === "inmortal") elemento.classList.add("radiante");
  else if (r === "ascendente" || r === "diamante") elemento.classList.add("ascendente");
}

const POSTS_INICIALES = [
  {
    id: 1,
    autor: "jett_pro",
    rango: "Diamante",
    agente: "Jett",
    titulo: "1v3 clutch en Haven con cuchillos",
    fecha: "Hace 2 h",
    tipo: "image",
    media: "https://cdn.myanimelist.net/images/anime/1171/109222l.jpg",
    caption: "Subiendo clips de ranked antes de dormir. ¡Sube tu clip y pon tu rango!",
    likes: 8,
    liked: false,
    comentarios: [{ autor: "sova_main", texto: "¡Buen dash de salida!" }]
  }
];

function obtenerPosts() {
  return JSON.parse(localStorage.getItem(CLAVE_POSTS) || "null") || POSTS_INICIALES;
}

function guardarPosts(lista) {
  localStorage.setItem(CLAVE_POSTS, JSON.stringify(lista));
}

tabLogin.addEventListener("click", () => {
  tabLogin.classList.add("activa");
  tabRegistro.classList.remove("activa");
  formLogin.classList.remove("oculto");
  formRegistro.classList.add("oculto");
  authMensaje.textContent = "";
});

tabRegistro.addEventListener("click", () => {
  tabRegistro.classList.add("activa");
  tabLogin.classList.remove("activa");
  formRegistro.classList.remove("oculto");
  formLogin.classList.add("oculto");
  authMensaje.textContent = "";
});

formRegistro.addEventListener("submit", (e) => {
  e.preventDefault();
  const usuario = document.getElementById("reg-usuario").value.trim().toLowerCase();
  const password = document.getElementById("reg-password").value;
  const rango = document.getElementById("reg-rango").value;

  if (!usuario || password.length < 4) {
    authMensaje.textContent = "Usuario válido y contraseña de al menos 4 caracteres.";
    return;
  }

  const usuarios = obtenerUsuarios();
  if (usuarios.some((u) => u.usuario === usuario)) {
    authMensaje.textContent = "Ese usuario ya existe. Inicia sesión o elige otro.";
    return;
  }

  usuarios.push({ usuario, password, rango });
  guardarUsuarios(usuarios);
  guardarSesionNombre(usuario);
  formRegistro.reset();
  authMensaje.textContent = "";
  mostrarApp();
});

formLogin.addEventListener("submit", (e) => {
  e.preventDefault();
  const usuario = document.getElementById("login-usuario").value.trim().toLowerCase();
  const password = document.getElementById("login-password").value;

  const usuarios = obtenerUsuarios();
  const encontrada = usuarios.find((u) => u.usuario === usuario && u.password === password);

  if (!encontrada) {
    authMensaje.textContent = "Usuario o contraseña incorrectos.";
    return;
  }

  guardarSesionNombre(usuario);
  formLogin.reset();
  authMensaje.textContent = "";
  mostrarApp();
});

btnLogout.addEventListener("click", () => {
  localStorage.removeItem(CLAVE_SESION);
  mostrarAuth();
});

cambiarRangoSelect.addEventListener("change", () => {
  const nuevoRango = cambiarRangoSelect.value;
  const nombre = obtenerSesionNombre();
  if (!nombre) return;

  const usuarios = obtenerUsuarios().map((u) =>
    u.usuario === nombre ? { ...u, rango: nuevoRango } : u
  );
  guardarUsuarios(usuarios);
  aplicarEstiloRango(badgeRangoActual, nuevoRango);
});

inputArchivo.addEventListener("change", () => {
  const archivo = inputArchivo.files[0];
  if (!archivo) {
    archivoData = null;
    tipoArchivo = null;
    nombreArchivoEl.textContent = "Ningún archivo elegido";
    previewBox.classList.add("oculto");
    previewBox.innerHTML = "";
    return;
  }

  const esVideo = archivo.type.startsWith("video/");
  const esImagen = archivo.type.startsWith("image/");

  if (!esVideo && !esImagen) {
    alert("Selecciona un clip de vídeo o una imagen.");
    inputArchivo.value = "";
    return;
  }

  if (archivo.size > 6 * 1024 * 1024) {
    alert("Para pruebas locales en el navegador, usa un clip de menos de 6 MB.");
    inputArchivo.value = "";
    return;
  }

  const lector = new FileReader();
  lector.onload = () => {
    archivoData = lector.result;
    tipoArchivo = esVideo ? "video" : "image";
    nombreArchivoEl.textContent = archivo.name;
    previewBox.classList.remove("oculto");
    previewBox.innerHTML = esVideo
      ? `<video src="${archivoData}" controls></video>`
      : `<img src="${archivoData}" alt="Vista previa del clip" />`;
  };
  lector.readAsDataURL(archivo);
});

formSubir.addEventListener("submit", (e) => {
  e.preventDefault();
  const userObj = obtenerUsuarioActivo();
  if (!userObj) return;

  if (!archivoData || !tipoArchivo) {
    alert("Primero selecciona un clip de vídeo o imagen.");
    return;
  }

  const titulo = inputTitulo.value.trim();
  const caption = inputCaption.value.trim();
  const agente = inputAgente.value;
  const posts = obtenerPosts();

  posts.unshift({
    id: Date.now(),
    autor: userObj.usuario,
    rango: userObj.rango,
    agente,
    titulo,
    fecha: "Ahora mismo",
    tipo: tipoArchivo,
    media: archivoData,
    caption,
    likes: 0,
    liked: false,
    comentarios: []
  });

  guardarPosts(posts);
  formSubir.reset();
  archivoData = null;
  tipoArchivo = null;
  nombreArchivoEl.textContent = "Ningún archivo elegido";
  previewBox.classList.add("oculto");
  previewBox.innerHTML = "";
  renderizarFeed();
});

filtroRangoSelect.addEventListener("change", renderizarFeed);

function renderizarFeed() {
  const userObj = obtenerUsuarioActivo();
  const usuarioActual = userObj ? userObj.usuario : "";
  const rangoFiltro = filtroRangoSelect.value;

  let posts = obtenerPosts();
  if (rangoFiltro !== "TODOS") {
    posts = posts.filter((p) => p.rango === rangoFiltro);
  }

  feedLista.innerHTML = "";
  if (!posts.length) {
    feedLista.innerHTML = `<div class="vc-card uploader-card"><p>No hay clips para este rango todavía.</p></div>`;
    return;
  }

  posts.forEach((post) => {
    const card = document.createElement("article");
    card.className = "vc-card";

    const mediaHTML =
      post.tipo === "video"
        ? `<video src="${post.media}" controls preload="metadata"></video>`
        : `<img src="${post.media}" alt="${post.titulo}" loading="lazy" />`;

    const comentariosHTML = post.comentarios
      .map((c) => `<div class="vc-comentario"><strong>@${c.autor}</strong>${c.texto}</div>`)
      .join("");

    const btnBorrar =
      post.autor === usuarioActual
        ? `<button type="button" class="btn-secundario btn-borrar">Borrar</button>`
        : "";

    const claseLatido = post.id === ultimoLikeId ? "animar-latido" : "";

    card.innerHTML = `
      <div class="vc-post-top">
        <div class="vc-autor">
          <div class="vc-avatar">${post.autor.charAt(0).toUpperCase()}</div>
          <div>
            <strong>@${post.autor}</strong>
            <div class="vc-fecha">${post.fecha}</div>
          </div>
        </div>
        <div class="vc-badges-der">
          <span class="agente-chip">${post.agente}</span>
          <span class="rango-badge">${post.rango}</span>${btnBorrar}
        </div>
      </div>

      <div class="vc-media">
        ${mediaHTML}
      </div>

      <div class="vc-acciones">
        <button type="button" class="btn-like ${post.liked ? "liked" : ""} ${claseLatido}">
          <span class="corazon">${post.liked ? "♥" : "♡"}</span> ${post.likes}
        </button>
      </div>

      <div class="vc-caption">
        <span class="vc-titulo-clip">${post.titulo}</span>
        <strong>@${post.autor}</strong>${post.caption}
      </div>

      <div class="vc-comentarios">
        ${comentariosHTML}
        <form class="vc-form-com">
          <input type="text" placeholder="Comenta la jugada..." required />
          <button type="submit">Enviar</button>
        </form>
      </div>
    `;

    const badgePost = card.querySelector(".vc-badges-der .rango-badge");
    aplicarEstiloRango(badgePost, post.rango);

    card.querySelector(".btn-like").addEventListener("click", () => {
      post.liked = !post.liked;
      post.likes += post.liked ? 1 : -1;
      ultimoLikeId = post.id;
      guardarPosts(obtenerPosts().map((item) => (item.id === post.id ? post : item)));
      renderizarFeed();
    });

    const borrarBtn = card.querySelector(".btn-borrar");
    if (borrarBtn) {
      borrarBtn.addEventListener("click", () => {
        const restantes = obtenerPosts().filter((p) => p.id !== post.id);
        guardarPosts(restantes);
        renderizarFeed();
      });
    }

    card.querySelector(".vc-form-com").addEventListener("submit", (e) => {
      e.preventDefault();
      const input = e.target.querySelector("input");
      const texto = input.value.trim();
      if (!texto) return;
      post.comentarios.push({ autor: usuarioActual, texto });
      guardarPosts(obtenerPosts().map((item) => (item.id === post.id ? post : item)));
      renderizarFeed();
    });

    feedLista.appendChild(card);
  });

  ultimoLikeId = null;
}

function mostrarAuth() {
  appScreen.classList.add("oculto");
  authScreen.classList.remove("oculto");
}

function mostrarApp() {
  const userObj = obtenerUsuarioActivo();
  if (!userObj) {
    mostrarAuth();
    return;
  }

  sesionUsuarioEl.textContent = userObj.usuario;
  cambiarRangoSelect.value = userObj.rango;
  aplicarEstiloRango(badgeRangoActual, userObj.rango);

  authScreen.classList.add("oculto");
  appScreen.classList.remove("oculto");
  renderizarFeed();
}

crearFondo();
mostrarApp();
