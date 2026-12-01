/* Botelho Rotisseria · demo YLA · motion e interações */
(() => {
  const D = window.BOTELHO;
  if (D.ifood) { document.documentElement.classList.add("tem-ifood"); document.querySelectorAll("[data-ifood]").forEach(a => { a.href = D.ifood; }); }
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const hasGsap = !!window.gsap;
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const desk = matchMedia("(min-width: 861px) and (hover: hover)").matches;
  if (reduce) document.documentElement.classList.add("reduce");

  /* ---------------- relógio de Uberaba ---------------- */
  function agoraSP() {
    const p = Object.fromEntries(new Intl.DateTimeFormat("en-US", {
      timeZone: "America/Sao_Paulo", year: "numeric", month: "numeric", day: "numeric",
      hour: "numeric", minute: "numeric", hour12: false
    }).formatToParts(new Date()).map(x => [x.type, x.value]));
    return new Date(+p.year, +p.month - 1, +p.day, +p.hour % 24, +p.minute);
  }
  const DIAS = ["domingo", "segunda", "terça", "quarta", "quinta", "sexta", "sábado"];
  const MESES = ["janeiro", "fevereiro", "março", "abril", "maio", "junho", "julho", "agosto", "setembro", "outubro", "novembro", "dezembro"];
  const soData = d => new Date(d.getFullYear(), d.getMonth(), d.getDate());
  const diffDias = (a, b) => Math.round((soData(b) - soData(a)) / 864e5);
  const agora = agoraSP();

  /* ---------------- horário e status ---------------- */
  const hr = v => { const m = Math.round((v % 1) * 60); return `${Math.floor(v)}h${m ? String(m).padStart(2, "0") : ""}`; };
  function status() {
    const h = agora.getHours() + agora.getMinutes() / 60, wd = agora.getDay(), hj = D.horario[wd];
    if (hj && h >= hj[0] && h < hj[1]) return { aberto: true, txt: `Aberto agora, fecha às ${hr(hj[1])}` };
    for (let i = 0; i < 8; i++) {
      const d = (wd + i) % 7, x = D.horario[d];
      if (!x) continue;
      if (i === 0 && h < x[0]) return { aberto: false, txt: `Fechado agora, abre hoje às ${hr(x[0])}` };
      if (i === 0) continue;
      return { aberto: false, txt: `Fechado agora, abre ${i === 1 ? "amanhã" : DIAS[d]} às ${hr(x[0])}` };
    }
    return { aberto: false, txt: "Fechado agora" };
  }
  const st = status();
  $$("[data-status]").forEach(el => {
    el.innerHTML = `<b class="${st.aberto ? "" : "is-closed"}">${st.txt}</b> · Segunda a sábado, 9h às 20h · Domingo, 9h às 14h30`;
  });
  const hoursBody = $("#hours");
  if (hoursBody) {
    const ordem = [1, 2, 3, 4, 5, 6, 0];
    hoursBody.innerHTML = ordem.map(d => {
      const x = D.horario[d];
      return `<tr class="${d === agora.getDay() ? "is-today" : ""}"><td>${DIAS[d][0].toUpperCase() + DIAS[d].slice(1)}${d === agora.getDay() ? " (hoje)" : ""}</td><td>${x ? `${hr(x[0])} às ${hr(x[1])}` : "Fechado"}</td></tr>`;
    }).join("");
    $("#visNow").textContent = st.txt + ".";
  }

  /* ---------------- dia 29 e fim de ano ---------------- */
  (function contagens() {
    let d = soData(agora);
    while (d.getDate() !== 29) d = new Date(d.getFullYear(), d.getMonth(), d.getDate() + 1);
    const n = diffDias(agora, d), fc = $("#fCount");
    if (fc) fc.textContent = n === 0
      ? "Hoje é dia 29. Tem nhoque da fortuna na loja."
      : `O próximo é ${DIAS[d.getDay()]}, 29 de ${MESES[d.getMonth()]}. ${n === 1 ? "É amanhã." : `Faltam ${n} dias.`}`;

    const y = agora.getFullYear(), natal = new Date(y, 11, 25), rev = new Date(y, 11, 31);
    const nn = diffDias(agora, natal), nr = diffDias(agora, rev), nc = $("#nCount");
    let t = "Encomendas de fim de ano: peça o cardápio pelo WhatsApp.";
    if (nn > 0 && nn <= 60) t = `Faltam ${nn} dias para o Natal. Antecipe seu pedido.`;
    else if (nn === 0) t = "Feliz Natal! Ainda dá tempo de garantir a ceia de Réveillon.";
    else if (nr > 0) t = `Faltam ${nr} dias para o Réveillon. Antecipe seu pedido.`;
    if (nc) nc.textContent = t;
  })();

  /* ---------------- cardápio ---------------- */
  const tabs = $("#tabs"), menu = $("#menu");
  let catAtual = D.cardapio[0].id;

  tabs.innerHTML = D.cardapio.map((c, i) =>
    `<button class="tab" role="tab" id="tab-${c.id}" aria-controls="menu" aria-selected="${i === 0}" data-cat="${c.id}">${c.nome}</button>`).join("");

  function rowsHTML(catId) {
    const c = D.cardapio.find(x => x.id === catId);
    return c.itens.map(i => `
      <li class="row${i.img ? "" : " row--noimg"}" data-img="${i.img || ""}">
        ${i.img ? `<span class="row__thumb"><img src="assets/img/${i.img}.webp" alt="" loading="lazy"></span>` : ""}
        <div class="row__txt"><h3 class="row__name">${i.nome}</h3><p class="row__det">${i.det}</p></div>
      </li>`).join("");
  }
  function mostrarCat(catId, animar) {
    catAtual = catId;
    $$(".tab", tabs).forEach(t => t.setAttribute("aria-selected", t.dataset.cat === catId));
    menu.setAttribute("aria-labelledby", "tab-" + catId);
    const troca = () => {
      menu.innerHTML = rowsHTML(catId);
      if (animar && hasGsap) gsap.from($$(".row", menu), { y: 28, opacity: 0, duration: .7, stagger: .06, ease: "expo.out", clearProps: "all" });
      if (hasGsap && window.ScrollTrigger) ScrollTrigger.refresh();
    };
    if (animar && hasGsap && menu.children.length) {
      gsap.to($$(".row", menu), { y: -16, opacity: 0, duration: .25, stagger: .025, ease: "power2.in", onComplete: troca });
    } else troca();
  }
  tabs.addEventListener("click", e => {
    const t = e.target.closest(".tab");
    if (t && t.dataset.cat !== catAtual) mostrarCat(t.dataset.cat, true);
  });
  tabs.addEventListener("keydown", e => {
    if (!["ArrowRight", "ArrowLeft"].includes(e.key)) return;
    const ts = $$(".tab", tabs), i = ts.findIndex(t => t.dataset.cat === catAtual);
    const n = ts[(i + (e.key === "ArrowRight" ? 1 : ts.length - 1)) % ts.length];
    n.focus(); mostrarCat(n.dataset.cat, true);
  });

  mostrarCat(catAtual, false);

  /* prévia que segue o mouse */
  if (desk && hasGsap) {
    const pv = $("#pv"), pvImg = $("img", pv);
    const qx = gsap.quickTo(pv, "x", { duration: .55, ease: "power3" }), qy = gsap.quickTo(pv, "y", { duration: .55, ease: "power3" });
    let visivel = false, ultimo = "";
    const colX = () => { const r = menu.getBoundingClientRect(); return r.left + r.width * .7; };
    gsap.set(pv, { xPercent: -50, yPercent: -50, x: colX(), y: innerHeight / 2 });
    addEventListener("resize", () => gsap.set(pv, { x: colX() }));
    menu.addEventListener("mousemove", e => {
      qy(e.clientY);
      const row = e.target.closest(".row"), img = row && row.dataset.img;
      if (img) {
        if (img !== ultimo) {
          ultimo = img; pvImg.src = `assets/img/${img}.webp`;
          if (visivel) gsap.fromTo(pvImg, { scale: 1.15 }, { scale: 1, duration: .6, ease: "expo.out" });
        }
        if (!visivel) { visivel = true; gsap.to(pv, { opacity: 1, scale: 1, rotation: -3, duration: .5, ease: "expo.out", overwrite: "auto" }); }
      } else if (visivel) { visivel = false; gsap.to(pv, { opacity: 0, scale: .6, rotation: -6, duration: .3, overwrite: "auto" }); }
    });
    menu.addEventListener("mouseleave", () => { visivel = false; gsap.to(pv, { opacity: 0, scale: .6, rotation: -6, duration: .3, overwrite: "auto" }); });
  }

  /* ---------------- menu mobile ---------------- */
  const mBtn = $("#menuBtn"), mnav = $("#mnav");
  const fecharMenu = () => { mnav.classList.remove("is-open"); mBtn.setAttribute("aria-expanded", "false"); };
  mBtn.addEventListener("click", () => {
    const abrir = !mnav.classList.contains("is-open");
    mnav.classList.toggle("is-open", abrir); mBtn.setAttribute("aria-expanded", abrir);
    if (abrir && hasGsap) gsap.from($$("a", mnav), { y: 40, opacity: 0, duration: .7, stagger: .05, delay: .15, ease: "expo.out" });
  });
  $$("a", mnav).forEach(a => a.addEventListener("click", fecharMenu));

  /* ---------------- nhoque da fortuna ---------------- */
  const FRASES = ["Primeiro pedido feito.", "Segundo pedido.", "Terceiro. Capriche no próximo.", "Quarto pedido.", "Quinto pedido.", "Sexto. Falta um.",
    "Sete pedidos feitos. Agora sente e saboreie o resto do prato, de preferência com um bom vinho."];
  let comidos = 0;
  const gns = $$(".gn"), bMsg = $("#boardMsg"), reset = $("#gnReset");
  reset.hidden = true;
  gns.forEach(g => g.addEventListener("click", () => {
    if (g.classList.contains("is-eaten")) return;
    g.classList.add("is-eaten"); g.setAttribute("aria-disabled", "true");
    bMsg.textContent = FRASES[comidos++];
    if (hasGsap) {
      gsap.timeline()
        .to(g, { y: -26, rotation: gsap.utils.random(-25, 25), duration: .28, ease: "power2.out" })
        .to(g, { y: 10, scale: 0, opacity: 0, duration: .32, ease: "power2.in" });
      gsap.fromTo(bMsg, { y: 8, opacity: 0 }, { y: 0, opacity: 1, duration: .4, ease: "expo.out" });
    } else g.style.visibility = "hidden";
    if (comidos === 7) { reset.hidden = false; if (hasGsap) gsap.from(reset, { opacity: 0, y: 10, duration: .5, delay: .3 }); }
  }));
  reset.addEventListener("click", () => {
    comidos = 0; bMsg.textContent = "Toque em cada nhoque e faça um pedido."; reset.hidden = true;
    gns.forEach((g, i) => {
      g.classList.remove("is-eaten"); g.removeAttribute("aria-disabled"); g.style.visibility = "";
      if (hasGsap) gsap.fromTo(g, { y: -40, scale: .6, opacity: 0, rotation: 0 }, { y: 0, scale: 1, opacity: 1, duration: .6, delay: i * .06, ease: "back.out(2.4)" });
    });
  });

  if (!hasGsap) { $("#pre") && $("#pre").remove(); return; }

  /* =========================== MOTION =========================== */
  gsap.registerPlugin(ScrollTrigger, SplitText, CustomEase, Draggable, InertiaPlugin);
  CustomEase.create("seco", "0.6, 0, 0.1, 1");
  CustomEase.create("sobra", "0.34, 1.4, 0.4, 1");

  let lenis = null;
  if (!reduce && window.Lenis) {
    lenis = new Lenis({ duration: 1.15, smoothWheel: true });
    lenis.on("scroll", ScrollTrigger.update);
    gsap.ticker.add(t => lenis.raf(t * 1000));
    gsap.ticker.lagSmoothing(0);
    document.documentElement.classList.add("lenis");
  }
  window.BotelhoMotion = { get lenis() { return lenis; } };
  $$('a[href^="#"]').forEach(a => a.addEventListener("click", e => {
    const id = a.getAttribute("href"); if (id.length < 2) return;
    const el = $(id); if (!el) return;
    e.preventDefault();
    if (lenis) lenis.scrollTo(el, { offset: id === "#topo" ? 0 : -60, duration: 1.4 });
    else el.scrollIntoView({ behavior: reduce ? "auto" : "smooth" });
  }));

  /* títulos com máscara */
  const splits = $$("[data-split]").map(el => SplitText.create(el, { type: "lines,words", mask: "words", wordsClass: "w", linesClass: "ln" }));
  $$(".w").forEach(w => w.parentElement.classList.add("w-mask"));
  splits.forEach(s => gsap.set(s.words, { yPercent: 110 }));
  gsap.set("[data-rise]", { y: 26, opacity: 0 });

  function revelar(el, delay = 0) {
    const s = splits.find(x => x.elements && x.elements[0] === el);
    if (s) gsap.to(s.words, { yPercent: 0, duration: 1.1, stagger: .045, ease: "expo.out", delay });
  }
  function entradas() {
    $$("[data-split]").forEach(el => {
      if (el.closest(".hero")) return;
      ScrollTrigger.create({ trigger: el, start: "top 86%", once: true, onEnter: () => revelar(el) });
    });
    ScrollTrigger.batch($$("[data-rise]").filter(el => !el.closest(".hero")), {
      start: "top 90%", once: true,
      onEnter: els => gsap.to(els, { y: 0, opacity: 1, duration: 1, stagger: .08, ease: "expo.out" })
    });
  }

  /* preloader + hero */
  const pre = $("#pre");
  const heroTl = () => {
    const tl = gsap.timeline({ defaults: { ease: "expo.out" } });
    tl.add(() => revelar($(".hero h1")), 0)
      .fromTo(".hero__main", { clipPath: "inset(100% 0% 0% 0%)" }, { clipPath: "inset(0% 0% 0% 0%)", duration: 1.4, ease: "seco" }, 0)
      .from(".hero__main img", { scale: 1.3, duration: 1.8 }, 0)
      .from(".hero__side", { y: 90, rotation: -14, opacity: 0, duration: 1.3, ease: "sobra" }, .45)
      .from(".hero__tag", { y: -50, rotation: 22, opacity: 0, duration: 1.1, ease: "sobra" }, .7)
      .to(".hero [data-rise]", { y: 0, opacity: 1, duration: 1, stagger: .08 }, .3);
    return tl;
  };
  if (pre) {
    const nome = $(".pre__name"), sub = $(".pre__sub");
    const sp = SplitText.create(nome, { type: "chars", mask: "chars" });
    document.documentElement.style.overflow = "hidden";
    const tl = gsap.timeline({ onComplete: () => { pre.remove(); document.documentElement.style.overflow = ""; ScrollTrigger.refresh(); } });
    if (reduce) {
      tl.from(nome, { opacity: 0, duration: .3 }).from(sub, { opacity: 0, duration: .3 }, "<.1").to(pre, { opacity: 0, duration: .4, delay: .35 }).add(heroTl(), "-=.2");
    } else {
      tl.from(sp.chars, { yPercent: 110, duration: .9, stagger: .05, ease: "expo.out" })
        .from(sub, { opacity: 0, x: 20, duration: .6, ease: "expo.out" }, "-=.5")
        .to(pre, { clipPath: "inset(0% 0% 100% 0%)", duration: 1, ease: "seco", delay: .25 })
        .add(heroTl(), "-=.55");
    }
  } else heroTl();
  entradas();

  /* header: esconde ao descer, tom da seção atual */
  const hd = $("#hd");
  const TONS = { light: ["#F4ECDF", ""], paper: ["#FBF7F0", ""], terra: ["#9B4E34", "gold"], natal: ["#A3161A", "gold"], dark: ["#2A1A12", "dark"] };
  ScrollTrigger.create({
    start: 0, end: "max",
    onUpdate: self => {
      const y = self.scroll();
      hd.classList.toggle("is-solid", y > 40);
      if (y > 400 && self.direction === 1 && !mnav.classList.contains("is-open")) hd.classList.add("is-hidden");
      else if (self.direction === -1 || y <= 400) hd.classList.remove("is-hidden");
    }
  });
  $$("[data-hd]").forEach(sec => ScrollTrigger.create({
    trigger: sec, start: "top 40px", end: "bottom 40px",
    onToggle: s => {
      if (!s.isActive) return;
      const [bg, tone] = TONS[sec.dataset.hd] || TONS.light;
      hd.style.setProperty("--hdbg", bg);
      if (tone) hd.dataset.tone = tone; else delete hd.dataset.tone;
    }
  }));

  /* faixa com velocidade da rolagem */
  const mq = $("#mq");
  mq.innerHTML += mq.innerHTML;
  let mqX = 0, mqV = 0;
  const meia = () => mq.scrollWidth / 2;
  gsap.ticker.add((t, dt) => {
    const base = reduce ? .25 : .6;
    mqX -= (base + mqV) * dt * .06;
    const w = meia(); if (w) mqX = ((mqX % w) - w) % w;
    gsap.set(mq, { x: mqX });
    mqV *= .92;
  });
  if (!reduce) ScrollTrigger.create({ onUpdate: s => { mqV = Math.min(Math.abs(s.getVelocity()) / 220, 9); } });

  /* a casa: foto principal abre de baixo para cima, detalhe entra girando */
  gsap.timeline({ scrollTrigger: { trigger: ".casa__media", start: "top 78%", once: true } })
    .fromTo(".casa__main", { clipPath: "inset(100% 0% 0% 0%)" }, { clipPath: "inset(0% 0% 0% 0%)", duration: 1.4, ease: "seco" })
    .from(".casa__main img", { scale: 1.28, duration: 1.8, ease: "expo.out" }, 0)
    .from(".casa__detail", { y: 120, rotation: 16, opacity: 0, duration: 1.2, ease: "sobra" }, .55);

  /* parallax */
  if (!reduce) {
    gsap.to(".hero__main img", { yPercent: -10, ease: "none", scrollTrigger: { trigger: ".hero", start: "top top", end: "bottom top", scrub: true } });
    gsap.to(".hero__side", { y: -60, ease: "none", scrollTrigger: { trigger: ".hero", start: "top top", end: "bottom top", scrub: true } });
    gsap.fromTo(".casa__main img", { yPercent: -6 }, { yPercent: 4, ease: "none", scrollTrigger: { trigger: ".casa", start: "top bottom", end: "bottom top", scrub: true } });
    gsap.to(".casa__detail", { yPercent: -18, ease: "none", scrollTrigger: { trigger: ".casa", start: "top bottom", end: "bottom top", scrub: true } });
    if (desk) gsap.fromTo(".fort__29", { yPercent: 12 }, { yPercent: -12, ease: "none", scrollTrigger: { trigger: ".fort", start: "top bottom", end: "bottom top", scrub: true } });
    gsap.fromTo(".natal__ph:first-child img", { yPercent: -6, scale: 1.12 }, { yPercent: 6, ease: "none", scrollTrigger: { trigger: ".natal", start: "top bottom", end: "bottom top", scrub: true } });
  }

  /* menu: linhas entram */
  ScrollTrigger.create({ trigger: menu, start: "top 85%", once: true, onEnter: () => gsap.from($$(".row", menu), { y: 34, opacity: 0, duration: .9, stagger: .07, ease: "expo.out", clearProps: "all" }) });

  /* fortuna: nhoques pulam para a tábua */
  ScrollTrigger.create({ trigger: "#board", start: "top 85%", once: true, onEnter: () => gsap.from(gns, { y: -60, opacity: 0, rotation: () => gsap.utils.random(-40, 40), duration: .9, stagger: .07, ease: "bounce.out", delay: .3 }) });
  gsap.from("#f29", { opacity: 0, scale: .85, duration: 1.4, ease: "expo.out", scrollTrigger: { trigger: ".fort", start: "top 70%", once: true } });

  /* empório: no PC as fotos caem na mesa e dá para arrastar; no celular é carrossel.
     gsap.matchMedia desfaz tudo ao cruzar o breakpoint (janela que encolhe ou cresce). */
  const phs = $$(".ph");
  const rotBase = el => parseFloat(getComputedStyle(el).getPropertyValue("--r")) || 0;
  let entrouMesa = false;
  gsap.matchMedia().add({ mesa: "(min-width: 861px) and (hover: hover)", lista: "(max-width: 860px), (hover: none)" }, ctx => {
    if (ctx.conditions.mesa) {
      phs.forEach(p => gsap.set(p, { rotation: rotBase(p) }));
      const cair = () => { entrouMesa = true; gsap.from(phs, { y: 140, opacity: 0, rotation: i => (i % 2 ? 22 : -22), duration: 1.2, stagger: .1, ease: "sobra" }); };
      const stE = entrouMesa ? null : ScrollTrigger.create({ trigger: "#table", start: "top 80%", once: true, onEnter: cair });
      let z = 10;
      const drags = Draggable.create(phs, {
        type: "x,y", bounds: "#table", inertia: true, edgeResistance: .8,
        onPress() { this.target.style.zIndex = ++z; gsap.to(this.target, { scale: 1.05, boxShadow: "0 40px 70px -30px rgba(42,26,18,.6)", duration: .3 }); },
        onRelease() { gsap.to(this.target, { scale: 1, boxShadow: "0 22px 44px -26px rgba(42,26,18,.55)", duration: .5 }); },
        onDrag() { gsap.to(this.target, { rotation: gsap.utils.clamp(-14, 14, this.deltaX * 1.2), duration: .4, overwrite: "auto" }); }
      });
      return () => {
        drags.forEach(d => d.kill()); stE && stE.kill();
        gsap.killTweensOf(phs); gsap.set(phs, { clearProps: "transform,opacity,zIndex,boxShadow,translate,rotate,scale" });
        phs.forEach(p => { p.style.zIndex = ""; });
      };
    }
    const bt = ScrollTrigger.batch(phs, { start: "top 95%", once: true, onEnter: els => gsap.from(els, { opacity: 0, y: 40, duration: .9, stagger: .08, ease: "expo.out", clearProps: "transform,opacity" }) });
    return () => { bt.forEach(t => t.kill()); gsap.set(phs, { clearProps: "transform,opacity" }); };
  });

  /* natal: fotos e carimbo */
  gsap.from(".natal__ph", { clipPath: "inset(100% 0% 0% 0%)", duration: 1.3, stagger: .2, ease: "seco", scrollTrigger: { trigger: ".natal__media", start: "top 80%", once: true } });
  gsap.from("#stamp", { scale: 2.2, opacity: 0, rotation: -30, duration: .7, ease: "back.out(2)", delay: .9, scrollTrigger: { trigger: ".natal__media", start: "top 80%", once: true } });

  /* visite */
  gsap.from(".vis__ph", { clipPath: "inset(0% 100% 0% 0%)", duration: 1.3, ease: "seco", scrollTrigger: { trigger: ".vis", start: "top 75%", once: true } });

  /* rodapé: letras sobem */
  const ft = SplitText.create("#ftBig", { type: "chars", charsClass: "ch", mask: "chars" });
  gsap.from(ft.chars, { yPercent: 105, duration: 1.2, stagger: .06, ease: "expo.out", scrollTrigger: { trigger: ".ft", start: "top 80%", once: true } });

  /* botões com ímã */
  if (desk && !reduce) $$("[data-magnet]").forEach(b => {
    const qx = gsap.quickTo(b, "x", { duration: .5, ease: "power3" }), qy = gsap.quickTo(b, "y", { duration: .5, ease: "power3" });
    b.addEventListener("mousemove", e => { const r = b.getBoundingClientRect(); qx((e.clientX - r.left - r.width / 2) * .22); qy((e.clientY - r.top - r.height / 2) * .3); });
    b.addEventListener("mouseleave", () => { qx(0); qy(0); });
  });

  addEventListener("load", () => ScrollTrigger.refresh());
})();
