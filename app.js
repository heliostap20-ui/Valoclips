const SUPABASE_URL = "https://fugpwgvhimfhxxtjqcxrs.supabase.co";
const SUPABASE_KEY = "sb_publishable_5Y7ds1IcGBq6dy4fjCsfQQ_r1UmzTd5";
const supabaseClient = window.supabase.createClient(SUPABASE_URL, SUPABASE_KEY);

const TABLA_PERFILES = "Perfiles";
const TABLA_CLIPS = "Clips";
const TABLA_COMENTARIOS = "Comentarios";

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

const regRangoSelect = document.getElementById("reg-rango");

let archivoData = null;
let tipoArchivo = null;
let ultimoLikeId = null;

const RANGOS_CONFIG = {
  hierro: {
    label: "Hierro",
    color: "#6d6a64",
    acento: "#9e9a92",
    clase: "rango-hierro"
  },
  bronce: {
    label: "Bronce",
    color: "#a86b38",
    acento: "#d4945c",
    clase: "rango-bronce"
  },
  plata: {
    label: "Plata",
    color: "#aeb9c2",
    acento: "#e2e8f0",
    clase: "rango-plata"
  },
  oro: {
    label: "Oro",
    color: "#e5b53b",
    acento: "#ffe082",
    clase: "rango-oro"
  },
  platino: {
    label: "Platino",
    color: "#2bb3b1",
    acento: "#7ef9f7",
    clase: "rango-platino"
  },
  diamante: {
    label: "Diamante",
    color: "#b06cf0",
    acento: "#e2b8ff",
    clase: "rango-diamante"
  },
  ascendente: {
    label: "Ascendente",
    color: "#24b463",
    acento: "#7cf2ae",
    clase: "rango-ascendente"
  },
  inmortal: {
    label: "Inmortal",
    color: "#d93856",
    acento: "#ff8da1",
    clase: "rango-inmortal"
  },
  radiante: {
    label: "Radiante",
    color: "#f5d76e",
    acento: "#ffffff",
    clase: "rango-radiante"
  }
};

function normalizarClaveRango(rango) {
  if (!rango) return "hierro";
  const limpia = rango
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z]/g, "")
    .trim();
  return RANGOS_CONFIG[limpia] ? limpia : "hierro";
}

