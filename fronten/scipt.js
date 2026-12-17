const TEXTE = "Pour toi:\n\nEncore un peu de patience,\nton anniversaire arrive.";
const DATE = new Date("2027-06-04T00:00:00");

const canvas = document.getElementById("scene");
const ctx = canvas.getContext("2d");
const musique = document.getElementById("musique");

function demarrerMusique() {
  if (document.hidden) return;

  musique.play()
    .then(() => document.removeEventListener("click", demarrerMusique))
    .catch((erreur) => {
      if (erreur.name === "NotAllowedError") {
        console.info("Le navigateur bloque la lecture automatique. Cliquez sur la page pour démarrer la musique.");
        return;
      }

      console.error("La lecture de la musique a échoué :", erreur);
    });
}

document.addEventListener("click", demarrerMusique);
document.addEventListener("visibilitychange", () => {
  if (document.hidden) {
    musique.pause();
    return;
  }

  demarrerMusique();
});
window.addEventListener("pagehide", () => musique.pause());
demarrerMusique();

function redimensionner() {
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;
}

redimensionner();
window.addEventListener("resize", redimensionner);

const L = () => canvas.width;
const H = () => canvas.height;
const taille = () => Math.min(L() * 0.35, H() * 0.18);
const feuilles = [];
let debut = null;
let chute = [];

while (feuilles.length < 650) {
  const x = Math.random() * 2.6 - 1.3;
  const y = Math.random() * 2.5 - 1.1;
  if (((x * x + y * y - 1) ** 3 - x * x * y ** 3) <= 0) {
    feuilles.push({ x, y });
  }
}

const COULEURS = ["#d7002f", "#ff4d6d", "#ff8fa3", "#a4001f"];

function coeur(x, y, t, couleur) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(t / 10, t / 10);
  ctx.beginPath();
  ctx.moveTo(0, 7);
  ctx.bezierCurveTo(-12, -2, -6, -11, 0, -4);
  ctx.bezierCurveTo(6, -11, 12, -2, 0, 7);
  ctx.closePath();
  ctx.fillStyle = couleur;
  ctx.fill();
  ctx.restore();
}

function branche(x1, y1, x2, y2, epaisseur, p) {
  if (p <= 0) return;

  p = Math.min(p, 1);
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x1 + (x2 - x1) * p, y1 + (y2 - y1) * p);
  ctx.lineWidth = epaisseur;
  ctx.lineCap = "round";
  ctx.strokeStyle = "#7a3f1d";
  ctx.stroke();
}

function dessiner(temps) {
  if (debut === null) debut = temps;
  const s = (temps - debut) / 1000;

  ctx.clearRect(0, 0, L(), H());
  const sol = H() * 0.9;
  const cx = L() * 0.55;
  const cy = sol - taille() * 2.1;

  // Graine
  if (s < 1.5) {
    coeur(cx, cy + (sol - cy) * (s / 1.5) ** 2, 18, COULEURS[0]);
  }

  // Sol, tronc et branches
  branche(L() * 0.05, sol, L() * 0.95, sol, 2, s);
  branche(cx, sol, cx, sol - taille() * 1.3, taille() * 0.14, (s - 1.5) / 1.5);

  [-0.7, -0.35, 0, 0.35, 0.7].forEach((dx, i) => {
    branche(
      cx,
      sol - taille(),
      cx + dx * taille(),
      sol - taille() * 2.4,
      taille() * 0.05,
      s - 2.5 - i * 0.2
    );
  });

  // Feuillage
  const nombre = Math.min(feuilles.length, Math.max(0, (s - 4) * 160));
  for (let i = 0; i < nombre; i++) {
    const feuille = feuilles[i];
    coeur(
      cx + feuille.x * taille(),
      cy - feuille.y * taille(),
      8,
      COULEURS[i % 4]
    );
  }

  if (s > 8) {
    // Coeurs qui tombent
    if (chute.length < 35 && Math.random() < 0.15) {
      chute.push({
        x: cx + (Math.random() - 0.5) * taille() * 2,
        y: cy
      });
    }

    chute.forEach((coeurQuiTombe) => {
      coeurQuiTombe.x -= 0.8;
      coeurQuiTombe.y += 1;
      coeur(coeurQuiTombe.x, coeurQuiTombe.y, 9, COULEURS[1]);
    });
    chute = chute.filter((coeurQuiTombe) => coeurQuiTombe.y < sol);

    // Texte et compte a rebours
    document.getElementById("message").textContent =
      TEXTE.slice(0, Math.max(0, Math.floor((s - 8) * 14)));

    const reste = Math.max(0, Math.floor((DATE - Date.now()) / 1000));
    document.getElementById("compteur").textContent =
      `${Math.floor(reste / 86400)} j ` +
      `${Math.floor(reste / 3600) % 24} h ` +
      `${Math.floor(reste / 60) % 60} min ` +
      `${reste % 60} s`;
  }

  requestAnimationFrame(dessiner);
}

requestAnimationFrame(dessiner);
