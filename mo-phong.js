/* Mô phỏng “Một gia đình, một nhu cầu chung”.
   Một chuỗi màn hình dựng sẵn, bấm từng bước. Trừ sơ đồ đầu tiên (lấy từ hồ sơ thật),
   mọi con số, mã hồ sơ A–xxx, đội, phòng xét nghiệm và lời nhận việc ở đây đều là giả định.
   Dùng chung esc, icon, state, say, $ của app.js; tệp này phải nạp trước app.js. */

const SIM_SEGS = [
  { when: "0–20 giây", name: "Từ một người đến một sơ đồ",
    say: "Với một gia đình, câu hỏi là người thân của mình đang nằm ở đâu. Nhìn sang nhiều gia đình: bao nhiêu nhà đang cùng chờ một bước tiếp theo?" },
  { when: "20–40 giây", name: "Từ một triệu đến chín mươi",
    say: "Hãy hình dung một triệu sơ đồ hồ sơ. Giả sử ở khu này có chín mươi hồ sơ cần đối chiếu ADN. Phần việc nào trong đó có thể tổ chức làm chung?" },
  { when: "40–70 giây", name: "Từ lời kêu gọi đến việc làm",
    say: "Một đội đến tận nơi. Một đội khác đưa mẫu về phòng xét nghiệm. Cùng lúc ấy, một người liên lạc giúp gia đình gặp được người đang thụ lý hồ sơ của mình." },
  { when: "70–90 giây", name: "Khép vòng",
    say: "Mỗi gia đình có một câu chuyện riêng. Khi thấy được nhiều gia đình đang cùng chờ bước nào, người muốn giúp sẽ biết bắt đầu từ đâu." },
];

const SIM_BEATS = [
  { seg: 0, title: "Một gia đình, một câu hỏi", next: "Lùi ra xa",
    body: "Sơ đồ này dựng từ hồ sơ thật của ông Hậu: tờ giấy báo tử ghi “Nghĩa trang mặt trận”, chiếc ví và tấm ảnh, lời người cháu gái. Mối nối tới ngôi mộ vẽ nét đứt vì chưa có kết quả xác minh." },
  { seg: 1, title: "Một chấm giữa một triệu hồ sơ", next: "Chọn khu nghĩa trang A", count: ["1.000.000", "hồ sơ, mỗi chấm thay cho hàng trăm hồ sơ"],
    body: "Từ đây trở đi là kịch bản minh họa. Sơ đồ của ông Hậu thu lại thành một chấm. Một triệu là con số giả định, để hình dung khi có rất nhiều hồ sơ cùng lúc." },
  { seg: 1, title: "Khu nghĩa trang A", next: "Lọc: cần đối chiếu ADN", count: ["240", "hồ sơ ở khu nghĩa trang A"],
    body: "Chọn một khu vực. Mỗi chấm bây giờ là một hồ sơ, tức một gia đình đang chờ." },
  { seg: 1, title: "Chín mươi hồ sơ cùng chờ một bước", next: "Mở lời kêu gọi", count: ["90", "hồ sơ cần đối chiếu ADN"],
    body: "Lọc theo bước đang chờ. Chín mươi gia đình ở cùng một khu đang chờ cùng một việc. Một đợt phối hợp có thể đưa nhiều hồ sơ cùng tiến." },
  { seg: 2, title: "Lời kêu gọi", next: "Chọn một việc" },
  { seg: 2, title: "Chọn một việc: xe đưa mẫu về xác minh", next: "Nhận chở mẫu" },
  { seg: 2, title: "Đã có đầu mối chở mẫu", next: "Theo hồ sơ A–017" },
  { seg: 2, title: "Hồ sơ A–017: hai nhánh chạy song song", next: "Đối chiếu tại phòng xét nghiệm" },
  { seg: 3, title: "Hai nhánh gặp nhau", next: "Quay lại cả cụm" },
  { seg: 3, title: "Một hồ sơ có báo cáo, 89 hồ sơ còn ở bước khác", next: "Chọn các hồ sơ thiếu mẫu thân nhân" },
  { seg: 3, title: "Lời kêu gọi tiếp theo", next: null },
];

