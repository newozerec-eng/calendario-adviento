/* =========================================================
   CALENDARIO DE ADVIENTO · script.js
   Lo normal es que solo toques la sección 1 (AJUSTES).
   El contenido de cada parada NO está aquí: está en index.html,
   dentro de los <template id="parada-N">.
   ========================================================= */


/* ---------------------------------------------------------
   1. AJUSTES
   --------------------------------------------------------- */

// Año del calendario. Todas las paradas son de diciembre de este año.
const ANIO = 2026;

// MODO DE PRUEBA
//   true  -> sale una barra roja arriba para simular cualquier fecha.
//   false -> se usa SIEMPRE la fecha real del móvil.
// ¡¡Ponlo en false antes de enviársela!!
const MODO_PRUEBA = false;

// Las paradas, en orden.
//   dia    -> día de diciembre en que se abre (a las 00:00 de su móvil)
//   titulo -> lo que se lee junto a la parada cuando ya está abierta
//   x      -> posición horizontal en el camino (0 = izquierda, 100 = derecha)
// La parada 1 de esta lista usa <template id="parada-1">, la 2 usa "parada-2", etc.
const PARADAS = [
  { dia: 1,  titulo: "Empieza aquí",      x: 28 },
  { dia: 4,  titulo: "Nuestra historia",  x: 72 },
  { dia: 8,  titulo: "Nuestra playlist",  x: 28 },
  { dia: 12, titulo: "Gracias",           x: 72 },
  { dia: 16, titulo: "Ábrelo cuando…",    x: 28 },
  { dia: 20, titulo: "Vales",             x: 72 },
  { dia: 24, titulo: "Llegamos a casa",   x: 40 },
];


/* ---------------------------------------------------------
   2. LA FECHA DE "HOY"
   --------------------------------------------------------- */

// Devuelve la fecha que usa el calendario.
// En modo prueba, si la dirección termina en ?fecha=2026-12-08, usa esa fecha.
function obtenerHoy() {
  if (MODO_PRUEBA) {
    const parametros = new URLSearchParams(window.location.search);
    const fecha = parametros.get("fecha");           // por ejemplo "2026-12-08"
    if (fecha) {
      const partes = fecha.split("-").map(Number);   // [2026, 12, 8]
      return new Date(partes[0], partes[1] - 1, partes[2]); // en JS los meses van de 0 a 11
    }
  }
  return new Date(); // fecha y hora reales del dispositivo
}

const HOY = obtenerHoy();

// Fecha y hora en que se abre una parada (medianoche de ese día). 11 = diciembre.
function fechaApertura(parada) {
  return new Date(ANIO, 11, parada.dia);
}

function estaAbierta(parada) {
  return HOY >= fechaApertura(parada);
}

// Cuántos días faltan para que se abra (1 = mañana)
function diasHasta(parada) {
  const inicioDeHoy = new Date(HOY.getFullYear(), HOY.getMonth(), HOY.getDate());
  const milisegundosPorDia = 24 * 60 * 60 * 1000;
  return Math.round((fechaApertura(parada) - inicioDeHoy) / milisegundosPorDia);
}

// "mañana" o "en 3 días"
function cuandoSeAbre(parada) {
  const dias = diasHasta(parada);
  return dias === 1 ? "mañana" : "en " + dias + " días";
}


/* ---------------------------------------------------------
   3. MEMORIA DEL MÓVIL (localStorage)
   Guarda qué paradas ha visto y qué vales ha canjeado.
   Solo se guarda en SU móvil; tú no lo ves desde el tuyo.
   --------------------------------------------------------- */

function leerLista(clave) {
  return JSON.parse(localStorage.getItem(clave) || "[]");
}

function guardarLista(clave, lista) {
  localStorage.setItem(clave, JSON.stringify(lista));
}


/* ---------------------------------------------------------
   4. DIBUJAR EL CAMINO Y LAS PARADAS
   --------------------------------------------------------- */

const camino = document.getElementById("camino");
const caminoSvg = document.getElementById("camino-svg");
const casita = document.getElementById("casita");

// Dibujo del candado
const ICONO_CANDADO =
  '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round">' +
  '<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/></svg>';

