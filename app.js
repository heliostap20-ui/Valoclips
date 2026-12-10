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

async function obtenerUsuarioActivo() {
  const { data: { user } } = await supabaseClient.auth.getUser();
  if (!user) return null;

  const { data: perfil } = await supabaseClient
    .from(TABLA_PERFILES)
    .select("usuario, rango")
    .eq("id", user.id)
    .maybeSingle();

  const fallbackUsuario = user.user_metadata?.usuario || user.email?.split("@")[0] || "jugador";
  const fallbackRango = user.user_metadata?.rango || "Hierro";

  return {
    id: user.id,
    usuario: perfil?.usuario || fallbackUsuario,
    rango: perfil?.rango || fallbackRango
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

formRegistro.addEventListener("submit", async (e) => {
  e.preventDefault();
  const usuarioInput = document.getElementById("reg-usuario").value.trim();
  const password = document.getElementById("reg-password").value;
  const rango = document.getElementById("reg-rango").value;

  if (!usuarioInput || password.length < 6) {
    authMensaje.textContent = "Escribe un usuario o correo y una contraseña de al menos 6 caracteres.";
    return;
  }

  const email = usuarioInput.includes("@")
    ? usuarioInput
    : `${usuarioInput.toLowerCase().replace(/[^a-z0-9._-]/g, "")}@valoclips.local`;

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
      .insert([{
        id: data.user.id,
        usuario: usuarioInput,
        rango: rango
      }]);

    if (perfilError) {
      console.error("Error guardando perfil:", perfilError);
    }
  }

  formRegistro.reset();
  authMensaje.textContent = "Cuenta creada. Ya puedes iniciar sesión o entrar.";
});

formLogin.addEventListener("submit", async (e) => {
  e.preventDefault();
  const usuarioInput = document.getElementById("login-usuario").value.trim();
  const password = document.getElementById("login-password").value;

  if (!usuarioInput || !password) {
    authMensaje.textContent = "Escribe tu usuario o correo y tu contraseña.";
    return;
  }

  const email = usuarioInput.includes("@")
    ? usuarioInput
    : `${usuarioInput.toLowerCase().replace(/[^a-z0-9._-]/g, "")}@valoclips.local`;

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
  if (typeof mostrarAuth === "function") {
    mostrarAuth();
  }
});

cambiarRangoSelect.addEventListener("change", async () => {
  const nuevoRango = cambiarRangoSelect.value;
  const userObj = await obtenerUsuarioActivo();
  if (!userObj) return;

  await supabaseClient
    .from(TABLA_PERFILES)
    .update({ rango: nuevoRango })
    .eq("id", userObj.id);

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
}

async function mostrarApp() {
  const userObj = await obtenerUsuarioActivo();
  if (!userObj) {
    mostrarAuth();
    return;
  }

  sesionUsuarioEl.textContent = userObj.usuario;
  cambiarRangoSelect.value = userObj.rango;
  aplicarEstiloRango(badgeRangoActual, userObj.rango);

  authScreen.classList.add("oculto");
  appScreen.classList.remove("oculto");
  await renderizarFeed();
}

crearFondo();
mostrarApp();
```[cite: 29, 30, 31, 32, 33, 34, 35, 36, 37, 38]

### Pasos para aplicarlo
1. En el editor de GitHub, haz clic dentro del código y pulsa **`Ctrl + A`** para seleccionarlo todo.
2. Pega este bloque completo con **`Ctrl + V`** y haz clic en **Commit changes** (o *Confirmar cambios*).
3. Espera a que Netlify termine el despliegue, abre la web y recarga con **`Ctrl + F5`**.

Cuando lo guardes y pruebes, dime si en la **Consola** desaparece el error de sintaxis y qué ocurre al crear cuenta.