const SIM_TASKS = [
  { id: "ho-so", t: "Hồ sơ và lối vào nghĩa trang", who: "Chính quyền địa phương, ban quản trang" },
  { id: "lay-mau", t: "Lấy mẫu tại chỗ", who: "Đội chuyên môn" },
  { id: "xe", t: "Xe đưa mẫu về xác minh", who: "Đơn vị vận tải, có người áp tải" },
  { id: "xet-nghiem", t: "Xét nghiệm, đối chiếu ADN", who: "Phòng xét nghiệm" },
  { id: "lien-lac", t: "Liên lạc với gia đình", who: "Người liên lạc" },
  { id: "ocr", t: "Chép chữ giấy tờ (OCR), gửi gia đình", who: "Nhóm số hóa, có người soát lại" },
  { id: "tai-tro", t: "Góp một phần chi phí", who: "Nhà tài trợ" },
];

const SIM_GRAVE = ["Đội chuyên môn đến nơi", "Lấy mẫu", "Bàn giao cho xe", "Phòng xét nghiệm nhận mẫu", "Có kết quả phân tích mẫu"];
const SIM_FAMILY = ["Người liên lạc gặp gia đình", "Thân nhân đồng ý cho mẫu", "Nơi chuyên trách nhận mẫu đối chứng", "Có dữ liệu để đối chiếu"];

function simTaskState(id, b) {
  const lack = { cls: "thieu", label: "Chưa có người nhận" };
  if (b < 5) return lack;
  if (id === "xe") return b === 5 ? { cls: "chon", label: "Đang chọn việc này" }
    : b === 6 ? { cls: "nhan", label: "Đã có đầu mối", sub: "Mới là lời nhận việc, chưa chở chuyến nào." }
    : b === 7 ? { cls: "dang", label: "Đang chở mẫu A–017" }
    : { cls: "dang", label: "Đã chở 1 trên 90 mẫu" };
  if (b >= 7 && id === "lay-mau") return { cls: "dang", label: "Đã lấy 1 trên 90 mẫu" };
  if (b >= 8 && id === "xet-nghiem") return { cls: "dang", label: "Đã đối chiếu 1 trên 90 hồ sơ" };
  if (b >= 7 && id === "lien-lac") return b === 10 ? { cls: "chon", label: "Cần cho 31 hồ sơ" } : { cls: "dang", label: "Đã gặp 1 trên 90 gia đình" };
  return b >= 6 && (id === "xet-nghiem" || id === "lien-lac") ? { cls: "thieu", label: "Vẫn chưa có người nhận" } : lack;
}

