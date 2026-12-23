// Trang Hồ sơ Ký ức: một người, nhiều hồi, mỗi câu dẫn về nguồn.
const PEOPLE = window.HO_SO;
const GEO = window.BAN_DO;
const STREAMS = [
  ["nha", "Gia đình và quê hương", "var(--s-nha)"],
  ["linh", "Chiến đấu và công tác", "var(--s-linh)"],
  ["chu", "Thư, nhật ký, kỷ vật", "var(--s-chu)"],
  ["ve", "Trở về và ký ức", "var(--s-ve)"],
];
const SUPPORT = {
  "nhieu-nguon": "Từ hai nguồn độc lập trở lên",
  "mot-nguon": "Mới có một nguồn",
  "suy-luan": "Người kể suy ra",
  "khong-tim-thay": "Đã tìm, chưa thấy",
  "boi-canh": "Bối cảnh chung, không nói riêng về người này",
};
const TYPES = ["Hình ảnh", "Di vật", "Hồ sơ", "Lời kể"]; // cùng bốn loại với hanhtrinhtrove.com.vn
const ROMAN = ["", "I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX", "X"];
const state = { person: PEOPLE[0], scene: PEOPLE[0].scenes[0], mode: "san-khau", country: null, shot: 0 };
let play = null;

const $ = (s, el = document) => el.querySelector(s);
const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
const say = (t) => { $("#loa").textContent = t; };
const sourceOf = (id) => state.person.sources.find((s) => s.id === id);
const srcLink = (id, year) => { const q = sourceOf(id), y = year && q.published ? `, ${esc(q.published.slice(0, 4))}` : "";
  return q.url ? `<a href="${esc(q.url)}" target="_blank" rel="noopener">${esc(q.publisher)}${y}</a>` : `<span class="rieng" title="${esc(q.note)}">${esc(q.publisher)}${y} (tư liệu riêng)</span>`; };

const ICONS = {
  folder: 'M3 19h16a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2h-8L9 4H4a2 2 0 0 0-2 2v11a2 2 0 0 0 2 2ZM2 10h19',
  back: "M5 12h11a5 5 0 0 0 5-5V4M10 6l-6 6 6 6",
  down: 'm6 9 6 6 6-6',
  palette: 'M12 2a10 10 0 1 0 0 20c3 0 3-2 2-3.5-1.5-2.5 0-4 2-4h2c2.7 0 4-1.5 4-4C22 5.8 17 2 12 2ZM7 13h.4M8 8.5h.4M13 6.5h.4M17 9h.4',
  pen: 'm15 5 4 4M4 16 17 3a2.8 2.8 0 0 1 4 4L8 20l-6 2ZM4 16l4 4M13 21h9',
  close: 'M6 6l12 12M6 18 18 6',
  calendar: 'M5 5h14a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2ZM7 3v4m10-4v4M3 10h18M7 15h3',
  medal: 'M8 13 2 3h6l4 7 4-7h6l-6 10M17 16a5 5 0 1 1-10 0 5 5 0 1 1 10 0ZM12 16h.1',
  pin: 'M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1 1 16 0ZM15 10a3 3 0 1 1-6 0 3 3 0 1 1 6 0Z',
  grid: 'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z',
  scenes: 'M4 5v14M9 4h12v16H9zM13.5 9l4 3-4 3Z',
  book: 'M12 6Q7 3 2 5v15q5-2 10 1 5-3 10-1V5q-5-2-10 1v15',
  film: 'M3 3h18v18H3zM7 3v18M17 3v18M3 9h4m-4 6h4M17 9h4m-4 6h4M7 12h10',
  print: 'M6 8V3h12v5M6 17H2V8h20v9h-4M6 14h12v7H6zM17 11h1',
  info: 'M22 12A10 10 0 1 1 2 12a10 10 0 1 1 20 0ZM12 11v5M12 7.5V8',
  shield: 'M12 2q5 3 9 3c0 10-2 13-9 17C5 18 3 15 3 5q4 0 9-3ZM8 12l3 3 5-6',
  check: 'm5 13 4 4L19 7',
  net: 'M7.5 5.5a2.5 2.5 0 1 1-5 0 2.5 2.5 0 0 1 5 0ZM21.5 5.5a2.5 2.5 0 1 1-5 0 2.5 2.5 0 0 1 5 0ZM14.5 18.5a2.5 2.5 0 1 1-5 0 2.5 2.5 0 0 1 5 0ZM7.5 5.5h9M6.2 7.7l4.6 8.6M17.8 7.7l-4.6 8.6',
};
const icon = (name) => `<svg class="icon" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="${ICONS[name]}"/></svg>`;
document.querySelectorAll("[data-icon]").forEach((el) => { el.innerHTML = icon(el.dataset.icon); });

/* ---------- Địa chỉ: #/chu-cam-phong/s9 ---------- */
const FILM = false; // Kịch bản phim tạm ẩn khỏi trang (23/12/2026); đặt true để hiện lại
function readHash() {
  const [, id, sid, sub] = location.hash.split("/");
  state.person = PEOPLE.find((p) => p.id === id) || PEOPLE[0];
  if (sid !== "phim" && play) { clearTimeout(play); play = null; }
  if (FILM && sid === "phim" && state.person.storyboard) { state.mode = "phim"; state.scene = state.person.scenes[0]; state.shot = Math.min(state.shot || 0, state.person.storyboard.shots.length - 1); }
  else if (sid === "mo-phong" && state.person.overview?.needs) { state.mode = "mo-phong"; state.scene = state.person.scenes[0]; state.sim = sub ? Math.max(0, (parseInt(sub, 10) || 1) - 1) : 0; }
  else if (state.person.overview && (!sid || sid === "tong-quan")) { state.mode = "tong-quan"; state.scene = state.person.scenes[0]; }
  else if (sid === "doc") { state.mode = "doc"; state.scene = state.person.scenes[0]; }
  else { state.mode = "san-khau"; state.scene = state.person.scenes.find((s) => s.id === sid) || state.person.scenes[0]; }
}
function go(id, sid, keepFocus) {
  history.pushState(null, "", `#/${id}/${sid}`);
  readHash(); state.country = null; render(); say(sid === "doc" ? "Đọc toàn văn: cả câu chuyện trên một trang" : sid === "mo-phong" ? "Mô phỏng: một gia đình, một nhu cầu chung" : sid === "phim" ? "Kịch bản phim" : state.mode === "tong-quan" ? "Tổng quan hồ sơ" : `Cảnh: ${state.scene.title}`);
  if (keepFocus) $(keepFocus)?.focus({ preventScroll: true });
  if (keepFocus === "#canh" || (keepFocus?.startsWith("[data-mode") && $(".modes").getBoundingClientRect().top < 0)) {
    $(".mode-bar").scrollIntoView();
  } else if (!keepFocus) window.scrollTo(0, 0);
}