function dibujarCamino() {
  // Posición vertical (en %) de cada parada: repartidas entre el 4% y el 80%.
  const puntos = PARADAS.map(function (parada, i) {
    return { x: parada.x, y: 4 + i * (76 / (PARADAS.length - 1)) };
  });
  // Último punto: la puerta de la casita
  puntos.push({ x: 50, y: 95 });

  // La línea del camino: una curva suave que une todos los puntos
  let trazo = "M " + puntos[0].x + " " + puntos[0].y;
  for (let i = 1; i < puntos.length; i++) {
    const a = puntos[i - 1];
    const b = puntos[i];
    const medio = (a.y + b.y) / 2;
    trazo += " C " + a.x + " " + medio + ", " + b.x + " " + medio + ", " + b.x + " " + b.y;
  }
  caminoSvg.innerHTML =
    '<path class="camino-brillo" d="' + trazo + '"/>' +
    '<path class="camino-nieve" d="' + trazo + '"/>' +
    '<path class="camino-huellas" d="' + trazo + '"/>';

  // Un botón por parada
  const vistas = leerLista("adviento-vistas");

  PARADAS.forEach(function (parada, i) {
    const abierta = estaAbierta(parada);
    const boton = document.createElement("button");
    boton.type = "button";
    boton.className = "parada";
    boton.style.left = puntos[i].x + "%";
    boton.style.top = puntos[i].y + "%";

    // Si la parada está a la derecha, el texto va a su izquierda
    if (parada.x > 50) boton.classList.add("etiqueta-izquierda");

    if (abierta) {
      if (!vistas.includes(parada.dia)) boton.classList.add("nueva");
      boton.setAttribute("aria-label", parada.dia + " de diciembre: " + parada.titulo);
      boton.innerHTML =
        '<span class="parada-circulo">' + parada.dia + '</span>' +
        '<span class="parada-etiqueta">' +
          '<span class="parada-fecha">' + parada.dia + ' dic</span>' +
          '<span class="parada-titulo">' + parada.titulo + '</span>' +
        '</span>';
      boton.addEventListener("click", function () { abrirParada(i, boton); });
    } else {
      boton.classList.add("bloqueada");
      boton.setAttribute("aria-label", "Cerrada. Se abre el " + parada.dia + " de diciembre");
      boton.innerHTML =
        '<span class="parada-circulo">' + ICONO_CANDADO + '</span>' +
        '<span class="parada-etiqueta">' +
          '<span class="parada-fecha">' + parada.dia + ' dic</span>' +
          '<span class="parada-titulo">Se abre ' + cuandoSeAbre(parada) + '</span>' +
        '</span>';
      boton.addEventListener("click", function () { avisarCerrada(parada, boton); });
    }

    camino.appendChild(boton);
  });

  // La casita se enciende cuando se abre la última parada, y al tocarla la abre
  const ultima = PARADAS.length - 1;
  if (estaAbierta(PARADAS[ultima])) casita.classList.add("encendida");
  casita.addEventListener("click", function () {
    const botones = camino.querySelectorAll(".parada");
    botones[ultima].click();
  });
}

// Frase bajo el título: cuándo llega la próxima sorpresa
function escribirEstado() {
  const estado = document.getElementById("estado");
  const siguiente = PARADAS.find(function (parada) { return !estaAbierta(parada); });
  if (siguiente) {
    estado.textContent = "La próxima sorpresa llega " + cuandoSeAbre(siguiente);
  } else {
    estado.textContent = "Has llegado a casa. Feliz Navidad, Carli";
  }
}


/* ---------------------------------------------------------
   5. ABRIR Y CERRAR UNA PARADA
   --------------------------------------------------------- */

const ventana = document.getElementById("ventana");
const contenido = document.getElementById("ventana-contenido");

function abrirParada(i, boton) {
  // Copia el contenido del <template id="parada-N"> dentro de la ventana
  const plantilla = document.getElementById("parada-" + (i + 1));
  contenido.innerHTML = "";
  contenido.appendChild(plantilla.content.cloneNode(true));
  prepararVales();
  prepararRuedas();
  prepararSpotify();
  prepararSobres();
  prepararCarta();

  ventana.showModal();
  contenido.scrollTop = 0;

  // Apunta que ya la ha visto (deja de latir)
  const vistas = leerLista("adviento-vistas");
  const dia = PARADAS[i].dia;
  if (!vistas.includes(dia)) {
    vistas.push(dia);
    guardarLista("adviento-vistas", vistas);
  }
  boton.classList.remove("nueva");
}

// Botón × para cerrar
document.getElementById("cerrar").addEventListener("click", function () {
  ventana.close();
});

// Tocar fuera de la ventana también la cierra
ventana.addEventListener("click", function (evento) {
  if (evento.target === ventana) ventana.close();
});

// Al cerrar, se vacía la ventana (así se para el vídeo o el audio)
ventana.addEventListener("close", function () {
  contenido.innerHTML = "";
});


/* ---------------------------------------------------------
   6. AVISO AL TOCAR UNA PARADA CERRADA
   --------------------------------------------------------- */

const aviso = document.getElementById("aviso");
let temporizadorAviso;