/* Số ngẫu nhiên có hạt cố định, để lần nào mở cũng ra cùng một hình. */
function simRand(seed) { let a = seed; return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
const simNarrow = () => matchMedia("(max-width: 700px)").matches;
const simCalm = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
const r1 = (n) => Math.round(n * 10) / 10;

function simArea(W, H, narrow) {
  const rnd = simRand(515), cols = narrow ? 15 : 20, rows = 240 / cols;
  const x0 = W * .05, x1 = W * (narrow ? .95 : .76), y0 = H * (narrow ? .2 : .14), y1 = H * .95;
  const dots = Array.from({ length: 240 }, (_, i) => ({
    x: r1(x0 + (i % cols + .5 + (rnd() - .5) * .55) * (x1 - x0) / cols),
    y: r1(y0 + (Math.floor(i / cols) + .5 + (rnd() - .5) * .55) * (y1 - y0) / rows) }));
  const order = dots.map((_, i) => i).sort(() => rnd() - .5).slice(0, 90);
  const pick = (cx, cy) => order.reduce((best, i) => Math.hypot(dots[i].x - cx, dots[i].y - cy) < Math.hypot(dots[best].x - cx, dots[best].y - cy) ? i : best, order[0]);
  const a017 = pick(x0 + (x1 - x0) * .3, y0 + (y1 - y0) * .34);
  const a052 = pick(x0 + (x1 - x0) * .62, y0 + (y1 - y0) * .8);
  const missing = new Set([a052, ...order.filter((i) => i !== a017 && i !== a052).slice(0, 30)]);
  return { dots, chosen: new Set(order), a017, a052, missing,
    hand: { x: r1(x0 + (x1 - x0) * .46), y: r1(y0 + (y1 - y0) * .52) },
    lab: narrow ? { x: r1(W * .8), y: r1(H * .075) } : { x: r1(W * .89), y: r1(H * .2) } };
}

function simSvg(b) {
  const narrow = simNarrow(), W = narrow ? 360 : 720, H = narrow ? 470 : 500;
  const tx = (x, y, s, cls = "", anchor = "middle") => `<text x="${r1(x)}" y="${r1(y)}" text-anchor="${anchor}" class="${cls}">${esc(s)}</text>`;
  let g = "", alt = "";
  if (b === 0) {
    const nw = narrow ? 166 : 214, nh = 54;
    const N = { hau: [.5, .42, "Liệt sĩ Nguyễn Văn Hậu", "1930 – 1969"], tu: [.235, .12, "Giấy báo tử 1975", "“Nghĩa trang mặt trận”"], xn: [.765, .12, "Giấy xác nhận 2026", "Khánh Thượng, Kỳ Nghĩa"],
      chau: [.235, .7, "Người cháu gái", "nhận ra mình trong ảnh"], anh: [.5, .92, "Chiếc ví và tấm ảnh", "tìm thấy năm 2026"], mo: [.765, .7, "Ngôi mộ chưa có tên", "ở Tam Thái"] };
    const P = (k) => [N[k][0] * W, N[k][1] * H];
    const edge = (a, c, cls = "") => { const [x1, y1] = P(a), [x2, y2] = P(c); return `<line x1="${r1(x1)}" y1="${r1(y1)}" x2="${r1(x2)}" y2="${r1(y2)}" class="edge ${cls}"/>`; };
    g += edge("hau", "tu") + edge("hau", "xn") + edge("hau", "chau") + edge("chau", "anh") + edge("anh", "mo") + edge("hau", "mo", "ngo");
    const [hx, hy] = P("hau"), [mx, my] = P("mo");
    g += tx((hx + mx) / 2 + (narrow ? 34 : 44), (hy + my) / 2 - 4, "chưa xác minh", "lab ngo");
    for (const k in N) { const [x, y] = P(k); g += `<g class="node ${k === "hau" ? "chinh" : k === "mo" ? "ngo" : ""}"><rect x="${r1(x - nw / 2)}" y="${r1(y - nh / 2)}" width="${nw}" height="${nh}" rx="10"/>${tx(x, y - 4, N[k][2], "n1")}${tx(x, y + 15, N[k][3], "n2")}</g>`; }
    alt = "Sơ đồ quan hệ quanh liệt sĩ Nguyễn Văn Hậu: giấy báo tử năm 1975, giấy xác nhận năm 2026, người cháu gái, chiếc ví và tấm ảnh. Mối nối tới ngôi mộ chưa có tên vẽ nét đứt vì chưa xác minh.";
  } else if (b === 1) {
    const rnd = simRand(1969), n = narrow ? 1100 : 2000; let dots = "";
    for (let i = 0; i < n; i++) {
      const a = rnd() * Math.PI * 2, rr = Math.sqrt(rnd()) * (0.86 + 0.14 * Math.sin(a * 3 + 1) * Math.cos(a * 2));
      dots += `<circle cx="${r1(W / 2 + Math.cos(a) * rr * W * .47)}" cy="${r1(H / 2 + Math.sin(a) * rr * H * .45)}" r="${narrow ? 1.2 : 1.5}"/>`;
    }
    const ax = W * .66, ay = H * .36, hx = W * .3, hy = H * .64;
    g += `<g class="field">${dots}</g><circle cx="${r1(ax)}" cy="${r1(ay)}" r="${narrow ? 24 : 32}" class="ring"/>${tx(ax, ay - (narrow ? 31 : 40), "Khu nghĩa trang A", "lab")}`;
    g += `<circle cx="${r1(hx)}" cy="${r1(hy)}" r="5.5" class="hau-dot"/><circle cx="${r1(hx)}" cy="${r1(hy)}" r="11" class="hau-ring"/>${tx(hx, hy + 28, "Hồ sơ ông Hậu", "lab manh")}`;
    alt = "Kịch bản minh họa: một trường chấm tượng trưng cho một triệu hồ sơ. Hồ sơ ông Hậu là một chấm được đánh dấu. Một vòng tròn khoanh khu nghĩa trang A.";
  } else {
    const A = simArea(W, H, narrow), lit = b >= 3;
    const u = narrow ? 4.4 : 5.2, v = u * .78, tri = (d) => `M${r1(d.x - u)} ${r1(d.y + v)}L${d.x} ${r1(d.y - u)}L${r1(d.x + u)} ${r1(d.y + v)}Z`;
    let plain = "", graphs = "", miss = "";
    A.dots.forEach((d, i) => {
      if (lit && A.chosen.has(i)) {
        graphs += `<path d="${tri(d)}"/><circle cx="${r1(d.x - u)}" cy="${r1(d.y + v)}" r="2.2"/><circle cx="${d.x}" cy="${r1(d.y - u)}" r="2.2"/><circle cx="${r1(d.x + u)}" cy="${r1(d.y + v)}" r="2.2"/>`;
        if (b === 10 && A.missing.has(i)) miss += `<circle cx="${d.x}" cy="${d.y}" r="11.5"/>`;
      } else plain += `<circle cx="${d.x}" cy="${d.y}" r="2.4"/>`;
    });
    g += `<g class="plain ${lit ? "mo" : ""}">${plain}</g><g class="graphs">${graphs}</g><g class="miss">${miss}</g>`;
    g += tx(W * .05, H * (narrow ? .16 : .09), "Khu nghĩa trang A", "lab manh", "start");
    if (b >= 5) {
      const h = A.hand, l = A.lab, c = { x: r1((h.x + l.x) / 2 + (narrow ? -40 : 10)), y: r1((h.y + l.y) / 2 - (narrow ? 10 : 70)) };
      const path = `M${h.x} ${h.y}Q${c.x} ${c.y} ${l.x} ${l.y}`;
      if (b >= 6) g += `<path d="${path}" class="route ${b === 6 ? "nhan" : ""}"/>`;
      if (b === 7) g += simCalm() ? `<circle cx="${c.x}" cy="${r1((h.y + l.y) / 2 - 20)}" r="6" class="xe"/>` : `<circle r="6" class="xe"><animateMotion dur="5s" repeatCount="indefinite" path="${path}"/></circle>`;
      g += `<rect x="${r1(h.x - 7)}" y="${r1(h.y - 7)}" width="14" height="14" rx="2" class="mark"/>${tx(h.x, h.y + 26, "Điểm bàn giao", "lab manh")}`;
      g += `<rect x="${r1(l.x - 9)}" y="${r1(l.y - 9)}" width="18" height="18" rx="9" class="mark"/>${tx(l.x, l.y + 29, "Phòng xét nghiệm", "lab manh")}`;
    }
    if (b >= 7) {
      const d = A.dots[A.a017];
      g += `<circle cx="${d.x}" cy="${d.y}" r="13" class="${b >= 8 ? "xong" : "theo"}"/>${tx(d.x, d.y - 19, "A–017", "lab manh")}`;
      if (b === 8) { const e = A.dots[A.a052]; g += `<circle cx="${e.x}" cy="${e.y}" r="13" class="thieu"/>${tx(e.x, e.y - 19, "A–052", "lab manh")}`; }
    }
    alt = b === 2 ? "Kịch bản minh họa: 240 chấm, mỗi chấm là một hồ sơ ở khu nghĩa trang A."
      : `Kịch bản minh họa: khu nghĩa trang A với 240 hồ sơ, trong đó 90 hồ sơ cần đối chiếu ADN được vẽ thành sơ đồ nhỏ.${b >= 6 ? " Một tuyến đường nối điểm bàn giao với phòng xét nghiệm." : ""}${b >= 9 ? " Hồ sơ A–017 đã có báo cáo." : ""}${b === 10 ? " 31 hồ sơ thiếu mẫu thân nhân được khoanh tròn." : ""}`;
  }
  return `<svg class="sim-svg b${b}" viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(alt)}">${g}</svg>`;
}

function simLanes(b) {
  const lane = (name, steps, done, open) => `<div class="lane"><h5>${esc(name)}</h5><ol>${steps.map((s, i) =>
    `<li class="${i < done ? "xong" : i === done ? "dang" : "chua"}"><span aria-hidden="true">${i < done ? icon("check") : ""}</span>${esc(s)}<i>${i < done ? "xong" : i === done ? (open || "đang làm") : "chưa tới"}</i></li>`).join("")}</ol></div>`;
  const all = b >= 8;
  return `<div class="sim-case" aria-label="Hồ sơ A–017">
    <p class="sim-id"><b>Hồ sơ A–017</b><span class="sim-tag">Hồ sơ giả định</span></p>
    <div class="lanes">${lane("Nhánh mẫu từ mộ", SIM_GRAVE, all ? 5 : 3)}${lane("Nhánh mẫu của gia đình", SIM_FAMILY, all ? 4 : 2)}</div>
    ${all ? `<p class="sim-join"><b>Đối chiếu tại phòng xét nghiệm</b><span>A–017: Đã nhận báo cáo · Chờ cơ quan chức năng xem xét</span></p>
    <p class="sim-id"><b>Hồ sơ A–052</b><span class="sim-tag">Hồ sơ giả định</span></p>
    <div class="lanes">${lane("Nhánh mẫu từ mộ", SIM_GRAVE, 5)}${lane("Nhánh mẫu của gia đình", SIM_FAMILY, 0, "cần người liên lạc gia đình")}</div>
    <p class="sim-join mo"><b>Chưa thể đối chiếu</b><span>A–052: Cần người liên lạc gia đình</span></p>` : ""}
  </div>`;
}

function simLeft(b) {
  const B = SIM_BEATS[b], seg = SIM_SEGS[B.seg];
  const next = B.next ? `<button type="button" class="btn main" data-sim="next">${esc(B.next)}</button>` : "";
  const head = `<p class="sim-seg">${esc(seg.when)} · ${esc(seg.name)}</p><h4 id="mp-buoc" tabindex="-1">${esc(B.title)}</h4>`;
  const count = B.count ? `<p class="sim-count"><b>${B.count[0]}</b> <span>${esc(B.count[1])}</span><span class="sim-tag">Số liệu mô phỏng</span></p>` : "";
  let main;
  if (b < 4) {
    const chips = b >= 2 ? `<p class="sim-chips" aria-label="Bộ lọc đang bật"><span class="on">Khu nghĩa trang A</span><span class="${b >= 3 ? "on" : ""}">Cần đối chiếu ADN</span></p>` : "";
    main = `${chips}${count}<p>${esc(B.body)}</p>${b === 0 ? `<p><button type="button" class="link" data-mode="tong-quan">Xem nguồn của từng điều trong Tổng quan</button></p>` : ""}`;
  } else {
    const appeal = b === 10
      ? ["Trong 90 hồ sơ, 31 hồ sơ còn thiếu mẫu của thân nhân.", "Cần người liên lạc với gia đình và nơi nhận mẫu đối chứng. Tổ chức của bạn có thể giúp phần nào?"]
      : ["Ở khu nghĩa trang A, 90 hồ sơ đang chờ đối chiếu ADN.", "Cần hỗ trợ cho việc lấy mẫu tại chỗ, vận chuyển, xét nghiệm và liên lạc với gia đình. Tổ chức của bạn có thể giúp phần nào?"];
    const tally = b === 9 ? `<p class="sim-count"><b>1</b> <span>hồ sơ đã có báo cáo,</span> <b>89</b> <span>hồ sơ ở các bước khác</span><span class="sim-tag">Số liệu mô phỏng</span></p>` : "";
    main = `${tally}<div class="appeal"><p class="kick">Lời kêu gọi<span class="sim-tag">Số liệu mô phỏng</span></p><p><b>${esc(appeal[0])}</b> ${esc(appeal[1])}</p>${b === 4 ? next : ""}</div>
      <ul class="tasks">${SIM_TASKS.map((t) => { const s = simTaskState(t.id, b); return `<li class="${s.cls}"${s.cls === "chon" ? ' aria-current="true"' : ""}><b>${esc(t.t)}</b><span class="by">${esc(t.who)}</span><span class="st">${esc(s.label)}</span>${s.sub ? `<small>${esc(s.sub)}</small>` : ""}${b === 5 && t.id === "xe" ? next : ""}</li>`; }).join("")}</ul>`;
  }
  const end = b === 10 ? `<blockquote class="sim-close">${esc(seg.say)}</blockquote>
    <p class="note">Hồ sơ của ông Hậu không nằm trong 90 hồ sơ giả định này và vẫn giữ nguyên tình trạng thật: chưa xác minh bằng ADN. <button type="button" class="link" data-mode="tong-quan">Về Tổng quan</button></p>` : `<p class="sim-say"><b>Lời dẫn</b> ${esc(seg.say)}</p>`;
  return `<div class="sim-left">${head}${main}${end}</div>`;
}

function drawSim() {
  const b = state.sim = Math.max(0, Math.min(SIM_BEATS.length - 1, state.sim | 0)), B = SIM_BEATS[b];
  const keys = b === 0 ? [["k-that", "Lấy từ hồ sơ thật"], ["k-ngo", "Chưa xác minh"]]
    : b === 1 ? [["k-cham", "Hồ sơ (giả định)"], ["k-hau", "Hồ sơ ông Hậu"]]
    : [["k-cham", "Hồ sơ"], ...(b >= 3 ? [["k-do", "Cần đối chiếu ADN"]] : []), ...(b === 6 ? [["k-nhan", "Tuyến đã nhận, chưa chạy"]] : b >= 7 ? [["k-tuyen", "Tuyến đã chạy"]] : []), ...(b >= 8 ? [["k-xong", "Đã có báo cáo"]] : []), ...(b === 8 || b === 10 ? [["k-thieu", "Thiếu mẫu thân nhân"]] : [])];
  return `<section class="sim" id="mo-phong" aria-labelledby="mp-ten">
    <header class="sim-head">
      <h2 id="mp-ten">Một gia đình, một nhu cầu chung</h2>
      <p class="lede">Khi có rất nhiều hồ sơ, có thể tìm ra những gia đình ở cùng một vùng đang chờ cùng một bước, rồi gọi đúng người tới giúp đúng việc. Bấm từng bước để xem.</p>
      <p class="sim-warn">${icon("info")}<span><b>Kịch bản minh họa.</b> Trừ sơ đồ đầu tiên, mọi con số, mã hồ sơ, đội và lời nhận việc ở đây đều là giả định; chưa có tổ chức nào tham gia. Việc lấy mẫu và giám định do cơ quan chức năng thực hiện. Câu hỏi về ADN và nơi an táng: Ban Chỉ đạo 515, số <a href="tel:18008022">1800 8022</a>.</span></p>
    </header>
    <div class="sim-stage">
      ${simLeft(b)}
      <div class="sim-right"><p class="sim-badge">${b === 0 ? "Hồ sơ thật" : "Kịch bản minh họa"}</p>${simSvg(b)}
        <ul class="sim-keys">${keys.map(([c, t]) => `<li class="${c}"><span aria-hidden="true"></span>${esc(t)}</li>`).join("")}</ul>
        ${b === 7 || b === 8 ? simLanes(b) : ""}
      </div>
      <div class="sim-bar"><button type="button" class="btn" data-sim="prev"${b === 0 ? " disabled" : ""}>Lùi một bước</button>${B.next ? `<button type="button" class="btn main" data-sim="next">${esc(B.next)}</button>` : `<button type="button" class="btn main" data-sim="0">Xem lại từ đầu</button>`}<span class="sim-n">Bước ${b + 1}/${SIM_BEATS.length}</span></div>
    </div>
  </section>`;
}

function simGo(n) {
  state.sim = Math.max(0, Math.min(SIM_BEATS.length - 1, n));
  history.replaceState(null, "", `#/${state.person.id}/mo-phong/${state.sim + 1}`);
  const old = document.querySelector("#mo-phong"); if (!old) return;
  old.outerHTML = drawSim();
  const el = document.querySelector('#mo-phong .sim-bar .btn.main');
  el?.focus({ preventScroll: true });
  const top = document.querySelector("#mo-phong .sim-stage").getBoundingClientRect().top;
  if (top < 0) document.querySelector("#mo-phong .sim-stage").scrollIntoView();
  say(`Bước ${state.sim + 1} trên ${SIM_BEATS.length}: ${SIM_BEATS[state.sim].title}`);
}
document.addEventListener("click", (e) => {
  const t = e.target.closest("[data-sim]"); if (!t) return;
  simGo(t.dataset.sim === "next" ? state.sim + 1 : t.dataset.sim === "prev" ? state.sim - 1 : +t.dataset.sim);
});
matchMedia("(max-width: 700px)").addEventListener("change", () => { if (document.querySelector("#mo-phong")) simGo(state.sim); });