/* ---------- Bản đồ ---------- */
const REGION = [15.45, 16.25, 107.55, 108.65];
const COUNTRY = [7.6, 23.6, 101.8, 116.4];
const inRegion = (p) => p.lat && p.lat > REGION[0] && p.lat < REGION[1] && p.lng > REGION[2] && p.lng < REGION[3];
function drawMap(sc = state.scene, opt = {}) {
  const p = state.person, here = sc.place;
  const canZoom = inRegion(here);
  const country = opt.country ?? state.country ?? !canZoom;
  const [la0, la1, ln0, ln1] = country ? COUNTRY : REGION;
  const k = Math.cos(((la0 + la1) / 2) * Math.PI / 180);
  const W = 560, H = W * (la1 - la0) / ((ln1 - ln0) * k);
  const X = (g) => ((g - ln0) / (ln1 - ln0)) * W, Y = (l) => ((la1 - l) / (la1 - la0)) * H;
  const path = (pts, close) => "M" + pts.map(([a, b]) => `${X(b).toFixed(1)} ${Y(a).toFixed(1)}`).join("L") + (close ? "Z" : "");
  const stops = []; // các nơi đã đi qua, theo thứ tự cảnh
  for (const s of p.scenes) if (s.place.lat && (!stops.length || stops.at(-1).name !== s.place.name)) stops.push(s.place);
  const upTo = p.scenes.indexOf(sc);
  const passed = new Set(p.scenes.slice(0, upTo + 1).map((s) => s.place.name));
  const route = stops.filter((s) => passed.has(s.name));
  const seen = new Map(stops.map((s) => [s.name, s]));
  const label = here.lat ? { x: X(here.lng), y: Y(here.lat) } : null;
  const left = label && (label.x > W * 0.6 || (country && here.lng > 107));
  return `
    <svg viewBox="0 0 ${W} ${H.toFixed(0)}" preserveAspectRatio="xMidYMid meet" role="img" aria-label="Bản đồ: ${esc(here.name)}">
      <path class="land" d="${path(GEO.mainland, true)}" stroke-width="1"/>
      ${GEO.islets.map((r) => `<path class="land" d="${path(r, true)}" stroke-width=".7"/>`).join("")}
      ${GEO.provinces.map((r) => `<path class="prov" d="${path(r.ring, true)}" stroke-width=".8"/>`).join("")}
      ${GEO.rivers.map((r) => `<path class="river" d="${path(r.points)}" fill="none" stroke-width="${country ? 1 : 3}"/>`).join("")}
      ${country ? GEO.archipelagos.map((a) => `${a.islets.map(([la, ln]) => `<circle cx="${X(ln)}" cy="${Y(la)}" r="2.2" class="arch"/>`).join("")}
        <text x="${X(a.lng)}" y="${Y(a.lat) + (a.lat > 14 ? 36 : 74)}" text-anchor="middle" class="arch-lbl" font-size="16"><tspan x="${X(a.lng)}">${esc(a.name.replace(" (Việt Nam)", ""))}</tspan><tspan x="${X(a.lng)}" dy="19">(Việt Nam)</tspan></text>`).join("") : ""}
      ${route.length > 1 ? `<path class="route" d="${path(route.map((s) => [s.lat, s.lng]))}" fill="none" stroke-width="2" stroke-linejoin="round" opacity=".85"/>` : ""}
      ${[...seen.values()].filter((s) => s.name !== here.name).map((s) => `<circle cx="${X(s.lng)}" cy="${Y(s.lat)}" r="4.5" class="pt${passed.has(s.name) ? " done" : ""}" stroke-width="1.5"/>`).join("")}
      ${label ? `<circle cx="${label.x}" cy="${label.y}" r="10" class="here" stroke-width="2.5"/>
        <text x="${label.x + (left ? -18 : 18)}" y="${label.y + 6}" text-anchor="${left ? "end" : "start"}" class="here-lbl" font-size="19" font-weight="600" stroke-width="5" paint-order="stroke">${esc(opt.label || here.name.split(",")[0])}</text>` : ""}
    </svg>
    ${canZoom && !opt.noZoom ? `<button class="btn zoom" id="zoom">${country ? "Xem Quảng Nam, Đà Nẵng" : "Xem cả nước"}</button>` : ""}
    <p class="cap"><strong>${esc(here.name)}</strong>${esc(here.note)}</p>`;
}