function avisarCerrada(parada, boton) {
  aviso.textContent = "Todavía no, Carli. Se abre " + cuandoSeAbre(parada) + ".";
  aviso.classList.add("visible");
  clearTimeout(temporizadorAviso);
  temporizadorAviso = setTimeout(function () { aviso.classList.remove("visible"); }, 2800);

  // Pequeño temblor (se quita y se vuelve a poner para que se repita)
  boton.classList.remove("temblor");
  void boton.offsetWidth;
  boton.classList.add("temblor");
}


/* ---------------------------------------------------------
   7. VALES (parada 6)
   --------------------------------------------------------- */

function pintarVale(vale, canjeado) {
  vale.classList.toggle("canjeado", canjeado);
  vale.querySelector(".vale-estado").textContent = canjeado ? "Canjeado ✓" : "Toca para canjear";
}

function prepararVales() {
  const canjeados = leerLista("adviento-vales");

  contenido.querySelectorAll(".vale").forEach(function (vale) {
    const id = vale.dataset.vale;   // el valor de data-vale="..."
    pintarVale(vale, canjeados.includes(id));

    vale.addEventListener("click", function () {
      let lista = leerLista("adviento-vales");
      if (lista.includes(id)) {
        if (!confirm("¿Desmarcar este vale?")) return;
        lista = lista.filter(function (otro) { return otro !== id; });
      } else {
        if (!confirm("¿Canjear este vale? Hazle una captura y mándamela.")) return;
        lista.push(id);
      }
      guardarLista("adviento-vales", lista);
      pintarVale(vale, lista.includes(id));
    });
  });
}


/* ---------------------------------------------------------
   7b. RUEDAS (fotos de la parada 2 y canciones de la parada 3)
   Las fotos (o tarjetas) se colocan en círculo, como un tiovivo.
   Se gira arrastrando con el dedo o con las flechas, y al soltar
   siempre se queda una foto justo delante.
   --------------------------------------------------------- */

