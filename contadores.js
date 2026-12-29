/* Contadores de todas las páginas: si un dato está vacío, no se cuenta ni se muestra nada. */
const REPO = 'willygg58/palaradio'; // repositorio público con los instaladores en Releases
const GOATCOUNTER = 'palaradio'; // código de la cuenta: lo que va delante de .goatcounter.com
const VISITAS_DESDE = '2026-12-19'; // no se muestran las anteriores, que eran pruebas
const MINIMO = 1;       // cada número se muestra a partir de esta cantidad

const INGLES = document.documentElement.lang === 'en';

(async () => {
  const json = async url => { const r = await fetch(url); if (!r.ok) throw r.status; return r.json(); };

  // Descargas: GitHub lleva la cuenta de cada archivo; se suman las de todas las versiones del producto de la página.
  // Cada producto tiene sus propias versiones en Releases y se reconoce por el nombre del instalador; hasta la 1.1.0, el del Player iba sin «Player»
  const PRODUCTOS = { player: /^PalaRadio_(Player_)?\d.*\.exe$/, produccion: /^PalaRadio_Produccion_\d.*\.exe$/ };
  const descargas = async () => {
    const botones = document.querySelectorAll('[data-instalador]');
    // Si GitHub no responde, los botones llevan a la página de las versiones
    botones.forEach(b => b.href = `https://github.com/${REPO}/releases`);
    const versiones = (await json(`https://api.github.com/repos/${REPO}/releases?per_page=100`)).filter(v => !v.draft);
    const suyos = v => v.assets.filter(a => PRODUCTOS[botones[0].dataset.producto].test(a.name));
    const ultima = versiones.find(v => !v.prerelease && suyos(v).length);
    botones.forEach(b => {
      const a = ultima && suyos(ultima).find(x => x.name.includes(b.dataset.instalador));
      if (a) b.href = a.browser_download_url;
    });
    return versiones.flatMap(suyos).reduce((n, a) => n + a.download_count, 0);
  };

  // Visitas: hay que activar «Allow adding visitor counts on your website» en GoatCounter
  const visitas = async () => {
    const s = document.createElement('script');
    s.async = true; s.src = 'https://gc.zgo.at/count.js';
    s.dataset.goatcounter = `https://${GOATCOUNTER}.goatcounter.com/count`;
    document.body.append(s);
    return Number(String((await json(`https://${GOATCOUNTER}.goatcounter.com/counter/TOTAL.json?start=${VISITAS_DESDE}`)).count).replace(/\D/g, ''));
  };

  // Uno puede fallar sin que se pierda el otro
  const [d, v] = await Promise.all([REPO && document.querySelector('[data-instalador]') ? descargas().catch(() => 0) : 0, GOATCOUNTER ? visitas().catch(() => 0) : 0]);
  const texto = (n, uno, varios) => n >= MINIMO ? [`${n.toLocaleString(INGLES ? 'en' : 'es', { useGrouping: 'always' })} ${n === 1 ? uno : varios}`] : [];
  const partes = [...(INGLES ? texto(d, 'download', 'downloads') : texto(d, 'descarga', 'descargas')),
    ...(INGLES ? texto(v, 'visit', 'visits') : texto(v, 'visita', 'visitas'))];
  const cuenta = document.getElementById('cuenta');
  if (!cuenta) return; // la página de inicio solo cuenta la visita
  cuenta.textContent = partes.join(' · ');
  cuenta.hidden = !partes.length;
})();