/* ---------- Sân khấu ---------- */
function sceneText(s) {
  let n = 0;
  return s.text.map((l) => `${esc(l.t)}<button type="button" data-facts="${l.facts.join(" ")}" aria-label="Nguồn của câu ${++n}">${n}</button>`).join(" ");
}
function drawStage() {
  const p = state.person, s = state.scene, act = p.acts.find((a) => a.n === s.act);
  const i = p.scenes.indexOf(s), prev = p.scenes[i - 1], next = p.scenes[i + 1];
  return `
  <nav class="ribbon" aria-label="Các hồi">
    ${p.acts.map((a) => `<button class="act" data-scene="${p.scenes.find((x) => x.act === a.n).id}" ${a.n === s.act ? 'aria-current="step"' : ""}><b>${ROMAN[a.n]}</b><span>${esc(a.title)}</span><small>${esc(a.years)}</small></button>`).join("")}
  </nav>
  <article class="stage" aria-label="Cảnh đang xem">
    <div class="map">${drawMap()}</div>
    <div class="scene">
      <p class="kick">Hồi ${ROMAN[act.n]}, ${esc(act.title)}</p>
      <h2 id="canh" tabindex="-1">${esc(s.title)}</h2>
      <p class="when">${esc(s.when)}</p>
      <p class="story">${sceneText(s)}</p>
      ${s.quote ? `<blockquote><p>“${esc(s.quote.t)}”</p><footer>${esc(s.quote.by)}. ${srcLink(s.quote.source)}</footer></blockquote>` : ""}
      <div class="siblings"><p>Các cảnh trong hồi này</p><div>
        ${p.scenes.filter((x) => x.act === s.act).map((x) => `<button class="chip" data-scene="${x.id}" ${x === s ? 'aria-current="true"' : ""}><small>${esc(x.when)}</small>${esc(x.title)}</button>`).join("")}
      </div></div>
      <div class="step"><button class="btn" ${prev ? `data-scene="${prev.id}"` : "disabled"}>Cảnh trước</button><span class="mono">${i + 1} / ${p.scenes.length}</span><button class="btn main" ${next ? `data-scene="${next.id}"` : "disabled"}>Cảnh sau</button></div>
    </div>
  </article>
  ${drawProof([...new Set(s.text.flatMap((l) => l.facts))])}
  ${drawGraph()}`;
}
function drawProof(ids, fold) {
  const p = state.person;
  return `<section class="block" id="nguon"><h2>Vì sao biết điều này</h2>
    <p class="lede">Mỗi số nhỏ trong câu chuyện dẫn về đây. Nhiều bài báo chép từ cùng một gốc chỉ tính là một nguồn.</p>
    ${fold ? `<details class="fold"><summary>${icon("book")}<span>Xem ${ids.length} điều đã biết và nguồn của từng điều</span></summary>` : ""}<ul class="proof">${ids.map((id) => {
      const f = p.facts.find((x) => x.id === id);
      return `<li id="sk-${id}" tabindex="-1"><span class="sup ${f.support}">${SUPPORT[f.support]}</span><div>${esc(f.text)}
        ${f.told_by ? `<p class="by">Người kể: ${esc(f.told_by)}</p>` : ""}
        <p class="links">${f.sources.map((x) => srcLink(x, true)).join("")}</p></div></li>`;
    }).join("")}</ul>${fold ? "</details>" : ""}</section>`;
}

/* ---------- Sơ đồ dòng đời ---------- */
function drawGraph() {
  const p = state.person, LEFT = 180, W = Math.max(1000, LEFT + p.acts.length * 160), col = (W - LEFT - 10) / p.acts.length, top = 74, lane = 78, H = top + lane * 4 + 12;
  const pos = new Map();
  for (const a of p.acts) {
    const list = p.scenes.filter((s) => s.act === a.n);
    list.forEach((s, i) => pos.set(s.id, { x: LEFT + (a.n - 1) * col + col * ((i + 1) / (list.length + 1)), y: top + lane * (STREAMS.findIndex((t) => t[0] === s.stream) + 0.5) }));
  }
  const wrap = (t, max) => t.split(" ").reduce((r, w) => { const l = r.at(-1); (l + " " + w).trim().length > max && l ? r.push(w) : (r[r.length - 1] = (l + " " + w).trim()); return r; }, [""]).slice(0, 2);
  return `<section class="block"><h2>Dòng đời</h2><p class="lede">Bốn dòng chảy qua các hồi. Chỗ trống là chỗ chưa ai kể. Chọn một điểm để mở cảnh.</p>
  <div class="graph" tabindex="0" role="group" aria-label="Sơ đồ dòng đời"><svg viewBox="0 0 ${W} ${H}">
    ${p.acts.map((a, i) => `<rect x="${LEFT + i * col + 2}" y="6" width="${col - 4}" height="${H - 12}" rx="10" class="col${a.n === state.scene.act ? " on" : ""}"/>
      <text x="${LEFT + i * col + 14}" y="28" class="g-roman" font-size="14" font-family="JetBrains Mono, monospace">${ROMAN[a.n]}</text>
      ${wrap(a.title, Math.floor((col - 24) / 8)).map((t, j) => `<text x="${LEFT + i * col + 14}" y="${47 + j * 17}" class="g-title" font-size="15" font-family="Be Vietnam Pro, sans-serif">${esc(t)}</text>`).join("")}`).join("")}
    ${STREAMS.map(([, name, c], i) => { const y = top + lane * (i + 0.5); return `<line x1="${LEFT}" x2="${W - 10}" y1="${y}" y2="${y}" style="stroke:${c}" opacity=".45"/>${wrap(name, 20).map((t, j, all) => `<text x="10" y="${y + 5 + (j - (all.length - 1) / 2) * 18}" class="g-lane" style="fill:${c}" font-size="15" font-family="Be Vietnam Pro, sans-serif">${esc(t)}</text>`).join("")}`; }).join("")}
    <polyline points="${p.scenes.map((s) => `${pos.get(s.id).x},${pos.get(s.id).y}`).join(" ")}" fill="none" class="g-path" stroke-width="1.3"/>
    ${p.scenes.map((s) => { const q = pos.get(s.id), c = STREAMS.find((t) => t[0] === s.stream)[2], on = s === state.scene; return `<g class="node" role="button" tabindex="0" data-scene="${s.id}" aria-label="${esc(s.when)}: ${esc(s.title)}"><title>${esc(s.when)}: ${esc(s.title)}</title><circle class="hit" cx="${q.x}" cy="${q.y}" r="22" fill="transparent"/><circle cx="${q.x}" cy="${q.y}" r="${on ? 13 : 8}" class="dot${on ? " on" : ""}" style="${on ? "" : `fill:${c}`}" stroke-width="2.5"/></g>`; }).join("")}
  </svg></div></section>`;
}