function prepararRuedas() {
  contenido.querySelectorAll(".rueda").forEach(function (rueda) {
    const aro = rueda.querySelector(".rueda-aro");
    const fotos = Array.from(aro.children);   // cada foto o tarjeta de canción
    const cantidad = fotos.length;
    const paso = 360 / cantidad;   // grados entre una foto y la siguiente

    // Tamaños, leídos de style.css (--ancho-foto, --alto-foto, --escala-delante, --escala-lado)
    const estiloRueda = getComputedStyle(rueda);
    const anchoFoto = parseFloat(estiloRueda.getPropertyValue("--ancho-foto"));
    const altoFoto = parseFloat(estiloRueda.getPropertyValue("--alto-foto"));
    const ESCALA_DELANTE = parseFloat(estiloRueda.getPropertyValue("--escala-delante")) || 1.4;
    const ESCALA_LADO = parseFloat(estiloRueda.getPropertyValue("--escala-lado")) || 0.7;

    // Texto que flota encima y cambia con la tarjeta de delante (solo en la de canciones)
    const textoFlotante = rueda.parentElement.querySelector(".rueda-frase");
    let ultimaDelante = -1;

    // Las fotos van en un círculo visto desde arriba. Este radio hace que
    // las de los lados asomen por detrás de la de delante sin salirse.
    const separacion = anchoFoto * 0.62;
    const radio = separacion / Math.sin(Math.min(paso, 90) * Math.PI / 180);

    // Da a cada foto su forma real (vertical, horizontal...) sin recortarla:
    // la hace lo más grande posible sin pasar de --ancho-foto ni de --alto-foto.
    function ajustarTamano(foto) {
      // Grosor del marco blanco (se suma por fuera para no tapar la foto)
      const estilo = getComputedStyle(foto);
      const marcoAncho = parseFloat(estilo.borderLeftWidth) + parseFloat(estilo.borderRightWidth);
      const marcoAlto = parseFloat(estilo.borderTopWidth) + parseFloat(estilo.borderBottomWidth);

      const proporcion = foto.naturalWidth / foto.naturalHeight;
      let anchoImagen = anchoFoto - marcoAncho;
      let altoImagen = anchoImagen / proporcion;
      if (altoImagen > altoFoto - marcoAlto) {
        altoImagen = altoFoto - marcoAlto;
        anchoImagen = altoImagen * proporcion;
      }
      const ancho = anchoImagen + marcoAncho;
      const alto = altoImagen + marcoAlto;
      foto.style.width = ancho + "px";
      foto.style.height = alto + "px";
      foto.style.marginLeft = -ancho / 2 + "px";   // para que quede centrada
      foto.style.marginTop = -alto / 2 + "px";
    }
    fotos.forEach(function (foto) {
      if (foto.tagName !== "IMG") return;   // las tarjetas de canción ya tienen su tamaño
      if (foto.complete && foto.naturalWidth) ajustarTamano(foto);
      else foto.addEventListener("load", function () { ajustarTamano(foto); });
    });

    let angulo = 0;   // cuánto está girada la rueda ahora

    // Coloca cada foto según el giro actual. Las fotos NUNCA se giran ni se
    // deforman: siempre miran de frente, solo se mueven y cambian de tamaño.
    function pintar(conAnimacion) {
      aro.classList.toggle("arrastrando", !conAnimacion);
      const delante = ((Math.round(-angulo / paso) % cantidad) + cantidad) % cantidad;

      fotos.forEach(function (foto, i) {
        const enRadianes = (i * paso + angulo) * Math.PI / 180;
        const x = Math.sin(enRadianes) * radio;      // posición izquierda/derecha
        const cercania = Math.cos(enRadianes);       // 1 = delante, -1 = detrás
        const esDelante = i === delante;

        const escala = esDelante ? ESCALA_DELANTE : ESCALA_LADO;
        foto.style.transform = "translateX(" + x + "px) scale(" + escala + ")";
        foto.style.zIndex = Math.round(cercania * 100) + 100;   // las de delante tapan a las de detrás
        foto.style.opacity = esDelante ? 1 : (cercania > 0.2 ? 0.6 : 0);  // las de detrás no se ven
        foto.style.pointerEvents = cercania > 0.2 ? "auto" : "none";
        foto.classList.toggle("delante", esDelante);
      });

      // Cambia el texto flotante: se desvanece, cambia y vuelve a aparecer
      if (textoFlotante && delante !== ultimaDelante) {
        const frase = fotos[delante].querySelector(".frase");
        const nuevo = frase ? frase.textContent : "";
        if (ultimaDelante === -1) {
          textoFlotante.textContent = nuevo;   // la primera vez, sin animación
        } else {
          textoFlotante.classList.add("oculta");
          clearTimeout(textoFlotante.temporizador);
          textoFlotante.temporizador = setTimeout(function () {
            textoFlotante.textContent = nuevo;
            textoFlotante.classList.remove("oculta");
          }, 300);
        }
        ultimaDelante = delante;
      }
    }

    // Lleva la foto número i al frente por el camino más corto
    function traerAlFrente(i) {
      let diferencia = (-i * paso - angulo) % 360;
      if (diferencia > 180) diferencia -= 360;
      if (diferencia < -180) diferencia += 360;
      angulo += diferencia;
      pintar(true);
    }

    // --- Arrastrar con el dedo o el ratón ---
    let inicioX = null;
    let anguloAlEmpezar = 0;
    let fotoTocada = null;

    rueda.addEventListener("pointerdown", function (evento) {
      inicioX = evento.clientX;
      anguloAlEmpezar = angulo;
      fotoTocada = evento.target.closest(".rueda-aro > *");
      rueda.setPointerCapture(evento.pointerId);
    });

    rueda.addEventListener("pointermove", function (evento) {
      if (inicioX === null) return;
      angulo = anguloAlEmpezar + (evento.clientX - inicioX) * 0.5;  // 0.5 = sensibilidad
      pintar(false);
    });

    function soltar(evento) {
      if (inicioX === null) return;
      const movido = Math.abs(evento.clientX - inicioX);
      inicioX = null;
      if (movido < 6 && fotoTocada) {
        // Ha sido un toque, no un arrastre: trae esa foto al frente
        traerAlFrente(fotos.indexOf(fotoTocada));
      } else {
        // Encaja en la foto más cercana para que quede una delante
        angulo = Math.round(angulo / paso) * paso;
        pintar(true);
      }
    }
    rueda.addEventListener("pointerup", soltar);
    rueda.addEventListener("pointercancel", soltar);

    // --- Flechas ---
    const flechas = rueda.nextElementSibling;
    flechas.querySelector(".rueda-anterior").addEventListener("click", function () {
      angulo = Math.round(angulo / paso) * paso + paso;
      pintar(true);
    });
    flechas.querySelector(".rueda-siguiente").addEventListener("click", function () {
      angulo = Math.round(angulo / paso) * paso - paso;
      pintar(true);
    });

    pintar(false);
  });
}


/* ---------------------------------------------------------
   7c. SOLO UNA CANCIÓN A LA VEZ (parada 3)
   Usa la herramienta oficial de Spotify para reproductores incrustados.
   Cuando empieza a sonar una canción, se pausan las demás.
   Si no carga (sin internet, bloqueada...), los reproductores
   funcionan igual, solo que sin pararse solos.
   --------------------------------------------------------- */

let spotifyAPI = null;

