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
  { dia: 16, titulo: "Un mensaje mío",    x: 28 },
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