/* ---------- Đọc liền, điểm chưa thống nhất, khoảng trống ---------- */
function drawReader() {
  const p = state.person;
  return `<article class="reader">${p.acts.map((a) => `<h2>${esc(a.title)}</h2><p>${esc(a.years)}</p>
    ${p.scenes.filter((s) => s.act === a.n).map((s) => `<h3>${esc(s.title)}</h3><p class="s">${s.text.map((l) => esc(l.t)).join(" ")}</p>${s.quote ? `<blockquote><p>“${esc(s.quote.t)}”</p><footer>${esc(s.quote.by)}</footer></blockquote>` : ""}`).join("")}`).join("")}</article>`;
}
function drawOpen() {
  const p = state.person;
  return `<div class="two">
    <section class="block" id="mo" tabindex="-1"><h2>Còn thiếu gì</h2><p class="lede">Nếu bạn biết dù chỉ một điều, hãy kể.</p>
      ${p.gaps.map((g, i) => `<div class="item"><h3>${esc(g.question)}</h3><p class="note">Có thể biết: ${esc(g.who_may_know)}. Nên gửi: ${esc(g.send)}.</p><button class="btn" data-gap="${i}">Tôi biết điều này</button></div>`).join("")}
    </section>
    <section class="block"><h2>Các nguồn chưa thống nhất</h2><p class="lede">Trang này không tự chọn bên đúng. Mỗi bản được giữ lại cùng nguồn của nó.</p>
      ${p.disputes.map((d) => `<div class="item"><h3>${esc(d.question)}</h3><ul>${d.versions.map((v) => `<li>${esc(v.says)}${v.sources.length ? ` (${v.sources.map((x) => srcLink(x)).join(", ")})` : ""}</li>`).join("")}</ul><p class="note">${esc(d.handling)}</p></div>`).join("")}
    </section></div>`;
}

/* ---------- Kịch bản phim (đang ẩn, xem FILM) ---------- */
const shotSec = (k) => Math.max(5, Math.round(k.narration.reduce((n, l) => n + l.t.trim().split(/\s+/).length, 0) / 2.6 + 2)); // khoảng 2,6 tiếng mỗi giây
const clock = (x) => `${Math.floor(x / 60)}:${String(x % 60).padStart(2, "0")}`;
const assetOf = (id) => (state.person.assets || []).find((a) => a.id === id);
function frame(k) {
  const v = k.visual, a = v.asset && assetOf(v.asset), sc = state.person.scenes.find((x) => x.id === k.scene);
  if (v.kind === "ban-do") return `<div class="fr map-fr">${drawMap(sc, { noZoom: true, country: true })}</div>`;
  if (v.kind === "chu") return `<div class="fr chu-fr">${sc.quote ? `<p>“${esc(sc.quote.t)}”</p><small>${esc(sc.quote.by)}</small>` : `<p>${esc(v.desc)}</p>`}</div>`;
  if (a && a.file && a.show) return `<figure class="fr"><img src="${esc(a.file)}" alt="${esc(a.title)}" data-fallback="${esc(v.desc)}">${a.kind === "ai-phuc-dung" ? `<figcaption class="ai">${esc(a.label)}</figcaption>` : ""}</figure>`;
  return `<div class="fr can"><p><b>${a && !a.show ? "Chờ sự đồng ý" : "Cần quay"}</b>${esc(v.desc)}</p></div>`;
}
function drawFilm() {
  const p = state.person, sb = p.storyboard, shots = sb.shots, i = state.shot, k = shots[i];
  let t = 0; const starts = shots.map((x) => { const a = t; t += shotSec(x); return a; });
  const need = shots.filter((x) => x.visual.kind === "can-quay").length;
  const wait = shots.filter((x) => { const a = x.visual.asset && assetOf(x.visual.asset); return a && !a.show; }).length;
  const ids = [...new Set(shots.flatMap((x) => x.narration.flatMap((l) => l.facts)))];
  return `<section class="film" aria-labelledby="phim-ten">
    <div class="film-head"><div><h2 id="phim-ten">Kịch bản phim: “${esc(sb.title)}”</h2><p class="lede">${esc(sb.voice)}</p></div>
      <dl class="tally"><dt>cảnh quay</dt><dd>${shots.length}</dd><dt>độ dài ước tính</dt><dd>${clock(t)}</dd><dt>cần quay thêm</dt><dd>${need}</dd><dt>chờ sự đồng ý</dt><dd>${wait}</dd></dl></div>
    <p class="draft">${esc(sb.status_label)}</p>
    <div class="screen" tabindex="-1" aria-label="Khung hình cảnh quay ${i + 1}: ${esc(k.title)}">${frame(k)}
      <p class="sub">${k.narration.map((l) => esc(l.t)).join(" ")}</p><span class="tc mono">${i + 1}/${shots.length} · ${clock(starts[i])} / ${clock(t)}</span></div>
    <div class="bar" role="group" aria-label="Dòng thời gian">${shots.map((x, j) => `<button style="flex:${shotSec(x)}" data-shot="${j}" ${j === i ? 'aria-current="true"' : ""} aria-label="Cảnh quay ${j + 1}: ${esc(x.title)}"></button>`).join("")}</div>
    <div class="step"><button class="btn" data-shot="${i - 1}" ${i ? "" : "disabled"}>Cảnh quay trước</button>
      <button class="btn main" id="xem-thu" aria-pressed="${!!play}">${play ? "Dừng" : "Xem thử"}</button>
      <button class="btn" data-shot="${i + 1}" ${i < shots.length - 1 ? "" : "disabled"}>Cảnh quay sau</button></div>
    <ol class="strip">${shots.map((x, j) => { const a = x.visual.asset && assetOf(x.visual.asset); let n = 0; return `<li class="shot${j === i ? " on" : ""}">
      <button class="thumb" data-shot="${j}" aria-label="Mở cảnh quay ${j + 1}: ${esc(x.title)}">${frame(x)}</button>
      <div><p class="kick mono">${j + 1} · ${clock(starts[j])} – ${clock(starts[j] + shotSec(x))} · cảnh “${esc(p.scenes.find((s) => s.id === x.scene).title)}”</p>
        <h3>${esc(x.title)}</h3>
        <p class="nar">${x.narration.map((l) => `${esc(l.t)}<button type="button" data-facts="${l.facts.join(" ")}" aria-label="Nguồn của lời dẫn ${++n}">${n}</button>`).join(" ")}</p>
        <dl class="meta"><dt>Hình</dt><dd>${esc(x.visual.desc)}${a ? ` <span class="badge ${a.kind}">${esc(a.rights)}</span>` : ""}</dd><dt>Âm thanh</dt><dd>${esc(x.sound)}</dd>${x.note ? `<dt>Lưu ý</dt><dd>${esc(x.note)}</dd>` : ""}</dl></div></li>`; }).join("")}</ol>
  </section>
  ${drawProof(ids)}`;
}
function showShot(j, focus) {
  const n = state.person.storyboard.shots.length;
  state.shot = Math.max(0, Math.min(n - 1, j)); render();
  say(`Cảnh quay ${state.shot + 1}: ${state.person.storyboard.shots[state.shot].title}`);
  if (focus) $(focus)?.focus({ preventScroll: true });
  if (focus === ".screen") $(".screen").scrollIntoView({ block: "center" });
}
function tick() {
  const shots = state.person.storyboard.shots;
  if (state.shot >= shots.length - 1) { play = null; render(); return; }
  const keep = document.activeElement?.id === "xem-thu" ? "#xem-thu" : null;
  play = setTimeout(tick, shotSec(shots[state.shot + 1]) * 1000); showShot(state.shot + 1, keep);
}
document.addEventListener("error", (e) => {
  const img = e.target; if (img.tagName !== "IMG" || img.dataset.fallback === undefined) return;
  const d = document.createElement("div"); d.className = "fr can";
  d.innerHTML = `<p><b>Tư liệu riêng không có trên máy này</b>${esc(img.dataset.fallback)}</p>`; img.closest("figure").replaceWith(d);
}, true);