// Spotify llama a esta función cuando su herramienta está lista
window.onSpotifyIframeApiReady = function (api) {
  spotifyAPI = api;
  if (ventana.open) prepararSpotify();   // por si la parada ya estaba abierta
};

// Carga la herramienta de Spotify
const scriptSpotify = document.createElement("script");
scriptSpotify.src = "https://open.spotify.com/embed/iframe-api/v1";
scriptSpotify.async = true;
document.head.appendChild(scriptSpotify);

function prepararSpotify() {
  if (!spotifyAPI) return;
  const reproductores = [];

  contenido.querySelectorAll('.tarjeta-cancion iframe[src*="open.spotify.com/embed"]').forEach(function (iframe) {
    // Saca del enlace el tipo y el código de la canción (por ejemplo track/5JHB8Qus...)
    const partes = iframe.src.match(/embed\/(track|episode|album|playlist)\/([A-Za-z0-9]+)/);
    if (!partes) return;

    // Cambia el reproductor normal por uno que se puede controlar
    const hueco = document.createElement("div");
    iframe.replaceWith(hueco);
    const opciones = { uri: "spotify:" + partes[1] + ":" + partes[2], width: "100%", height: 152 };

    spotifyAPI.createController(hueco, opciones, function (reproductor) {
      reproductor.sonando = false;
      reproductores.push(reproductor);

      reproductor.addListener("playback_update", function (evento) {
        reproductor.sonando = !evento.data.isPaused;
        if (!reproductor.sonando) return;
        // Esta ha empezado a sonar: pausa las que estuvieran sonando
        reproductores.forEach(function (otro) {
          if (otro !== reproductor && otro.sonando) {
            otro.pause();
            otro.sonando = false;
          }
        });
      });
    });
  });
}


/* ---------------------------------------------------------
   7d. SOBRES "ÁBRELO CUANDO…" (parada 5)
   Abrir y cerrar los sobres lo hace el propio HTML (<details>).
   Aquí está el botón "Guardar esta carta": dibuja la carta en una
   imagen (como un folio), la enseña y deja descargarla o compartirla.
   --------------------------------------------------------- */

// Tamaño de la imagen en píxeles (4:5, como una foto de Instagram)
const IMAGEN_ANCHO = 1080;
const IMAGEN_ALTO = 1350;

function prepararSobres() {
  // Si la foto de un sobre todavía no existe, pone un recuadro en su lugar
  contenido.querySelectorAll(".sobre-foto").forEach(function (foto) {
    function ponerHueco() {
      const hueco = document.createElement("div");
      hueco.className = "sobre-foto-hueco";
      hueco.textContent = "Aquí irá la foto";
      foto.replaceWith(hueco);
    }
    if (foto.complete && !foto.naturalWidth) ponerHueco();
    else foto.addEventListener("error", ponerHueco);
  });

  contenido.querySelectorAll(".sobre").forEach(function (sobre) {
    // Al abrir el sobre se prepara la imagen ya, para que guardarla sea instantáneo
    sobre.addEventListener("toggle", function () {
      if (sobre.open && !sobre.imagen) {
        crearImagenSobre(sobre).then(function (archivo) { sobre.imagen = archivo; }).catch(function () {});
      }
    });

    const boton = sobre.querySelector(".sobre-guardar");
    boton.addEventListener("click", async function () {
      const textoBoton = boton.textContent;
      boton.disabled = true;
      boton.textContent = "Preparando la carta…";
      try {
        if (!sobre.imagen) sobre.imagen = await crearImagenSobre(sobre);
        abrirVisor(sobre.imagen);
      } catch (error) {
        alert("No se ha podido crear la imagen. Haz una captura de pantalla de la carta.");
      }
      boton.textContent = textoBoton;
      boton.disabled = false;
    });
  });
}

// VISOR: enseña la carta como imagen y deja descargarla o compartirla
const visor = document.getElementById("visor");
let cartaAbierta = null;   // el archivo de la carta que se está viendo

function abrirVisor(archivo) {
  cartaAbierta = archivo;
  const direccion = URL.createObjectURL(archivo);
  document.getElementById("visor-imagen").src = direccion;

  // Botón de descargar: un enlace normal con el nombre del archivo
  const descargar = document.getElementById("visor-descargar");
  descargar.href = direccion;
  descargar.download = archivo.name;

  // Botón de compartir: solo si el móvil sabe compartir imágenes.
  // En iPhone es la forma de guardarla en Fotos ("Guardar imagen").
  const puedeCompartir = Boolean(navigator.canShare && navigator.canShare({ files: [archivo] }));
  document.getElementById("visor-compartir").hidden = !puedeCompartir;

  visor.showModal();
}