function obtenerSvgRango(rango) {
  const clave = normalizarClaveRango(rango);
  const cfg = RANGOS_CONFIG[clave];
  const c = cfg.color;
  const a = cfg.acento;

  switch (clave) {
    case "hierro":
      return `
        <svg class="rango-svg" viewBox="0 0 28 28" width="20" height="20" aria-hidden="true">
          <polygon points="14,2 25,8 25,20 14,26 3,20 3,8" fill="#1b1c22" stroke="${c}" stroke-width="2" />
          <polygon points="14,7 20,14 14,21 8,14" fill="none" stroke="${a}" stroke-width="1.8" />
        </svg>
      `;
    case "bronce":
      return `
        <svg class="rango-svg" viewBox="0 0 28 28" width="20" height="20" aria-hidden="true">
          <polygon points="14,2 25,9 22,23 14,26 6,23 3,9" fill="#231914" stroke="${c}" stroke-width="2" />
          <polygon points="14,6 19,14 14,22 9,14" fill="${c}" />
          <circle cx="14" cy="14" r="2.2" fill="${a}" />
        </svg>
      `;
    case "plata":
      return `
        <svg class="rango-svg" viewBox="0 0 28 28" width="20" height="20" aria-hidden="true">
          <polygon points="14,2 25,11 21,24 7,24 3,11" fill="#1a2028" stroke="${c}" stroke-width="2" />
          <polygon points="14,6 20,14 14,22 8,14" fill="none" stroke="${a}" stroke-width="1.8" />
          <polygon points="14,9 17,14 14,19 11,14" fill="${a}" />
        </svg>
      `;
    case "oro":
      return `
        <svg class="rango-svg" viewBox="0 0 28 28" width="20" height="20" aria-hidden="true">
          <polygon points="14,1 25,10 23,23 14,27 5,23 3,10" fill="#261f0d" stroke="${c}" stroke-width="2" />
          <polygon points="14,5 21,14 14,23 7,14" fill="${c}" fill-opacity="0.35" stroke="${a}" stroke-width="1.5" />
          <polygon points="14,8 18,14 14,20 10,14" fill="${a}" />
        </svg>
      `;
    case "platino":
      return `
        <svg class="rango-svg" viewBox="0 0 28 28" width="20" height="20" aria-hidden="true">
          <polygon points="14,1 26,14 14,27 2,14" fill="#102527" stroke="${c}" stroke-width="2" />
          <polygon points="14,6 21,14 14,22 7,14" fill="none" stroke="${a}" stroke-width="1.6" />
          <polygon points="14,9 18,14 14,19 10,14" fill="${a}" />
        </svg>
      `;
    case "diamante":
      return `
        <svg class="rango-svg" viewBox="0 0 28 28" width="20" height="20" aria-hidden="true">
          <polygon points="14,1 26,11 21,26 7,26 2,11" fill="#1e132b" stroke="${c}" stroke-width="2" />
          <polygon points="14,5 22,13 14,23 6,13" fill="${c}" fill-opacity="0.3" stroke="${a}" stroke-width="1.6" />
          <polygon points="14,8 18,13.5 14,19 10,13.5" fill="${a}" />
        </svg>
      `;
    case "ascendente":
      return `
        <svg class="rango-svg" viewBox="0 0 28 28" width="20" height="20" aria-hidden="true">
          <polygon points="14,1 25,12 20,26 8,26 3,12" fill="#10261a" stroke="${c}" stroke-width="2" />
          <polyline points="8,16 14,8 20,16" fill="none" stroke="${a}" stroke-width="2.2" />
          <polygon points="14,12 17,17 14,22 11,17" fill="${a}" />
        </svg>
      `;
    case "inmortal":
      return `
        <svg class="rango-svg" viewBox="0 0 28 28" width="20" height="20" aria-hidden="true">
          <polygon points="14,1 26,11 22,25 14,27 6,25 2,11" fill="#291017" stroke="${c}" stroke-width="2" />
          <polygon points="14,5 20,14 14,23 8,14" fill="${c}" />
          <polygon points="14,9 17,14 14,19 11,14" fill="${a}" />
        </svg>
      `;
    case "radiante":
    default:
      return `
        <svg class="rango-svg" viewBox="0 0 28 28" width="20" height="20" aria-hidden="true">
          <polygon points="14,1 17,9 26,9 19,15 22,24 14,19 6,24 9,15 2,9 11,9" fill="${c}" stroke="${a}" stroke-width="1.6" />
          <circle cx="14" cy="14" r="3" fill="${a}" />
        </svg>
      `;
  }
}

function aplicarEstiloRango(elemento, rango) {
  if (!elemento) return;
  const clave = normalizarClaveRango(rango);
  const cfg = RANGOS_CONFIG[clave];
  const textoVisible = rango && rango.trim() ? rango.trim() : cfg.label;

  elemento.innerHTML = `
    <span class="rango-icono-wrap">${obtenerSvgRango(clave)}</span>
    <span class="rango-texto">${textoVisible}</span>
  `;
  elemento.className = `rango-badge ${cfg.clase}`;
  elemento.style.borderColor = cfg.color;
  elemento.style.color = cfg.acento;
}

function asegurarPreviewRegistro() {
  if (!regRangoSelect) return null;
  let preview = document.getElementById("reg-rango-preview");
  if (!preview) {
    preview = document.createElement("div");
    preview.id = "reg-rango-preview";
    preview.className = "reg-rango-preview";
    regRangoSelect.insertAdjacentElement("afterend", preview);
  }
  return preview;
}

function actualizarPreviewRegistro() {
  if (!regRangoSelect) return;
  const preview = asegurarPreviewRegistro();
  if (!preview) return;
  aplicarEstiloRango(preview, regRangoSelect.value);
}

if (regRangoSelect) {
  regRangoSelect.addEventListener("change", actualizarPreviewRegistro);
  actualizarPreviewRegistro();
}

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

function construirEmailDesdeUsuario(usuarioInput) {
  if (usuarioInput.includes("@")) {
    return usuarioInput.toLowerCase();
  }
  const limpio = usuarioInput.toLowerCase().replace(/[^a-z0-9._-]/g, "");
  return `${limpio || "jugador"}@valoclips.local`;
}

async function obtenerUsuarioActivo() {
  const { data: { user }, error: userError } = await supabaseClient.auth.getUser();
  if (userError || !user) return null;

  const { data: perfil } = await supabaseClient
    .from(TABLA_PERFILES)
    .select("usuario, rango")
    .eq("id", user.id)
    .maybeSingle();

  const fallbackUsuario = user.user_metadata?.usuario || user.email?.split("@")[0] || "jugador";
  const fallbackRango = user.user_metadata?.rango || "Hierro";

  const usuarioFinal = perfil?.usuario || fallbackUsuario;
  const rangoFinal = perfil?.rango || fallbackRango;

  if (!perfil) {
    await supabaseClient
      .from(TABLA_PERFILES)
      .upsert([{
        id: user.id,
        usuario: usuarioFinal,
        rango: rangoFinal
      }], { onConflict: "id" });
  }

  return {
    id: user.id,
    usuario: usuarioFinal,
    rango: rangoFinal
  };
}

