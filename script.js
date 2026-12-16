// ---------- 1. Riflesso del vetro che segue il mouse ----------
// Scrive la posizione del mouse in --x e --y, che il CSS usa per il riflesso.
document.querySelectorAll(".vetro").forEach((vetro) => {
  vetro.addEventListener("pointermove", (evento) => {
    const r = vetro.getBoundingClientRect();
    vetro.style.setProperty("--x", evento.clientX - r.left + "px");
    vetro.style.setProperty("--y", evento.clientY - r.top + "px");
  });
});

// ---------- 2. Pulsante "Copia l'email" ----------
const copia = document.querySelector("#copia");
if (copia) {
  const esito = document.querySelector("#esito");
  copia.addEventListener("click", async () => {
    try {
      await navigator.clipboard.writeText(copia.dataset.email);
      esito.textContent = "Email copiata! (^▽^)";
    } catch {
      esito.textContent = "Copia non riuscita: seleziona l'indirizzo qui sopra.";
    }
  });
}

// ---------- 3. Liquid glass che deforma, sulla barra ----------
// Funziona solo nei browser Chromium. Negli altri resta il vetro sfocato del CSS.
const barra = document.querySelector(".barra");

function creaLente() {
  const w = barra.offsetWidth;
  const h = barra.offsetHeight;

  // Mappa: il rosso sposta in orizzontale, il verde in verticale.
  // Il valore 128 vuol dire "non spostare": al centro è fermo, ai bordi piega.
  const tela = document.createElement("canvas");
  tela.width = w;
  tela.height = h;
  const ctx = tela.getContext("2d");
  const mappa = ctx.createImageData(w, h);
  const raggio = h / 2;
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      // Distanza dall'asse centrale della "pillola"
      const asse = Math.min(Math.max(x, raggio), w - raggio);
      const dx = (x - asse) / raggio;
      const dy = (y - raggio) / raggio;
      const forza = Math.min(Math.hypot(dx, dy), 1) ** 3;
      const i = (y * w + x) * 4;
      mappa.data[i] = 128 - dx * forza * 127;
      mappa.data[i + 1] = 128 - dy * forza * 127;
      mappa.data[i + 2] = 128;
      mappa.data[i + 3] = 255;
    }
  }
  ctx.putImageData(mappa, 0, 0);

  // Costruisce il filtro SVG pezzo per pezzo con i metodi del DOM,
  // invece di scrivere una stringa di HTML: nessun testo viene mai
  // interpretato come codice, ed è permesso dalla Content Security Policy.
  document.querySelector("#svg-lente")?.remove();
  const svg = creaSvg("svg", { id: "svg-lente", width: 0, height: 0, "aria-hidden": "true" });
  svg.style.position = "absolute";
  const filtro = creaSvg("filter", {
    id: "lente", x: 0, y: 0, width: w, height: h,
    filterUnits: "userSpaceOnUse", "color-interpolation-filters": "sRGB",
  });
  filtro.append(
    creaSvg("feImage", { href: tela.toDataURL(), width: w, height: h, result: "mappa" }),
    creaSvg("feDisplacementMap", {
      in: "SourceGraphic", in2: "mappa", scale: 46,
      xChannelSelector: "R", yChannelSelector: "G",
    }),
  );
  svg.append(filtro);
  document.body.append(svg);
  barra.style.backdropFilter = "blur(3px) url(#lente) saturate(1.5)";
}

// Crea un elemento SVG e gli assegna gli attributi elencati nell'oggetto
function creaSvg(tag, attributi) {
  const elemento = document.createElementNS("http://www.w3.org/2000/svg", tag);
  for (const [nome, valore] of Object.entries(attributi)) {
    elemento.setAttribute(nome, valore);
  }
  return elemento;
}

// userAgentData esiste solo nei browser Chromium
if (barra && navigator.userAgentData) {
  document.fonts.ready.then(creaLente);
  addEventListener("resize", creaLente);
}

// ---------- 4. Diavoletto del Portfolio: una volta sola per visita ----------
// sessionStorage ricorda le cose finché la scheda resta aperta. La prima volta
// segna che il diavoletto è già caduto; le volte dopo lo toglie prima che parta.
// (L'animazione aspetta 0,4 secondi, quindi fa in tempo a sparire senza farsi vedere.)
const diavoletto = document.querySelector(".diavoletto");
if (diavoletto) {
  try {
    if (sessionStorage.getItem("diavoletto")) {
      diavoletto.remove();
    } else {
      sessionStorage.setItem("diavoletto", "visto");
    }
  } catch {
    // Navigazione privata con sessionStorage bloccato: il diavoletto cade ogni volta, pazienza.
  }
}