/* ---------- Tổng quan: bối cảnh trước, câu chuyện sau ---------- */
const STATE_ICON = { xong: "Đã có", dang: "Đang làm", chua: "Chưa có", cho: "Đang chờ" };
const num = (x) => +String(x).replace(/\./g, "");
function drawOverview() {
  const p = state.person, o = p.overview; let n = 0;
  const cite = (fs) => `&#8288;<button type="button" class="fn" data-facts="${fs.join(" ")}" aria-label="Nguồn, số ${++n}">${n}</button>`;
  const ids = new Set(); const grab = (x) => { if (Array.isArray(x)) x.forEach(grab); else if (x && typeof x === "object") { (x.facts || []).forEach((f) => ids.add(f)); Object.values(x).forEach(grab); } }; grab(o);
  const born = 1930, died = 1969, now = 2026, span = now - born;
  const last = p.scenes.at(-1);
  const gal = (o.gallery || []).map(assetOf).filter((a) => a && a.show && a.file);
  const status = `<p class="status ${o.status.state}"><span aria-hidden="true"></span>${esc(o.status.label)}${cite(o.status.facts)}</p>`;
  const lede = o.lede.map((l) => `<p>${esc(l.t)}${cite(l.facts)}</p>`).join("");
  const steps = o.verify.map((v) => `<li class="${v.state}"><span class="dot-s" aria-hidden="true">${v.state === "xong" ? icon("check") : ""}</span><div><p class="kick"><b>${STATE_ICON[v.state]}</b>${v.when ? ` · ${esc(v.when)}` : ""}</p><p>${esc(v.t)}${cite(v.facts)}</p></div></li>`).join("");
  const li = (x) => `<li>${esc(x.t)}${cite(x.facts)}${x.hoi ? ` <span class="flag">Nên hỏi lại gia đình</span>` : ""}</li>`;
  const evidence = o.evidence ? `<section class="panel evi" aria-labelledby="bk"><h3 id="bk">Có phải là ông không?</h3>
      <p class="lede">Trang này chưa kết luận. Dưới đây là điều khớp, điều còn vướng và việc có thể kiểm tra tiếp.</p>
      <div class="cols3">${o.evidence.map((g) => `<div class="ev ${g.state}"><h4><span aria-hidden="true"></span>${esc(g.title)}</h4><ul>${g.items.map(li).join("")}</ul></div>`).join("")}</div></section>` : "";
  const historySection = o.history ? `
    <section class="history" id="boi-canh" tabindex="-1" aria-labelledby="ls-ten">
      <h3 id="ls-ten">Từ Đa Cấu đến Tam Kỳ</h3>
      <div class="chapters">${o.history.map((part) => `<section>
        <h4>${esc(part.title)}</h4>
        ${part.paragraphs.map((paragraph) => `<p>${paragraph.map((l) => esc(l.t) + cite(l.facts)).join(" ")}</p>`).join("")}
      </section>`).join("")}</div>
    </section>` : "";
  const days = o.days ? `<section class="panel days" aria-labelledby="ng"><h3 id="ng">Những ngày quanh 14/5/1969</h3>
      <ol>${o.days.map((d) => `<li class="${d.kind}"><span class="when mono">${esc(d.when)}</span><p>${esc(d.t)}${cite(d.facts)}</p></li>`).join("")}</ol>
      ${o.days_note ? `<p class="note">${esc(o.days_note.t)}${cite(o.days_note.facts)}</p>` : ""}</section>` : "";
  const needs = () => o.needs ? `<section class="panel needs" aria-labelledby="vc"><h3 id="vc">Bước tiếp theo cần nguồn lực gì?</h3>
      <p class="lede">Từ một hồ sơ, có thể thấy những việc mà nhiều gia đình cùng cần. Khi có rất nhiều hồ sơ, đây là những việc nên tổ chức làm chung.</p>
      <div class="needs-t" role="table" aria-label="Việc cần làm chung, nguồn lực cần và tình trạng ở hồ sơ ông Hậu">
        <div role="row" class="hd"><span role="columnheader">Việc cần làm chung</span><span role="columnheader">Nguồn lực cần</span><span role="columnheader">Ở hồ sơ ông Hậu hôm nay</span></div>
        ${o.needs.map((x) => `<div role="row"><b role="cell">${esc(x.k)}</b><span role="cell" data-k="Nguồn lực cần">${esc(x.need)}</span><span role="cell" data-k="Ở hồ sơ ông Hậu hôm nay">${esc(x.t)}${cite(x.facts)}</span></div>`).join("")}
      </div>
      ${o.needs_note ? `<p class="note">${esc(o.needs_note)}</p>` : ""}
      <p class="needs-go"><button class="btn main" data-mode="mo-phong">Xem mô phỏng: khi có một triệu hồ sơ</button></p></section>` : "";
  const dna = () => o.dna ? `<section class="panel dna" aria-labelledby="adn"><h3 id="adn">Ai có thể cho mẫu ADN?</h3>
      <p class="lede">Hướng dẫn hiện nay chỉ lấy mẫu người thân theo dòng mẹ, theo thứ tự ưu tiên sau.</p>
      <div class="dna-in"><div><h4>Thuộc diện lấy mẫu</h4><ol>${o.dna.yes.map(li).join("")}</ol></div>
        <div><h4>Không thuộc diện lấy mẫu</h4><ul>${o.dna.no.map(li).join("")}</ul>
          <p class="note">${esc(o.dna.note.t)}${cite(o.dna.note.facts)}</p>
          <p class="official"><strong>Về ADN và nơi an táng:</strong> hãy báo Công an xã, phường nơi cư trú, hoặc gọi Ban Chỉ đạo 515, số <a href="tel:18008022">1800 8022</a>.</p></div></div></section>` : "";
  return `<section class="ov" aria-labelledby="ov-ten">
    <div class="ov-top">
      <div class="ov-lede">
        <h2 id="ov-ten">Câu chuyện trong một phút</h2>
        ${lede}
        ${drawTally()}
        ${o.history ? `<button class="btn history-link" data-jump="boi-canh">${icon("book")}Gia đình, ngày nhập ngũ và trận đánh</button>` : ""}</div>
      <section class="panel verify" aria-labelledby="xm"><h3 id="xm">${icon("shield")}Tiến độ xác minh</h3>
        ${status}
        <ol class="steps">${steps}</ol></section>
    </div>

    ${evidence}
    ${historySection}
    ${days}
    <section class="panel life" aria-labelledby="dtg"><h3 id="dtg">Dòng thời gian</h3>
      <div class="lifebar" role="img" aria-label="Ông sống từ ${born} đến ${died}; ${now - died} năm sau mới tìm thấy tấm ảnh">
        <div class="seg alive" style="flex:${died - born}"><b>${born} – ${died}</b><span>ông sống</span></div>
        <div class="seg gone" style="flex:${now - died}"><b>${now - died} năm</b><span>gia đình chưa tìm được mộ ông</span></div>
        <div class="seg found" style="flex:${Math.max(2, span * 0.04)}"><b>2026</b><span>tấm ảnh</span></div>
      </div>
      <ol class="tl">${o.timeline.map((e) => `<li class="s-${e.stream}"><span class="when mono">${esc(e.when)}</span><span class="pip" aria-hidden="true"></span>
        <p>${esc(e.t)}${cite(e.facts)}</p>${e.scene ? `<button class="go" data-scene="${e.scene}">Xem cảnh này<span class="vh">: ${esc(e.t)}</span></button>` : ""}</li>`).join("")}</ol>
    </section>

    <div class="ov-two">
      <section class="panel card" aria-labelledby="hs"><h3 id="hs">Hồ sơ</h3>
        <dl>${o.card.map((c) => `<dt>${esc(c.k)}</dt><dd>${esc(c.v)}${cite(c.facts)}${c.flag ? ` <span class="flag">${esc(c.flag)}</span>` : ""}</dd>`).join("")}</dl></section>
      <section class="panel ov-map" aria-labelledby="hb"><h3 id="hb">Từ Bắc Ninh vào Tam Kỳ</h3><div class="map">${drawMap(last, { noZoom: true, country: true, label: "Tam Thái" })}</div></section>
    </div>

    ${gal.length ? `<section class="panel gal" aria-labelledby="hv"><h3 id="hv">Hiện vật và giấy tờ</h3>
      <p class="lede">${esc(o.gallery_note || "Tư liệu riêng, chỉ xem trên máy này. Cần gia đình đồng ý trước khi công bố.")}</p>
      <ul>${gal.map((a) => `<li><figure><div class="ph"><img src="${esc(a.file)}" alt="${esc(a.title)}" data-fallback="${esc(a.title)}">${a.kind === "ai-phuc-dung" ? `<span class="ai">${esc(a.label)}</span>` : ""}</div>
        <figcaption>${esc(a.title)}<span class="badge ${a.kind}">${esc(a.rights)}</span></figcaption></figure></li>`).join("")}</ul></section>` : ""}

    ${dna()}
    ${needs()}
    <section class="panel ctx" aria-labelledby="bc"><h3 id="bc">Chiến dịch tìm kiếm và xác minh danh tính</h3>
      <ul class="stats">${o.stats.map((x) => `<li><b class="big">${esc(x.n)}</b>${x.of ? `<span class="meter" aria-hidden="true"><i style="width:${Math.min(100, num(x.n) / num(x.of) * 100).toFixed(1)}%"></i></span>` : ""}<span>${esc(x.t)}${cite(x.facts)}</span></li>`).join("")}</ul>
      <p class="note">${esc(o.stats_note || "Số liệu toàn quốc của Chiến dịch 500 ngày đêm; không phải số liệu riêng về liệt sĩ này.")}</p>
      <div class="cols">${o.background.map((b) => `<div><h4>${esc(b.title)}</h4>${b.text.map((l) => `<p>${esc(l.t)}${cite(l.facts)}</p>`).join("")}</div>`).join("")}</div>
    </section>

    <section class="panel people" aria-labelledby="nn"><h3 id="nn">Những người trong câu chuyện</h3>
      <p class="lede">Người còn sống chỉ được gọi theo vai trò cho tới khi gia đình đồng ý nêu tên.</p>
      <ul>${o.people.map((x) => `<li><b>${esc(x.role)}</b><span>${esc(x.t)}${cite(x.facts)}</span></li>`).join("")}</ul></section>

    <nav class="ov-next" aria-label="Đọc tiếp">
      <button class="btn main" data-scene="${p.scenes[0].id}">Bắt đầu câu chuyện: ${p.scenes.length} cảnh</button>
      ${FILM && p.storyboard ? `<button class="btn" data-mode="phim">Kịch bản phim: ${p.storyboard.shots.length} cảnh quay</button>` : ""}
      <button class="btn" data-jump="mo">${p.gaps.length} câu hỏi còn mở</button>
    </nav>
  </section>
  ${drawProof([...ids], true)}`;
}