async function cerrarSesionSupabase() {
  await supabaseClient.auth.signOut();
}

async function obtenerPosts() {
  const { data, error } = await supabaseClient
    .from(TABLA_CLIPS)
    .select("*")
    .order("id", { ascending: false });

  if (error) {
    console.error("Error cargando clips:", error);
    return POSTS_INICIALES;
  }
  return data || [];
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
  actualizarPreviewRegistro();
});

formRegistro.addEventListener("submit", async (e) => {
  e.preventDefault();
  const usuarioInput = document.getElementById("reg-usuario").value.trim();
  const password = document.getElementById("reg-password").value;
  const rango = document.getElementById("reg-rango").value;

  if (!usuarioInput || password.length < 6) {
    authMensaje.textContent = "Escribe un usuario o correo y una contraseña de al menos 6 caracteres.";
    return;
  }

  const email = construirEmailDesdeUsuario(usuarioInput);
  authMensaje.textContent = "Creando cuenta...";

  const { data, error } = await supabaseClient.auth.signUp({
    email,
    password,
    options: {
      data: {
        usuario: usuarioInput,
        rango: rango
      }
    }
  });

  if (error) {
    authMensaje.textContent = `Error al registrar: ${error.message}`;
    return;
  }

  if (data?.user) {
    const { error: perfilError } = await supabaseClient
      .from(TABLA_PERFILES)
      .upsert([{
        id: data.user.id,
        usuario: usuarioInput,
        rango: rango
      }], { onConflict: "id" });

    if (perfilError) {
      console.error("Error guardando perfil:", perfilError);
    }
  }

  formRegistro.reset();
  actualizarPreviewRegistro();

  if (data?.session) {
    authMensaje.textContent = "";
    await mostrarApp();
  } else {
    authMensaje.textContent = "Cuenta creada. Ya puedes iniciar sesión con tu usuario o correo.";
  }
});

formLogin.addEventListener("submit", async (e) => {
  e.preventDefault();
  const usuarioInput = document.getElementById("login-usuario").value.trim();
  const password = document.getElementById("login-password").value;

  if (!usuarioInput || !password) {
    authMensaje.textContent = "Escribe tu usuario o correo y tu contraseña.";
    return;
  }

  const email = construirEmailDesdeUsuario(usuarioInput);
  authMensaje.textContent = "Iniciando sesión...";

  const { error } = await supabaseClient.auth.signInWithPassword({
    email,
    password
  });

  if (error) {
    authMensaje.textContent = `Error al iniciar sesión: ${error.message}`;
    return;
  }

  formLogin.reset();
  authMensaje.textContent = "";
  await mostrarApp();
});

btnLogout.addEventListener("click", async () => {
  await cerrarSesionSupabase();
  mostrarAuth();
});

cambiarRangoSelect.addEventListener("change", async () => {
  const nuevoRango = cambiarRangoSelect.value;
  const userObj = await obtenerUsuarioActivo();
  if (!userObj) return;

  const { error } = await supabaseClient
    .from(TABLA_PERFILES)
    .upsert([{
      id: userObj.id,
      usuario: userObj.usuario,
      rango: nuevoRango
    }], { onConflict: "id" });

  if (error) {
    console.error("Error actualizando rango:", error);
  }

  aplicarEstiloRango(badgeRangoActual, nuevoRango);
  await renderizarFeed();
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
    alert("Selecciona un clip de video o una imagen.");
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
      ? `<video src="${archivoData}" controls preload="metadata"></video>`
      : `<img src="${archivoData}" alt="Vista previa del clip" />`;
  };
  lector.readAsDataURL(archivo);
});