document.getElementById("visor-compartir").addEventListener("click", function () {
  navigator.share({ files: [cartaAbierta] }).catch(function () {});   // si cancela, no pasa nada
});
document.getElementById("visor-cerrar").addEventListener("click", function () { visor.close(); });

// Parte un texto en líneas que quepan en "ancho" píxeles
function partirEnLineas(pincel, texto, ancho) {
  const lineas = [];
  texto.split("\n").forEach(function (trozo) {
    let linea = "";
    trozo.trim().split(/\s+/).forEach(function (palabra) {
      const prueba = linea ? linea + " " + palabra : palabra;
      if (pincel.measureText(prueba).width > ancho && linea) {
        lineas.push(linea);
        linea = palabra;
      } else {
        linea = prueba;
      }
    });
    lineas.push(linea);
  });
  return lineas;
}

// Dibuja la carta del sobre y devuelve un archivo PNG
async function crearImagenSobre(sobre) {
  // Espera a que estén cargadas las letras bonitas (3 segundos como mucho)
  const letras = Promise.all([
    document.fonts.load('500 60px "Caveat"'),
    document.fonts.load('italic 600 80px "Cormorant Garamond"'),
    document.fonts.load('600 30px "Nunito"'),
  ]).catch(function () {});
  const limite = new Promise(function (resolver) { setTimeout(resolver, 3000); });
  await Promise.race([letras, limite]);

  const cuando = sobre.querySelector(".sobre-cuando").textContent.trim();
  // Cada párrafo de la carta (los <br> se convierten en saltos de línea)
  const parrafos = Array.from(sobre.querySelectorAll(".sobre-carta p")).map(function (p) {
    const temporal = document.createElement("div");
    temporal.innerHTML = p.innerHTML.replace(/<br\s*\/?>/gi, "\n");
    return { texto: temporal.textContent.trim(), firma: p.classList.contains("firma") };
  });

  const lienzo = document.createElement("canvas");
  lienzo.width = IMAGEN_ANCHO;
  lienzo.height = IMAGEN_ALTO;
  const pincel = lienzo.getContext("2d");
  const margen = 110;
  const anchoTexto = IMAGEN_ANCHO - margen * 2;

  // Fondo de papel y marco dorado
  pincel.fillStyle = "#fbf6ec";
  pincel.fillRect(0, 0, IMAGEN_ANCHO, IMAGEN_ALTO);
  pincel.strokeStyle = "#e9c77b";
  pincel.lineWidth = 4;
  pincel.strokeRect(40, 40, IMAGEN_ANCHO - 80, IMAGEN_ALTO - 80);

  // Cabecera: "ÁBRELO CUANDO…" y el motivo del sobre
  pincel.textAlign = "center";
  pincel.textBaseline = "alphabetic";
  pincel.fillStyle = "#b98d3a";
  pincel.font = '600 30px "Nunito", sans-serif';
  pincel.fillText("Á B R E L O   C U A N D O …", IMAGEN_ANCHO / 2, 160);
  pincel.fillStyle = "#1d2a55";
  pincel.font = 'italic 600 84px "Cormorant Garamond", Georgia, serif';
  pincel.fillText(cuando, IMAGEN_ANCHO / 2, 255, anchoTexto);
  // Corazón pequeño como separador
  pincel.fillStyle = "#9e2f3c";
  pincel.font = '36px sans-serif';
  pincel.fillText("♥", IMAGEN_ANCHO / 2, 330);

  // Si el sobre tiene foto, va debajo del corazón (como una polaroid) y el texto después
  let arriba = 400;
  const foto = sobre.querySelector(".sobre-foto");
  if (foto && foto.complete && foto.naturalWidth) {
    const maxAncho = anchoTexto;
    const maxAlto = 560;
    const escala = Math.min(maxAncho / foto.naturalWidth, maxAlto / foto.naturalHeight);
    const ancho = foto.naturalWidth * escala;
    const alto = foto.naturalHeight * escala;
    const x = (IMAGEN_ANCHO - ancho) / 2;
    const yFoto = 380;
    // Marco blanco con sombra
    pincel.save();
    pincel.shadowColor = "rgba(0, 0, 0, .18)";
    pincel.shadowBlur = 24;
    pincel.shadowOffsetY = 8;
    pincel.fillStyle = "#fff";
    pincel.fillRect(x - 16, yFoto - 16, ancho + 32, alto + 32);
    pincel.restore();
    pincel.drawImage(foto, x, yFoto, ancho, alto);
    arriba = yFoto + alto + 60;
  }
  const centrado = Boolean(foto && foto.naturalWidth);   // con foto, el texto va centrado

  // El texto: empieza grande y se hace más pequeño hasta que quepa
  const abajo = IMAGEN_ALTO - 150;
  let tamano = 60;
  let bloques;
  while (true) {
    pincel.font = '500 ' + tamano + 'px "Caveat", cursive';
    bloques = parrafos.map(function (parrafo) {
      return { lineas: partirEnLineas(pincel, parrafo.texto, anchoTexto), firma: parrafo.firma };
    });
    const totalLineas = bloques.reduce(function (suma, b) { return suma + b.lineas.length; }, 0);
    const alto = totalLineas * tamano * 1.3 + (bloques.length - 1) * tamano * 0.6;
    if (alto <= abajo - arriba || tamano <= 30) break;
    tamano -= 2;
  }

  pincel.fillStyle = "#2c2f55";
  let y = arriba + tamano;
  bloques.forEach(function (bloque) {
    let x = margen;
    pincel.textAlign = "left";
    if (bloque.firma) { pincel.textAlign = "right"; x = IMAGEN_ANCHO - margen; }
    if (centrado) { pincel.textAlign = "center"; x = IMAGEN_ANCHO / 2; }
    bloque.lineas.forEach(function (linea) {
      pincel.fillText(linea, x, y);
      y += tamano * 1.3;
    });
    y += tamano * 0.6;
  });

  // Pie
  pincel.textAlign = "center";
  pincel.fillStyle = "#a3a2b5";
  pincel.font = '600 24px "Nunito", sans-serif';
  pincel.fillText("Para Carli · Adviento 2026", IMAGEN_ANCHO / 2, IMAGEN_ALTO - 80);

  const blob = await new Promise(function (resolver) { lienzo.toBlob(resolver, "image/png"); });
  const nombre = "abrelo-cuando-" + (sobre.dataset.nombre || "sobre") + ".png";
  return new File([blob], nombre, { type: "image/png" });
}