/* ---------- Dựng trang ---------- */
function drawProfile(p) {
  const mode = (id, symbol, title) => `<button data-mode="${id}" aria-pressed="${state.mode === id}">${icon(symbol)}<span>${title}</span></button>`;
  return `
    <header class="who">
      <div class="wrap">
        <div class="identity">
          <p class="tribute"><span aria-hidden="true">★</span> Liệt sĩ</p>
          <h1>${esc(p.name)}</h1>
          <p class="detail dates">${icon("calendar")}<span>${esc(p.born)} – ${esc(p.died)}${p.other_names.length ? `. ${esc(p.other_names.join(", "))}` : ""}</span></p>
          <p class="detail">${icon("medal")}<span>${esc(p.role)}</span></p>
          <p class="detail">${icon("pin")}<span>Quê: ${esc(p.home)}</span></p>
          <p class="spine">${esc(p.spine)}</p>
        </div>
      </div>
    </header>
    <nav class="mode-bar" aria-label="Cách xem hồ sơ">
      <div class="modes wrap">
        ${p.overview ? mode("tong-quan", "grid", "Tổng quan") : ""}
        ${mode("san-khau", "scenes", '<span class="long">Theo </span>từng cảnh')}
        ${mode("doc", "book", '<span class="long">Đọc </span>toàn văn')}
        ${FILM && p.storyboard ? mode("phim", "film", 'Kịch bản<span class="long"> phim</span>') : ""}
        ${p.overview?.needs ? mode("mo-phong", "net", "Mô phỏng") : ""}
        <button id="in-ho-so" aria-label="In hồ sơ">${icon("print")}<span>In hồ sơ</span></button>
      </div>
    </nav>`;
}