formSubir.addEventListener("submit", async (e) => {
  e.preventDefault();
  const userObj = await obtenerUsuarioActivo();
  if (!userObj) return;

  if (!archivoData || !tipoArchivo) {
    alert("Primero selecciona un clip de video o imagen.");
    return;
  }

  const titulo = inputTitulo.value.trim();
  const caption = inputCaption.value.trim();
  const agente = inputAgente.value;

  const { error } = await supabaseClient
    .from(TABLA_CLIPS)
    .insert([{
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
    }]);

  if (error) {
    console.error("Error publicando clip:", error);
    alert(`No se pudo publicar el clip: ${error.message}`);
    return;
  }

  formSubir.reset();
  archivoData = null;
  tipoArchivo = null;
  nombreArchivoEl.textContent = "Ningún archivo elegido";
  previewBox.classList.add("oculto");
  previewBox.innerHTML = "";
  await renderizarFeed();
});

filtroRangoSelect.addEventListener("change", renderizarFeed);

async function renderizarFeed() {
  const userObj = await obtenerUsuarioActivo();
  const usuarioActual = userObj ? userObj.usuario : "";
  const rangoFiltro = filtroRangoSelect.value;

  let posts = await obtenerPosts();
  if (rangoFiltro !== "TODOS") {
    posts = posts.filter((p) => normalizarClaveRango(p.rango) === normalizarClaveRango(rangoFiltro));
  }

  feedLista.innerHTML = "";
  if (!posts.length) {
    feedLista.innerHTML = `<div class="vc-card uploader-card"><p>No hay clips para este rango todavía.</p></div>`;
    return;
  }

  posts.forEach((post) => {
    const card = document.createElement("article");
    card.className = "vc-card";

    const mediaHTML = post.tipo === "video"
      ? `<video src="${post.media}" controls preload="metadata"></video>`
      : `<img src="${post.media}" alt="${post.titulo}" loading="lazy" />`;

    const comentariosHTML = (post.comentarios || [])
      .map((c) => `<div class="vc-comentario"><strong>@${c.autor}</strong> ${c.texto}</div>`)
      .join("");

    const btnBorrar = post.autor === usuarioActual
      ? `<button type="button" class="btn-secundario btn-borrar">Borrar</button>`
      : "";

    const claseLatido = post.id === ultimoLikeId ? "animar-latido" : "";

    card.innerHTML = `
      <div class="vc-post-top">
        <div class="vc-autor">
          <div class="vc-avatar">${(post.autor || "?").charAt(0).toUpperCase()}</div>
          <div>
            <strong>@${post.autor}</strong>
            <div class="vc-fecha">${post.fecha || ""}</div>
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
          <span class="corazon">${post.liked ? "♥" : "♡"}</span> ${post.likes || 0}
        </button>
      </div>
      <div class="vc-caption">
        <span class="vc-titulo-clip">${post.titulo}</span>
        <strong>@${post.autor}</strong> ${post.caption || ""}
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

    card.querySelector(".btn-like").addEventListener("click", async () => {
      post.liked = !post.liked;
      post.likes = (post.likes || 0) + (post.liked ? 1 : -1);
      ultimoLikeId = post.id;
      await supabaseClient
        .from(TABLA_CLIPS)
        .update({ likes: post.likes, liked: post.liked })
        .eq("id", post.id);
      await renderizarFeed();
    });

    const borrarBtn = card.querySelector(".btn-borrar");
    if (borrarBtn) {
      borrarBtn.addEventListener("click", async () => {
        await supabaseClient
          .from(TABLA_CLIPS)
          .delete()
          .eq("id", post.id);
        await renderizarFeed();
      });
    }

    card.querySelector(".vc-form-com").addEventListener("submit", async (e) => {
      e.preventDefault();
      const input = e.target.querySelector("input");
      const texto = input.value.trim();
      if (!texto) return;
      const autorCom = userObj ? userObj.usuario : "jugador";
      const nuevosComentarios = [...(post.comentarios || []), { autor: autorCom, texto }];
      await supabaseClient
        .from(TABLA_CLIPS)
        .update({ comentarios: nuevosComentarios })
        .eq("id", post.id);
      await renderizarFeed();
    });

    feedLista.appendChild(card);
  });

  ultimoLikeId = null;
}

function mostrarAuth() {
  appScreen.classList.add("oculto");
  authScreen.classList.remove("oculto");
  actualizarPreviewRegistro();
}

async function mostrarApp() {
  const userObj = await obtenerUsuarioActivo();
  if (!userObj) {
    mostrarAuth();
    return;
  }

  sesionUsuarioEl.textContent = userObj.usuario;
  if (cambiarRangoSelect) {
    cambiarRangoSelect.value = userObj.rango;
  }
  aplicarEstiloRango(badgeRangoActual, userObj.rango);

  authScreen.classList.add("oculto");
  appScreen.classList.remove("oculto");
  await renderizarFeed();
}

crearFondo();
mostrarApp();
