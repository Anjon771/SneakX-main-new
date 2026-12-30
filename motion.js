// All the movement on the page. Everything still works with animations turned off.
{
  const $ = (id) => document.getElementById(id);
  const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const hero = $("hero"), top = document.querySelector(".top"), make = $("make");
  const clamp = (n) => Math.min(1, Math.max(0, n)), part = (p, a, b) => clamp((p - a) / (b - a));

  // Things that rise into view
  const seen = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("in"); seen.unobserve(e.target); } }), { threshold: 0.15 });
  const watch = () => document.querySelectorAll(".rise,.item,.word").forEach((el) => {
    if (el.classList.contains("item")) el.style.setProperty("--n", [...el.parentNode.children].indexOf(el) % 3);
    seen.observe(el);
  });
  document.addEventListener("listed", watch); watch();

  const steps = [...document.querySelectorAll("#steps li")]; let step = -1;
  const turn = (k, a, y) => $(k).setAttribute("transform", `rotate(${a} 0 ${y})`);
  const walk = (k, a) => { turn(k + "l", a, -124); turn(k + "r", -a, -124); turn(k + "a", -a, -216); turn(k + "b", a, -216); };
  // On your toes past the chair, freeze, go on, open the jar
  function scene(p) {
    const K = [[0, 60], [0.26, 230], [0.44, 230], [0.7, 640], [1, 640]]; let i = 0; while (i < 3 && p >= K[i + 1][0]) i++; const t = (p - K[i][0]) / (K[i + 1][0] - K[i][0]), x = K[i][1] + (K[i + 1][1] - K[i][1]) * t, mv = K[i + 1][1] !== K[i][1], cam = part(p, 0.5, 0.72) * 500; $("ro").setAttribute("transform", `translate(${-cam} 0)`);
    const fr = p > 0.26 && p < 0.44, s = mv ? Math.sin(p * 90) : 0; $("pe").setAttribute("transform", `translate(${x - cam} ${536 - Math.abs(s) * 9}) scale(.82) rotate(${mv ? 7 : 0})`); walk("w", s * 30); if (mv) { turn("wa", -66, -216); turn("wb", -54, -216); } if (fr) { turn("wa", -92, -216); turn("wb", 92, -216); turn("wl", -34, -124); } if (p > 0.74) { turn("wa", -96, -216); }
    const k = part(p, 0.74, 0.8); $("lid").setAttribute("transform", `translate(${-k * 60} ${-k * 90}) rotate(${-k * 20})`); $("no").style.opacity = k; $("ey").style.opacity = fr ? 0 : 1; $("eo").style.opacity = fr ? 1 : 0; $("mo").setAttribute("ry", fr ? 3 : 6 + Math.sin(p * 70) * 5); $("zz").style.opacity = fr ? 0 : 1; $("zz").setAttribute("transform", `translate(0 ${Math.sin(p * 50) * 8})`);
    const g = part(p, 0.84, 0.94); $("gp").setAttribute("transform", `translate(${660 - g * 130} 536) scale(-.76 .76)`); walk("g", g > 0 && g < 1 ? Math.sin(p * 160) * 20 : 0); if (g >= 1) turn("ga", -60, -216); $("dk").style.opacity = 0.14 * (1 - part(p, 0.84, 0.9)); const b = fr || g > 0.9; $("bb").style.opacity = b ? 1 : 0; $("bt").textContent = fr ? (p < 0.36 ? "Eeeek" : "...") : "Hungry?"; $("bb").setAttribute("transform", fr ? "translate(210 140)" : "translate(420 100)");
  }
  const AT = [0, 0.25, 0.5, 0.77]; // where each step starts, from 0 to 1
  function play(p) {
    scene(p);
    const n = AT.filter((a) => p >= a).length - 1;
    if (n !== step) { step = n; steps.forEach((s, i) => s.classList.toggle("on", i === n)); make.dataset.step = n; }
  }
  function scrolled() {
    if (!still) hero.style.setProperty("--p", clamp(scrollY / (hero.offsetHeight - innerHeight > 9 ? hero.offsetHeight - innerHeight : innerHeight)).toFixed(3));
    top.classList.toggle("solid", scrollY > hero.offsetHeight - 80);
    const r = make.getBoundingClientRect(); play(clamp(-r.top / (r.height - innerHeight)));
  }
  addEventListener("scroll", scrolled, { passive: true }); addEventListener("resize", scrolled); scrolled();

  // Small things follow the pointer a little
  if (!still) hero.addEventListener("pointermove", (e) => {
    hero.style.setProperty("--mx", (e.clientX / innerWidth - 0.5).toFixed(3));
    hero.style.setProperty("--my", (e.clientY / innerHeight - 0.5).toFixed(3));
  });

  // The product flies to the order
  document.addEventListener("added", ({ detail: img }) => {
    const open = $("open");
    open.classList.remove("bump"); void open.offsetWidth; open.classList.add("bump");
    if (still || !img) return;
    const a = img.getBoundingClientRect(), b = open.getBoundingClientRect(), f = img.cloneNode();
    f.className = "fly"; f.removeAttribute("loading");
    f.style.cssText = `left:${a.left}px;top:${a.top}px;width:${a.width}px;height:${a.height}px`;
    document.body.append(f);
    const dx = b.left + b.width / 2 - a.left - a.width / 2, dy = b.top + b.height / 2 - a.top - a.height / 2;
    f.animate([{ transform: "none" }, { transform: `translate(${dx * 0.5}px,${dy * 0.5 - 120}px) rotate(180deg) scale(.7)`, offset: 0.5 }, { transform: `translate(${dx}px,${dy}px) rotate(360deg) scale(.1)`, opacity: 0.4 }], { duration: 750, easing: "ease-in-out" }).onfinish = () => f.remove();
  });
}