function drawTally() {
  const p = state.person, origins = new Set(p.sources.map((s) => s.origin)).size;
  return `<dl class="tally summary"><dt>Dữ kiện</dt><dd>${p.facts.length}</dd><dt>Nguồn độc lập</dt><dd>${origins}</dd><dt>Câu hỏi còn mở</dt><dd>${p.gaps.length}</dd></dl>`;
}

function render() {
  const p = state.person;
  document.title = `${p.name}: Hồ sơ Ký ức`;
  $("#chon").value = p.id;
  $("#noi-dung").innerHTML = `
    ${drawProfile(p)}
    <div class="wrap content">
      <p class="draft">${icon("info")}<span>${esc(p.status_label)}</span></p>
      ${state.mode === "tong-quan" ? drawOverview() : state.mode === "mo-phong" ? drawSim() : state.mode === "doc" ? drawReader() : state.mode === "phim" ? drawFilm() : drawStage()}
      ${state.mode === "tong-quan" || state.mode === "mo-phong" ? "" : drawTally()}
      ${drawOpen()}
      <footer class="end">Bản đồ: ${esc(GEO.source)}. Vị trí trên bản đồ chỉ gần đúng. Lần đối chiếu tư liệu gần nhất: ${esc(p.sources.map((s) => s.checked).sort().at(-1).split("-").reverse().join("/"))}.</footer>
    </div>`;
  $("#in-ho-so").onclick = () => window.print();
  const cur = $(".act[aria-current]"); if (cur) cur.parentElement.scrollLeft = cur.offsetLeft - 12;
}