/* ---------------------------------------------------------
   7e. CARTA DE LA PARADA 7 ("Llegamos a casa")
   El botón "Guardar esta carta" genera un PDF con la carta (con la
   negrita y las letras de la página) y lo descarga directamente.
   Usa html2canvas y jsPDF, cargados en index.html.
   --------------------------------------------------------- */

function prepararCarta() {
  const boton = contenido.querySelector(".carta-guardar");
  if (!boton) return;
  boton.addEventListener("click", async function () {
    const textoBoton = boton.textContent;
    boton.disabled = true;
    boton.textContent = "Preparando la carta…";
    try {
      const pdf = await crearPdfCarta(contenido.querySelector(".carta"));
      descargarArchivo(pdf, "carta-navidad.pdf");
    } catch (error) {
      alert("No se ha podido crear el PDF. Si estás sin conexión, prueba más tarde.");
    }
    boton.textContent = textoBoton;
    boton.disabled = false;
  });
}

// Baja un archivo al dispositivo con un enlace invisible
function descargarArchivo(blob, nombre) {
  const direccion = URL.createObjectURL(blob);
  const enlace = document.createElement("a");
  enlace.href = direccion;
  enlace.download = nombre;
  document.body.appendChild(enlace);
  enlace.click();
  enlace.remove();
  setTimeout(function () { URL.revokeObjectURL(direccion); }, 1000);
}

// Dibuja la carta (con sus negritas y letras) en una página PDF
async function crearPdfCarta(carta) {
  if (!window.html2canvas || !window.jspdf) throw new Error("Faltan las librerías del PDF");
  // Espera a que estén cargadas las letras (3 segundos como mucho)
  const letras = Promise.all([
    document.fonts.load('500 30px "Caveat"'),
    document.fonts.load('700 30px "Caveat"'),
    document.fonts.load('italic 600 52px "Cormorant Garamond"'),
    document.fonts.load('600 16px "Nunito"'),
  ]).catch(function () {});
  await Promise.race([letras, new Promise(function (r) { setTimeout(r, 3000); })]);

  // Una hoja aparte con el mismo aspecto de la carta, fuera de la pantalla
  const hoja = document.createElement("div");
  hoja.style.cssText = "position:fixed;left:-10000px;top:0;width:800px;padding:50px;box-sizing:border-box;background:#fbf6ec;";
  hoja.innerHTML =
    '<div style="border:3px solid #e9c77b;padding:48px 56px;box-sizing:border-box;">' +
      '<p style="margin:0;text-align:center;font-family:Nunito,sans-serif;font-weight:600;letter-spacing:.3em;color:#b98d3a;font-size:16px;">PARA CARLI</p>' +
      '<h1 style="margin:10px 0 0;text-align:center;font-family:\'Cormorant Garamond\',Georgia,serif;font-style:italic;font-weight:600;font-size:52px;color:#1d2a55;">Llegamos a casa</h1>' +
      '<p style="margin:12px 0 30px;text-align:center;color:#9e2f3c;font-size:26px;">♥</p>' +
      '<div class="carta" style="font-size:27px;line-height:1.35;"></div>' +
      '<p style="margin:30px 0 0;text-align:center;font-family:Nunito,sans-serif;font-size:15px;color:#a3a2b5;">Para Carli · Adviento 2026</p>' +
    '</div>';
  hoja.querySelector(".carta").innerHTML = carta.innerHTML;
  document.body.appendChild(hoja);

  try {
    const lienzo = await html2canvas(hoja, { scale: 2, backgroundColor: "#fbf6ec" });
    const ancho = lienzo.width / 2;
    const alto = lienzo.height / 2;
    const { jsPDF } = window.jspdf;
    // La página tiene el mismo tamaño que la carta: queda todo en una hoja
    const pdf = new jsPDF({ unit: "px", format: [ancho, alto], orientation: "portrait" });
    pdf.addImage(lienzo.toDataURL("image/jpeg", 0.92), "JPEG", 0, 0, ancho, alto);
    return pdf.output("blob");
  } finally {
    hoja.remove();
  }
}