/* ---------- Góp dấu vết ---------- */
const dlg = $("#gop"), form = $("#gop-form"), box = $("#gop-ket");
let about = "";
const LOCAL = /^(localhost|127\.0\.0\.1|\[::1\])$/.test(location.hostname);
function openForm(gap) {
  about = gap ? gap.question : "";
  if (!LOCAL) $("#gop-tinh").hidden = false; // bản công khai: mẫu này chỉ chạy thử, không gửi gì đi
  $("#gop-cho").textContent = `Về ${state.person.name}${gap ? `. ${gap.question}` : ""}`;
  form.reset(); box.hidden = true; box.textContent = "";
  $("#gop-loai").innerHTML = TYPES.map((t, i) => `<label><input type="radio" name="loai" value="${t}" ${i === 3 ? "checked" : ""}>${t}</label>`).join("");
  dlg.showModal();
}
function result(text, bad) { box.hidden = false; box.className = `result${bad ? " bad" : ""}`; box.textContent = text; box.scrollIntoView({ block: "nearest" }); }
form.addEventListener("submit", async (e) => {
  e.preventDefault();
  const f = new FormData(form), file = f.get("tep");
  if (!f.get("noi_dung").trim()) return result("Hãy viết điều bạn biết, dù chỉ một câu.", true);
  if (!f.get("lien_he").trim()) return result("Cần một cách liên hệ để người phụ trách hỏi lại bạn.", true);
  if (!f.get("dong_y_luu")) return result("Cần bạn đồng ý cho lưu thì chúng tôi mới nhận được.", true);
  if (file?.size > 15 * 1024 * 1024) return result("Tệp lớn hơn 15 MB. Hãy gửi bản nhỏ hơn và giữ bản gốc.", true);
  if (!LOCAL) return demoSend(f, file);
  const body = { ho_so: state.person.id, cau_hoi: about, loai: f.get("loai"), noi_dung: f.get("noi_dung"), quan_he: f.get("quan_he"), lien_he: f.get("lien_he"), dong_y: { luu: true, ai: !!f.get("dong_y_ai"), cong_bo: !!f.get("dong_y_cong_bo") } };
  if (file?.size) body.tep = { ten: file.name, du_lieu: await new Promise((ok, no) => { const r = new FileReader(); r.onload = () => ok(r.result.split(",")[1]); r.onerror = no; r.readAsDataURL(file); }) };
  const btn = $("[type=submit]", form); btn.disabled = true; btn.textContent = "Đang gửi...";
  try {
    const res = await fetch("/api/gop", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
    const out = await res.json();
    if (!res.ok) throw new Error(out.loi);
    form.reset(); result(`Đã nhận. Mã của bạn: ${out.ma}. Tư liệu chưa hiện công khai; người phụ trách sẽ đọc trước.`);
  } catch (err) {
    result(err instanceof TypeError || err instanceof SyntaxError ? "Chưa gửi được: máy nhận tư liệu chưa chạy. Nội dung vẫn còn trong ô này." : `Chưa gửi được: ${err.message}`, true);
  } finally { btn.disabled = false; btn.textContent = "Gửi cho người phụ trách"; }
});
/* Bản công khai là trang tĩnh. Mẫu chạy thử các bước nạp tư liệu ngay trong trình duyệt:
   không có gì được lưu hay gửi đi, và kết quả nói rõ điều đó. */
async function demoSend(f, file) {
  const btn = $("[type=submit]", form), wait = (ms) => new Promise((ok) => setTimeout(ok, ms));
  const has = file?.size > 0, kb = has ? (file.size < 1048576 ? `${Math.max(1, Math.round(file.size / 1024))} KB` : `${(file.size / 1048576).toFixed(1)} MB`) : "";
  const steps = [has ? `Nạp tệp “${file.name}” (${kb})` : "Nạp nội dung bạn viết", ...(has && f.get("dong_y_ai") ? ["Chép chữ từ tệp để đối chiếu"] : []), "Xếp vào hàng chờ người phụ trách đọc"];
  btn.disabled = true; btn.textContent = "Đang nạp...";
  box.hidden = false; box.className = "result demo";
  const draw = (done, tail = "") => { box.innerHTML = `<ol class="load">${steps.map((t, i) => `<li class="${i < done ? "xong" : i === done ? "dang" : ""}">${esc(t)}${i < done ? " · xong" : i === done ? "…" : ""}</li>`).join("")}</ol>${tail}`; box.scrollIntoView({ block: "nearest" }); };
  for (let i = 0; i < steps.length; i++) { draw(i); await wait(900); }
  const code = `TD-${String(Date.now()).slice(-5)}`;
  const thumb = has && file.type.startsWith("image/") ? `<img class="load-thumb" alt="Ảnh bạn vừa nạp" src="${URL.createObjectURL(file)}">` : "";
  draw(steps.length, `${thumb}<p><b>Đã chạy thử xong. Mã phiếu thử: ${code}.</b> Ở bản thật, người phụ trách sẽ đọc trước khi đưa lên trang, và bản chép chữ được gửi lại gia đình để đối chiếu.</p><p>Đây là bản trình diễn: tệp và nội dung vừa rồi không rời khỏi máy của bạn, chưa được lưu hay gửi cho ai.</p>`);
  btn.disabled = false; btn.textContent = "Gửi cho người phụ trách";
}
$(".close", dlg).onclick = $("#gop-dong").onclick = () => dlg.close();

/* ---------- Bảng màu ---------- */
const THEMES = { "trang": "Hành Trình Trở Về (sáng)", "o-liu": "Hành Trình Trở Về (ô liu)" };
const mau = $("#mau");
mau.innerHTML = Object.entries(THEMES).map(([k, v]) => `<option value="${k}">${v}</option>`).join("");
mau.value = document.documentElement.dataset.theme;
mau.onchange = () => { document.documentElement.dataset.theme = mau.value; try { localStorage.setItem("mau", mau.value); } catch {} say(`Bảng màu: ${THEMES[mau.value]}`); };

function showProof(citation) {
  if (play) {
    clearTimeout(play);
    play = null;
    $("#xem-thu").textContent = "Xem thử";
    $("#xem-thu").setAttribute("aria-pressed", "false");
  }
  const ids = citation.dataset.facts.split(" ");
  document.querySelectorAll(".proof li").forEach((li) => li.classList.toggle("lit", ids.includes(li.id.slice(3))));
  const first = $(`#sk-${ids[0]}`);
  const fold = first?.closest("details"); if (fold) fold.open = true;
  $(".proof .return")?.remove();
  const back = document.createElement("button");
  back.className = "return";
  back.innerHTML = `${icon("back")}Trở lại nội dung`;
  back.onclick = () => {
    citation.scrollIntoView({ block: "center" });
    citation.focus({ preventScroll: true });
    back.remove();
  };
  first.querySelector("div").append(back);
  first.scrollIntoView({ block: "center", behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
  first.focus({ preventScroll: true });
}

/* ---------- Sự kiện ---------- */
$("#chon").innerHTML = PEOPLE.map((p) => `<option value="${p.id}">${esc(p.name)} (${esc(p.died.match(/\d{4}/)[0])})</option>`).join("");
if (PEOPLE.length < 2) $("#chon").closest(".picker").hidden = true; // bản công khai chỉ có một hồ sơ
$("#chon").onchange = (e) => { const q = PEOPLE.find((p) => p.id === e.target.value); go(q.id, q.overview ? "tong-quan" : q.scenes[0].id); };
document.addEventListener("click", (e) => {
  const t = e.target.closest("[data-scene],[data-facts],[data-mode],[data-gap],[data-shot],[data-jump],#mo-gop,#zoom,#xem-thu");
  if (!t) return;
  if (t.dataset.jump) { const el = $(`#${t.dataset.jump}`); el.scrollIntoView({ behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" }); el.focus({ preventScroll: true }); return; }
  if (t.dataset.scene) go(state.person.id, t.dataset.scene, t.classList.contains("node") ? `.node[data-scene="${t.dataset.scene}"]` : "#canh");
  else if (t.dataset.facts) showProof(t);
  else if (t.dataset.mode) go(state.person.id, t.dataset.mode === "san-khau" ? state.scene.id : t.dataset.mode, `[data-mode="${t.dataset.mode}"]`);
  else if (t.dataset.shot) { if (play) { clearTimeout(play); play = null; } showShot(+t.dataset.shot, t.classList.contains("thumb") ? ".screen" : t.closest(".bar") ? `.bar [data-shot="${t.dataset.shot}"]` : null); }
  else if (t.id === "xem-thu") { if (play) { clearTimeout(play); play = null; render(); } else { play = setTimeout(tick, shotSec(state.person.storyboard.shots[state.shot]) * 1000); render(); } $("#xem-thu").focus(); }
  else if (t.dataset.gap) openForm(state.person.gaps[+t.dataset.gap]);
  else if (t.id === "mo-gop") openForm();
  else if (t.id === "zoom") { state.country = !(state.country ?? false); $(".map").innerHTML = drawMap(); $("#zoom").focus(); }
});
document.addEventListener("keydown", (e) => {
  if (e.target.matches?.(".node") && (e.key === "Enter" || e.key === " ")) { e.preventDefault(); go(state.person.id, e.target.dataset.scene, `.node[data-scene="${e.target.dataset.scene}"]`); }
});
addEventListener("popstate", () => { readHash(); state.country = null; render(); });
readHash(); render();

window.addEventListener("beforeprint", () => document.querySelectorAll("details.fold").forEach((d) => { d.open = true; }));