/* ---------------------------------------------------------
   8. NIEVE
   --------------------------------------------------------- */

function crearNieve() {
  const cielo = document.querySelector(".nieve");
  const cantidad = 45;  // más número = más copos
  for (let i = 0; i < cantidad; i++) {
    const copo = document.createElement("span");
    copo.style.left = Math.random() * 100 + "%";
    copo.style.opacity = 0.35 + Math.random() * 0.6;
    copo.style.setProperty("--tam", 2 + Math.random() * 4 + "px");
    copo.style.setProperty("--deriva", Math.random() * 60 - 30 + "px");
    copo.style.animationDuration = 9 + Math.random() * 10 + "s";
    copo.style.animationDelay = -Math.random() * 19 + "s"; // negativo = ya está cayendo al abrir
    cielo.appendChild(copo);
  }
}


/* ---------------------------------------------------------
   9. BARRA DE PRUEBA
   Si MODO_PRUEBA es false, esta función no hace nada.
   --------------------------------------------------------- */

function prepararModoPrueba() {
  if (!MODO_PRUEBA) return;

  const barra = document.getElementById("barra-prueba");
  if (!barra) return;   // por si ya borraste la barra del HTML
  barra.hidden = false;
  document.body.classList.add("con-prueba");

  // Pone en el selector la fecha que se está usando (formato 2026-12-08)
  const selector = document.getElementById("fecha-prueba");
  const mes = String(HOY.getMonth() + 1).padStart(2, "0");
  const dia = String(HOY.getDate()).padStart(2, "0");
  selector.value = HOY.getFullYear() + "-" + mes + "-" + dia;

  // Al elegir otra fecha, recarga la página con ?fecha=...
  selector.addEventListener("change", function () {
    if (selector.value) window.location.search = "?fecha=" + selector.value;
  });

  // Volver a la fecha real
  document.getElementById("hoy-real").addEventListener("click", function () {
    window.location.href = window.location.pathname;
  });

  // Olvidar qué paradas se han visto y qué vales se han canjeado
  document.getElementById("borrar-datos").addEventListener("click", function () {
    localStorage.removeItem("adviento-vistas");
    localStorage.removeItem("adviento-vales");
    window.location.reload();
  });
}


/* ---------------------------------------------------------
   10. RECARGA AUTOMÁTICA AL CAMBIAR DE DÍA
   Si deja la página abierta y pasa la medianoche, se recarga sola
   para desbloquear la parada nueva.
   --------------------------------------------------------- */

// El día real en que se cargó la página (por ejemplo "Thu Dec 03 2026")
const DIA_AL_CARGAR = new Date().toDateString();

function comprobarCambioDeDia() {
  // Si tiene una parada abierta (por ejemplo viendo el vídeo), no la interrumpe:
  // ya se recargará al cerrarla o al volver a la página.
  if (ventana.open) return;
  if (new Date().toDateString() !== DIA_AL_CARGAR) {
    window.location.reload();
  }
}

// Cuando vuelve a la pestaña (desbloquea el móvil, cambia de app...)
document.addEventListener("visibilitychange", function () {
  if (!document.hidden) comprobarCambioDeDia();
});

// Al cerrar una parada
ventana.addEventListener("close", comprobarCambioDeDia);

// Y además una vez por minuto, por si está mirando la página justo a medianoche
setInterval(comprobarCambioDeDia, 60 * 1000);


/* ---------------------------------------------------------
   11. ARRANQUE
   --------------------------------------------------------- */

prepararModoPrueba();
crearNieve();
dibujarCamino();
escribirEstado();
