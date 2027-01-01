
    "use strict";
    const DU_LIEU = moGon(window.__DU_LIEU__ || null);

    /* 31/12/2026: dữ liệu trên mạng đã gói gọn (goi_du_lieu.py) -> mở ra y như bản đầy đủ; bản một tệp nhúng sẵn bản đầy đủ thì giữ nguyên */
    function moGon(g) {
      if (!g || !g.gon) return g;
      const dv = g.dv, ck = g.ck, bang = g.bang, dong = dv.ma ? dv.ma.split("\n") : [], tieuDe = dv.tieu_de.split("\ue000"), noiDung = dv.noi_dung.split("\ue000");
      const ma = new Array(dong.length), don_vi = new Map(), canh = new Array(ck.nguon.length);
      let truoc = "", vb = "", chaDieu = "";
      for (let i = 0; i < dong.length; i++) {
        let p = 0;
        for (let n = dong[i].charCodeAt(0) - 48; n > 0; n--) p = truoc.indexOf("/", p) + 1;      // số khúc đầu giống mã liền trước
        const m = ma[i] = truoc.slice(0, p) + dong[i].slice(1), dau = m.indexOf("/"), cuoi = m.lastIndexOf("/");
        truoc = m + "/";
        const id_vb = dau < 0 ? m : m.slice(0, dau), khuc = m.slice(cuoi + 1), cap = dv.ds_cap[dv.cap.charCodeAt(i) - 97];
        if (vb !== id_vb) { vb = id_vb; chaDieu = ""; }
        const cha = i in dv.cha ? dv.cha[i] : cap === "dieu" ? chaDieu : cuoi > dau ? m.slice(0, cuoi) : "";
        if (cap === "dieu") chaDieu = cha;
        const so = i in dv.so ? dv.so[i] : (/^(?:TM|PL|[DKCMP])([0-9A-Za-z][0-9A-Za-z_]*)$/.exec(khuc) || [0, khuc])[1], chu = noiDung[i];
        don_vi.set(m, Object.assign({ id_vb: vb, cap, so, tieu_de: tieuDe[i], noi_dung: chu.charCodeAt(0) === 0xe001 ? noiDung[+chu.slice(1)] : chu, cha, con: [] }, dv.khac[i]));
      }
      for (const [m, u] of don_vi) if (u.cha) don_vi.get(u.cha)?.con.push(m);
      const ten = x => typeof x === "number" ? ma[x] : x;
      for (let i = 0; i < canh.length; i++) canh[i] = { nguon_ma: ten(ck.nguon[i]), dich_ma: ten(ck.dich[i]), loai: bang.loai[ck.loai[i]], trich: bang.trich[ck.trich[i]],
        co_so: bang.co_so[ck.co_so[i]], hieu_luc_tu: bang.hieu_luc_tu[ck.hieu_luc_tu[i]], nhan: bang.nhan[ck.nhan[i]] };
      const { gon, dv: _1, ck: _2, bang: _3, dau: _4, ...con } = g;
      return Object.assign(con, { don_vi, canh });
    }
    const data = DU_LIEU || {};
    const documents = data.van_ban || [];
    const docs = new Map(documents.map(doc => [doc.id, doc]));
    const units = data.don_vi instanceof Map ? data.don_vi : new Map(Object.entries(data.don_vi || {}));
    const edges = data.canh || [];
    const questions = data.hoi_dap || [];
    /* 30/12/2026: văn bản cũ (hết hiệu lực) -> văn bản thay; dựng bằng lam_van_ban_cu.py, căn cứ là điều hiệu lực thi hành trong kho */
    const vanBanCu = data.van_ban_cu || { toan_bo: [], mot_phan: [] };
    const sectors = [
      ["xay_dung", "I. VĂN BẢN XÂY DỰNG"],
      ["dau_thau", "II. VĂN BẢN ĐẤU THẦU"],
      ["hop_dong_quyet_toan", "III. HỢP ĐỒNG – THANH TOÁN – QUYẾT TOÁN"],
      ["thuy_loi", "IV. THỦY LỢI"],
      ["gia_tai_chinh", "V. GIÁ – ĐẶT HÀNG – TỰ CHỦ TÀI CHÍNH"],
      ["tai_nguyen_nuoc", "VI. TÀI NGUYÊN NƯỚC"],
      ["xu_phat", "VII. XỬ PHẠT VI PHẠM HÀNH CHÍNH"],
      ["van_thu_luu_tru", "VIII. VĂN THƯ – LƯU TRỮ"],
      ["ca_mau", "IX. VĂN BẢN TỈNH CÀ MAU"],
      ["het_hieu_luc", "VĂN BẢN ĐÃ HẾT HIỆU LỰC (tra chuyển tiếp)"]
    ];
    /* 17/12/2026: văn bản tới ngày hết hiệu lực tự rời mảng chính, sang mục "đã hết hiệu lực" */
    let today = new Date(Date.now() + 7 * 36e5).toISOString().slice(0, 10);   // đổi khi trang mở qua đêm
    const expired = doc => !!doc.het_hieu_luc && doc.het_hieu_luc <= today;
    const types = ["Luật", "Nghị định", "Thông tư", "Văn bản hợp nhất", "Nghị quyết", "Quyết định", "Văn bản khác"];
    const levels = new Map(Object.entries({
      chuong: "Chương", muc: "Mục", tieu_muc: "Tiểu mục", phan: "Phần",
      dieu: "Điều", khoan: "khoản", diem: "điểm", phu_luc: "Phụ lục"
    }));
    const groups = new Map([
      ["sua_doi", "Sửa đổi, bổ sung"], ["bo_sung", "Sửa đổi, bổ sung"],
      ["bai_bo", "Bãi bỏ"], ["thay_cum_tu", "Thay, bỏ cụm từ"],
      ["dinh_chinh", "Đính chính"], ["thay_phu_luc", "Thay phụ lục"],
      ["huong_dan", "Hướng dẫn bởi"]
    ]);

    const $ = id => document.getElementById(id);
    const page = $("page"), dialog = $("dialog"), body = $("dialog-body");
    const input = $("query"), results = $("results");
    const mobile = matchMedia("(max-width: 899.98px)");
    const legend = "Đã xác minh = chú thích văn bản hợp nhất / bảng hiệu lực / đã đối chiếu bản gốc; Suy luận = công cụ AI ghép, đã kiểm mã và câu trích; Máy bắt = dò mẫu câu — đối chiếu văn bản gốc trước khi trích dẫn";
    const incoming = new Map(), outgoing = new Map(), changes = new Map();
    const byDoc = new Map(), children = new Map(), parent = new Map(), orderCache = new Map();
    let activeDoc = "", activeCode = "", mounted = null;
    let pendingJump = "", generation = 0, anchor = null, searchTimer = 0;

    // 23/12/2026: công thức trong kho ghi bằng ký hiệu _{chỉ số dưới} ^{chỉ số trên} \\frac{tử}{mẫu}.
    const coCT = t => typeof t === "string" && (t.includes("_{") || t.includes("^{") || t.includes("\\frac{"));
    function ngoacCT(t, i) {          // t[i] === "{" -> vị trí dấu "}" đóng, -1 nếu hỏng
      for (let k = i, n = 0; k < t.length; k++) {
        if (t[k] === "{") n++;
        else if (t[k] === "}" && !--n) return k;
      }
      return -1;
    }
    function tachCT(t) {              // -> [chuỗi | {s, d, t} | {tu, mau}]
      const ra = []; let chu = "", i = 0;
      const xa = () => { if (chu) ra.push(chu); chu = ""; };
      while (i < t.length) {
        if (t.startsWith("\\frac{", i)) {
          const a = ngoacCT(t, i + 5), b = a > 0 && t[a + 1] === "{" ? ngoacCT(t, a + 1) : -1;
          if (b > 0) { xa(); ra.push({ tu: t.slice(i + 6, a), mau: t.slice(a + 2, b) }); i = b + 1; continue; }
        } else if ((t[i] === "_" || t[i] === "^") && t[i + 1] === "{") {
          const o = { d: "", t: "" }; let k = i, z;
          while ((t[k] === "_" && !o.d || t[k] === "^" && !o.t) && t[k + 1] === "{" && (z = ngoacCT(t, k + 1)) > 0) { o[t[k] === "_" ? "d" : "t"] = t.slice(k + 2, z); k = z + 1; }
          if (k > i) {
            if (/[∑∏]$/.test(chu)) { o.s = chu.slice(-1); chu = chu.slice(0, -1); }
            xa(); ra.push(o); i = k; continue;
          }
        }
        chu += t[i++];
      }
      xa();
      return ra;
    }
    function boCT(t) {                // chữ thường, cho nơi không vẽ được (tìm kiếm, chép, sơ đồ)
      if (!coCT(t)) return t;
      const s = x => boCT(x), noi = x => { const k = s(x); return /\s/.test(k) ? " " + k : k; };
      const goi = x => /^[\p{L}\p{N}]+$/u.test(x) ? x : `(${x})`;
      return tachCT(t).map(o => typeof o === "string" ? o : o.tu !== undefined ? `${goi(s(o.tu))} / ${goi(s(o.mau))}`
        : o.s ? o.s + (o.d || o.t ? ` (${s(o.d)}${o.t ? " đến " + s(o.t) : ""})` : "")
        : noi(o.d) + (/^(?:\d+|[tT])$/.test(o.t) ? "^" + o.t : noi(o.t))).join("");
    }
    function veCT(t) {
      const f = document.createDocumentFragment();
      if (!coCT(t)) { f.append(t); return f; }
      const nut = (the, lop, x) => { const e = document.createElement(the); if (lop) e.className = lop; e.append(typeof x === "string" ? veCT(x) : x); return e; };
      for (const o of tachCT(t)) {
        if (typeof o === "string") f.append(o);
        else if (o.tu !== undefined) { const p = nut("span", "ct-ps", nut("span", "", o.tu)); p.append(nut("span", "", o.mau)); f.append(p); }
        else if (o.s) { const p = nut("span", "ct-tong", nut("small", "", o.t)); p.append(nut("i", "", o.s), nut("small", "", o.d)); f.append(p); }
        else if (o.t && o.d) { const p = nut("span", "ct-cs", nut("span", "", o.t)); p.append(nut("span", "", o.d)); f.append(p); }
        else f.append(o.t ? nut("sup", "ct-tren", o.t) : nut("sub", "ct-duoi", o.d));
      }
      return f;
    }
    function veCTNut(goc) {           // vẽ công thức trong khung đã có sẵn chữ (câu trả lời AI)
      if (!coCT(goc.textContent)) return;
      const w = document.createTreeWalker(goc, NodeFilter.SHOW_TEXT), ds = [];
      while (w.nextNode()) if (coCT(w.currentNode.data)) ds.push(w.currentNode);
      for (const n of ds) n.replaceWith(veCT(n.data));
    }
    Object.assign(window, { boCT, veCT });
    function el(tag, text, cls) {
      const node = document.createElement(tag);
      if (text !== undefined && text !== null) node.textContent = boCT(text);
      if (cls) node.className = cls;
      return node;
    }
    function add(map, key, value) {
      if (!map.has(key)) map.set(key, []);
      map.get(key).push(value);
    }
    function fold(value) {
      return String(value ?? "").toLowerCase().normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "").replace(/đ/g, "d")
        .replace(/\s+/g, " ").trim();
    }
    function date(value) {
      if (!value) return "";
      const parts = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
      return parts ? `${parts[3]}/${parts[2]}/${parts[1]}` : value;
    }
    function owner(code) {
      return units.get(code)?.id_vb || String(code || "").split("/")[0];
    }
    function docName(doc) {
      return [doc.loai, doc.so_hieu].filter(Boolean).join(" ") || doc.id;
    }
    function typeOf(doc) {
      return doc.loai === "Bộ luật" ? "Luật" : types.slice(0, -1).includes(doc.loai) ? doc.loai : "Văn bản khác";
    }
    function inGroup(sector, type) {
      return documents.filter(doc => typeOf(doc) === type &&
        (sector === "het_hieu_luc" ? expired(doc) : !expired(doc) && (doc.bo || []).includes(sector)));
    }
    function referenceParts(code) {
      const parts = String(code).split("/").slice(1);
      const at = parts.findIndex(part => /^D\d+[a-zđ]*$/iu.test(part));
      if (at < 0) return null;
      const article = parts[at].slice(1);
      const clause = /^K(\d+[a-zđ]*)$/iu.exec(parts[at + 1] || "")?.[1] || "";
      const point = clause ? parts[at + 2] || "" : "";
      return {article, clause, point};
    }
    function refName(code) {
      if (docs.has(code)) return docName(docs.get(code));
      const doc = docs.get(owner(code)), bits = referenceParts(code);
      if (bits && doc) {
        return [bits.point && `điểm ${bits.point}`, bits.clause && `khoản ${bits.clause}`,
          `Điều ${bits.article}`, docName(doc)].filter(Boolean).join(" ");
      }
      const unit = units.get(code);
      return unit && doc ? `${unitTitle(unit, code)} — ${docName(doc)}` : code;
    }
    function ngoaiName(code) {
      /* Văn bản ngoài hệ thống: NGOAI:24/2026/QH16/D2/K4 -> "khoản 4 Điều 2 Văn bản 24/2026/QH16 (chưa có trong kho)" */
      let rest = code.slice(6);
      if (/^\d+$/.test(rest)) {          // chỉ có số: tìm số hiệu đầy đủ trong các liên kết khác
        const full = DU_LIEU.canh.map(e => [e.nguon_ma, e.dich_ma]).flat().find(x => x.startsWith("NGOAI:" + rest + "/"));
        if (full) rest = full.slice(6).split("/").filter(x => !/^(D|K|PL)\S+$|^[a-zđ]$/.test(x)).join("/");
      }
      const parts = rest.split("/");
      const vi = [], so = [];
      for (const x of parts) {
        const m = /^(D|K|PL)(.+)$/.exec(x);
        if (m && so.length >= 1 && !/^\d{4}$/.test(x)) vi.unshift(m[1] === "D" ? "Điều " + m[2] : m[1] === "K" ? "khoản " + m[2] : "Phụ lục " + m[2]);
        else if (/^[a-zđ]$/.test(x)) vi.unshift("điểm " + x);
        else so.push(x);
      }
      const sh = so.join("/");
      const loai = /QH\d+$/.test(sh) ? "Luật số " : /NĐ-CP$/.test(sh) ? "Nghị định số " : /TT-/.test(sh) ? "Thông tư số " : /^\d+$/.test(sh) ? "văn bản số " : "văn bản số ";
      return (vi.length ? vi.join(" ") + " " : "") + loai + sh + (/^\d+$/.test(sh) ? "/…" : "") + (ngoaiGoc(code) ? "" : " (chưa có trong kho)");
    }
    /* NGOAI:125/2025/NĐ-CP/D11/K1 -> NGOAI:125/2025/NĐ-CP; mã trong hệ thống -> mã văn bản */
    function vbNguon(code) {
      const m = /^NGOAI:\d+(?:\/\d{4})?\/[^/]*[A-ZĐ][^/]*(?=\/|$)/.exec(String(code || ""));
      return m && !/\/(?:D|K|PL)\d+[a-zđ]*$/.test(m[0]) ? m[0] : String(code || "").startsWith("NGOAI:") ? code : owner(code);
    }
    function ngoaiGoc(code) {   // văn bản không nạp toàn văn nhưng có liên kết bản gốc (van_ban_ngoai.json)
      const so = vbNguon(code).slice(6);
      return (DU_LIEU.ngoai?.ds || []).find(x => x.so === so && x.lk) || null;
    }
    function routeLink(code, caption) {
      const label = caption || (code && code.startsWith("NGOAI:") ? ngoaiName(code) : refName(code)) || "Thiếu mã";
      if (!code || code.startsWith("NGOAI:") || !docs.has(owner(code))) {
        const goc = code && code.startsWith("NGOAI:") && ngoaiGoc(code);
        if (goc) return ccNgoai(goc.lk, label + " ↗");
        return el("span", label);
      }
      const link = el("a", label);
      link.href = "#" + code.split("/").map(encodeURIComponent).join("/");
      link.dataset.code = code;
      if (!docs.has(code) && !units.has(code)) link.title = `${code} — chưa có nội dung đơn vị`;
      return link;
    }
    function unitTitle(unit, code) {
      let so = unit.so;
      if (unit.cap === "phu_luc") {
        if (code?.endsWith("/QDBH")) return unit.tieu_de;   // phần quyết định, nghị quyết ban hành đứng trước quy định kèm theo, không phải phụ lục
        if (unit.nhan) return [unit.nhan, unit.tieu_de].filter(Boolean).join(". ");   // 24/12/2026: mẫu biểu kèm tệp gốc
        if (/^phụ lục/i.test(unit.tieu_de || "")) return unit.tieu_de;
        if (/^phụ lục\.?$/i.test(String(unit.noi_dung || "").split("\n", 1)[0].trim())) so = "";   // bản gốc không đánh số phụ lục
      }
      const prefix = [levels.get(unit.cap) || "", so].filter(Boolean).join(" ");
      return [prefix, unit.tieu_de].filter(Boolean).join(". ") || code;
    }
    function badge(label) {
      const cls = label === "Đã xác minh" ? "verified" : label === "Suy luận" ? "inferred" : "";
      return el("span", label || "Chưa có nhãn", `badge ${cls}`);
    }
    function validity(doc) {
      const node = el("span", undefined, "meta");
      node.append(doc.hieu_luc ? `Hiệu lực từ ${date(doc.hieu_luc)}${doc.hieu_luc_ghi_chu ? " (theo văn bản gốc)" : ""}` : "Chưa có ngày hiệu lực trong dữ liệu");
      if (doc.hieu_luc_ghi_chu) node.title = doc.hieu_luc_ghi_chu;
      if (doc.het_hieu_luc) node.append(" · ", el("span", `Hết hiệu lực từ ${date(doc.het_hieu_luc)}`, "expired"));
      return node;
    }

    for (const edge of edges) {
      if (groups.has(edge.loai)) add(incoming, edge.dich_ma, edge);
      if (edge.loai === "dan_chieu") add(outgoing, edge.nguon_ma, edge);
      if ((groups.has(edge.loai) && edge.loai !== "huong_dan") || edge.loai === "thay_the_van_ban") {
        add(changes, owner(edge.dich_ma), edge);
      }
    }

    // Giữ thứ tự con[]; bổ sung đơn vị có cha nhưng thiếu tên trong con[].
    for (const [code, unit] of units) {
      add(byDoc, unit.id_vb, code);
      if (unit.cha && units.get(unit.cha)?.id_vb === unit.id_vb && unit.cha !== code) {
        parent.set(code, unit.cha);
      }
    }
    const khongCon = new Set();      // đa số đơn vị không có con: dùng chung một tập rỗng
    for (const [code, unit] of units) {
      if (!unit.con?.length) { children.set(code, khongCon); continue; }
      const ordered = new Set();
      for (const child of unit.con) {
        if (child === code || units.get(child)?.id_vb !== unit.id_vb) continue;
        if (!parent.has(child)) parent.set(child, code);
        if (parent.get(child) === code) ordered.add(child);
      }
      children.set(code, ordered);
    }
    for (const [child, code] of parent) {
      if (children.get(code) === khongCon) children.set(code, new Set());
      children.get(code).add(child);
    }

    function orderedUnits(id) {
      if (orderCache.has(id)) return orderCache.get(id);
      const all = byDoc.get(id) || [], seen = new Set(), list = [];
      function visit(start) {
        const stack = [start];
        while (stack.length) {
          const code = stack.pop();
          if (seen.has(code)) continue;
          seen.add(code);
          list.push(code);
          const next = [...children.get(code)];
          for (let i = next.length - 1; i >= 0; i--) stack.push(next[i]);
        }
      }
      for (const code of all) if (!parent.has(code)) visit(code);
      for (const code of all) if (!seen.has(code)) visit(code);
      orderCache.set(id, list);
      return list;
    }

    function details(label, open) {
      const node = el("details");
      node.open = open;
      node.append(el("summary", label));
      return node;
    }
    function ancestorChapter(code) {
      const walked = new Set();
      let cursor = code;
      while (cursor && !walked.has(cursor)) {
        walked.add(cursor);
        const unit = units.get(cursor);
        if (unit?.cap === "chuong") return [cursor, unitTitle(unit, cursor)];
        if (!unit) {
          const match = /^([^/]+\/C([^/]+))(?:\/|$)/u.exec(cursor);
          if (match) return [match[1], `Chương ${match[2]} · thiếu tiêu đề`];
        }
        cursor = parent.get(cursor) || unit?.cha;
      }
      return null;
    }
    function makeToc(id) {
      const nav = el("div", undefined, "toc");
      const chapters = new Map(), selected = referenceParts(activeCode);
      function chapterNode(chapter) {
        if (!chapter) return nav;
        if (!chapters.has(chapter[0])) {
          const group = details(chapter[1], true);
          chapters.set(chapter[0], group);
          nav.append(group);
        }
        return chapters.get(chapter[0]);
      }
      for (const code of orderedUnits(id)) {
        const unit = units.get(code);
        if (unit.cap === "chuong") {
          chapterNode([code, unitTitle(unit, code)]);
        } else if (unit.cap === "dieu" || unit.cap === "phu_luc") {
          const link = routeLink(code, unitTitle(unit, code));
          if (code === activeCode || (selected && unit.cap === "dieu" &&
              referenceParts(code)?.article === selected.article)) link.setAttribute("aria-current", "location");
          chapterNode(ancestorChapter(code)).append(link);
        }
      }
      return nav;
    }
    function renderTree() {
      const tree = $("tree"), fragment = document.createDocumentFragment();
      const scroll = tree.firstChild ? $("catalog").scrollTop : 0;      // lần dựng đầu chưa có gì để giữ chỗ cuộn, khỏi bắt trình duyệt dàn trang sớm
      const previous = new Map([...tree.querySelectorAll("details[data-key]")]
        .map(node => [node.dataset.key, node.open]));
      for (const [sector, title] of sectors) {
        if (!types.some(type => inGroup(sector, type).length)) continue;
        const selected = docs.get(activeDoc);
        const here = sector === "het_hieu_luc" ? !!selected && expired(selected) : !!selected && !expired(selected) && selected.bo?.includes(sector);
        const group = details(title, here || (previous.get(sector) ?? sector !== "het_hieu_luc"));
        group.dataset.key = sector;
        for (const type of types) {
          const members = inGroup(sector, type);
          if (!members.length) continue;
          const key = sector + "/" + type;
          const bucket = details(type, (here && typeOf(selected) === type) || (previous.get(key) ?? type === "Luật"));
          bucket.dataset.key = key;
          for (const doc of members) {
            const label = [doc.so_hieu, doc.ten].filter(Boolean).join(" — ");
            const link = routeLink(doc.id, label);
            link.title = label;
            link.className = "doc-link";
            bucket.append(link);
            if (doc.id === activeDoc) {
              link.classList.add("current");
              if (activeCode === doc.id) link.setAttribute("aria-current", "page");
              bucket.append(makeToc(doc.id));
            }
          }
          group.append(bucket);
        }
        fragment.append(group);
      }
      tree.replaceChildren(fragment);
      if (scroll) $("catalog").scrollTop = scroll;
    }
    function homePage() {
      const head = el("header", undefined, "page-head");
      head.className = "page-head hero";
      head.append(el("p", "CƠ SỞ DỮ LIỆU LIÊN KẾT ĐIỀU KHOẢN", "kicker"), el("h1", "Trợ lý pháp lý"),
        el("p", "Luật, nghị định, thông tư và văn bản tỉnh Cà Mau về xây dựng, đấu thầu, hợp đồng, quyết toán, thủy lợi: điều nào bị sửa, điều nào được hướng dẫn, bấm một lần là thấy.", "lede"));
      page.append(head);
      if (!DU_LIEU) {
        head.append(el("p", "Chưa nhúng dữ liệu tra cứu.", "meta"));
        return;
      }
      const dem = loai => edges.filter(e => loai.includes(e.loai)).length;
      const tiles = el("div", undefined, "tiles");
      for (const [so, nhan, lop] of [[documents.length, "văn bản", "t1"], [units.size, "điều, khoản, điểm", "t2"],
          [dem(["sua_doi", "bo_sung", "bai_bo", "thay_cum_tu", "dinh_chinh", "thay_phu_luc"]), "liên kết sửa đổi", "t3"],
          [dem(["huong_dan"]), "liên kết hướng dẫn", "t4"], [questions.length, "câu hỏi thường gặp", "t5"]]) {
        const t = el("div", undefined, "tile " + lop);
        t.append(el("b", so.toLocaleString("vi-VN")), el("span", nhan));
        tiles.append(t);
      }
      page.append(ccTrangChu());
      const hl = hieuLucSection();
      if (hl) page.append(hl);
      const loiTat = el("div", undefined, "tn-loi-tat tn-loi-tat-chinh");
      for (const [k, t] of [["tn", "📖 Thuật ngữ"], ["cu", "🔁 Văn bản cũ → mới"], ["luu", "★ Đã lưu"]]) { const b = el("button", t); b.type = "button"; b.dataset.tnMo = k; loiTat.append(b); }
      head.append(loiTat);
      head.append(tiles, el("p", `Dữ liệu tạo lúc ${data.tao_luc || "chưa ghi"}`, "meta"));
      for (const [sector, title] of sectors) {
        if (!types.some(type => inGroup(sector, type).length)) continue;
        const section = el("section", undefined, "home-section bo-" + sector);
        section.id = "bo-" + sector;
        section.append(el("h2", title));
        for (const type of types) {
          const members = inGroup(sector, type);
          if (!members.length) continue;
          const list = el("ul");
          section.append(el("h3", type), list);
          for (const doc of members) {
            const item = el("li");
            const name = `${doc.loai} số ${doc.so_hieu}` +
              (doc.ngay_ban_hanh ? ` ngày ${date(doc.ngay_ban_hanh)}` : "") +
              (doc.ten ? ` — ${doc.ten}` : "");
            item.append(routeLink(doc.id, name), " ", validity(doc));
            list.append(item);
          }
        }
        page.append(section);
      }
      const note = el("p", undefined, "note muted");
      note.append("Chữ có màu là chỗ có liên kết: ", el("mark", "vàng"), " sửa đổi, bổ sung; ", el("mark", "xanh lá", "m-hd"), " hướng dẫn; ", el("mark", "tím nhạt", "m-ct"), " thay, bỏ cụm từ; ", el("mark", "xám", "m-bo"), " bãi bỏ. Bấm vào chữ để xem nguồn. ", legend, ".");
      page.append(note);
    }

    function family(id) {
      return docs.get(id)?.hop_nhat_cua || id;
    }
    function fillFields() {   /* 17/12/2026: lĩnh vực lấy từ dữ liệu câu hỏi — thêm mảng mới là tự có trong ô chọn */
      const sel = $("field"), have = new Set([...sel.options].map(o => o.value));
      for (const f of [...new Set(questions.map(q => q.linh_vuc).filter(Boolean))])
        if (!have.has(f)) { const o = document.createElement("option"); o.value = o.textContent = f; sel.append(o); }
    }
    function renderQuestions() {
      if (!renderQuestions.ok) { fillFields(); renderQuestions.ok = true; }
      const list = $("questions"), field = $("field").value;
      const matching = questions.filter(q => !field || q.linh_vuc === field);
      function relevant(q) {
        return !!activeDoc && (q.can_cu || []).some(code => family(owner(code)) === family(activeDoc));
      }
      matching.sort((a, b) => Number(relevant(b)) - Number(relevant(a)));
      list.replaceChildren();
      for (const q of matching) {
        const button = el("button", undefined, "question");
        button.type = "button";
        button.append(el("span", q.cau_hoi));
        button.addEventListener("click", () => showAnswer(q));
        list.append(button);
      }
      if (!matching.length) list.append(el("p", "Chưa có câu hỏi trong mục này.", "muted"));
    }
    function prepareDialog(title, kind) {
      if (dialog.open) dialog.close();
      dialog.className = kind;
      dialog.style.removeProperty("left");
      dialog.style.removeProperty("top");
      $("dialog-title").textContent = title;
      body.replaceChildren();
      dialog.scrollTop = 0;
      dialog.classList.remove("tn-can-giua");
      anchor = null;
    }
    function positionDialog() {
      if (dialog.open && !anchor && !mobile.matches) dialog.classList.add("tn-can-giua");
      if (!dialog.open || !anchor) return;
      if (mobile.matches) {
        dialog.style.removeProperty("left");
        dialog.style.removeProperty("top");
        return;
      }
      const rect = anchor.getBoundingClientRect();
      const width = dialog.offsetWidth, height = dialog.offsetHeight;
      const left = Math.max(10, Math.min(rect.left, document.documentElement.clientWidth - width - 10));
      const below = rect.bottom + 6;
      const top = below + height <= innerHeight - 10 ? below : Math.max(10, Math.min(rect.top - height - 6, innerHeight - height - 10));
      dialog.style.left = left + "px";
      dialog.style.top = top + "px";
    }
    function addQuote(container, value, limit = 220, cls = "quote") {
      if (!value) return;
      const chars = Array.from(value), long = chars.length > limit;
      const short = long ? chars.slice(0, limit - 1).join("") + "…" : value;
      const quote = el("p", short, cls);
      container.append(quote);
      if (!long) return;
      const button = el("button", "Xem thêm", "more");
      button.type = "button";
      button.setAttribute("aria-expanded", "false");
      button.onclick = () => {
        const expand = button.getAttribute("aria-expanded") === "false";
        quote.textContent = expand ? value : short;
        button.textContent = expand ? "Thu gọn" : "Xem thêm";
        button.setAttribute("aria-expanded", String(expand));
        positionDialog();
      };
      container.append(button);
    }
    // Nguyên văn đơn vị nguồn (kèm khoản, điểm con) để hiện ngay trong hộp chi tiết
    function unitBody(code) {
      const lines = [];
      const walk = (c, d) => {
        const u = units.get(c);
        if (!u) return;
        const lbl = d === 0 ? "" : u.cap === "khoan" ? u.so + ". " : u.cap === "diem" ? u.so + ") " : unitTitle(u, c) + ". ";
        if (u.noi_dung) lines.push("  ".repeat(Math.max(0, d - 1)) + lbl + u.noi_dung);
        for (const k of children.get(c) || []) walk(k, d + 1);
      };
      walk(code, 0);
      return lines.join("\n").trim();
    }
    function sourcePart(code, trich) {
      // Trích nằm trọn trong một khoản/điểm con → chỉ hiện phần đó cho gọn
      const norm = t => String(t || "").normalize("NFC").replace(/\s+/g, " ").replace(/[.;:,…]+$/, "").trim().toLocaleLowerCase("vi");
      const key = norm(trich);
      if (key && key === norm(units.get(code)?.tieu_de)) return code;  // trích là tên Điều → hiện cả Điều
      if (key.length >= 12) {
        let best = "";
        const look = c => {
          for (const k of children.get(c) || []) {
            if (norm(units.get(k)?.noi_dung).includes(key)) best = k;
            look(k);
          }
        };
        look(code);
        if (best) return best;
      }
      return code;
    }
    // 21/12/2026: mọi khung nổi đi chung một "ngăn xem" — bấm dẫn chiếu / căn cứ / văn bản sửa đổi
    // bên trong khung thì hiện tại chỗ, nút "← Quay lại" lùi từng tầng; nút Trở lại của điện thoại cũng lùi tầng rồi mới đóng khung
    let viewStack = [], curView = null, inDialogText = false, dlgNav = null, dlgGoing = false;
    function viewName(v) {
      if (v.k === "ref") return refName(v.v) || v.v;
      if (v.k === "ans") return "câu trả lời";
      if (v.k === "ldo") return "lược đồ";
      if (v.k === "ss") return "bảng so sánh";
      if (v.k === "tt") return "so sánh luật cũ – mới";
      if (v.k === "tn") return "thuật ngữ";
      if (v.k === "luu") return "mục đã lưu";
      if (v.k === "cu") return "văn bản cũ → mới";
      if (CONG_CU[v.k]) return CONG_CU[v.k].goi;
      if (v.k === "dieu") return refName(v.v) || v.v;
      if (v.k === "edgesIn") return "sửa đổi / hướng dẫn " + (refName(v.v) || v.v);
      return "danh sách sửa đổi / hướng dẫn";
    }
    // mỗi tầng khung = một mục lịch sử {dlg: số tầng}; Quay lại / nút Trở lại điện thoại đều đi qua history
    function dlgState(level) {
      const st = Object.assign({}, history.state || {});
      delete st.dlg;
      if (level) st.dlg = level;
      return st;
    }
    function openView(v, trigger) {
      const inside = !!(dialog.open && trigger && dialog.contains(trigger) && curView);
      if (inside) { curView.cuon = dialog.scrollTop; viewStack.push(curView); }   // bấm Quay lại thì về đúng chỗ đang đọc
      else viewStack = [];
      curView = v;
      renderView(v, inside ? anchor : trigger || null);
      const level = viewStack.length + 1;
      if (inside || !(history.state && history.state.dlg)) history.pushState(dlgState(level), "", location.href);
      else history.replaceState(dlgState(level), "", location.href);
    }
    function viewBack() {
      if (!viewStack.length) return false;
      history.back();
      return true;
    }
    function renderView(v, anchorEl) {   // anchorEl: phần tử để canh khung (giữ nguyên khi đổi tầng trong khung)
      if (v.k === "ref") refView(v.v);
      else if (v.k === "edges") edgesView(v.v);
      else if (v.k === "edgesIn") edgesInView(v.v);
      else if (v.k === "ldo") luocDoView(v.v);
      else if (v.k === "ss") soSanhView(v.v);
      else if (v.k === "tt") thayTheView(v.v);
      else if (v.k === "tn") thuatNguView(v.v);
      else if (v.k === "luu") luuView();
      else if (v.k === "cu") vanBanCuView(v.v);
      else if (CONG_CU[v.k]) CONG_CU[v.k].ve(v.v);
      else if (v.k === "dieu") dieuView(v.v);
      else answerView(v.v);
      anchor = anchorEl || null;
      if (!dialog.open) dialog.showModal();
      dialog.scrollTop = 0;   // khung đang đóng thì đặt chỗ cuộn không ăn, mở lại sẽ giữ chỗ cũ
      positionDialog();
    }
    function addBack() {
      if (!viewStack.length) return;
      const back = el("button", "← Quay lại " + viewName(viewStack[viewStack.length - 1]), "ref-back");
      back.type = "button";
      back.addEventListener("click", ev => { ev.stopPropagation(); viewBack(); });
      body.append(back);
    }
    function inPlace(link, code) {   // liên kết trong khung: hiện nguyên văn tại chỗ
      if (link.tagName !== "A" || !units.has(code)) return link;
      link.addEventListener("click", ev => {
        if (ev.ctrlKey || ev.metaKey || ev.shiftKey || ev.altKey) return;
        ev.preventDefault(); ev.stopPropagation();
        openView({ k: "ref", v: code }, link);
      });
      return link;
    }
    function showAnswer(q) { openView({ k: "ans", v: q }, null); }
    function showEdges(code, trigger) { openView({ k: "edges", v: code }, trigger); }
    function showEdgesIn(target, trigger) { openView({ k: "edgesIn", v: target }, trigger); }
    function showRef(target, trigger) { openView({ k: "ref", v: target }, trigger); }

    function answerView(q) {
      prepareDialog(q.cau_hoi, "answer");
      addBack();
      for (const paragraph of String(q.tra_loi || "Chưa có nội dung trả lời.").split(/\r?\n+/)) {
        if (paragraph.trim()) body.append(el("p", paragraph));
      }
      body.append(el("h3", "Căn cứ:"));
      const list = el("ul", undefined, "bases");
      for (const code of q.can_cu || []) {
        const item = el("li");
        item.append(inPlace(routeLink(code), code));
        list.append(item);
      }
      body.append(list.childElementCount ? list : el("p", "Chưa có căn cứ trong dữ liệu."),
        badge(q.nhan), el("p", "Tham khảo — đối chiếu văn bản gốc trước khi trích dẫn chính thức", "muted"));
    }
    function edgesView(code) {
      prepareDialog("Nội dung này được sửa đổi / hướng dẫn bởi:", "edges");
      addBack();
      edgeItems(code, false);
      const current = units.get(code)?.ban_hien_hanh;
      if (current) body.append(el("h3", "Nội dung hiện hành (theo văn bản hợp nhất)"), el("p", current, "original"));
    }
    function subtreeEdges(target) {
      const out = [];
      const walk = c => { if (incoming.has(c)) out.push(c); for (const k of children.get(c) || []) walk(k); };
      walk(target);
      return out;
    }
    function edgesInView(target) {
      prepareDialog("Sửa đổi / hướng dẫn: " + (refName(target) || target), "edges");
      addBack();
      const codes = subtreeEdges(target);
      for (const c of codes) {
        if (codes.length > 1 || c !== target) body.append(el("h3", "▸ " + (refName(c) || c), "edge-of"));
        edgeItems(c, true);
      }
    }
    function addRich(container, node, len) {   // nguyên văn có liên kết; dài thì thu gọn, bấm "Xem thêm"
      container.append(node);
      if (len <= 700) return;
      node.classList.add("clamp");
      const button = el("button", "Xem thêm", "more");
      button.type = "button";
      button.setAttribute("aria-expanded", "false");
      button.onclick = ev => {
        ev.stopPropagation();
        const expand = node.classList.toggle("clamp") === false;
        button.textContent = expand ? "Thu gọn" : "Xem thêm";
        button.setAttribute("aria-expanded", String(expand));
        positionDialog();
      };
      container.append(button);
    }
    function edgeItems(code, inPopup) {
      const grouped = new Map();
      for (const edge of incoming.get(code) || []) add(grouped, groups.get(edge.loai), edge);
      for (const title of new Set(groups.values())) {
        if (!grouped.has(title)) continue;
        body.append(el(inPopup ? "h4" : "h3", title));
        for (const edge of grouped.get(title)) {
          const item = el("div", undefined, "edge");
          item.append(inPlace(routeLink(edge.nguon_ma), edge.nguon_ma));
          if (!units.has(edge.nguon_ma) && !docs.has(edge.nguon_ma) && !edge.nguon_ma.startsWith("NGOAI:")) {
            item.append(el("div", "Chưa có nội dung đơn vị nguồn trong dữ liệu.", "muted"));
          }
          const meta = el("div", undefined, "meta");
          meta.append(edge.hieu_luc_tu ? `Hiệu lực từ ${date(edge.hieu_luc_tu)} · ` : "Chưa có ngày hiệu lực · ", badge(edge.nhan));
          item.append(meta);
          const part = units.has(edge.nguon_ma) ? sourcePart(edge.nguon_ma, edge.trich) : "";
          const text = part ? unitBody(part) : "";
          if (text) {
            if (part !== edge.nguon_ma) item.append(el("div", "Nội dung: " + refName(part), "muted"));
            const node = refBodyNode(part, false);
            if (node) addRich(item, node, Array.from(text).length);
            else addQuote(item, text, 700, "original src");
          } else addQuote(item, edge.trich);
          body.append(item);
        }
      }
    }

    function refBodyNode(target, lead = true) {
      const p = el("p", undefined, "original src");
      let any = false;
      inDialogText = true;
      try {
        const u0 = units.get(target), k0 = lead && u0 && u0.cap === "diem" && u0.cha ? units.get(u0.cha) : null;
        if (k0 && k0.cap === "khoan" && k0.noi_dung) {   // điểm: kèm câu dẫn của khoản
          p.append(k0.so ? k0.so + ". " : "");
          noiDungVaBang(p, k0.noi_dung, u0.cha);
          p.append("\n   " + (u0.so ? u0.so + ") " : ""));
        }
        const walk = (c, d) => {
          const u = units.get(c);
          if (!u) return;
          const lbl = d === 0 ? "" : u.cap === "khoan" ? u.so + ". " : u.cap === "diem" ? u.so + ") " : unitTitle(u, c) + ". ";
          if (u.noi_dung) {
            if (any) p.append("\n");
            p.append("  ".repeat(Math.max(0, d - 1)) + lbl);
            noiDungVaBang(p, u.noi_dung, c);
            any = true;
          }
          for (const k of children.get(c) || []) walk(k, d + 1);
        };
        walk(target, 0);
      } finally { inDialogText = false; }
      return any ? p : null;
    }
    function refView(target) {
      const nm = refName(target) || target;
      prepareDialog(nm.charAt(0).toLocaleUpperCase("vi") + nm.slice(1), "edges");
      addBack();
      const node = refBodyNode(target);
      if (node) body.append(node);
      else body.append(el("p", "Chưa có nội dung đơn vị này trong dữ liệu.", "muted"));
      const current = units.get(target)?.ban_hien_hanh;
      if (current) body.append(el("h3", "Nội dung hiện hành (sau sửa đổi)"), el("p", current, "original"));
      const ec = subtreeEdges(target);
      if (ec.length) {
        const n = ec.reduce((s, c) => s + (incoming.get(c) || []).length, 0);
        const eb = el("button", `📝 Xem văn bản sửa đổi / hướng dẫn (${n})`, "ref-edges");
        eb.type = "button";
        eb.addEventListener("click", () => showEdgesIn(target, eb));
        body.append(eb);
      }
      const go = routeLink(target, "Mở trong văn bản →");
      go.classList.add("ref-open");
      body.append(go);
    }
    // Nút Trở lại của điện thoại / trình duyệt khi khung đang mở
    addEventListener("popstate", ev => {
      if (dlgNav !== null) {   // bấm liên kết mở văn bản trong khung: đã lùi hết các tầng khung, giờ mới chuyển trang
        const h = dlgNav; dlgNav = null;
        if (getHash() === h) route(); else location.hash = h;
        return;
      }
      if (dlgGoing) {          // lần lùi của khung vừa đóng; nếu đã kịp mở khung mới thì cấp lại mục lịch sử cho khung mới
        dlgGoing = false;
        if (dialog.open && curView) history.pushState(dlgState(viewStack.length + 1), "", location.href);
        return;
      }
      if (!dialog.open || !curView) return;
      const lv = (ev.state && ev.state.dlg) || 0, cur = viewStack.length + 1;
      if (lv >= cur) return;
      if (lv === 0) { dialog.close(); afterDlgClose(true); return; }
      while (viewStack.length + 1 > lv) curView = viewStack.pop();
      renderView(curView, anchor);
      if (curView.cuon) dialog.scrollTop = curView.cuon;
    });
    // Đóng khung (×, bấm ra ngoài, Esc): trả lại các mục lịch sử của khung. Không dựa riêng vào sự kiện "close"
    // vì có trình duyệt nhúng không phát sự kiện này; sự kiện close (nếu có) chỉ là đường dự phòng, chạy một lần.
    function afterDlgClose(fromPop) {
      if (!curView) return;
      viewStack = []; curView = null; anchor = null;
      if (fromPop) return;
      const lv = (history.state && history.state.dlg) || 0;
      if (lv > 0) { dlgGoing = true; history.go(-lv); }
    }
    function closeDlg() { if (dialog.open) dialog.close(); afterDlgClose(false); }
    dialog.addEventListener("close", () => { if (!dialog.open) afterDlgClose(false); });
    // Tải lại trang / nhân bản tab khi khung đang mở: bỏ cờ khung còn sót trong mục lịch sử hiện tại
    if (history.state && history.state.dlg) history.replaceState(dlgState(0), "", location.href);
    dialog.addEventListener("keydown", ev => { if (ev.key === "Escape") { ev.preventDefault(); closeDlg(); } });
    dialog.addEventListener("click", ev => {       // liên kết chuyển trang trong khung (Mở trong văn bản, văn bản chưa có nguyên văn…)
      const a = ev.target.closest && ev.target.closest("a[href^='#']");
      if (!a || ev.defaultPrevented || ev.ctrlKey || ev.metaKey || ev.shiftKey || ev.altKey) return;
      const lv = (history.state && history.state.dlg) || 0;
      if (!lv) { dialog.close(); afterDlgClose(true); return; }
      ev.preventDefault();
      let h = a.getAttribute("href").slice(1);
      try { h = decodeURIComponent(h); } catch (e) {}
      dlgNav = h;
      dialog.close(); afterDlgClose(true);
      history.go(-lv);
    });

    function hitText(container, text, code) {
      if (!text) return;
      if (!incoming.has(code) || inDialogText) {
        container.append(veCT(text));
        return;
      }
      const hit = el("span", null, "hit " + tnMau(code));
      hit.append(veCT(text));
      hit.tabIndex = 0;
      hit.setAttribute("role", "button");
      hit.setAttribute("aria-haspopup", "dialog");
      hit.dataset.code = code;
      hit.onclick = () => showEdges(code, hit);
      hit.onkeydown = event => {
        if (event.key === "Enter" || event.key === " ") {
          event.preventDefault();
          showEdges(code, hit);
        }
      };
      container.append(hit);
    }
    function refKey(article, clause, point) {
      return [article, clause || "", point || ""].join("/").toLocaleLowerCase("vi");
    }
    // 20/12/2026: dẫn chiếu dạng liệt kê — "các Điều 6, 7, 8 và 13", "các khoản 3, 5 Điều 7",
    // "điểm a, b khoản 2 Điều 5", "khoản 1 và khoản 2 Điều này", "khoản 3" (trong cùng Điều) — mỗi số một link riêng.
    // 20/12/2026 (tối): đọc cả chuỗi như bộ trích lkdk.doc_vi_tri — điểm chờ khoản kế tiếp, khoản chờ Điều kế tiếp;
    // cho phép trộn "điểm c khoản 2, khoản 3, điểm d khoản 6 Điều 64", "khoản 2, điểm a khoản 3 Điều 68" và nhóm ngăn bằng ";".
    const REF_KW = /(?<![\p{L}\p{N}_])(?:các\s+)?(điểm|khoản|điều)\s+(này|\d+[a-zđ]?|[a-zđư]\d{0,2})(?![\p{L}\p{N}_])/iuy;
    // 22/12/2026 (NĐ 217 Điều 17 khoản 4): văn bản gốc in thiếu chữ "điểm" — "quy định tại a, b, c, d, đ và g khoản 3 Điều này"
    const REF_BARE = String.raw`(?<=(?:tại|theo|thuộc)\s)[a-zđư](?=(?:(?:\s*,\s*|\s+(?:và|hoặc)\s+)[a-zđư](?![\p{L}\p{N}_]))*\s+khoản\s+(?:\d|này))`;
    const REF_START = new RegExp(String.raw`(?<![\p{L}\p{N}_])(?:các\s+)?(?:điểm|khoản|điều)\s+(?:này|\d+[a-zđ]?|[a-zđư]\d{0,2})(?![\p{L}\p{N}_])|` + REF_BARE, "giu");
    const REF_LV = { "điểm": 0, "khoản": 1, "điều": 2 };
    function refChain(text, at) {
      const toks = [];
      let pos = at;
      for (;;) {
        let sep = "";
        if (toks.length) {
          const m = /(\s*;\s*(?:(?:và|hoặc)\s+)?|\s*,\s*(?:(?:và|hoặc)\s+)?|\s+(?:và|hoặc)\s+|\s+của\s+(?=(?:các\s+)?(?:khoản|điều)\s)|\s+)/iuy;
          m.lastIndex = pos;
          const r = m.exec(text);
          if (!r) break;
          sep = r[0];
          // 20/12/2026 (Codex + Antigravity): xuống dòng không có dấu nối (",", ";", "và") hoặc gặp tiêu đề "Điều N." → dừng
          if (sep.includes("\n") && (!/[,;]|(?:^|\s)(?:và|hoặc)\s/iu.test(sep) || /^Điều\s+\d+[a-zđ]?\.\s/u.test(text.slice(m.lastIndex)))) break;
          if (sep.includes(";") && toks[toks.length - 1].lv !== 2) break;
          pos = m.lastIndex;
        }
        REF_KW.lastIndex = pos;
        const k = REF_KW.exec(text);
        if (k) {
          const lv = REF_LV[k[1].toLocaleLowerCase("vi")], v0 = k[2].toLocaleLowerCase("vi"), v = lv === 0 && v0 === "1" ? "l" : v0;   // "điểm 1 khoản 9": bản quét đọc l thành 1
          if (lv === 0 ? !/^(?:[a-zđư]\d{0,2}|này)$/u.test(v) : !/^(?:\d+[a-zđ]?|này)$/u.test(v)) break;
          if (toks.length && /^\s*(?:của\s+)?$/iu.test(sep) && lv <= toks[toks.length - 1].lv) break;   // "Điều 5 khoản 2": cụm khác
          toks.push({ lv, v, s: k.index, e: REF_KW.lastIndex });
          pos = REF_KW.lastIndex;
          continue;
        }
        if (!toks.length) {   // "tại a, b và c khoản 3": thiếu chữ "điểm"
          toks.push({ lv: 0, v: text[at].toLocaleLowerCase("vi"), s: at, e: at + 1 });
          pos = at + 1;
          continue;
        }
        if (/,|(?:^|\s)(?:và|hoặc)\s/iu.test(sep)) {
          const lv = toks[toks.length - 1].lv;
          // 20/12/2026: "Điều 5, 10 ngày", "Điều 5, 30% giá trị" — số trần là số đo, không phải số Điều
          const bare = (lv === 0 ? /([a-zđư]\d{0,2})(?![\p{L}\p{N}_])/iuy : /(\d+[a-zđ]?)(?![\p{L}\p{N}_])(?!\s*(?:%|[.\/]\d|(?:ngày|tháng|năm|đồng(?!\s+thời)|triệu|tỷ(?!\s+lệ)|lần(?!\s+lượt)|người|giờ|phút|mét|ha|km|cm|mm|kg|tấn|m[23²³]?)(?![\p{L}])))/iuy);
          bare.lastIndex = pos;
          const r = bare.exec(text);
          if (r) { toks.push({ lv, v: r[1].toLocaleLowerCase("vi"), s: r.index, e: bare.lastIndex }); pos = bare.lastIndex; continue; }
        }
        break;
      }
      return toks;
    }
    function refGroups(toks, self) {
      // Mỗi nhóm khép bằng một Điều (hoặc hết chuỗi): [{tok, a, k, p, kind}] ; kind: p|k|d
      const groups = [];
      let pts = [], cls = [], cur = [];
      const closeClause = (k) => { for (const t of pts) cur.push({ tok: t, k, p: t.v, kind: "p" }); pts = []; };
      const closeArt = (a, dTok) => {
        if (pts.length) closeClause(!dTok || dTok.v === "này" ? self.clause : "");   // "điểm a Điều 5": không mượn khoản của Điều đang đọc
        for (const x of cur) x.a = a;
        if (dTok) cur.push({ tok: dTok, a, k: "", p: "", kind: "d", self: dTok.v === "này" });
        cur.noArt = !dTok;
        cur.own = !dTok || dTok.v === "này";   // nhóm khép bằng Điều hiện hành → dẫn chiếu trong chính văn bản
        groups.push(cur); cur = []; cls = [];
      };
      for (const t of toks) {
        if (t.lv === 0) { if (t.v === "này") continue; pts.push(t); }   // 20/12/2026: "điểm này" không hủy cả chuỗi
        else if (t.lv === 1) {
          if (t.v === "này" && !self.clause) continue;   // đang ở cấp Điều: "khoản này" không có nghĩa
          const k = t.v === "này" ? self.clause : t.v, n0 = cur.length;
          closeClause(k);
          const kx = { tok: t, k, p: "", kind: "k", pts: cur.slice(n0), self: t.v === "này" };
          for (const x of kx.pts) x.cl = kx;
          cur.push(kx);
          if (t.v === "này") closeArt(self.article, null);   // "điểm h khoản này và điểm p khoản 1 Điều 38": khép ngay Điều hiện hành
        }
        else closeArt(t.v === "này" ? self.article : t.v, t);
      }
      if (pts.length || cur.length) closeArt(self.article, null);
      return groups;
    }
    /* 22/12/2026: trước đây chỉ dẫn chiếu có trong bảng liên kết (bắt theo chữ "tại …") mới thành link.
       Nay đọc thẳng câu chữ: tên văn bản đứng sau dẫn chiếu quyết định văn bản đích; không nêu tên → chính văn bản;
       không chắc (tên lạ, trong ngoặc trích, văn bản không có trong kho) → để chữ thường, KHÔNG đoán. */
    const TEN_SAU = /^\s*(?:của\s+)?(Bộ luật|Luật|Nghị định|Thông tư|Nghị quyết|Quyết định|Pháp lệnh|Hiến pháp|Công văn|Chỉ thị|Văn bản|Quy chế|Quy định|Quy chuẩn|Tiêu chuẩn|Điều lệ|Hiệp định|Nghị định thư|Hợp đồng|Mẫu|Phụ lục|Phần|Chương|Mục)(?![\p{L}])/u;
    const NOI_TIEP = /^(?:(?:mục|phụ lục|chương|mẫu(?:\s+số)?)\s+(?:\d+|[IVX]+)(?![\p{L}\p{N}])|\s*[,;]\s*|\s+|(?:và|hoặc|đến|các|của|tên)(?=\s)|\([^()]*\)|(?:điểm|khoản|điều)\s+(?:này|\d+[a-zđ]?|[a-zđư]\d{0,2})(?![\p{L}\p{N}_])|(?:\d+[a-zđ]?|[a-zđư]\d{0,2})(?=\s*[,;]|\s+(?:và|hoặc|điểm|khoản|điều)(?![\p{L}])))/iu;
    const LOAI_SUA = new Set(["sua_doi", "bo_sung", "bai_bo", "thay_cum_tu", "thay_phu_luc"]);
    const LENH_SUA = /^\s*(?:\d+[a-zđ]?\.|[a-zđ]\d?\))?\s*(?:Sửa đổi|Bổ sung|Bãi bỏ|Bỏ|Thay thế|Thay|Đính chính)(?![\p{L}])/u;
    const goc2hn = new Map(documents.filter(d => d.hop_nhat_cua).map(d => [d.hop_nhat_cua, d.id]));
    let soVB = null, tenLuat = null;
    function napTenVB() {
      soVB = new Map(); tenLuat = [];
      const chuan = x => String(x).replace(/\s+/g, "").toUpperCase();
      for (const d of documents) for (const so of [d.so_hieu, ...(d.so_hieu_khac || [])]) {
        if (!so) continue;
        const k = chuan(so), cu = soVB.get(k);
        soVB.set(k, cu && cu !== d.id ? "?" : d.id);   // một số hiệu trùng hai văn bản → không đoán
      }
      for (const d of documents) {
        if (d.vai === "hop_nhat") continue;
        const ds = [...(d.ten_khac || [])];
        if (d.loai === "Luật") {
          let t = d.ten.replace(/\s*\(.*$/, "").trim();
          if (!/^Luật\s/.test(t)) t = "Luật " + t;
          if (!/^Luật sửa đổi/i.test(t)) ds.push(t);
        } else if (d.loai === "Văn bản hợp nhất" && /^Luật\s/.test(d.ten) && !ds.length) ds.push(d.ten.replace(/\s*\(.*$/, "").trim());   // bản hợp nhất đứng thay luật gốc
        for (const t of ds) if (/^Luật\s/.test(t)) tenLuat.push({ t: t.toLocaleLowerCase("vi").replace(/,/g, ""), d });
      }
      tenLuat.sort((a, b) => b.t.length - a.t.length);
    }
    // Trả về undefined: không nêu tên văn bản · null: có nêu nhưng không xác định được · "LA": số hiệu không có trong kho · "THIS" · mã văn bản
    function vanBanSau(tail, code) {
      const m = TEN_SAU.exec(tail);
      if (!m) return /^\s+của\s/u.test(tail) ? null : undefined;
      if (!soVB) napTenVB();
      let s = tail.slice(m[0].length - m[1].length).replace(/\s+/g, " ");
      if (/^(?:Bộ luật|Luật|Nghị định|Thông tư|Nghị quyết|Quyết định|Quy định|Quy chế)\s+này(?![\p{L}])/u.test(s)) return "THIS";
      if (!/^(?:Bộ luật|Luật|Nghị định|Thông tư|Nghị quyết|Quyết định)$/.test(m[1])) return null;
      const so = /^[^,;:.“”()\d]{0,120}?(?:số\s+)?(\d+\/(?:\d{4}\/)?[A-ZĐ][A-ZĐ\d]*(?:-\s?[A-ZĐ\d]+)*)/u.exec(s);
      const khacTen = so && /(?:Luật|Nghị định|Thông tư|Nghị quyết|Quyết định|được|tại|theo)(?![\p{L}])/u.test(so[0].slice(m[1].length).replace(/^\s*sửa đổi.*/u, "")) || so && /(?:Luật|Nghị định|Thông tư|Nghị quyết|Quyết định)(?![\p{L}])/u.test(so[0].slice(m[1].length).replace(/^\s*sửa đổi.*/u, ""));
      if (so && !khacTen) { const id = soVB.get(so[1].replace(/\s+/g, "").toUpperCase()); return id && id !== "?" ? id : id ? null : "LA"; }
      if (m[1] !== "Luật") return null;
      const boPhay = x => x.toLocaleLowerCase("vi").replace(/,/g, "");   // "Luật Quản lý sử dụng tài sản công" (nguồn thiếu dấu phẩy)
      const coTen = tenLuat.some(x => boPhay(s).startsWith(x.t));
      if (!coTen && /của\s/.test(m[0]) && /^Luật\s+\p{Ll}/u.test(s) || /^Luật(?:\s*$|\s*[.,;:)(]|\s+(?:được|về|và|thì|để|quy định|này|như|trong|phải|có|là)(?![\p{L}]))/u.test(s)) {   // "Điều 40 của Luật": luật mà nghị định này quy định chi tiết
        const t = docs.get(owner(code))?.ten || "", i = t.search(/Luật\s+\p{Lu}/u);
        if (i < 0 || !/quy định chi tiết|hướng dẫn/i.test(t)) return null;
        s = t.slice(i).replace(/\s*\(.*$/, "");
      }
      const low = boPhay(s), hit = tenLuat.find(x => low.startsWith(x.t) && !/^[\p{L}\p{N}]/u.test(low.slice(x.t.length)));
      if (!hit) return null;
      const sau = low.slice(hit.t.length);
      if (/^ (?:công|dân sự|theo phương thức)(?![\p{L}])/u.test(sau)) return null;   // tên luật khác dài hơn
      const nam = /^ (?:năm |số )?(\d{4})/u.exec(sau)?.[1], self = docs.get(owner(code));
      const ung = tenLuat.filter(x => x.t === hit.t).map(x => x.d).filter(d => {
        const namBH = [d.so_hieu, ...(d.so_hieu_khac || [])].map(x => /\/(\d{4})\//.exec(x)?.[1]).filter(Boolean);
        if (nam) return namBH.includes(nam);
        return self && (d.hieu_luc || "") <= (self.hieu_luc || "");   // luật đang áp dụng khi văn bản dẫn có hiệu lực
      }).sort((a, b) => (b.hieu_luc || "").localeCompare(a.hieu_luc || ""));
      return ung.length ? ung[0].id : null;
    }
    // Văn bản bị sửa mà Điều này đang sửa đổi (lấy từ các liên kết sửa đổi của cả Điều), kèm Điều / khoản đích nếu duy nhất
    const nhoSua = new Map();
    function dangSua(code) {
      if (nhoSua.has(code)) return nhoSua.get(code);
      const chuoi = [];
      for (let c = code; c && units.has(c); c = units.get(c).cha) { chuoi.push(c); if (units.get(c).cap === "dieu") break; }
      const veGoc = id => docs.get(id)?.hop_nhat_cua || id;
      let kq = null;
      const xet = ds => {
        const es = ds.filter(e => LOAI_SUA.has(e.loai) && !e.dich_ma.startsWith("NGOAI:") && docs.has(owner(e.dich_ma)) && owner(e.dich_ma) !== owner(code));
        const vb = new Set(es.map(e => veGoc(owner(e.dich_ma))));
        if (vb.size !== 1) return vb.size ? false : null;
        const p = es.map(e => referenceParts(e.dich_ma)).filter(Boolean);
        const mot = f => { const x = new Set(p.map(f)); return p.length === es.length && x.size === 1 ? [...x][0] : ""; };
        return { doc: [...vb][0], article: mot(x => x.article), clause: mot(x => x.article + "/" + x.clause).split("/")[1] || "" };
      };
      for (const c of chuoi) { const x = xet(outgoing.get(c) || []); if (x !== null) { kq = x; break; } }
      if (kq === null) {   // không có liên kết sửa đổi (bản hợp nhất, điều khoản chuyển tiếp): đọc tên văn bản bị sửa ngay trong câu lệnh
        for (const c of chuoi) {
          const u = units.get(c), t = [u.tieu_de, u.noi_dung].find(x => LENH_SUA.test(x || ""));
          const dau = (t || "").split("“")[0].replace(/\n/g, " "), m = /(?:của|tại)\s+(?:các\s+)?(?=(?:Bộ luật|Luật|Nghị định|Thông tư)(?![\p{L}]))/u.exec(dau);
          if (!m) continue;
          const v = vanBanSau(" " + dau.slice(m.index + m[0].length), code);
          kq = v && docs.has(v) && v !== owner(code) ? { doc: veGoc(v), article: "", clause: "" } : false;
          break;
        }
      }
      if (kq === null && chuoi.length) {
        const ca = [], di = c => { ca.push(...(outgoing.get(c) || [])); for (const k of children.get(c) || []) di(k); };
        di(chuoi[chuoi.length - 1]);
        kq = xet(ca);
        if (kq) kq = { doc: kq.doc, article: "", clause: "" };
      }
      const lenh = chuoi.some(c => { const u = units.get(c); return LENH_SUA.test(u.noi_dung || "") || LENH_SUA.test(u.tieu_de || ""); });
      const ra = { base: kq || null, lenh };
      nhoSua.set(code, ra);
      return ra;
    }
    function maTrongVB(id, a, k, p, uuTienHN) {
      const duoi = "/D" + a + (k ? "/K" + k : "") + (p ? "/" + p : ""), hn = goc2hn.get(id);
      for (const v of uuTienHN ? [hn, id] : [id, hn]) if (v && units.has(v + duoi)) return v + duoi;
      return null;
    }
    // Bối cảnh của một dẫn chiếu tại vị trí pos: đang trong ngoặc trích / câu chỉ thị sửa đổi hay lời văn thường
    function boiCanh(text, pos, code, self) {
      const truoc = text.slice(0, pos);
      let sau = 0, mo = -1;
      for (let i = 0; i < truoc.length; i++) {
        if (truoc[i] === "“") { if (!sau++) mo = i; } else if (truoc[i] === "”") sau = Math.max(0, sau - 1);
      }
      if (!sau && (truoc.match(/"/g) || []).length % 2) { sau = 1; mo = truoc.lastIndexOf('"'); }   // ngoặc kép thẳng
      const { base, lenh } = dangSua(code);
      if (!sau && !lenh) return { doc: owner(code), article: self.article, clause: self.clause, thuong: true };
      if (!base) return { doc: null, trich: !!sau, thuong: false };
      const c = { doc: base.doc, article: base.article, clause: base.clause, trich: !!sau, thuong: false };
      if (sau) {
        const q = truoc.slice(mo + 1);
        const d = [...q.matchAll(/(?:^|\n)\s*“?Điều\s+(\d+[a-zđ]?)\.\s/gu)].pop();
        if (d) { c.article = d[1].toLowerCase(); c.clause = ""; }
        const k = [...(d ? q.slice(d.index + 1) : q).matchAll(/(?:^|\n)\s*“?(\d+[a-zđ]?)\.\s/gu)].pop();
        if (k) c.clause = k[1].toLowerCase();
      }
      return c;
    }
    // Tên văn bản đứng sau cả chuỗi dẫn chiếu; danh sách bị ngắt (ngoặc, "đến", ";") thì đọc tới cuối danh sách
    function duoiChuoi(text, cuoi, code) {
      // xuống dòng giữa câu (bản PDF) thì nối; dòng sau mở mục mới ("Điều 6…", "2. …", "b) …", "- …") thì dừng
      let tail = text.slice(cuoi, cuoi + 700).split(/\n(?=\s*(?:Điều\s+\d|Khoản\s|Điểm\s|\d+\.|[a-zđ]\d?\)|[-–•]))/u)[0].replace(/\n/g, " "), vb = vanBanSau(tail, code), coDieu = false, dieuDau = "";
      const donVi = /^\s*(?:%|[.\/]\d|(?:triệu|tỷ(?!\s+lệ)|đồng(?!\s+thời)|ngày|tháng|lần(?!\s+lượt))(?![\p{L}]))/iu.test(tail);
      if (vb === undefined) {   // danh sách còn tiếp sau ngoặc / dấu ";" / "đến": tên văn bản nằm cuối danh sách
        for (let r; tail && (r = NOI_TIEP.exec(tail)); ) {
          if (/^(?:điều|khoản)\s+[\dn]/iu.test(r[0])) coDieu = true;
          if (!dieuDau && /^khoản\s+này/iu.test(r[0])) dieuDau = "này";
          dieuDau = dieuDau || /^điều\s+(\S+)/iu.exec(r[0])?.[1].toLocaleLowerCase("vi") || "";
          tail = tail.slice(r[0].length);
          if (/^(?:của\s+)?(?:Bộ luật|Luật|Nghị định|Thông tư|Nghị quyết|Quyết định)(?![\p{L}])/u.test(tail)) { vb = vanBanSau(" " + tail, code); break; }
        }
      }
      return { vb, coDieu, donVi, dieuDau };
    }
    // "Nghị định này quy định chi tiết … Luật X, gồm: khoản 5 Điều 6 …" → Luật X, không phải văn bản đang đọc
    function theoLuatNeu(text, pos, code) {
      const tim = t => {
        t = t.replace(/\n/g, " ");
        const i = Math.max(...["quy định chi tiết", "hướng dẫn", "thi hành"].map(w => t.toLocaleLowerCase("vi").lastIndexOf(w)));
        if (i < 0) return undefined;
        for (const m of t.slice(i).matchAll(/(?<![\p{L}])(?:Luật|Nghị định|Thông tư)(?![\p{L}])(?!\s+này)/gu)) return vanBanSau(" " + t.slice(i + m.index), code);
        return null;
      };
      const cau = text.slice(0, pos).split(/\.\s|\n/).pop();
      if (cau.trim()) return /(?:gồm|sau đây|sau)\s*:|:/u.test(cau) ? tim(cau) ?? undefined : undefined;
      if (text.slice(0, pos).trim() || !/^\p{Lu}/u.test(text.slice(pos))) return undefined;
      for (let c = units.get(code)?.cha; c && units.get(c); c = units.get(c).cha) {   // mục liệt kê mở đầu bằng "Khoản 5 Điều 6 về …"
        const u = units.get(c);
        if (/:\s*$/.test(u.noi_dung || "")) {
          const kq = tim(u.noi_dung);
          if (kq !== undefined) return kq;
          const ten = [...u.noi_dung.replace(/\n/g, " ").matchAll(/(?<![\p{L}])(?:Luật|Nghị định|Thông tư)(?![\p{L}])(?!\s+này)/gu)];   // "… quy định một số điều của Nghị định số 207/2026/NĐ-CP về:"
          return ten.length === 1 ? vanBanSau(" " + u.noi_dung.replace(/\n/g, " ").slice(ten[0].index), code) ?? null : null;
        }
        if (u.cap === "dieu") break;
      }
      return undefined;
    }
    function docDanChieu(text, g, code, self, { vb, coDieu, donVi, dieuDau }) {
      // Điền x.t cho những mục trong nhóm mà bảng liên kết chưa có
      if (donVi || vb === "LA") return;
      if (vb === undefined && /từ\s*[“"]\s*$/u.test(text.slice(0, g[0].tok.s))) return;   // thay cụm từ “Điều 156” bằng …: chỉ là chữ được thay
      const cho = g.noArt && coDieu && !g.some(x => x.self);   // "khoản 5; điểm g khoản 6; khoản 9 Điều 16 của Luật …": Điều nêu ở cuối danh sách
      if (cho && (!dieuDau || g.some(x => x.kind === "p" && !x.cl))) return;
      const bc = boiCanh(text, g[0].tok.s, code, self), dau = g[0].tok.s;
      const dNay = g.some(x => x.kind === "d" && x.self) || g.some(x => x.kind === "k" && x.self);
      let doc, a = g[0].a, uuHN = false;
      if (cho && dieuDau !== "này") {
        a = dieuDau; uuHN = !!bc.trich;
        doc = vb === undefined ? (bc.thuong && !self.article ? null : bc.doc) : vb === "THIS" ? (bc.trich ? bc.doc : owner(code)) : vb;
      } else if (dNay || g.noArt) {   // "Điều này", "khoản này", hoặc chỉ nêu điểm / khoản
        if (vb && vb !== "THIS" && !dNay) return;
        if (vb === null && !dNay) return;
        doc = bc.doc; a = bc.article; uuHN = !!bc.trich;
        if (vb === "THIS" && !bc.trich) { doc = owner(code); a = self.article; }
      } else if (vb === undefined) {
        doc = bc.doc; uuHN = !!bc.trich;
        if (bc.thuong) {
          if (!self.article) return;   // trong Phụ lục / biểu mẫu: "Điều 4" là của mẫu, không phải của văn bản
          const luat = theoLuatNeu(text, dau, code);
          if (luat !== undefined) doc = luat === "THIS" ? owner(code) : luat === "LA" ? null : luat;
        } else if (!bc.trich) {   // câu chỉ thị: tên văn bản có thể nằm xa hơn trong cùng dòng
          const con = text.slice(dau).split("\n")[0].split("“")[0].split(/\.\s/)[0], m = /\s(?=(?:Luật|Nghị định|Thông tư)\s(?:[^,;“”]{0,60}?\s)?số\s+\d)/u.exec(con);
          if (m) { const v = vanBanSau(con.slice(m.index), code); if (v !== doc) doc = v && docs.has(v) ? v : null; }
        }
      }
      else if (vb === "THIS") { doc = bc.trich ? bc.doc : owner(code); uuHN = !!bc.trich; }
      else doc = vb;
      if (!doc || !a) return;
      const thuong = bc.thuong || doc === owner(code);
      for (const x of g) {
        if (x.t || x.self) continue;
        let k = x.k;
        if (!thuong && (x.kind === "k" && x.self || x.kind === "p" && (x.cl ? x.cl.self : true))) k = bc.clause;
        if (x.kind === "k" && !k || x.kind === "p" && !k && g.own) continue;
        let t = maTrongVB(doc, a, k, x.p, uuHN);
        if (!t && x.kind === "p") {   // bản nguồn không tách điểm: mở cả khoản
          const kh = maTrongVB(doc, a, k, "", uuHN);
          if (kh && !(children.get(kh) || []).length) t = kh;
        }
        if (t && t !== code) x.t = t;
      }
    }
    // "Phụ lục II ban hành kèm theo Nghị định này" → mở Phụ lục
    const LA_MA = ["", "I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX", "X", "XI", "XII", "XIII", "XIV", "XV", "XVI", "XVII", "XVIII", "XIX", "XX"];
    function danPhuLuc(text, code, pieces) {
      for (const m of text.matchAll(/(?<![\p{L}])Phụ lục\s+(?:số\s+)?([IVX]+|\d{1,2})(?![\p{L}\p{N}\/.-]*[\p{L}\p{N}])/gu)) {
        const dau = text.slice(0, m.index);
        if (!dau.trim() || /\n\s*$/.test(dau)) continue;   // tiêu đề phụ lục
        let tail = text.slice(m.index + m[0].length, m.index + m[0].length + 300);
        tail = tail.replace(/^(?:\s*(?:,|và|hoặc|đến)\s*(?:(?:các\s+)?Phụ lục\s+(?:số\s+)?)?(?:[IVX]+|\d{1,2})(?![\p{L}\p{N}]))+/u, "")
          .replace(/\n/g, " ").replace(/^\s*,?\s*(?:được\s+)?(?:ban hành\s+)?(?:kèm theo|kèm)\s+(?=\p{Lu})/u, " ");
        const vb = vanBanSau(tail, code), bc = boiCanh(text, m.index, code, {});
        const doc = vb === "THIS" ? (bc.trich ? bc.doc : owner(code)) : vb === undefined ? bc.doc : vb;
        if (!doc || doc === "LA") continue;
        const n = /^\d/.test(m[1]) ? +m[1] : LA_MA.indexOf(m[1]);
        const hn = goc2hn.get(doc);
        for (const v of bc.trich ? [hn, doc] : [doc, hn]) {
          const t = v && [m[1], LA_MA[n], n > 0 ? String(n) : ""].map(x => x && `${v}/PL${x}`).find(x => x && units.has(x));
          if (!t) continue;
          if (t !== code && !code.startsWith(t + "/")) pieces.push({ s: m.index, e: m.index + m[0].length, t });
          break;
        }
      }
    }
    // 24/12/2026: "Mẫu số 2A", "Mẫu số 03/DT-QLDA" → mở mẫu kèm theo thông tư
    let mauTheoVB = null;
    const chuanMau = x => x.toUpperCase().replace(/[\s.]/g, "").replace("–", "-").replace(/^0+(?=\d)/, "");
    function danMau(text, code, pieces) {
      if (!text.includes("ẫu số") || /\/PLM/.test(code)) return;
      if (!mauTheoVB) {
        mauTheoVB = new Map();
        for (const [ma, u] of units) if (u.nhan && ma.includes("/PLM")) {
          const o = mauTheoVB.get(u.id_vb) || new Map(); mauTheoVB.set(u.id_vb, o);
          if (ma === "TT79/PLM1") for (const x of ["1A", "1B", "2A", "2B", "2C"]) o.set(x, ma);
          else o.set(chuanMau(u.nhan.replace(/^Mẫu số\s*/, "")), ma);
        }
      }
      for (const m of text.matchAll(/(?<!\p{L})Mẫu số\s+(\d{1,2}(?:\(i\))?(?:\.?QĐ)?\/(?:DT|QĐ|QT)\s*[-–]\s*QLDA|\d{1,2}(?:\.\d)?[A-I]?(?![\p{L}\p{N}\/]))/gu)) {
        if (/^0[3-9][A-I]/.test(m[1])) continue;            // "Mẫu số 04A" = biểu mẫu con bên trong hồ sơ mời thầu
        const tail = text.slice(m.index + m[0].length, m.index + m[0].length + 400).replace(/\n/g, " ")
          .replace(/^(?:\s*(?:,|và|hoặc|đến)\s*(?:(?:các\s+)?[Mm]ẫu số\s+)?\d{1,2}(?:\.\d)?[A-I]?(?![\p{L}\p{N}]))+/u, "")
          .replace(/^\s*,?\s*(?:được\s+)?(?:ban hành\s+)?(?:kèm theo|kèm)\s+(?=\p{Lu})/u, " ");
        const vb = vanBanSau(tail, code), bc = boiCanh(text, m.index, code, {});
        const doc = vb === "THIS" ? (bc.trich ? bc.doc : owner(code)) : vb === undefined ? bc.doc || owner(code) : vb;
        const ds = mauTheoVB.get(doc), t = ds?.get(chuanMau(m[1]));
        if (t) pieces.push({ s: m.index, e: m.index + m[0].length, t });
        if (!ds) continue;
        const nua = /(?:\s*(?:,|và|hoặc)\s*)(\d{1,2}(?:\.\d)?[A-I])(?![\p{L}\p{N}\/])/uy;      // "Mẫu số 3A, 3B, 4A và 4B" → từng mẫu một link
        nua.lastIndex = m.index + m[0].length;
        for (let k; (k = nua.exec(text));) { const t2 = ds.get(chuanMau(k[1])); if (t2) pieces.push({ s: nua.lastIndex - k[1].length, e: nua.lastIndex, t: t2 }); }
      }
    }
    function appendContent(container, text, code) {
      if (!text) return;
      // 23/12/2026: phân số có dẫn chiếu bên trong ("… theo Điều 10 Thông tư này" ở tử số) → vẽ khung trước, gắn link trong từng phần
      const psO = text.includes("\\frac{") ? tachCT(text).findIndex(o => o.tu !== undefined && /(?:điều|khoản|điểm|phụ lục)\s/iu.test(o.tu + " " + o.mau)) : -1;
      if (psO >= 0) {
        const o = tachCT(text)[psO], tho = "\\frac{" + o.tu + "}{" + o.mau + "}", v = text.indexOf(tho);
        appendContent(container, text.slice(0, v), code);
        const ps = el("span", null, "ct-ps"), tu = el("span"), mau = el("span");
        appendContent(tu, o.tu, code);
        appendContent(mau, o.mau, code);
        ps.append(tu, mau);
        container.append(ps);
        appendContent(container, text.slice(v + tho.length), code);
        return;
      }
      const references = outgoing.get(code) || [];
      const targets = new Map();
      for (const edge of references) {
        if (edge.dich_ma.startsWith("NGOAI:")) continue;
        const bits = referenceParts(edge.dich_ma);
        if (!bits || !docs.has(owner(edge.dich_ma))) continue;
        const key = refKey(bits.article, bits.clause, bits.point);
        if (!targets.has(key)) targets.set(key, new Set());
        targets.get(key).add(edge.dich_ma);
      }
      const self = referenceParts(code) || {};
      const pieces = [];
      let consumed = 0;
      for (const st of text.matchAll(REF_START)) {
        if (st.index < consumed) continue;
        if (/^Điều\s+\d+[a-zđ]?\.\s/u.test(text.slice(st.index, st.index + 40)) && /(?:^|\n)\s*[“"]?$/u.test(text.slice(0, st.index))) continue;   // tiêu đề "Điều 4. …"
        const toks = refChain(text, st.index);
        if (!toks.length) continue;
        consumed = toks[toks.length - 1].e;
        const sau = duoiChuoi(text, consumed, code);
        for (const g of refGroups(toks, self)) {
          if (!g.length) continue;
          const hasSub = g.some(x => x.kind !== "d");
          const pick = (x, doc) => {
            const opts = targets.get(refKey(x.a, x.k, x.p));
            if (opts?.size === 1 && (!doc || owner(opts.values().next().value) === doc)) return opts.values().next().value;
            if (opts && doc) for (const o of opts) if (owner(o) === doc) return o;
            if (x.kind === "d" && hasSub && doc) {   // Điều chứa các khoản/điểm đã có link: link tới Điều
              const c = `${doc}/D${x.a}`;
              if (units.has(c)) return c;
            }
            return null;
          };
          // Chọn văn bản đích: khớp nhiều mục nhất; hòa thì ưu tiên văn bản gốc (không phải VBHN)
          const vote = new Map();
          for (const x of g) for (const o of targets.get(refKey(x.a, x.k, x.p)) || []) {
            const dv = owner(o), w = vote.get(dv) || new Set(); w.add(x); vote.set(dv, w);
          }
          const ranked = [...vote].sort((p, q) => q[1].size - p[1].size ||
            (docs.get(p[0])?.vai === "hop_nhat") - (docs.get(q[0])?.vai === "hop_nhat"));
          // 20/12/2026 (Codex + Antigravity): "khoản 1 Điều này", "khoản 3" (không nêu Điều) → chỉ chính văn bản
          let doc = !vote.size ? "" : g.own ? (vote.has(owner(code)) ? owner(code) : "") : ranked[0][0];
          if (doc) for (const x of g) x.t = pick(x, doc);
          // 22/12/2026: câu chữ nêu rõ văn bản khác với bảng liên kết ("khoản 2 Điều 19 của Luật …" mà bảng nối nhầm Nghị định cùng số Điều) → theo câu chữ
          const bcg = sau.vb === "THIS" && boiCanh(text, g[0].tok.s, code, self);
          const ro = !g.own && (bcg ? bcg.trich ? bcg.doc : owner(code) : sau.vb);
          if ((ro || !g.own && ro === null) && doc && (docs.get(ro)?.hop_nhat_cua || ro) !== (docs.get(doc)?.hop_nhat_cua || doc)) { doc = ""; for (const x of g) x.t = null; }
          if (g.some(x => !x.t)) docDanChieu(text, g, code, self, sau);
          if (!g.some(x => x.t)) continue;
          doc = doc || owner(g.find(x => x.t).t);
          const nP = g.filter(x => x.kind === "p").length, nK = g.filter(x => x.kind === "k").length;
          const d = g.find(x => x.kind === "d");
          // Một đường dẫn đơn (điểm c khoản 1 Điều 3 / khoản 4 Điều 23 / khoản 1 Điều này) → cả cụm một link
          if (nP <= 1 && nK <= 1 && hasSub && g[0].t && (!d || d.tok.s > g[0].tok.s)) {
            pieces.push({ s: g[0].tok.s, e: (d || g[g.length - 1]).tok.e, t: g[0].t });
            continue;
          }
          for (const x of g) {
            if (x.kind === "k" && !x.t && x.pts?.length === 1 && x.pts[0].t) continue;   // "điểm c khoản 2": gộp vào điểm
            if (x.kind === "k" && !x.t && x.pts?.length > 1 && units.has(`${doc}/D${x.a}/K${x.k}`)) x.t = `${doc}/D${x.a}/K${x.k}`;
            const e = x.kind === "p" && x.cl && !x.cl.t && x.cl.pts.length === 1 ? x.cl.tok.e : x.tok.e;
            if (x.t && !(x.self && (x.kind === "d" || x.kind === "k"))) pieces.push({ s: x.tok.s, e, t: x.t });
          }
        }
      }
      danPhuLuc(text, code, pieces);
      danMau(text, code, pieces);
      pieces.sort((x, y) => x.s - y.s);
      let end = 0;
      for (const pc of pieces) {
        if (pc.s < end) continue;
        hitText(container, text.slice(end, pc.s), code);
        const link = routeLink(pc.t, text.slice(pc.s, pc.e));
        link.className = incoming.has(code) && !inDialogText ? "reference hit " + tnMau(code) : "reference";
        if (incoming.has(code) && !inDialogText) link.dataset.code = code;
        // 18/12/2026: bấm dẫn chiếu → hiện nội dung nổi tại chỗ, không nhảy trang
        if (link.tagName === "A" && units.has(pc.t)) link.addEventListener("click", ev => {
          if (ev.ctrlKey || ev.metaKey || ev.shiftKey || ev.altKey) return;
          ev.preventDefault(); ev.stopPropagation();
          showRef(pc.t, link);
        });
        container.append(link);
        end = pc.e;
      }
      hitText(container, text.slice(end), code);
    }

    // 22/12/2026: các dòng "a | b | c" liền nhau -> bảng thật. Chỉ canh cột khi chắc chắn (cùng số ô, hoặc thiếu đúng ô STT / ô cuối);
    // bảng có ô gộp phức tạp thì giữ nguyên từng dòng để không đặt số nhầm cột.
    function hangBang(lines) {
      const R = lines.map(l => l.split("|").map(x => x.trim())), n = R[0].length;
      if (n < 2 || R.some(r => r.length > n)) return null;
      for (const r of R) {
        if (r.length === n) continue;
        const ngan = r[0].length <= 5 && !r[0].startsWith("-");
        if (ngan) while (r.length < n) r.push("");          // "2 | Đập, hồ chứa nước"
        else if (r.length === n - 1) r.unshift("");         // "- Cấp I | 50 | 2"
        else return null;
      }
      return R;
    }
    function noiDungVaBang(container, text, code) {
      if (!text || !text.includes(" | ")) return appendContent(container, text, code);
      const L = text.split("\n"), doan = [];
      for (const l of L) {
        const b = l.includes(" | "), cuoi = doan[doan.length - 1];
        if (cuoi && cuoi.b === b) cuoi.l.push(l); else doan.push({b, l: [l]});
      }
      doan.forEach((d, i) => {
        const R = d.b && d.l.length > 1 ? hangBang(d.l) : null;
        if (!R) { appendContent(container, d.l.join("\n") + (i < doan.length - 1 && !(doan[i + 1].b && doan[i + 1].l.length > 1 && hangBang(doan[i + 1].l)) ? "\n" : ""), code); return; }
        const khung = el("span", undefined, "bang-khung"), bang = el("table", undefined, "bang-vb");
        // tiêu đề nhiều tầng: hàng dưới trống ô đầu và có chữ ở cột mà các hàng trên bỏ trống (ô gộp ngang) -> cũng là tiêu đề
        const N = R[0].length, dau = el("thead"), than = el("tbody");
        let soDau = 1;
        if (R[0][0] && R[0].filter(Boolean).length > 1)
          while (soDau < 3 && R.length > soDau + 1 && !R[soDau][0] && R[soDau].some((x, c) => x && !R.slice(0, soDau).some(r => r[c]))) soDau++;
        const o_ = R.slice(0, soDau).map(() => Array(N).fill(0));          // ô tiêu đề đã bị ô khác phủ (số hiệu ô phủ)
        let so = 0;
        if (N > 5) bang.style.minWidth = N * 84 + "px";
        R.forEach((r, h) => {
          const tr = el("tr");
          // hàng chỉ có tên nhóm (kèm STT hoặc không) trong bảng từ 3 cột: trải ô chữ hết bề ngang
          const co = r.map((o, c) => o ? c : -1).filter(c => c >= 0), cc = co[co.length - 1];
          const nhom = N > 2 && h >= soDau && (co.length === 1 || co.length === 2 && co[0] === 0 && cc === 1 && r[0].length <= 8 && N > 4) && r[cc].length > 12;
          r.forEach((o, c) => {
            if (h < soDau ? o_[h][c] : nhom && c > cc) return;
            const td = el(h < soDau ? "th" : "td");
            if (h < soDau) {
              const tren = h ? o_[h - 1][c] : 0; let n = 1, k = 1; so++;
              if (o) while (c + n < N && !r[c + n] && !o_[h][c + n] && (h ? o_[h - 1][c + n] === tren : 1)
                && (soDau === 1 || R.slice(h + 1, soDau).some(x => x[c + n]))) n++;
              while (h + k < soDau && R[h + k].slice(c, c + n).every(x => !x)) k++;
              for (let i = h; i < h + k; i++) for (let j = c; j < c + n; j++) o_[i][j] = so;
              if (n > 1) td.colSpan = n;
              if (k > 1) td.rowSpan = k;
            } else if (nhom && c === cc) td.colSpan = N - c;
            else if (/^[≥≤<>\d][\d.,\s÷–%≥≤<>-]*$/.test(o)) td.className = "so";
            if (nhom && c === cc) { const g = el("span", undefined, "ten-nhom"); appendContent(g, o, code); td.append(g); }
            else appendContent(td, o, code);
            tr.append(td);
          });
          (h < soDau ? dau : than).append(tr);
        });
        bang.append(dau, than);
        if (R.length > 14) khung.classList.add("dai");      // bảng dài: cuộn trong khung, ghim hàng tiêu đề để khỏi nhầm cột
        khung.append(bang); container.append(khung);
      });
    }
    // 24/12/2026: mẫu biểu, phụ lục có tệp gốc → nút mở / tải; mẫu đã bị thông tư sau sửa → lưu ý ngay đầu mẫu
    function hopTep(unit, code) {
      const hop = el("div", undefined, "hop-tep");
      if (unit.luu_y) {
        const ly = el("div", undefined, "luu-y"), ul = el("ul");
        for (const t of unit.luu_y) { const li = el("li"); appendContent(li, t, code); ul.append(li); }
        ly.append(el("b", "Lưu ý khi dùng"), ul); hop.append(ly);
      }
      const nut = el("div", undefined, "nut-tep");
      for (const t of unit.tep || []) {
        const a = el("a", `${/pdf$/.test(t.tep) ? "📄" : /xlsx?$/.test(t.tep) ? "📊" : "📝"} ${t.nhan} (${t.kb >= 1024 ? (t.kb / 1024).toFixed(1).replace(".", ",") + " MB" : t.kb + " KB"})`);
        a.href = (location.protocol === "file:" ? "https://ngtiens2026-eng.github.io/tro-ly-phap-ly/" : "") + t.tep.split("/").map(encodeURIComponent).join("/");
        a.target = "_blank"; a.rel = "noopener";
        if (!/pdf$/.test(t.tep)) a.download = t.tep.split("/").pop();
        nut.append(a);
      }
      hop.append(nut);
      return hop;
    }
    function unitNode(code) {
      const unit = units.get(code), wrapper = el("section", undefined, "unit");
      if (["khoan", "diem"].includes(unit.cap)) wrapper.classList.add(unit.cap);
      const root = docs.has(code);
      const small = unit.cap === "diem" || unit.cap === "khoan";
      if (!root && !small) {
        const heading = el(["chuong", "muc", "phan", "tieu_muc"].includes(unit.cap) ? "h2" : "h3");
        hitText(heading, unitTitle(unit, code), code);
        if (["dieu", "chuong"].includes(unit.cap)) {
          const mm = el("button", "🧠 Sơ đồ", "mm-unit-btn");
          mm.type = "button";
          mm.title = "Sơ đồ tư duy " + unitTitle(unit, code);
          mm.addEventListener("click", ev => {
            ev.stopPropagation();
            try { mmOpen({ kind: unit.cap, code, docId: unit.id_vb }, mm); }
            catch (e) { mm.textContent = "Không dựng được"; }
          });
          heading.append(" ", mm);
          if (unit.cap === "dieu") {
            const da = daLuu(code), nut = el("button", da ? "★" : "⋯", "mm-unit-btn tn-dieu" + (da ? " tn-da" : ""));
            nut.type = "button"; nut.dataset.tnDieu = code;
            nut.title = "Lưu, ghi chú, chép kèm căn cứ"; nut.setAttribute("aria-label", nut.title + " " + unitTitle(unit, code));
            nut.addEventListener("click", ev => { ev.stopPropagation(); openView({ k: "dieu", v: code }, null); });
            heading.append(" ", nut);
          }
        }
        wrapper.append(heading);
      }
      if (unit.luu_y || unit.tep) wrapper.append(hopTep(unit, code));
      const paragraph = el("p");
      if (small) {
        const prefix = unit.so ? `${unit.so}${unit.cap === "diem" ? ")" : "."} ` : "";
        hitText(paragraph, prefix + (unit.tieu_de ? unit.tieu_de + " " : ""), code);
      }
      noiDungVaBang(paragraph, unit.noi_dung || "", code);
      const boEdge = (incoming.get(code) || []).filter(e => e.loai === "bai_bo");   /* 17/12/2026: bãi bỏ chưa tới ngày hiệu lực thì ghi "bị bãi bỏ từ …" */
      if (boEdge.length) {
        const sau = boEdge.every(e => e.hieu_luc_tu && e.hieu_luc_tu > today);
        hitText(paragraph, sau ? ` (bị bãi bỏ từ ${date(boEdge.map(e => e.hieu_luc_tu).sort()[0])})` : " (đã bị bãi bỏ)", code);
      }
      if (paragraph.hasChildNodes()) wrapper.append(paragraph);
      return wrapper;
    }

    function documentHead(doc) {
      const head = el("header", undefined, "page-head");
      const title = el("h1");
      hitText(title, doc.ten || docName(doc), doc.id);
      head.append(el("p", docName(doc), "number"), title);
      const dates = el("p", undefined, "meta");
      dates.append(validity(doc));
      if (doc.ngay_ban_hanh) dates.append(` · Ban hành ngày ${date(doc.ngay_ban_hanh)}`);
      head.append(dates);
      const boVb = (incoming.get(doc.id) || []).filter(e => e.loai === "bai_bo");
      if (boVb.length) head.append(el("p", boVb.every(e => e.hieu_luc_tu && e.hieu_luc_tu > today)
        ? `(bị bãi bỏ từ ${date(boVb.map(e => e.hieu_luc_tu).sort()[0])})` : "(đã bị bãi bỏ)", "expired"));
      for (const other of documents) {
        if (other.hop_nhat_cua !== doc.id) continue;
        const line = el("p", undefined, "meta");
        line.append(routeLink(other.id, `Xem văn bản hợp nhất · ${other.so_hieu}`));
        head.append(line);
      }
      if (doc.hop_nhat_cua) {
        const line = el("p", undefined, "meta");
        line.append("Văn bản gốc: ", routeLink(doc.hop_nhat_cua));
        head.append(line);
      }
      const theoNguon = new Map();      // mỗi văn bản sửa đổi một dòng, gộp các kiểu tác động
      for (const edge of changes.get(doc.id) || []) {
        const id = vbNguon(edge.nguon_ma), type = edge.loai === "thay_the_van_ban" ? "Thay thế bởi" : groups.get(edge.loai);
        if (!theoNguon.has(id)) theoNguon.set(id, new Set());
        theoNguon.get(id).add(type);
      }
      for (const [id, kieu] of theoNguon) {
        const line = el("p", undefined, "meta");
        line.append([...kieu].map((t, i) => i ? t[0].toLowerCase() + t.slice(1) : t).join("; ") + " · ", routeLink(id));
        head.append(line);
      }
      if (doc.ghi_chu) {
        const chu = details("Nguồn chữ, phạm vi nạp", /[Cc]hỉ nạp|[Cc]hỉ phần thân/.test(doc.ghi_chu));
        chu.classList.add("vb-ghi-chu");
        chu.append(el("p", doc.ghi_chu, "meta"));
        head.append(chu);
      }
      if (doc.hieu_luc_ghi_chu) head.append(el("p", doc.hieu_luc_ghi_chu, "meta"));
      head.append(vmDauVanBan(doc), thanhCongCu(doc), mmRequestBox(doc));
      return head;
    }

    function jump(node) {
      node.scrollIntoView({block: "start", behavior: "instant"});
      node.tabIndex = -1;
      node.focus({preventScroll: true});
      node.classList.remove("flash");
      void node.offsetWidth;
      node.classList.add("flash");
      clearTimeout(node.flashTimer);
      node.flashTimer = setTimeout(() => node.classList.remove("flash"), 2000);
    }
    function tryJump(done = false) {
      if (!mounted || !pendingJump) return;
      const node = mounted.nodes.get(pendingJump);
      if (!node) return;
      // Attendre que le texte sous la cible permette de la placer sous la barre.
      const room = document.documentElement.scrollHeight - (scrollY + node.getBoundingClientRect().top);
      if (!done && room < innerHeight) return;
      const code = pendingJump;
      pendingJump = "";
      jump(node);
      if (doanTim?.code === code) toiDoan(node, doanTim.d);
      doanTim = null;
    }
    // 23/12/2026: bấm kết quả tìm trong phụ lục → cuộn tới đúng đoạn và tô nền đoạn đó
    let doanTim = null;
    function toiDoan(node, d) {
      const chu = x => x.toLowerCase().normalize("NFC").replace(/[^\p{L}\p{N}]+/gu, "");
      const w = document.createTreeWalker(node, NodeFilter.SHOW_TEXT), vt = [];
      let day = "";
      while (w.nextNode()) {
        const n = w.currentNode;
        for (let i = 0; i < n.data.length; i++) { const c = chu(n.data[i]); if (c) { day += c; for (let k = 0; k < c.length; k++) vt.push([n, i]); } }
      }
      const khoa = chu(boCT(d));
      let i = -1, dai = 0;
      for (const L of [khoa.length, 60, 30, 16]) if (L <= khoa.length && (i = day.indexOf(khoa.slice(0, L))) >= 0) { dai = L; break; }
      if (i < 0) return;
      const rg = document.createRange(), cuoi = vt[i + dai - 1];
      rg.setStart(...vt[i]);
      rg.setEnd(cuoi[0], cuoi[1] + 1);
      window.scrollTo(0, scrollY + rg.getBoundingClientRect().top - innerHeight * .3);
      if (window.Highlight && CSS.highlights) CSS.highlights.set("doan-tim", new Highlight(rg));
    }
    function mountDocument(doc) {
      const token = generation;
      const head = documentHead(doc), missing = el("p", undefined, "note");
      missing.hidden = true;
      const content = el("article"), list = orderedUnits(doc.id);
      page.replaceChildren(head, missing, content);
      mounted = {id: doc.id, missing, nodes: new Map(), done: false};
      if (!list.length) content.append(el("p", "Chưa có nội dung toàn văn trong dữ liệu.", "muted"));
      let at = 0;
      function batch() {
        if (generation !== token) return;
        const fragment = document.createDocumentFragment(), start = performance.now();
        let count = 0;
        while (at < list.length && count < 70 && performance.now() - start < 9) {
          const code = list[at++], node = unitNode(code);
          mounted.nodes.set(code, node);
          if (node.hasChildNodes()) fragment.append(node);
          count++;
        }
        content.append(fragment);
        mounted.done = at === list.length;
        tryJump(mounted.done);
        if (!mounted.done) requestAnimationFrame(batch);
        else lucRanh(() => mmNapTT([doc.id])?.catch(() => {}));      // tải sẵn tóm tắt để bấm sơ đồ là có ngay
      }
      requestAnimationFrame(batch);
    }

    function setDrawer(open) {
      document.body.classList.toggle("drawer", open);
      $("menu").setAttribute("aria-expanded", String(open));
    }
    function hideResults() {
      clearTimeout(searchTimer);
      results.hidden = true;
    }
    function getHash() {
      const raw = location.hash.slice(1);
      try { return decodeURIComponent(raw); } catch { return raw; }
    }
    function route() {
      const code = getHash(), id = code ? owner(code) : "";
      setDrawer(false);
      hideResults();
      if (dialog.open) dialog.close();
      activeCode = code;
      activeDoc = docs.has(id) ? id : "";
      pendingJump = "";
      if (!mounted || mounted.id !== activeDoc || !activeDoc) {
        generation++;
        mounted = null;
        page.replaceChildren();
        if (!code) homePage();
        else if (activeDoc) mountDocument(docs.get(activeDoc));
        else page.append(el("h1", "Không tìm thấy văn bản"), el("p", `Mã yêu cầu: ${code}`, "note"));
        window.scrollTo(0, 0);
      }
      document.title = activeDoc ? `${docName(docs.get(activeDoc))} | Trợ lý pháp lý` : "Trợ lý pháp lý";
      renderTree();
      renderQuestions();
      if (!mounted) return;
      mounted.missing.hidden = true;
      if (code === activeDoc) {
        window.scrollTo(0, 0);
      } else if (!units.has(code)) {
        mounted.missing.textContent = `Chưa có nội dung của ${code} trong dữ liệu.`;
        mounted.missing.hidden = false;
        window.scrollTo(0, 0);
      } else {
        pendingJump = code;
        tryJump(mounted.done);
      }
    }

    /* Chữ thường không dấu, giữa các từ đúng một dấu cách. 31/12/2026: tra bảng từng ký tự thay cho normalize + 4 lần thay thế (nhanh gấp 8 trên cả kho, kết quả y hệt). */
    const sylBang = new Uint8Array(65536).fill(255), sylGiai = new TextDecoder("latin1");      // 255 = chưa tra, 0 = dấu rời (bỏ), 32 = ngắt từ
    let sylDem = new Uint8Array(65536);
    function sylKy(c) {
      const b = sylBang[c];
      return b !== 255 ? b : sylBang[c] = c >= 0x300 && c <= 0x36f ? 0 : (fold(String.fromCharCode(c)).replace(/[^a-z0-9]+/g, "") || " ").charCodeAt(0);
    }
    function syl(value) {
      const s = String(value ?? "");
      if (sylDem.length < s.length + 2) sylDem = new Uint8Array(s.length * 2);
      let n = 1, ngat = true;
      sylDem[0] = 32;
      for (let i = 0; i < s.length; i++) {
        const b = sylKy(s.charCodeAt(i));
        if (b === 32) { if (!ngat) { sylDem[n++] = 32; ngat = true; } }
        else if (b) { sylDem[n++] = b; ngat = false; }
      }
      if (!ngat || n === 1) sylDem[n++] = 32;
      return sylGiai.decode(sylDem.subarray(0, n));
    }
    const docSearch = documents.map(doc => ({
      doc, text: syl([doc.id, doc.loai, doc.so_hieu, doc.ten].join(" "))
    }));
    const unitSearch = new Map();
    function searchText(code, unit) {
      if (!unitSearch.has(code)) unitSearch.set(code, fold([code, unit.tieu_de, boCT(unit.noi_dung)].join(" ")));
      return unitSearch.get(code);
    }
    /* Tìm theo âm tiết + xếp hạng: khớp nguyên âm tiết, bỏ từ đệm, tính tiêu đề Điều chứa khoản,
       ưu tiên cụm liền nhau, văn bản đang hiệu lực, bản hợp nhất. */
    const STOP = new Set("của về và các được thế nào như là gì có không những một này đó khi thì với cho tại trong hay bị phải cần bao nhiêu ra sao".split(" "));   /* so khi còn dấu: "thì" ≠ "thi công" */
    let rankIx = null;
    /* 31/12/2026: chỉ mục theo TỪ. Mỗi từ không dấu là một số (nút trên cây chữ cái: 36 nhánh a-z0-9), cả kho là một dãy số, mỗi đoạn giữ khúc [b, e) của mình,
       tiêu đề là [b, he), tiêu đề Điều chứa nó là [ab, ae). Tìm = quét dãy số một lượt, không dò lại hàng chục triệu chữ mỗi lần gõ. */
    let cayCon = new Int32Array(36 << 16), soNut = 0, tuDay = new Int32Array(1 << 20), soTu = 0;
    const cayKy = b => b < 58 ? b - 22 : b - 97;      // "0".."9" -> 26..35, "a".."z" -> 0..25
    function ghiTu(value) {      // thêm các từ của một chuỗi vào cuối dãy; ngắt từ y như syl()
      const s = String(value ?? "");
      if (tuDay.length < soTu + s.length + 1) { const moi = new Int32Array(Math.max(tuDay.length * 2, soTu + s.length + 1)); moi.set(tuDay); tuDay = moi; }
      let nut = 0;
      for (let i = 0; i < s.length; i++) {
        const b = sylKy(s.charCodeAt(i));
        if (b === 32) { if (nut) { tuDay[soTu++] = nut; nut = 0; } }
        else if (b) {
          const k = nut * 36 + cayKy(b);
          if (!(nut = cayCon[k])) {
            if ((soNut + 2) * 36 > cayCon.length) { const moi = new Int32Array(cayCon.length * 2); moi.set(cayCon); cayCon = moi; }
            nut = cayCon[k] = ++soNut;
          }
        }
      }
      if (nut) tuDay[soTu++] = nut;
    }
    function nutTu(w) {      // số của một từ, 0 = kho không có
      let nut = 0;
      for (let i = 0; i < w.length; i++) if (!(nut = cayCon[nut * 36 + cayKy(w.charCodeAt(i))])) return 0;
      return nut;
    }
    /* Dựng từng đoạn ngắn lúc trang rảnh; gõ tìm sớm hơn thì dựng nốt ngay. */
    let rankDang = null;
    function buildRankIx() {
      rankDang ||= rankTung();
      while (!rankDang.next().done);
      if (!rankIx) { rankDang = rankTung(); while (!rankDang.next().done); }      // lượt dựng trước hỏng giữa chừng (thiếu bộ nhớ): dựng lại từ đầu, khỏi chết ô tìm
    }
    function* rankTung() {
      const today = new Date(Date.now() + 7 * 36e5).toISOString().slice(0, 10), docs = new Map(documents.map(d => [d.id, d]));
      const hasVbhn = new Set(documents.filter(d => d.hop_nhat_cua).map(d => d.hop_nhat_cua)), rankMoi = [], tieuDe = new Map();
      soTu = 0;
      let dem = 0;
      for (const [code, unit] of units) {
        if (!(++dem % 100)) yield;
        if (!["dieu", "khoan", "diem", "toan_van", "phu_luc"].includes(unit.cap)) continue;
        let art = unit, guard = 0;
        while (art && art.cap !== "dieu" && art.cha && guard++ < 6) art = units.get(art.cha);
        const doc = docs.get(unit.id_vb) || {};
        let adj = 0;
        if (doc.het_hieu_luc && doc.het_hieu_luc <= today) adj -= 15;
        if (doc.hieu_luc && doc.hieu_luc > today) adj -= 5;
        if (hasVbhn.has(doc.id)) adj -= 4;
        if (doc.vai === "sua_doi") adj -= 3;
        /* 20/12/2026: Điều/khoản đã bị bãi bỏ (ban_hien_hanh "(được bãi bỏ)") xếp xuống dưới */
        for (let x = unit, g = 0; x && g < 6; x = units.get(x.cha), g++)
          if (/^\((?:được |đã )?bãi bỏ|không còn nội dung/i.test(x.ban_hien_hanh || "")) { adj -= 12; break; }
        /* 23/12/2026: phụ lục dài hàng trăm đoạn → chấm điểm từng đoạn, kết quả mở đúng đoạn */
        if (unit.cap === "phu_luc") {
          const ab = soTu;
          ghiTu(unitTitle(unit, code));
          const ae = soTu;
          if (unit.tep) {
            const d = `Mẫu: ${unit.nhan || ""}. ${unit.tieu_de || ""}`, b = soTu;
            ghiTu(d.replace("E-HSMT", "E-HSMT hồ sơ mời thầu").replace("E-HSDT", "E-HSDT hồ sơ dự thầu"));
            rankMoi.push({code, d, b, he: soTu, e: soTu, ab: 0, ae: 0, adj: 0, n: 0, m: true, ten: true});
          }
          for (const d of (unit.noi_dung || "").split("\n")) if (d.length > 11) {
            const b = soTu;
            ghiTu(boCT(d));
            rankMoi.push({code, d, b, he: b, e: soTu, ab, ae, adj: adj - 1, n: 0, m: code.includes("/PLM"), ten: false});
          }
          continue;
        }
        adj += {dieu: 2, khoan: 2, diem: 1, toan_van: 0}[unit.cap];
        const khuc = u => {      // ghi tiêu đề của một đơn vị một lần, các khoản, điểm bên trong dùng chung
          if (!tieuDe.has(u)) { const b = soTu; ghiTu(u.tieu_de); tieuDe.set(u, [b, soTu]); }
          return tieuDe.get(u);
        };
        const [ab, ae] = art && art !== unit ? khuc(art) : [0, 0], b = soTu;
        ghiTu(unit.tieu_de);
        const he = soTu;
        ghiTu(boCT(unit.noi_dung));
        if (unit.cap === "dieu") tieuDe.set(unit, [b, he]);
        rankMoi.push({code, d: undefined, b, he, e: soTu, ab, ae, adj, n: (unit.noi_dung || "").length, m: false, ten: false});
      }
      rankIx = rankMoi;
    }
    function rankUnits(raw) {
      if (!rankIx) buildRankIx();
      const goc = String(raw).toLowerCase().normalize("NFC").split(/[^\p{L}\p{N}]+/u).filter(Boolean);
      const keep = goc.filter(w => !STOP.has(w));
      let words = (keep.length ? keep : goc).map(w => fold(w).replace(/[^a-z0-9]+/g, "")).filter(Boolean);
      const need = words.length <= 2 ? words.length : Math.ceil(words.length * 0.75);
      const out = [], so = words.map(nutTu), nTu = words.length, dem = new Array(nTu).fill(0), lop = [];
      /* mỗi 32 từ hỏi là một lớp: mỗi từ một bit, quét dãy số một lượt là biết đoạn nào có từ nào (ở chính nó, ở tiêu đề Điều chứa nó) */
      for (let k = 0; k < nTu; k += 32) {
        const bit = new Int32Array(soNut + 1), cua = new Int32Array(rankIx.length), cha = new Int32Array(rankIx.length);
        for (let i = k; i < Math.min(k + 32, nTu); i++) {
          const ngan = [so[i]];
          while (ngan.length) {
            const nut = ngan.pop();
            if (!nut) continue;
            bit[nut] |= 1 << i - k;
            if (i === nTu - 1) for (let c = 0; c < 36; c++) ngan.push(cayCon[nut * 36 + c]);      /* từ cuối: cho gõ dở */
          }
        }
        let abCu = -1, aeCu = -1, aCu = 0;
        for (let x = 0; x < rankIx.length; x++) {
          const r = rankIx[x];
          let m = 0;
          for (let j = r.b; j < r.e; j++) m |= bit[tuDay[j]];
          if (r.ab !== abCu || r.ae !== aeCu) { abCu = r.ab; aeCu = r.ae; aCu = 0; for (let j = r.ab; j < r.ae; j++) aCu |= bit[tuDay[j]]; }
          cua[x] = m; cha[x] = aCu;
          for (; m; m &= m - 1) dem[k + 31 - Math.clz32(m & -m)]++;
        }
        lop.push([cua, cha]);
      }
      /* trọng số từ hiếm (phạt, lấn chiếm) cao hơn từ phổ biến (công trình, xây dựng) */
      const wt = dem.map(df => 1 + Math.log((rankIx.length + 1) / (df + 1)));
      const wAvg = wt.reduce((x, y) => x + y, 0) / (wt.length || 1);
      const timMau = words.some(w => fold(w) === "mau");
      const coDay = (b, e, tu, n) => {      // khúc [b, e) có n từ liền nhau so[tu], so[tu + 1]…
        for (let j = b; j <= e - n; j++) { let i = 0; while (i < n && so[tu + i] && tuDay[j + i] === so[tu + i]) i++; if (i === n) return true; }
        return false;
      };
      for (let x = 0; x < rankIx.length; x++) {
        const r = rankIx[x];
        let hit = 0, own = 0, base = 0;
        for (let i = 0; i < nTu; i++) {
          const [cua, cha] = lop[i >> 5];
          if (cua[x] >> (i & 31) & 1) { hit++; own++; base += 10 * wt[i] / wAvg; }
          else if (cha[x] >> (i & 31) & 1) { hit++; base += 7 * wt[i] / wAvg; }
        }
        if (hit < need || !own) continue;
        let s = base + r.adj - Math.floor(Math.min(r.n, 4000) / 1000) * 0.5 - (r.m && !timMau ? 12 : 0) + (r.ten && timMau ? 14 : 0);      // mẫu biểu chỉ lên đầu khi hỏi "mẫu"
        for (let i = 1; i < nTu; i++) s += coDay(r.b, r.e, i - 1, 2) ? 6 : coDay(r.ab, r.ae, i - 1, 2) ? 3 : 0;
        if (nTu > 1 && coDay(r.b, r.e, 0, nTu)) s += 30;
        if (nTu > 1 && coDay(r.b, r.he, 0, nTu)) s += 20;
        for (let i = 0; i < nTu; i++) if (coDay(r.b, r.he, i, 1)) s += 2;
        out.push([r.code, s, r.d]);
      }
      out.sort((x, y) => y[1] - x[1]);
      /* 23/12/2026: chấm lại nhóm đầu bảng theo chữ CÓ DẤU — "giá" không được khớp "quốc gia"; thưởng cụm liền nhau,
         cụm nằm ở tiêu đề, cụm lặp nhiều lần; đoạn dài mà chỉ nhặt được chữ rời thì trừ */
      const goi = keep.length ? keep : goc, coDau = goi.some(w => fold(w) !== w), tron = coDau ? chuCum : syl;
      const tuD = goi.map(w => tron(w).trim()), cum = " " + tuD.join(" "), cuoi = tuD.length - 1;
      const co1 = (t, i) => t.includes(i === cuoi ? " " + tuD[i] : ` ${tuD[i]} `);
      for (const o of out.slice(0, 1500)) {
        const u = units.get(o[0]);
        const t = o[2] ? tron(boCT(o[2])) : coDau ? chuCumCua(o[0]) : syl((u.tieu_de || "") + " " + boCT(u.noi_dung || ""));
        let td = o[2] ? unitTitle(u, o[0]) : "";
        for (let x = o[2] ? null : u, g = 0; x && g < 6; x = units.get(x.cha), g++) if (x.cap === "dieu") { td = x.tieu_de; break; }
        td = tron(td);
        if (coDau) for (let i = 0; i <= cuoi; i++) if (!co1(t, i) && !co1(td, i)) o[1] -= 14 * (wt[i] || 1) / wAvg;
        if (cuoi < 1) continue;
        let day = 1, nay = 1, thieu = 0;
        for (let i = 1; i <= cuoi; i++) {
          if (t.includes(` ${tuD[i - 1]} ${tuD[i]}` + (i === cuoi ? "" : " "))) day = Math.max(day, ++nay); else { nay = 1; thieu++; }
        }
        o[1] += 5 * (day - 1) - 4 * thieu;
        if (td.includes(cum)) o[1] += 14;
        const lan = t.split(cum).length - 1;
        if (lan > 1) o[1] += 3 * Math.min(lan - 1, 4);
        if (!lan) o[1] -= Math.min(t.length, 6000) / 500;
      }
      out.sort((x, y) => y[1] - x[1]);
      const co = new Set();                          /* mỗi phụ lục giữ đoạn điểm cao nhất */
      return out.filter(o => !o[2] || !co.has(o[0]) && co.add(o[0]));
    }
    const lucRanh = window.requestIdleCallback ? f => requestIdleCallback(f) : f => setTimeout(() => { const t = performance.now(); f({ timeRemaining: () => 10 - (performance.now() - t) }); }, 30);
    function dungRanh(h) {      /* dựng sẵn chỉ mục cho lần tìm đầu; đổi ngày (cong_cu.js) thì gọi lại */
      if (rankIx) return;
      rankDang ||= rankTung();
      do if (rankDang.next().done) return; while (h.timeRemaining() > 4);
      lucRanh(dungRanh);
    }
    setTimeout(() => lucRanh(dungRanh), 800);
    /* ---- văn bản cũ → văn bản đang áp dụng ---- */
    function timVbCu(raw) {   // nhận 15/2021, 037/2025/QĐ-UBND, 2594/QĐ-UBND; số 0 đứng đầu có hay không đều được
      const gon = t => fold(t).replace(/\s*\/\s*/g, "/").replace(/(^|[^\d\/])0+(?=\d)/g, "$1"), q = gon(raw), ra = [];
      const tim = dau => { for (const x of [...vanBanCu.toan_bo, ...vanBanCu.mot_phan]) if (gon(x.so).startsWith(dau) && !ra.includes(x)) ra.push(x); };
      for (const m of q.matchAll(/(?:^|[^\d\/])(\d{1,4}\/\d{4})(\/[a-z][a-z0-9-]*)?/g)) tim(m[1] + (m[2] || "/"));
      for (const m of q.matchAll(/(?:^|[^\d\/])(\d{1,4}\/[a-z]{2}-[a-z]+)/g)) tim(m[1]);
      return ra;
    }
    function vbThay(x) {   // đi tiếp nếu văn bản thay cũng đã hết hiệu lực
      let ma = x.boi;
      for (let i = 0; i < 4; i++) {
        const d = docs.get(owner(ma));
        if (!d || !expired(d)) break;
        const so = [d.so_hieu, docs.get(d.hop_nhat_cua)?.so_hieu];
        const y = vanBanCu.toan_bo.find(z => so.includes(z.so));
        if (!y || y.boi === ma) break;
        ma = y.boi;
      }
      return ma;
    }
    function theVbCu(x, trongKhung) {
      const the = el("section", null, "tn-hop vb-cu"), lk = (ma, chu) => trongKhung ? inPlace(routeLink(ma, chu), ma) : routeLink(ma, chu);
      const dau = el("p", null, "vb-cu-ten"), noi = (nhan, ...o) => { const p = el("p"); p.append(el("b", nhan + " "), ...o); the.append(p); };
      dau.append(el("b", `${x.loai} ${x.so}`), " ");
      the.append(dau);
      if (x.phan) {
        dau.append(el("span", "Hết hiệu lực một phần", "tn-nhan tn-sap"));
        noi("Phần đã bỏ ghi tại:", ...x.phan.flatMap((p, i) => [i ? "; " : "", lk(p.boi, refName(p.boi))]), ".");
        the.append(el("p", "Các phần khác của văn bản này phải tra riêng, trang chưa có nguyên văn.", "tn-mo"));
        return the;
      }
      const roi = x.het <= today, ma = vbThay(x), d = docs.get(owner(ma));
      dau.append(el("span", (roi ? "Hết hiệu lực từ " : "Sẽ hết hiệu lực từ ") + date(x.het), "tn-nhan " + (roi ? "tn-het" : "tn-sap")));
      if (x.ten) the.append(el("p", x.ten));
      if (!d) return the;
      noi(roi ? "Nay áp dụng:" : "Văn bản thay:", routeLink(d.id, docName(d)), " — " + d.ten + ".");
      if (x.qua) noi("Căn cứ:", `${x.cc} ${vanBanCu.toan_bo.find(z => z.so === x.qua)?.loai || "Văn bản"} ${x.qua}, văn bản này sau đó lại bị thay theo `, lk(x.boi, refName(x.boi)), ".");
      else noi("Căn cứ:", lk(x.boi, refName(x.boi)), ".");
      if (ma !== x.boi) noi("Tiếp đó bị thay theo:", lk(ma, refName(ma)), ".");
      if (x.tru) noi("Ngoại lệ:", x.tru.replace(/(?:của )?(?:Luật|Nghị định|Thông tư) này/g, "của " + docName(docs.get(owner(x.boi)))) + ".");
      return the;
    }
    function vanBanCuView(tu) {
      tnKhung("Văn bản cũ → văn bản đang áp dụng", khung => {
        const nhan = el("label", "Gõ số hiệu hoặc tên văn bản cũ", "tn-truong"), tim = el("input"), so = el("p", null, "tn-mo"), ketQua = el("div", null, "tn-ket-qua");
        tim.type = "search"; tim.placeholder = "Ví dụ: 15/2021, quản lý chi phí"; tim.value = String(tu ?? "");
        nhan.append(tim); so.setAttribute("role", "status");
        khung.append(nhan, so, ketQua);
        const nam = x => x.het || "";
        const tatCa = [...vanBanCu.toan_bo].sort((a, b) => nam(b).localeCompare(nam(a)) || a.so.localeCompare(b.so)).concat(vanBanCu.mot_phan);
        const chu = new Map(tatCa.map(x => [x, fold([x.loai, x.so, x.ten, x.boi && docs.get(owner(x.boi))?.ten].join(" "))]));
        const loc = () => {
          if (curView?.k === "cu") curView.v = tim.value;   // bấm Quay lại vẫn giữ chữ đang tìm
          const q = fold(tim.value).split(" ").filter(Boolean), ds = tatCa.filter(x => q.every(w => chu.get(x).includes(w)));
          so.textContent = ds.length ? `${ds.length} văn bản` : "Không có trong bảng. Bảng chỉ gồm văn bản mà điều khoản thi hành trong kho có nhắc tới.";
          ketQua.replaceChildren(...ds.slice(0, 40).map(x => theVbCu(x, true)));
          if (ds.length > 40) ketQua.append(el("p", "Đang hiện 40 văn bản mới hết hiệu lực gần đây nhất. Gõ thêm để thu hẹp.", "tn-mo"));
        };
        let hen;
        tim.addEventListener("input", () => { clearTimeout(hen); hen = setTimeout(() => { if (khung.isConnected) loc(); }, 120); });
        loc();
      });
    }
    function docMatches(doc, term) {
      const number = String(doc.so_hieu || "").split("/")[0];
      if (/^\d+$/.test(term)) return number === term;
      return fold(doc.so_hieu).includes(term) || fold(doc.id).includes(term) ||
        fold(doc.ten).includes(term) || fold(doc.loai).includes(term);
    }
    /* 23/12/2026: tìm đúng cụm từ trong ngoặc kép; lọc theo loại văn bản và tình trạng */
    const locTim = { loai: "", tt: "" };
    function hopLoc(doc) {
      if (!doc) return false;
      if (locTim.loai && typeOf(doc) !== locTim.loai) return false;
      if (locTim.tt === "dang") return !expired(doc) && !(doc.hieu_luc && doc.hieu_luc > today);
      if (locTim.tt === "sap") return !!doc.hieu_luc && doc.hieu_luc > today;
      return true;
    }
    function thanhLoc() {
      const bar = el("div", undefined, "tn-loc");
      const chon = (nhan, khoa, ds) => {
        const s = el("select"); s.setAttribute("aria-label", nhan);
        for (const [v, t] of ds) { const o = el("option", t); o.value = v; s.append(o); }
        s.value = locTim[khoa];
        s.addEventListener("change", () => { locTim[khoa] = s.value; searchNow(); results.querySelectorAll("select")[khoa === "loai" ? 0 : 1]?.focus(); });
        return s;
      };
      bar.append(chon("Loại văn bản", "loai", [["", "Mọi loại văn bản"], ...types.map(t => [t, t])]),
        chon("Tình trạng", "tt", [["", "Mọi tình trạng"], ["dang", "Đang hiệu lực"], ["sap", "Chưa hiệu lực"]]));
      return bar;
    }
    /* Chữ thường CÓ dấu, giữa các từ đúng một dấu cách; số giữ dấu phân cách và %: 0,5% khác 0,5 m3. 31/12/2026: tra bảng từng ký tự, kết quả như bản dùng biểu thức. */
    const cumBang = new Uint8Array(65536), cumGiai = new TextDecoder("utf-16le");      // 1 = chữ, số; 2 = ngắt từ
    let cumDem = new Uint16Array(65536);
    function chuCum(value) {
      const s = String(value || "").toLocaleLowerCase("vi").normalize("NFC");
      if (/[\ud800-\udfff]/.test(s)) return " " + s.replace(/(\d)([.,])(?=\d)/g, (m, so, dau) => so + (dau === "," ? "¬" : "¦")).replace(/%/g, " % ").replace(/[^\p{L}\p{N}¬¦%]+/gu, " ").trim() + " ";
      if (cumDem.length < s.length * 3 + 2) cumDem = new Uint16Array(s.length * 4);
      const so = c => c >= 48 && c <= 57;
      let n = 1, ngat = true;
      cumDem[0] = 32;
      for (let i = 0; i < s.length; i++) {
        let c = s.charCodeAt(i);
        if (c === 37) { if (!ngat) cumDem[n++] = 32; cumDem[n++] = 37; cumDem[n++] = 32; ngat = true; continue; }
        if ((c === 44 || c === 46) && so(s.charCodeAt(i - 1)) && so(s.charCodeAt(i + 1))) c = c === 44 ? 172 : 166;
        const b = cumBang[c] ||= /[\p{L}\p{N}¬¦]/u.test(String.fromCharCode(c)) ? 1 : 2;
        if (b === 1) { cumDem[n++] = c; ngat = false; } else if (!ngat) { cumDem[n++] = 32; ngat = true; }
      }
      if (!ngat || n === 1) cumDem[n++] = 32;
      return cumGiai.decode(cumDem.subarray(0, n));
    }
    const khoCum = new Map();   // chữ đã chuẩn hoá của từng đơn vị: gõ tiếp không phải tính lại
    const chuCumCua = code => {
      let t = khoCum.get(code);
      if (t === undefined) { const u = units.get(code); khoCum.set(code, t = chuCum((u.tieu_de || "") + " " + boCT(u.noi_dung || ""))); }
      return t;
    };
    function timCum(cums, ngoai) {   // ngoai: phần gõ ngoài ngoặc kép, dùng để thu hẹp (vd Điều 37, tên văn bản)
      const ra = [], cs = cums.map(chuCum).filter(c => c.trim());
      if (!cs.length) return ra;
      const dieu = /(?:^|\s)dieu\s+(\d+[a-z]*)/.exec(fold(ngoai)), khoan = /(?:^|\s)khoan\s+(\d+[a-z]*)/.exec(fold(ngoai));
      const tu = fold(ngoai).replace(/(^|\s)(dieu|khoan)\s+\d+[a-z]*/g, " ").split(/[^a-z0-9]+/).filter(Boolean), hopVb = new Map();
      const dungVb = doc => {
        if (!hopVb.has(doc.id)) { const h = " " + fold([doc.loai, doc.so_hieu, doc.ten].join(" ")).replace(/[^a-z0-9]+/g, " ") + " "; hopVb.set(doc.id, tu.every(w => h.includes(" " + w + " "))); }
        return hopVb.get(doc.id);
      };
      for (const [code, unit] of units) {
        if (!["dieu", "khoan", "diem", "toan_van", "phu_luc"].includes(unit.cap) || !hopLoc(docs.get(unit.id_vb))) continue;
        if (dieu && !fold(code + "/").includes("/d" + dieu[1] + "/") || khoan && !fold(code + "/").includes("/k" + khoan[1] + "/") || !dungVb(docs.get(unit.id_vb))) continue;
        const t = chuCumCua(code);
        if (cs.every(c => t.includes(c))) ra.push(code);
      }
      const daHopNhat = new Set(documents.map(x => x.hop_nhat_cua).filter(Boolean));
      const diem = c => { const d = docs.get(units.get(c).id_vb) || {}; return (expired(d) ? 4 : 0) + (d.hieu_luc > today ? 2 : 0) + (daHopNhat.has(d.id) ? 1 : 0); };
      return ra.map((c, i) => [c, diem(c), i]).sort((a, b) => a[1] - b[1] || a[2] - b[2]).map(x => x[0]);
    }
    function searchNow() {
      const raw = input.value.trim(), query = fold(raw);
      results.replaceChildren();
      if (!query) { hideResults(); return; }
      const found = new Map(), doanCua = new Map();
      const cums = [...raw.matchAll(/["“”]([^"“”]*)["“”]/g)].map(m => m[1]).filter(c => chuCum(c).trim());
      const ngoaiCum = raw.replace(/["“”][^"“”]*["“”]?/g, " ").trim();
      let soCum = 0;
      const articleRE = /(?:^|\s)(?:dieu|d)\s*(\d+[a-z]?)(?=\s|$)/;
      const clauseRE = /(?:^|\s)(?:khoan|k)\s*(\d+[a-z]?)(?=\s|$)/;
      const article = query.match(articleRE)?.[1], clause = query.match(clauseRE)?.[1];
      if (cums.length) {
        const mauCum = new RegExp(chuCum(cums[0]).trim().split(" ").join("[^\\p{L}\\p{N}%]*").replace(/¬/g, ",").replace(/¦/g, "[.]"), "iu");
        const trung = timCum(cums, ngoaiCum);
        soCum = trung.length;
        for (const code of trung.slice(0, 40)) {
          const unit = units.get(code), t = (unit.tieu_de ? unit.tieu_de + ". " : "") + boCT(unit.noi_dung || ""), i = Math.max(0, t.normalize("NFC").search(mauCum));
          found.set(code, `${refName(code)} — ${i > 30 ? "…" : ""}${t.slice(i > 30 ? i - 30 : 0, i + 90).replace(/\n/g, " ")}…`);
        }
      } else if (article || clause) {
        let rest = query.replace(articleRE, " ").replace(clauseRE, " ").trim();
        const kind = rest.match(/(?:^|\s)(nghi dinh|nd|thong tu|tt|luat|vbhn|qd|cv)\s*(?=\d|\s|$)/);
        const type = {nd: "Nghị định", "nghi dinh": "Nghị định", tt: "Thông tư", "thong tu": "Thông tư",
          luat: "Luật", vbhn: "Văn bản hợp nhất", qd: "Quyết định", cv: "Công văn"}[kind?.[1]];
        if (kind) rest = rest.replace(kind[0], " ").trim();
        const terms = rest.split(/\s+/).filter(Boolean);
        for (const doc of documents) {
          if (type && doc.loai !== type && !(type === "Luật" && doc.loai === "Bộ luật") || !hopLoc(doc)) continue;
          if (!terms.every(term => docMatches(doc, term))) continue;
          for (const code of byDoc.get(doc.id) || []) {
            const unit = units.get(code), bits = referenceParts(code);
            if (!bits || unit.cap !== (clause ? "khoan" : "dieu")) continue;
            if (article && fold(bits.article) !== article) continue;
            if (clause && fold(bits.clause) !== clause) continue;
            found.set(code, refName(code) + (unit.tieu_de ? ` — ${unit.tieu_de}` : ""));
          }
        }
      } else {
        const terms = query.split(" ");
        for (const {doc, text} of docSearch) {
          if (!hopLoc(doc)) continue;
          const ws = query.replace(/[^a-z0-9]+/g, " ").trim().split(" ");
          if (ws.every((w, i) => text.includes(i === ws.length - 1 ? ` ${w}` : ` ${w} `))) found.set(doc.id, `${docName(doc)} — ${doc.ten}`);
        }
        const loc = locTim.loai || locTim.tt;
        for (const [code, , doan] of (loc ? rankUnits(raw).filter(([c]) => hopLoc(docs.get(owner(c)))) : rankUnits(raw)).slice(0, Math.max(0, 41 - found.size))) {
          const unit = units.get(code), excerpt = doan ? boCT(doan).replace(/ \| /g, " · ") : unit.tieu_de || boCT(unit.noi_dung) || "";
          if (doan) doanCua.set(code, doan);
          found.set(code, `${refName(code)}${excerpt ? " — " + excerpt.slice(0, 90) : ""}${excerpt.length > 90 ? "…" : ""}`);
        }
      }
      results.append(thanhLoc());
      for (const k of ccTimThay(raw)) { const b = ccThe(k); b.addEventListener("click", hideResults); results.append(b); }
      const cu = timVbCu(raw), vm = vmTim(raw), ng = ngTim(raw);
      for (const x of vm.slice(0, 3)) results.append(vmThe(x));
      for (const x of cu.slice(0, 4)) results.append(theVbCu(x, false));
      for (const x of ng.slice(0, 3)) results.append(ngThe(x));
      const ct = ctTimNut(raw);
      if (ct) results.append(ct);
      if (cums.length) results.append(el("p", `Đúng cụm từ: ${soCum} chỗ${soCum > 40 ? ", hiện 40 chỗ đầu. Gõ thêm số hiệu, Điều hoặc chọn bộ lọc để thu hẹp" : ""}`, "muted"));
      for (const [code, label] of [...found].slice(0, 40)) {
        const a = routeLink(code, label), d = doanCua.get(code);
        if (d) a.addEventListener("click", () => {
          doanTim = { code, d };
          if (a.hash === location.hash && mounted) { pendingJump = code; tryJump(true); }
        });
        results.append(a);
      }
      if (!found.size && !cu.length && !vm.length && !ng.length && !ct) results.append(el("p", locTim.loai || locTim.tt ? "Không có kết quả với bộ lọc đang chọn. Thử bỏ bớt bộ lọc." : "Không tìm thấy kết quả trong dữ liệu đã nhúng.", "muted"));
      if (found.size > 40) results.append(el("p", "Đang hiện 40 kết quả đầu. Nhập thêm từ khóa để thu hẹp.", "muted"));
      results.hidden = false;
    }

    input.addEventListener("input", () => {
      hideResults();
      searchTimer = setTimeout(searchNow, 150);
    });
    input.addEventListener("focus", () => { if (input.value.trim()) searchNow(); });
    $("search").onsubmit = event => {
      event.preventDefault();
      searchNow();
      results.querySelector("a")?.click();
    };
    $("search").onkeydown = event => {
      if (event.key === "Enter" && !event.isComposing) {   /* khung xem trên app điện thoại chặn submit form */
        event.preventDefault();
        searchNow();
        results.querySelector("a")?.click();
        return;
      }
      if (!["ArrowDown", "ArrowUp"].includes(event.key)) return;
      if (results.hidden) searchNow();
      const links = [...results.querySelectorAll("a")];
      if (!links.length) return;
      event.preventDefault();
      const index = links.indexOf(document.activeElement);
      const next = event.key === "ArrowDown" ? (index + 1) % links.length :
        (index < 0 ? links.length - 1 : (index + links.length - 1) % links.length);
      links[next].focus();
    };
    $("search").onfocusout = event => {
      if (!event.currentTarget.contains(event.relatedTarget)) hideResults();
    };
    document.addEventListener("click", event => {
      if (!event.target.closest("#search")) hideResults();
      if (event.defaultPrevented || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
      const link = event.target.closest("a[data-code], #home");
      if (!link) return;
      const code = link.dataset.code || "";
      if (code === getHash()) {
        event.preventDefault();
        route();
      }
    });
    $("field").onchange = renderQuestions;
    $("menu").onclick = () => setDrawer(!document.body.classList.contains("drawer"));
    $("shade").onclick = () => { setDrawer(false); $("menu").focus(); };
    $("close").onclick = () => closeDlg();
    dialog.addEventListener("click", event => {
      if (event.target !== dialog) return;
      const rect = dialog.getBoundingClientRect();
      if (event.clientX < rect.left || event.clientX > rect.right ||
          event.clientY < rect.top || event.clientY > rect.bottom) closeDlg();
    });
    document.addEventListener("keydown", event => {
      if (event.key !== "Escape" || dialog.open) return;
      if (!results.hidden) { input.focus(); hideResults(); }
      if (document.body.classList.contains("drawer")) { setDrawer(false); $("menu").focus(); }
    });
    window.addEventListener("resize", () => {
      if (!mobile.matches) setDrawer(false);
      positionDialog();
    });
    window.addEventListener("scroll", positionDialog, {passive: true});

    /* === HỌC TỪ THƯ VIỆN PHÁP LUẬT, LUẬT VIỆT NAM (23/12/2026; Codex viết nháp, Claude ghép) === */
    const TN_LOAI = { bai_bo: "m-bo", sua_doi: "m-sd", bo_sung: "m-sd", dinh_chinh: "m-sd", thay_phu_luc: "m-sd", thay_cum_tu: "m-ct", huong_dan: "m-hd" };
    const TN_UU = ["m-bo", "m-sd", "m-ct", "m-hd"];
    function tnMau(code) {   // một chỗ có nhiều loại liên kết: bãi bỏ > sửa đổi > cụm từ > hướng dẫn
      const ds = new Set((incoming.get(code) || []).map(e => TN_LOAI[e.loai]));
      return TN_UU.find(x => ds.has(x)) || "m-sd";
    }
    const TN_MAU = [["m-sd", "Sửa đổi, bổ sung"], ["m-hd", "Được hướng dẫn"], ["m-ct", "Thay, bỏ cụm từ"], ["m-bo", "Bãi bỏ"]];
    function tnDocCaiDat() { try { const c = JSON.parse(localStorage.getItem("tlpl_xem") || "{}") || {}; return { co: +c.co || 1, tat: Array.isArray(c.tat) ? c.tat : [] }; } catch (e) { return { co: 1, tat: [] }; } }
    function tnGhiCaiDat(o) { try { localStorage.setItem("tlpl_xem", JSON.stringify(Object.assign(tnDocCaiDat(), o))); } catch (e) {} }
    function tnApCaiDat() {
      const c = tnDocCaiDat();
      for (const [m] of TN_MAU) document.body.classList.toggle("tat-" + m, !!(c.tat || []).includes(m));
      document.documentElement.style.setProperty("--co-chu", String(Math.min(1.5, Math.max(.85, +c.co || 1))));
    }
    function thanhCongCu(doc) {
      const hop = el("div", undefined, "tn-thanh"), hang = el("div", undefined, "tn-hang");
      const nut = (chu, ham, lop) => { const b = el("button", chu, "tn-cc " + (lop || "")); b.type = "button"; b.addEventListener("click", ham); return b; };
      hang.append(nut("🗺 Lược đồ", () => openView({ k: "ldo", v: doc.id }, null)));
      if (doc.hop_nhat_cua && docs.has(doc.hop_nhat_cua) || documents.some(d => d.hop_nhat_cua === doc.id))
        hang.append(nut("⇄ So sánh cũ – mới", () => openView({ k: "ss", v: doc.id }, null)));
      if (tnCapThayThe(doc.id)) hang.append(nut("⇄ Luật cũ – luật mới", () => openView({ k: "tt", v: doc.id }, null)));
      const goc = DU_LIEU.nguon?.[doc.id]?.u;
      if (goc) hang.append(ccNgoai(goc, "🔗 Bản gốc", "tn-cc"));
      const co = buoc => () => { tnGhiCaiDat({ co: Math.min(1.5, Math.max(.85, (+tnDocCaiDat().co || 1) + buoc)) }); tnApCaiDat(); };
      const nho = nut("A−", co(-.1), "tn-co"), to = nut("A+", co(.1), "tn-co");
      nho.setAttribute("aria-label", "Chữ nhỏ hơn"); to.setAttribute("aria-label", "Chữ to hơn");
      hang.append(nho, to);
      const mau = el("div", undefined, "tn-mau");
      const co_ = new Set(orderedUnits(doc.id).filter(c => incoming.has(c)).map(tnMau));
      for (const [m, ten] of TN_MAU) {
        if (!co_.has(m)) continue;
        const b = el("button", ten, "tn-mau-nut " + m); b.type = "button";
        const ve = () => b.setAttribute("aria-pressed", String(!(tnDocCaiDat().tat || []).includes(m)));
        b.title = "Bấm để tắt / bật màu này"; ve();
        b.addEventListener("click", () => {
          const tat = new Set(tnDocCaiDat().tat || []);
          tat.has(m) ? tat.delete(m) : tat.add(m);
          tnGhiCaiDat({ tat: [...tat] }); tnApCaiDat(); ve();
        });
        mau.append(b);
      }
      hop.append(hang);
      if (mau.childNodes.length) hop.append(mau);
      return hop;
    }
    tnApCaiDat();
    document.addEventListener("click", ev => {   // nút 📖 Thuật ngữ, ★ Đã lưu ở Danh mục và trang chủ
      const nut = ev.target.closest?.("[data-tn-mo]");
      if (nut) { if (document.body.classList.contains("drawer")) $("shade").click(); openView({ k: nut.dataset.tnMo, v: "" }, dialog.contains(nut) ? nut : null); }
    });
    // === JS ===
    // Chèn vào cùng phạm vi script sau các hàm trong trich_ma.txt,
    // trước lần dựng trang đầu tiên.
    const tnLoaiSua = new Set([
      "sua_doi", "bo_sung", "bai_bo", "thay_cum_tu", "thay_phu_luc", "dinh_chinh"
    ]);
    const tnKhoaLuu = "tlpl_luu";
    const tnMotNgay = 24 * 60 * 60 * 1000;

    function tnNut(chu, xuLy) {
      const nut = el("button", chu, "tn-nut");
      nut.type = "button";
      nut.addEventListener("click", xuLy);
      return nut;
    }


    function tnNgay(value) {
      if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return "";
      const ms = Date.parse(value);
      return Number.isFinite(ms) && new Date(ms).toISOString().slice(0, 10) === value
        ? value : "";
    }

    function tnHienNgay(value, khiThieu = "Chưa có ngày trong dữ liệu") {
      const iso = tnNgay(value);
      return iso ? date(iso) : value ? `Ngày không đọc được (${value})` : khiThieu;
    }

    function tnKiemTraHieuLuc(doc) {
      const dau = tnNgay(doc.hieu_luc);
      const cuoi = tnNgay(doc.het_hieu_luc);
      if (dau && cuoi && cuoi < dau) return ["Ngày hiệu lực mâu thuẫn", "tn-thieu"];
      if (cuoi && expired(doc)) return ["Hết hiệu lực", "tn-het"];
      if (dau > today) return ["Chưa hiệu lực", "tn-sap"];
      if (!dau || (doc.het_hieu_luc && !cuoi)) {
        return ["Chưa đủ dữ liệu về hiệu lực", "tn-thieu"];
      }
      return ["Đang hiệu lực", "tn-dang"];
    }

    function tnIdGoc(id) {
      return docs.get(id)?.hop_nhat_cua || id;
    }

    function tnThem(map, key, value) {
      if (!map.has(key)) map.set(key, []);
      map.get(key).push(value);
    }

    function tnViTri(ma, id) {
      if (ma === id) return "";
      return ma.startsWith(`${id}/`) ? ma.slice(id.length + 1) : ma;
    }

    function tnCanhDau(ma) {
      if (typeof ma !== "string" || !ma) return null;
      if (ma.startsWith("NGOAI:")) {
        const conLai = ma.slice(6);
        const viTri = /\/(?:[DK]\d+[a-zđ]*|PL(?:\d+[a-zđ]*|[IVXLCDM]+))(?=\/|$)/u.exec(conLai);
        return {
          id: viTri ? ma.slice(0, 6 + viTri.index) : ma,
          vi: viTri ? conLai.slice(viTri.index + 1) : "",
          trongKho: ""
        };
      }
      const id = owner(ma);
      const goc = tnIdGoc(id);
      return { id: goc, vi: tnViTri(ma, id), trongKho: docs.has(goc) ? goc : id };
    }

    function tnTenVanBan(dau) {
      const doc = docs.get(dau.trongKho);
      if (doc) return docName(doc);
      return dau.id.startsWith("NGOAI:")
        ? dau.id.slice(6) || "Thiếu số hiệu"
        : dau.id || "Thiếu mã";
    }

    function tnLinkVanBan(dau) {
      const ten = tnTenVanBan(dau);
      return docs.has(dau.trongKho)
        ? routeLink(dau.trongKho, ten)
        : el("span", `${ten} (chưa có trong kho)`, "tn-mo");
    }

    function tnHoatDong(doc, sua) {
      const tinhTrang = tnKiemTraHieuLuc(doc);
      if (tinhTrang[1] === "tn-dang" && sua) {
        return ["Đang hiệu lực – đã sửa đổi một phần", "tn-dang"];
      }
      return tinhTrang;
    }

    function tnHopQuanHe(tieuDe, bang) {
      if (!bang?.size) return null;
      const hop = el("section", null, "tn-hop");
      const danhSach = el("ul", null, "tn-danh-sach");
      const cacDong = [...bang.values()].sort((a, b) =>
        tnTenVanBan(a.dau).localeCompare(tnTenVanBan(b.dau), "vi")
      );

      hop.append(el("h3", `${tieuDe} (${cacDong.length})`), danhSach);
      cacDong.forEach(({ dau, dem }, i) => {
        const dong = el("li", null, "tn-dong");
        dong.hidden = i >= 6;
        const ten = docs.get(dau.trongKho)?.ten;
        const chu = el("span");
        chu.append(tnLinkVanBan(dau));
        if (ten) chu.append(el("small", ten, "tn-ten-vb"));
        dong.append(chu, el("span", tieuDe === "Bản hợp nhất" || tieuDe === "Văn bản gốc được hợp nhất" ? "" : `${dem} chỗ`, "tn-so"));
        danhSach.append(dong);
      });

      if (cacDong.length > 6) {
        const nhan = `Xem thêm (${cacDong.length - 6})`;
        const nut = tnNut(nhan, () => {
          const mo = nut.getAttribute("aria-expanded") !== "true";
          nut.setAttribute("aria-expanded", String(mo));
          nut.textContent = mo ? "Thu gọn" : nhan;
          for (const dong of Array.from(danhSach.children).slice(6)) dong.hidden = !mo;
        });
        nut.setAttribute("aria-expanded", "false");
        hop.append(nut);
      }
      return hop;
    }

    function luocDoView(docId) {
      tnKhung("Lược đồ", khung => {
        const doc = docs.get(docId);
        if (!doc) {
          khung.append(el("p", "Chưa có văn bản này trong dữ liệu.", "tn-mo"));
          return;
        }

        const goc = tnIdGoc(docId);
        const trai = new Map();
        const phai = new Map();
        const sua = new Map();
        const daDem = new Set();
        const nhanTrai = [
          ["huong_dan", "Hướng dẫn cho"], ["sua", "Sửa đổi, bổ sung"],
          ["thay_the_van_ban", "Thay thế"], ["hop_nhat", "Văn bản gốc được hợp nhất"],
          ["dan_chieu", "Dẫn chiếu tới"]
        ];
        const nhanPhai = [
          ["huong_dan", "Được hướng dẫn bởi"], ["sua", "Được sửa đổi, bổ sung bởi"],
          ["thay_the_van_ban", "Bị thay thế bởi"], ["hop_nhat", "Bản hợp nhất"],
          ["dan_chieu", "Được dẫn chiếu tại"]
        ];

        function tnDemCho(cot, loai, dau, key = dau.id) {
          if (!cot.has(loai)) cot.set(loai, new Map());
          const bang = cot.get(loai);
          if (!bang.has(key)) bang.set(key, { dau, dem: 0 });
          const muc = bang.get(key);
          if (!docs.has(muc.dau.trongKho) && docs.has(dau.trongKho)) muc.dau = dau;
          muc.dem++;
        }

        for (const canh of edges) {
          const nguon = tnCanhDau(canh.nguon_ma);
          const dich = tnCanhDau(canh.dich_ma);
          if (!nguon || !dich || nguon.id === dich.id) continue;
          if (nguon.id !== goc && dich.id !== goc) continue;

          const laSua = tnLoaiSua.has(canh.loai);
          const loai = laSua ? "sua" : canh.loai;
          if (!nhanTrai.some(([k]) => k === loai) || loai === "hop_nhat") continue;

          if (dich.id === goc && laSua) {
            const vbNguon = docs.get(owner(canh.nguon_ma)) || docs.get(nguon.trongKho);
            const raw = canh.hieu_luc_tu || vbNguon?.hieu_luc;
            const iso = tnNgay(raw);
            if (!sua.has(nguon.id)) sua.set(nguon.id, { dau: nguon, ngay: new Map() });
            const muc = sua.get(nguon.id);
            if (!docs.has(muc.dau.trongKho) && docs.has(nguon.trongKho)) muc.dau = nguon;
            muc.ngay.set(iso || String(raw ?? ""), { iso, raw });
          }

          const khoa = JSON.stringify([nguon.id, nguon.vi, dich.id, dich.vi, loai]);
          if (daDem.has(khoa)) continue;
          daDem.add(khoa);
          if (nguon.id === goc) tnDemCho(trai, loai, dich);
          if (dich.id === goc) tnDemCho(phai, loai, nguon);
        }

        if (doc.hop_nhat_cua) {
          tnDemCho(trai, "hop_nhat", { id: goc, trongKho: goc });
        } else {
          for (const ban of documents) {
            if (ban.hop_nhat_cua === docId) {
              tnDemCho(phai, "hop_nhat", { id: ban.id, trongKho: ban.id });
            }
          }
        }

        const daSua = [...sua.values()].some(muc =>
          [...muc.ngay.values()].some(moc => moc.iso && moc.iso <= today)
        );
        const [tinhTrang, lop] = tnHoatDong(doc, daSua);
        const luoi = el("div", null, "tn-luoc-do");
        const giua = el("section", null, "tn-hop tn-giua");
        const thongTin = el("dl", null, "tn-thong-tin");
        for (const [ten, giaTri] of [
          ["Số hiệu", doc.so_hieu || "Chưa có số hiệu"],
          ["Loại", doc.loai || "Chưa có loại văn bản"],
          ["Tên", doc.ten || "Chưa có tên văn bản"],
          ["Ban hành", tnHienNgay(doc.ngay_ban_hanh)],
          ["Hiệu lực", tnHienNgay(doc.hieu_luc)],
          ["Hết hiệu lực", tnHienNgay(doc.het_hieu_luc)]
        ]) {
          thongTin.append(el("dt", ten), el("dd", giaTri));
        }
        giua.append(el("h3", "Văn bản đang xem"), el("span", tinhTrang, `tn-nhan ${lop}`), thongTin);
        luoi.append(giua);

        for (const [lopCot, bang, nhan] of [
          ["tn-trai", trai, nhanTrai], ["tn-phai", phai, nhanPhai]
        ]) {
          const cot = el("div", null, lopCot);
          for (const [loai, tieuDe] of nhan) {
            const hop = tnHopQuanHe(tieuDe, bang.get(loai));
            if (hop) cot.append(hop);
          }
          if (cot.childElementCount) luoi.append(cot);
        }

        const moc = [
          { ten: "Ban hành", raw: doc.ngay_ban_hanh, iso: tnNgay(doc.ngay_ban_hanh) },
          { ten: "Có hiệu lực", raw: doc.hieu_luc, iso: tnNgay(doc.hieu_luc) }
        ];
        if (doc.het_hieu_luc) {
          moc.push({ ten: "Hết hiệu lực", raw: doc.het_hieu_luc, iso: tnNgay(doc.het_hieu_luc) });
        }
        for (const { dau, ngay } of sua.values()) {
          for (const ngaySua of ngay.values()) moc.push({ ten: "Sửa đổi", dau, ...ngaySua });
        }

        moc.sort((a, b) => {
          if (!a.iso) return b.iso ? 1 : 0;
          return b.iso ? a.iso.localeCompare(b.iso) : -1;
        });
        const thoiGian = el("section", null, "tn-hop");
        const danhSach = el("ol", null, "tn-danh-sach tn-thoi-gian");
        for (const { ten, dau, raw, iso } of moc) {
          const dong = el("li");
          const ngay = iso ? el("time", date(iso)) : el("span", tnHienNgay(raw), "tn-mo");
          if (iso) ngay.dateTime = iso;
          dong.append(ngay, document.createTextNode(` · ${ten}`));
          if (dau) dong.append(document.createTextNode(" · "), tnLinkVanBan(dau));
          if (iso > today) dong.append(el("span", "sắp tới", "tn-nhan tn-sap"));
          danhSach.append(dong);
        }
        thoiGian.append(el("h3", "Dòng thời gian"), danhSach);
        khung.append(luoi, thoiGian);
      });
    }

    function tnChuRieng(unit) {
      if (!unit) return "";
      return [unit.tieu_de, unit.noi_dung]
        .filter(chu => typeof chu === "string" && chu !== "").map(boCT).join("\n");
    }

    // Khóa so sánh: chữ không dấu thanh + chuỗi dấu thanh theo thứ tự. Nhờ vậy "hóa"/"hoá", "m3"/"m³",
    // chữ dính nhau không bị coi là sửa đổi, còn đổi chữ, đổi dấu thanh hoặc đổi số (1,5/15) vẫn bắt được.
    function tnChuanChu(chu) {
      const n = String(chu).toLocaleLowerCase("vi").replace(/(\d)([.,])(?=\d)/g, (m, so, dau) => so + (dau === "," ? "¬" : "¦")).normalize("NFKD");
      return n.replace(/[\u0300\u0301\u0303\u0309\u0323]/g, "").replace(/[\s\p{P}]+/gu, "") + "|" + (n.match(/[\u0300\u0301\u0303\u0309\u0323]/g) || []).join("");
    }

    function tnTuTach(chu) {
      const tu = [];
      for (const m of chu.matchAll(/[\p{L}\p{M}\p{N}]+/gu)) {
        tu.push({ t: m[0], s: tnChuanChu(m[0]), a: m.index, b: m.index + m[0].length });
        if (tu.length > 900) break;
      }
      return tu;
    }

    function tnCauTach(chu) {
      const cau = [];
      let dau = 0;
      function tnGhiCau(cuoi) {
        const tho = chu.slice(dau, cuoi);
        const t = tho.trim();
        if (t) {
          const a = dau + tho.search(/\S/u);
          cau.push({ t, s: tnChuanChu(t), a, b: a + t.length });
        }
        dau = cuoi;
      }
      for (const moc of chu.matchAll(/[.!?…]+(?=\s|$)|\r\n|[\r\n]/gu)) {
        tnGhiCau(moc.index + moc[0].length);
      }
      tnGhiCau(chu.length);
      return cau;
    }

    function tnKhopDai(cu, moi, dau, hetCu, hetMoi, cap) {
      const viTri = new Map();
      const conTro = new Map();
      for (let j = dau; j < hetMoi; j++) tnThem(viTri, moi[j].s, j);
      let tu = dau;
      for (let i = dau; i < hetCu && tu < hetMoi; i++) {
        const t = cu[i].s;
        const ds = viTri.get(t);
        if (!ds) continue;
        let n = conTro.get(t) || 0;
        while (n < ds.length && ds[n] < tu) n++;
        conTro.set(t, n + 1);
        if (n >= ds.length) continue;
        cap.push([i, ds[n]]);
        tu = ds[n] + 1;
      }
    }

    function tnKhopLCS(cu, moi) {
      const cap = [];
      let dau = 0;
      let hetCu = cu.length;
      let hetMoi = moi.length;
      while (dau < hetCu && dau < hetMoi && cu[dau].s === moi[dau].s) {
        cap.push([dau, dau]);
        dau++;
      }
      while (hetCu > dau && hetMoi > dau && cu[hetCu - 1].s === moi[hetMoi - 1].s) {
        hetCu--;
        hetMoi--;
      }

      const n = hetCu - dau;
      const m = hetMoi - dau;
      if (n && m && n * m <= 900 * 900) {
        const rong = m + 1;
        const bang = new Uint32Array((n + 1) * rong);
        for (let i = n - 1; i >= 0; i--) {
          for (let j = m - 1; j >= 0; j--) {
            const p = i * rong + j;
            bang[p] = cu[dau + i].s === moi[dau + j].s
              ? 1 + bang[p + rong + 1]
              : Math.max(bang[p + rong], bang[p + 1]);
          }
        }
        let i = 0;
        let j = 0;
        while (i < n && j < m) {
          const p = i * rong + j;
          if (cu[dau + i].s === moi[dau + j].s) {
            cap.push([dau + i, dau + j]);
            i++;
            j++;
          } else if (bang[p + rong] >= bang[p + 1]) {
            i++;
          } else {
            j++;
          }
        }
      } else if (n && m) {
        tnKhopDai(cu, moi, dau, hetCu, hetMoi, cap);
      }

      for (let i = hetCu, j = hetMoi; i < cu.length; i++, j++) cap.push([i, j]);
      return cap;
    }

    function khacTu(cu, moi) {
      cu = String(cu ?? "");
      moi = String(moi ?? "");
      if (cu === moi) return cu ? [{ t: cu, k: 0, m: cu }] : [];

      let tuCu = tnTuTach(cu);
      let tuMoi = tnTuTach(moi);
      if (tuCu.length > 900 || tuMoi.length > 900) {
        tuCu = tnCauTach(cu);
        tuMoi = tnCauTach(moi);
      }

      const doan = [];
      function tnGhi(t, k, m = t) {   // m: chữ bên mới khi hai bên coi như giống mà viết hơi khác
        if (!t && !m) return;
        const truoc = doan[doan.length - 1];
        if (truoc?.k === k) { truoc.t += t; truoc.m += m; }
        else doan.push({ t, k, m });
      }
      function tnGhiKhac(a, b) {
        if (a === b || !a.trim() && !b.trim()) tnGhi(a, 0, b);
        else {
          tnGhi(a, -1);
          tnGhi(b, 1);
        }
      }

      let a = 0;
      let b = 0;
      for (const [i, j] of tnKhopLCS(tuCu, tuMoi)) {
        tnGhiKhac(cu.slice(a, tuCu[i].a), moi.slice(b, tuMoi[j].a));
        tnGhi(tuCu[i].t, 0, tuMoi[j].t);
        a = tuCu[i].b;
        b = tuMoi[j].b;
      }
      tnGhiKhac(cu.slice(a), moi.slice(b));
      return doan;
    }

    function tnToTien(ma, id) {
      const thay = new Set([ma]);
      const canXem = [ma];
      while (canXem.length) {
        const code = canXem.pop();
        const cha = parent.get(code) || units.get(code)?.cha;
        const tienTo = code.startsWith(`${id}/`) ? code.slice(0, code.lastIndexOf("/")) : "";
        for (const next of [cha, tienTo]) {
          if (!next || thay.has(next) || (next !== id && owner(next) !== id)) continue;
          thay.add(next);
          canXem.push(next);
        }
      }
      thay.delete(ma);
      return thay;
    }

    function tnDieuCua(ma, id) {
      for (const code of [ma, ...tnToTien(ma, id)]) {
        const unit = units.get(code);
        if (unit?.cap === "dieu") {
          return { ma: code, khoa: tnViTri(code, id), ten: unitTitle(unit, code) };
        }
      }
      const vi = tnViTri(ma, id);
      const moc = /(?:^|\/)D(\d+[a-zđ]*)(?=\/|$)/iu.exec(vi);
      return moc
        ? { ma: "", khoa: vi.slice(0, moc.index + moc[0].length), ten: `Điều ${moc[1]}` }
        : { ma: "", khoa: "", ten: "Đơn vị ngoài Điều" };
    }

    function tnThuTuSoSanh(cu, moi) {
      const truoc = new Map();
      let moc = null;
      for (const khoa of [...cu.keys()].reverse()) {
        if (moi.has(khoa)) moc = khoa;
        else tnThem(truoc, moc, khoa);
      }
      const thuTu = [];
      for (const khoa of moi.keys()) {
        for (const chen of (truoc.get(khoa) || []).reverse()) thuTu.push(chen);
        thuTu.push(khoa);
      }
      for (const chen of (truoc.get(null) || []).reverse()) thuTu.push(chen);
      return thuTu;
    }

    function tnChiMucSua(idCu, idMoi) {
      const trucTiep = new Map();
      const oCapCon = new Map();
      for (const canh of edges) {
        if (!tnLoaiSua.has(canh.loai) || typeof canh.dich_ma !== "string") continue;
        const dich = canh.dich_ma;
        const id = owner(dich);
        if (id !== idCu && id !== idMoi) continue;
        tnThem(trucTiep, dich, canh.nguon_ma);
        for (const cha of tnToTien(dich, id)) tnThem(oCapCon, cha, canh.nguon_ma);
      }

      return (maCu, maMoi) => {
        const nguon = new Set();
        for (const [ma, id] of [[maCu, idCu], [maMoi, idMoi]]) {
          for (const code of [ma, ...tnToTien(ma, id)]) {
            if (code === id) continue;   // liên kết cấp cả văn bản không nói khoản nào bị sửa
            for (const x of trucTiep.get(code) || []) nguon.add(x);
          }
          if (["dieu", "khoan"].includes(units.get(ma)?.cap)) for (const x of oCapCon.get(ma) || []) nguon.add(x);
        }
        return [...nguon];
      };
    }

    function tnDuLieuSoSanh(goc, ban) {
      const cu = new Map(orderedUnits(goc.id).map(ma => [tnViTri(ma, goc.id), ma]));
      const moi = new Map(orderedUnits(ban.id).map(ma => [tnViTri(ma, ban.id), ma]));
      if (!cu.size || !moi.size) return null;

      const timSua = tnChiMucSua(goc.id, ban.id);
      const dong = [];
      for (const vi of tnThuTuSoSanh(cu, moi)) {
        const maCu = cu.get(vi);
        const maMoi = moi.get(vi);
        const chuCu = tnChuRieng(units.get(maCu));
        const chuMoi = tnChuRieng(units.get(maMoi));
        if (tnChuanChu(chuCu) === tnChuanChu(chuMoi)) continue;

        const doi = maMoi ? tnDieuCua(maMoi, ban.id) : tnDieuCua(maCu, goc.id);
        const viDuoi = vi ? `/${vi}` : "";
        const nguon = timSua(maCu ?? goc.id + viDuoi, maMoi ?? ban.id + viDuoi);
        dong.push({
          maCu, maMoi, chuCu, chuMoi, doi, nguon,
          loai: maCu && maMoi ? "sua" : maMoi ? "them" : "bo"
        });
      }
      return dong;
    }

    function tnChiKhiMo(nhan, lop, dung) {
      const the = el("details", null, lop);
      the.append(el("summary", nhan));
      let xong = false;
      the.addEventListener("toggle", () => {
        if (!the.open || xong) return;
        dung(the);
        xong = true;
      });
      return the;
    }

    function tnNhanDem(dong) {
      const dem = { sua: 0, them: 0, bo: 0 };
      for (const muc of dong) dem[muc.loai]++;
      return `sửa ${dem.sua} / thêm ${dem.them} / bỏ ${dem.bo}`;
    }

    function tnDongSoSanh(muc) {
      const { maCu, maMoi, chuCu, chuMoi, nguon } = muc;
      const ma = maMoi || maCu;
      const the = el("section", null, "tn-dong-so-sanh");
      const doi = el("div", null, "tn-hai-cot");
      const doan = khacTu(chuCu, chuMoi);
      for (const [ten, maBen, dau] of [["Cũ", maCu, -1], ["Mới", maMoi, 1]]) {
        const cot = el("div", null, "tn-o-chu");
        const chu = el("div", null, "tn-nguyen-van");
        if (!maBen) chu.append(el("span", "Không có đơn vị tương ứng.", "tn-mo"));
        else if (!(dau === -1 ? chuCu : chuMoi)) {
          chu.append(el("span", "Chưa có chữ riêng của đơn vị.", "tn-mo"));
        } else {
          for (const { t, k, m } of doan) {
            if (!k) chu.append(document.createTextNode(dau === 1 ? m : t));
            else if (k === dau) {
              chu.append(el(k === -1 ? "del" : "ins", t, k === -1 ? "tn-bo" : "tn-them"));
            }
          }
        }
        cot.append(el("strong", ten), chu);
        doi.append(cot);
      }

      the.append(el("h4", unitTitle(units.get(ma), ma)), doi);
      if (nguon.length) {
        const dong = el("div", null, "tn-nguon");
        dong.append(el("strong", "Sửa bởi:"));
        const ds = el("ul", null, "tn-danh-sach");
        for (const code of nguon) {
          const item = el("li");
          if (typeof code !== "string" || !code) {
            item.append(el("span", "Thiếu mã nguồn sửa đổi.", "tn-mo"));
          } else if (code.startsWith("NGOAI:")) {
            const dau = tnCanhDau(code);
            item.append(el("span", `${code.slice(6) || tnTenVanBan(dau)} (chưa có trong kho)`, "tn-mo"));
          } else {
            item.append(inPlace(routeLink(code, refName(code)), code));
            if (!units.has(code) && !docs.has(code)) {
              item.append(el("span", " · Chưa có nội dung đơn vị nguồn.", "tn-mo"));
            }
          }
          ds.append(item);
        }
        dong.append(ds);
        the.append(dong);
      }
      return the;
    }

    function tnVeCacDieu(noi, dong) {
      const theoDieu = new Map();
      for (const muc of dong) tnThem(theoDieu, muc.doi.khoa, muc);
      for (const cacMuc of theoDieu.values()) {
        const ten = cacMuc[0].doi.ten;
        noi.append(tnChiKhiMo(`${ten} · ${tnNhanDem(cacMuc)}`, "tn-the-dieu", the => {
          for (const muc of cacMuc) the.append(tnDongSoSanh(muc));
        }));
      }
    }

    function soSanhView(docId) {
      tnKhung("So sánh cũ – mới", khung => {
        const doc = docs.get(docId);
        const goc = docs.get(tnIdGoc(docId));
        if (!doc || !goc) {
          khung.append(el("p", "Chưa có văn bản gốc tương ứng trong kho.", "tn-mo"));
          return;
        }

        const cacBan = documents.filter(ban => ban.hop_nhat_cua === goc.id)
          .sort((a, b) => tnNgay(b.ngay_ban_hanh).localeCompare(tnNgay(a.ngay_ban_hanh)) ||
            docName(a).localeCompare(docName(b), "vi"));
        if (!cacBan.length) {
          khung.append(el("p", "Chưa có bản hợp nhất tương ứng trong kho.", "tn-mo"));
          return;
        }

        const chonBan = el("select");
        for (const ban of cacBan) {
          const option = el("option", docName(ban));
          option.value = ban.id;
          chonBan.append(option);
        }
        chonBan.value = doc.hop_nhat_cua ? docId : cacBan[0].id;

        const chonLoai = el("select");
        for (const [giaTri, nhan] of [["", "Tất cả"], ["sua", "Sửa"], ["them", "Thêm"], ["bo", "Bỏ"]]) {
          const option = el("option", nhan);
          option.value = giaTri;
          chonLoai.append(option);
        }
        const boLoc = el("div", null, "tn-cong-cu");
        const nhanLoai = el("label", "Loại thay đổi", "tn-truong");
        nhanLoai.append(chonLoai);
        if (cacBan.length > 1) {
          const nhanBan = el("label", "Bản hợp nhất", "tn-truong");
          nhanBan.append(chonBan);
          boLoc.append(nhanBan);
        }
        boLoc.append(nhanLoai);

        const cap = el("p");
        const tong = el("p", null, "tn-mo");
        tong.setAttribute("role", "status");
        const ketQua = el("div", null, "tn-ket-qua");
        khung.append(cap, boLoc, tong, ketQua);
        let dong = null;

        function tnLoc() {
          ketQua.replaceChildren();
          if (!dong) {
            tong.textContent = "Thiếu đơn vị của văn bản gốc hoặc bản hợp nhất để so sánh.";
            return;
          }

          const loc = chonLoai.value;
          const chon = dong.filter(muc => !loc || muc.loai === loc);
          const coCanCu = chon.filter(muc => muc.nguon.length);
          const chuaCo = chon.filter(muc => !muc.nguon.length);
          tong.textContent = `Hiện ${chon.length}/${dong.length} đơn vị khác chữ · ` +
            `${coCanCu.length} có liên kết sửa đổi (${tnNhanDem(coCanCu)}) · ` +
            `${chuaCo.length} chưa thấy liên kết sửa đổi.`;

          if (!chon.length) ketQua.append(el("p", "Không có thay đổi phù hợp.", "tn-mo"));
          tnVeCacDieu(ketQua, coCanCu);
          if (chuaCo.length) {
            ketQua.append(tnChiKhiMo(
              `Khác chữ nhưng chưa thấy văn bản sửa (thường là lỗi gõ, số chú thích trong bản nguồn) · ${chuaCo.length}`,
              "tn-the-dieu", the => tnVeCacDieu(the, chuaCo)
            ));
          }
        }

        function tnDoiBan() {
          const ban = docs.get(chonBan.value);
          cap.replaceChildren(
            document.createTextNode("Cũ · "), routeLink(goc.id),
            document.createTextNode(" | Mới · "), routeLink(ban.id)
          );
          dong = tnDuLieuSoSanh(goc, ban);
          tnLoc();
        }

        chonBan.addEventListener("change", tnDoiBan);
        chonLoai.addEventListener("change", tnLoc);
        tnDoiBan();
      });
    }

    function tnMaCon(ma) {
      const ds = [];
      const daXem = new Set([ma]);
      const canXem = [...(children.get(ma) || [])].reverse();
      while (canXem.length) {
        const code = canXem.pop();
        if (daXem.has(code)) continue;
        daXem.add(code);
        if (!units.has(code)) continue;
        ds.push(code);
        for (const con of [...(children.get(code) || [])].reverse()) canXem.push(con);
      }
      return ds;
    }

    function tnVanBanDonVi(ma) {
      const unit = units.get(ma);
      const noiDung = typeof unit.noi_dung === "string" ? boCT(unit.noi_dung) : "";
      const tieuDe = typeof unit.tieu_de === "string" ? unit.tieu_de : "";
      if (unit.cap === "khoan" || unit.cap === "diem") {
        const dau = unit.so ? `${unit.so}${unit.cap === "diem" ? ")" : "."}` : "";
        return [dau, tieuDe, noiDung].filter(chu => chu !== "").join(" ");
      }
      return [unitTitle(unit, ma), noiDung].filter(chu => chu !== "").join("\n");
    }

    function tnTachThuatNgu(ma) {
      const chu = tnChuRieng(units.get(ma)).trim().replace(/^\d+[a-zđ]*[.)]\s+/iu, "");
      let ngoac = 0;
      for (const m of chu.matchAll(/[()]|được\s+hiểu\s+là|bao\s+gồm|gồm|là/giu)) {
        if (m[0] === "(") ngoac++;
        else if (m[0] === ")") ngoac = Math.max(0, ngoac - 1);
        else {
          const sau = m.index + m[0].length;
          if (ngoac || !m.index || !/\s/u.test(chu[m.index - 1])) continue;
          if (sau < chu.length && !/[\s:：]/u.test(chu[sau])) continue;

          const tenDayDu = chu.slice(0, m.index).trim();
          const ten = tenDayDu.replace(/\s+\([^()]+\)\s*$/u, "")
            .replace(/^["“«‘']|["”»’']$/gu, "").trim();
          if (!ten) return null;

          const cacDong = tnMaCon(ma)
            .filter(code => tnChuRieng(units.get(code)).trim())
            .map(tnVanBanDonVi);
          const noiDung = chu.slice(sau).replace(/^[\s:：]+/u, "").trim();
          if (!noiDung && !cacDong.length) return null;
          const loiDan = noiDung ? chu.slice(m.index).trim() : `${m[0]}:`;
          return { ten, dinh_nghia: [loiDan, ...cacDong].join("\n"), ma, tenDayDu };
        }
      }
      return null;
    }

    let tnKhoThuatNgu = null;
    function tnDuLieuThuatNgu() {
      if (tnKhoThuatNgu) return tnKhoThuatNgu;
      const daHopNhat = new Set(documents.map(doc => doc.hop_nhat_cua).filter(Boolean));
      const theoTen = new Map();
      for (const doc of documents) {
        if (doc.vai === "sua_doi" || daHopNhat.has(doc.id)) continue;
        const thuTu = orderedUnits(doc.id);
        const dieu = new Set(thuTu.filter(ma => {
          const u = units.get(ma);
          return u.cap === "dieu" && fold(u.tieu_de).includes("giai thich tu ngu");
        }));
        if (!dieu.size) continue;

        for (const ma of thuTu) {
          if (units.get(ma).cap !== "khoan" || !dieu.has(tnDieuCua(ma, doc.id).ma)) continue;
          const term = tnTachThuatNgu(ma);
          if (!term) continue;
          const khoa = term.ten.normalize("NFC").toLocaleLowerCase("vi").replace(/\s+/g, " ");
          tnThem(theoTen, khoa, term);
        }
      }
      return tnKhoThuatNgu = [...theoTen.values()].sort((a, b) => a[0].ten.localeCompare(b[0].ten, "vi"));
    }

    function thuatNguView(tu) {
      tnKhung("Thuật ngữ", khung => {
        const duLieu = tnDuLieuThuatNgu();
        const nhan = el("label", "Tìm thuật ngữ", "tn-truong");
        const tim = el("input");
        tim.type = "search";
        tim.value = String(tu ?? "");
        nhan.append(tim);
        const so = el("p", null, "tn-mo");
        so.setAttribute("role", "status");
        const ketQua = el("div", null, "tn-ket-qua");
        khung.append(nhan, so, ketQua);

        function tnLoc() {
          const q = fold(tim.value);
          const ds = duLieu.filter(nhom => nhom.some(muc => fold(muc.tenDayDu).includes(q)));
          ketQua.replaceChildren();
          so.textContent = ds.length ? `${ds.length} thuật ngữ` : q
            ? "Không tìm thấy thuật ngữ phù hợp." : "Chưa đọc được thuật ngữ từ dữ liệu.";
          for (const nhom of ds.slice(0, 60)) {
            const the = el("section", null, "tn-hop");
            the.append(el("h3", nhom[0].ten));
            const dinhNghia = [...nhom].sort((a, b) => {
              const docA = docs.get(owner(a.ma));
              const docB = docs.get(owner(b.ma));
              const trangThaiA = tnKiemTraHieuLuc(docA)[1] === "tn-dang";
              const trangThaiB = tnKiemTraHieuLuc(docB)[1] === "tn-dang";
              return Number(trangThaiB) - Number(trangThaiA) ||
                docName(docA).localeCompare(docName(docB), "vi");
            });
            for (const muc of dinhNghia) {
              const nguon = docs.get(owner(muc.ma));
              const noi = el("div", null, "tn-dinh-nghia");
              noi.append(inPlace(routeLink(muc.ma, docName(nguon)), muc.ma),
                el("p", muc.dinh_nghia, "tn-nguyen-van"));
              the.append(noi);
            }
            ketQua.append(the);
          }
          if (ds.length > 60) ketQua.append(el("p", "Gõ thêm để thu hẹp.", "tn-mo"));
        }

        let henGio;
        tim.addEventListener("input", () => {
          clearTimeout(henGio);
          henGio = setTimeout(() => {
            if (khung.isConnected) tnLoc();
          }, 120);
        });
        tnLoc();
      });
    }

    function hieuLucSection() {
      const homNay = tnNgay(today);
      if (!homNay) return null;
      const sapCo = [];
      const sapHet = [];
      const moiCo = [];
      const ms = Date.parse(homNay);
      for (const doc of documents) {
        if (doc.hop_nhat_cua && docs.has(doc.hop_nhat_cua)) continue;
        if (tnKiemTraHieuLuc(doc)[0] === "Ngày hiệu lực mâu thuẫn") continue;

        const hieuLuc = tnNgay(doc.hieu_luc);
        const het = tnNgay(doc.het_hieu_luc);
        if (het > homNay) sapHet.push({ doc, ngay: het });
        if (!hieuLuc) continue;
        if (hieuLuc > homNay) sapCo.push({ doc, ngay: hieuLuc });
        else if (!(het && het <= homNay) && ms - Date.parse(hieuLuc) <= 60 * tnMotNgay) {
          moiCo.push({ doc, ngay: hieuLuc });
        }
      }
      if (!sapCo.length && !sapHet.length && !moiCo.length) return null;

      const theoNgay = (a, b) => a.ngay.localeCompare(b.ngay) ||
        docName(a.doc).localeCompare(docName(b.doc), "vi");
      const section = el("section", null, "tn-hieu-luc");
      section.append(el("h2", "Hiệu lực văn bản"));
      const nhom = el("div", null, "tn-nhom-hieu-luc");
      for (const [ten, ds, tuongLai] of [
        ["Sắp có hiệu lực", sapCo.sort(theoNgay), true],
        ["Sắp hết hiệu lực", sapHet.sort(theoNgay), true],
        ["Mới có hiệu lực", moiCo.sort((a, b) => b.ngay.localeCompare(a.ngay) ||
          docName(a.doc).localeCompare(docName(b.doc), "vi")).slice(0, 6), false]
      ]) {
        if (!ds.length) continue;
        const hop = el("section", null, "tn-hop");
        const list = el("ul", null, "tn-danh-sach");
        for (const { doc, ngay } of ds) {
          const n = Math.abs(Date.parse(ngay) - ms) / tnMotNgay;
          const dong = el("li", null, "tn-hieu-luc-dong");
          const moc = el("time", date(ngay));
          moc.dateTime = ngay;
          const chiTiet = el("span", null, "tn-mo");
          chiTiet.append(moc, document.createTextNode(` · ${tuongLai ? `còn ${n} ngày` : n ? `${n} ngày trước` : "hôm nay"}`));
          dong.append(routeLink(doc.id), chiTiet);
          list.append(dong);
        }
        hop.append(el("h3", ten), list);
        nhom.append(hop);
      }
      section.append(nhom);
      return section;
    }

    function tnDocLuu() {
      const rong = () => Object.create(null);
      try {
        const raw = localStorage.getItem(tnKhoaLuu);
        if (raw === null) return rong();
        const value = JSON.parse(raw);
        if (!value || typeof value !== "object" || Array.isArray(value)) return rong();

        const ds = rong();
        for (const [ma, muc] of Object.entries(value)) {
          if (!ma || !muc || Array.isArray(muc) || typeof muc !== "object" ||
              !Number.isFinite(muc.t) || muc.t < 0 || typeof muc.g !== "string") continue;   // bỏ qua riêng mục hỏng
          ds[ma] = { t: muc.t, g: muc.g };
        }
        return ds;
      } catch {
        return rong();
      }
    }

    function tnGhiLuu(ds) {
      try {
        localStorage.setItem(tnKhoaLuu, JSON.stringify(ds));
        return true;
      } catch {
        return false;
      }
    }

    function daLuu(ma) {
      return ma in tnDocLuu();
    }

    // datLuu(mã, ghi chú) = lưu; datLuu(mã, null) = bỏ lưu. Trả về true khi máy ghi được.
    function datLuu(ma, ghiChu) {
      if (typeof ma !== "string" || !ma) return false;
      const ds = tnDocLuu();
      if (ghiChu === null) delete ds[ma];
      else ds[ma] = { t: ds[ma]?.t ?? Date.now(), g: String(ghiChu ?? "") };
      if (!tnGhiLuu(ds)) return false;
      const kq = ghiChu !== null;
      for (const nut of document.querySelectorAll("[data-tn-dieu]")) if (nut.dataset.tnDieu === ma) {
        nut.textContent = kq ? "★" : "⋯"; nut.classList.toggle("tn-da", kq);
      }
      return true;
    }

    function tnOChu(nhan, giaTri) {
      const label = el("label", nhan, "tn-truong");
      const o = el("textarea");
      o.rows = 2;
      o.value = giaTri;
      label.append(o);
      return { label, o };
    }

    function luuView() {
      tnKhung("Đã lưu", khung => {
        const loc = el("label", "Tìm trong mục đã lưu", "tn-truong");
        const tim = el("input");
        tim.type = "search";
        loc.append(tim);
        const noi = el("div", null, "tn-ket-qua");
        khung.append(el("p", "Chỉ lưu trên máy này", "tn-mo"), loc, noi);

        function tnVe() {
          const ds = Object.entries(tnDocLuu()).sort((a, b) => b[1].t - a[1].t);
          loc.hidden = ds.length <= 8;
          const q = loc.hidden ? "" : fold(tim.value);
          noi.replaceChildren();
          const khop = ds.filter(([ma, muc]) => fold(`${refName(ma)} ${ma} ${muc.g}`).includes(q));
          for (const [ma, muc] of khop) {
            const the = el("section", null, "tn-hop");
            const tieuDe = el("h3");
            const chu = refName(ma) || ma;
            tieuDe.append(units.has(ma) || docs.has(ma)
              ? inPlace(routeLink(ma, chu), ma)
              : el("span", `${chu} (chưa có nội dung trong kho)`, "tn-mo"));
            const { label, o } = tnOChu("Ghi chú", muc.g);
            const bao = el("p", null, "tn-mo");
            bao.setAttribute("role", "status");
            o.addEventListener("input", () => {   // ghi ngay khi gõ: đóng khung kiểu gì cũng không mất chữ
              bao.textContent = datLuu(ma, o.value) ? "" : "Không lưu được ghi chú.";
            });
            const xoa = tnNut("Bỏ lưu", () => {
              if (!datLuu(ma, null)) bao.textContent = "Không bỏ lưu được mục này.";
              else tnVe();
            });
            the.append(tieuDe, label, xoa, bao);
            noi.append(the);
          }
          if (!khop.length) {
            noi.append(el("p", ds.length ? "Không có mục phù hợp." : "Chưa có mục đã lưu.", "tn-mo"));
          }
        }

        tim.addEventListener("input", tnVe);
        tnVe();
      });
    }

    async function tnChep(chu) {
      try {
        await navigator.clipboard.writeText(chu);
        return true;
      } catch {
        const truoc = document.activeElement;
        const o = el("textarea", null, "tn-chep-tam");
        o.value = chu;
        o.readOnly = true;
        o.tabIndex = -1;
        body.append(o);
        try {
          o.focus({ preventScroll: true });
          o.select();
          o.setSelectionRange(0, o.value.length);
          return document.execCommand("copy");
        } catch {
          return false;
        } finally {
          o.remove();
          if (truoc instanceof HTMLElement && truoc.isConnected) {
            truoc.focus({ preventScroll: true });
          }
        }
      }
    }

    function tnCanCuDieu(unit, doc) {
      const goc = doc?.hop_nhat_cua ? docs.get(doc.hop_nhat_cua) : doc;
      const ngay = tnNgay(goc?.ngay_ban_hanh);
      if (!unit.so || !goc?.loai || !goc.so_hieu || !ngay ||
          (doc.hop_nhat_cua && !doc.so_hieu)) return "";
      const hopNhat = doc.hop_nhat_cua ? `, hợp nhất tại ${doc.so_hieu}` : "";
      return `(Điều ${unit.so} ${goc.loai} số ${goc.so_hieu} ngày ${date(ngay)}${hopNhat})`;
    }

    function dieuView(ma) {
      tnKhung(refName(ma) || "Điều", khung => {
        const unit = units.get(ma);
        if (unit?.cap !== "dieu") {
          khung.append(el("p", "Chưa có Điều tương ứng trong dữ liệu.", "tn-mo"));
          return;
        }

        const doc = docs.get(unit.id_vb);
        const canCu = tnCanCuDieu(unit, doc);
        const cacMa = [ma, ...tnMaCon(ma).filter(code => ["khoan", "diem"].includes(units.get(code).cap))];
        const coChu = cacMa.some(code => tnChuRieng(units.get(code)).trim());
        const noiDung = coChu ? cacMa.map(tnVanBanDonVi).filter(Boolean).join("\n") : "";
        const ghiChu = tnOChu("Ghi chú", tnDocLuu()[ma]?.g ?? "");
        const thongBao = el("p", null, "tn-mo");
        thongBao.setAttribute("role", "status");
        let henGio;
        let lanChep = 0;

        const luu = tnNut(daLuu(ma) ? "Bỏ lưu" : "Lưu", () => {
          const muonLuu = !daLuu(ma);
          const duoc = datLuu(ma, muonLuu ? ghiChu.o.value : null);
          luu.textContent = daLuu(ma) ? "Bỏ lưu" : "Lưu";
          thongBao.textContent = !duoc ? "Máy không cho ghi, chưa cập nhật được." : muonLuu ? "Đã lưu" : "Đã bỏ lưu";
          if (duoc && !muonLuu) ghiChu.o.value = "";
        });
        ghiChu.o.addEventListener("input", () => {   // gõ tới đâu lưu tới đó
          if (!daLuu(ma) && !ghiChu.o.value.trim()) return;
          thongBao.textContent = datLuu(ma, ghiChu.o.value) ? "Đã tự lưu ghi chú" : "Không lưu được ghi chú.";
          luu.textContent = daLuu(ma) ? "Bỏ lưu" : "Lưu";
        });

        function tnNutChep(nhan, chu) {
          const nut = tnNut(nhan, async () => {
            const lan = ++lanChep;
            clearTimeout(henGio);
            const xong = await tnChep(chu);
            if (lan !== lanChep || !khung.isConnected) return;
            thongBao.textContent = xong ? "Đã chép" : "Không chép được.";
            if (xong) henGio = setTimeout(() => {
              if (thongBao.textContent === "Đã chép") thongBao.textContent = "";
            }, 1500);
          });
          nut.disabled = !chu;
          return nut;
        }

        const congCu = el("div", null, "tn-cong-cu");
        const link = routeLink(ma);
        congCu.append(
          tnNutChep("Chép nguyên văn kèm căn cứ", noiDung && canCu ? `${noiDung}\n${canCu}` : ""),
          tnNutChep("Chép trích dẫn", canCu),
          tnNutChep("Chép đường dẫn", link.href || "")
        );
        khung.append(congCu, ghiChu.label, luu);
        if (!coChu) khung.append(el("p", "Chưa có nguyên văn của Điều, khoản hoặc điểm.", "tn-mo"));
        if (!canCu) {
          khung.append(el("p", "Thiếu thông tin Điều, văn bản hoặc ngày ban hành hợp lệ để lập căn cứ.", "tn-mo"));
        }
        khung.append(thongBao);
      });
    }


    function tnKhung(tieuDe, ve) {
      prepareDialog(tieuDe, "wide");
      addBack();
      const khung = el("div", null, "tn-khung");
      body.append(khung);
      ve(khung);
    }

    /* So sánh luật mới với luật bị thay thế: ghép Điều theo tên và nội dung gần nhau nhất */
    function tnCapThayThe(docId) {
      const goc = tnIdGoc(docId);
      for (const e of edges) {
        if (e.loai !== "thay_the_van_ban" || !e.nguon_ma || !e.dich_ma) continue;
        const moi = tnIdGoc(owner(e.nguon_ma)), cu = tnIdGoc(owner(e.dich_ma));
        if (!docs.has(moi) || !docs.has(cu) || moi !== goc && cu !== goc) continue;
        const coDieu = id => orderedUnits(id).some(c => units.get(c).cap === "dieu");
        const hn = documents.filter(d => d.hop_nhat_cua === cu && coDieu(d.id)).sort((a, b) => tnNgay(b.ngay_ban_hanh).localeCompare(tnNgay(a.ngay_ban_hanh)))[0];
        const banCu = hn ? hn.id : cu;
        if (coDieu(moi) && coDieu(banCu)) return { moi, cu: banCu };
      }
      return null;
    }
    function tnChuDieu(ma) {
      return [unitTitle(units.get(ma), ma), ...[ma, ...tnMaCon(ma)].map((c, i) => i ? tnVanBanDonVi(c) : boCT(units.get(c).noi_dung || ""))].filter(Boolean).join("\n");
    }
    function tnBoTu(chu) { return new Set(fold(chu).split(/[^a-z0-9]+/).filter(w => w.length > 1)); }
    function tnGiong(a, b) {
      if (!a.size || !b.size) return 0;
      let n = 0;
      for (const w of a) if (b.has(w)) n++;
      return n / (a.size + b.size - n);
    }
    const tnKhoGhep = new Map();
    function tnGhepDieu(moi, cu) {
      const khoa = moi + "|" + cu;
      if (tnKhoGhep.has(khoa)) return tnKhoGhep.get(khoa);
      const lay = id => orderedUnits(id).filter(c => units.get(c).cap === "dieu").map(ma => ({ ma, t: tnBoTu(units.get(ma).tieu_de || ""), n: tnBoTu(tnChuDieu(ma)) }));
      const A = lay(moi), B = lay(cu), cap = [];
      for (const a of A) for (const b of B) {
        const d = tnGiong(a.t, b.t) * .55 + tnGiong(a.n, b.n) * .45;
        if (d >= .42) cap.push([d, a.ma, b.ma]);
      }
      cap.sort((x, y) => y[0] - x[0]);
      const theoMoi = new Map(), daDung = new Set();
      for (const [d, a, b] of cap) if (!theoMoi.has(a) && !daDung.has(b)) { theoMoi.set(a, { ma: b, d }); daDung.add(b); }
      const kq = { A: A.map(x => x.ma), con: B.map(x => x.ma).filter(m => !daDung.has(m)), theoMoi };
      tnKhoGhep.set(khoa, kq);
      return kq;
    }
    function thayTheView(docId) {
      tnKhung("So sánh luật cũ – luật mới", khung => {
        const c = tnCapThayThe(docId);
        if (!c) { khung.append(el("p", "Chưa có cặp văn bản thay thế trong kho.", "tn-mo")); return; }
        const cap = el("p");
        cap.append("Cũ · ", routeLink(c.cu), " | Mới · ", routeLink(c.moi));
        const g = tnGhepDieu(c.moi, c.cu);
        khung.append(cap, el("p", `Máy ghép ${g.theoMoi.size} Điều theo tên và nội dung gần nhau nhất, có thể ghép chưa đúng; đọc lại nguyên văn trước khi dùng. ` +
          `${g.A.length - g.theoMoi.size} Điều mới không có Điều cũ gần giống, ${g.con.length} Điều cũ không có Điều mới gần giống.`, "tn-mo"));
        const noi = el("div", null, "tn-ket-qua");
        const ten = ma => unitTitle(units.get(ma), ma);
        const cot = (the, chuCu, chuMoi) => {
          const doi = el("div", null, "tn-hai-cot"), doan = khacTu(chuCu, chuMoi);
          for (const [nhan, dau, rong] of [["Cũ", -1, !chuCu], ["Mới", 1, !chuMoi]]) {
            const o = el("div", null, "tn-o-chu"), chu = el("div", null, "tn-nguyen-van");
            if (rong) chu.append(el("span", "Không có Điều gần giống.", "tn-mo"));
            else for (const { t, k, m } of doan) {
              if (!k) chu.append(document.createTextNode(dau === 1 ? m : t));
              else if (k === dau) chu.append(el(k < 0 ? "del" : "ins", t, k < 0 ? "tn-bo" : "tn-them"));
            }
            o.append(el("strong", nhan), chu);
            doi.append(o);
          }
          the.append(doi);
        };
        for (const a of g.A) {
          const b = g.theoMoi.get(a);
          noi.append(tnChiKhiMo(b ? `Cũ: ${ten(b.ma)}  →  Mới: ${ten(a)}` : `Mới: ${ten(a)} · không có Điều cũ gần giống`, "tn-the-dieu", the => cot(the, b ? tnChuDieu(b.ma) : "", tnChuDieu(a))));
        }
        if (g.con.length) noi.append(tnChiKhiMo(`Điều của luật cũ không có Điều mới gần giống · ${g.con.length}`, "tn-the-dieu", the => {
          for (const b of g.con) the.append(tnChiKhiMo(ten(b), "tn-the-dieu", t2 => cot(t2, tnChuDieu(b), "")));
        }));
        khung.append(noi);
      });
    }

    /* === SƠ ĐỒ TƯ DUY (Codex viết nháp 16/12/2026, Claude ghép) === */
// Trong documentHead(doc), ngay sau khi gắn dòng meta cuối:
// head.append(mmRequestBox(doc)); // Thay head bằng biến DOM chứa dòng meta.


const mmLevels = {
  chuong: "Chương", muc: "Mục", dieu: "Điều",
  khoan: "Khoản", diem: "Điểm", phu_luc: "Phụ lục"
};
const mmVerbs = {
  sua_doi: "Sửa đổi bởi", bo_sung: "Bổ sung bởi",
  huong_dan: "Hướng dẫn bởi", bai_bo: "Bãi bỏ bởi",
  thay_cum_tu: "Thay, bỏ cụm từ bởi", thay_phu_luc: "Phụ lục, biểu mẫu được thay bởi"
};
const mmRoman = Array.from({ length: 30 }, (_, i) => {
  const n = i + 1;
  return "X".repeat(Math.floor(n / 10))
    + ["", "I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX"][n % 10];
});
const mmPalette = ["#2c63a6", "#169a84", "#d1574a"];
let mmData;
let mmFocus;
let mmFrame = 0;
let mmObserver;
let mmInert = [];
let mmRequestId = 0;
let mmNoticeTimer;

function mmFold(value) {
  return fold(String(value ?? "")).toLowerCase().replace(/đ/g, "d")
    .replace(/\s+/gu, " ").trim();
}

function mmIndex() {
  if (mmData) return mmData;
  const documents = docs instanceof Map ? [...docs.values()] : Object.values(docs);
  const byId = new Map(documents.filter(doc => doc?.id).map(doc => [doc.id, doc]));
  const byDoc = new Map();
  const up = new Map();
  const down = new Map();
  const fromCon = new Map();
  const codeOf = new Map();

  for (const [code, unit] of units) {
    codeOf.set(unit, code);
    if (!byDoc.has(unit.id_vb)) byDoc.set(unit.id_vb, []);
    byDoc.get(unit.id_vb).push(code);
    for (const child of unit.con || []) {
      if (!fromCon.has(child) && units.get(child)?.id_vb === unit.id_vb) {
        fromCon.set(child, code);
      }
    }
  }

  for (const [code, unit] of units) {
    const declared = units.get(unit.cha);
    const parentCode = (declared?.id_vb === unit.id_vb && unit.cha !== code)
      ? unit.cha : fromCon.get(code);
    if (!parentCode || parentCode === code) continue;
    up.set(code, parentCode);
    if (!down.has(parentCode)) down.set(parentCode, []);
    down.get(parentCode).push(code);
  }

  const order = new Map();
  for (const [id, codes] of byDoc) {
    const rows = orderedUnits(id);
    const ordered = rows?.[Symbol.iterator] ? Array.from(rows, row => {
      if (typeof row === "string") return row;
      if (Array.isArray(row)) return row[0];
      return codeOf.get(row) || row?.ma || row?.code;
    }) : [];
    const valid = ordered.filter(code => units.get(code)?.id_vb === id);
    const sorted = [...new Set([...valid, ...codes])];
    byDoc.set(id, sorted);
    sorted.forEach((code, i) => order.set(code, i));
  }

  for (const codes of down.values()) {
    codes.sort((a, b) => order.get(a) - order.get(b));
  }

  mmData = { byId, byDoc, up, down };
  return mmData;
}

function mmAncestors(code) {
  const result = [];
  const seen = new Set([code]);
  const { up } = mmIndex();
  while (up.has(code)) {
    code = up.get(code);
    if (seen.has(code)) break;
    seen.add(code);
    result.push(code);
  }
  return result;
}

function mmAtLevel(code, level) {
  return [code, ...mmAncestors(code)].find(key => units.get(key)?.cap === level);
}

function mmChildren(code, level) {
  const codes = mmIndex().down.get(code) || [];
  return level ? codes.filter(key => units.get(key).cap === level) : codes;
}

function mmTree(code) {
  const result = [];
  const seen = new Set();
  const pending = [code];
  while (pending.length) {
    const key = pending.pop();
    if (seen.has(key)) continue;
    seen.add(key);
    result.push(key);
    const children = mmChildren(key);
    for (let i = children.length - 1; i >= 0; i--) pending.push(children[i]);
  }
  return result;
}

function mmActiveDocId() {
  return typeof activeDoc === "string" ? activeDoc : activeDoc?.id;
}

function mmDocName(doc) {
  if (!doc) return "";
  const title = doc.ten || doc.loai || doc.id;
  if (doc.so_hieu && !mmIsVbhn(doc) && mmCoSo.test(doc.loai || "") && !title.startsWith(doc.loai)) return `${doc.loai} ${doc.so_hieu}: ${title}`;
  return doc.so_hieu && !title.includes(doc.so_hieu) ? `${title} (${doc.so_hieu})` : title;
}

/* 31/12/2026: cách ghi căn cứ — "Nghị định 433/2026/NĐ-CP", "Luật Xây dựng số 135/2025/QH15",
   "Nghị định 214/2025/NĐ-CP (văn bản hợp nhất 36/VBHN-BTC)" — không kèm phần ghi chú trong tên. */
const mmCoSo = /^(?:Nghị định|Nghị quyết|Thông tư|Thông tư liên tịch|Quyết định|Công văn|Chỉ thị)$/;
function mmCite(doc) {
  if (!doc) return "";
  if (!doc.so_hieu) return mmDocName(doc);
  const goc = (doc.ten || "").replace(/\s*\([^()]*(?:\([^()]*\)[^()]*)*\)\s*$/, "").trim();
  const so = /^(?:Nghị định|Thông tư|Quyết định) \d+\/\d{4}\/[A-ZĐ-]+/.exec(goc)?.[0];
  if (mmIsVbhn(doc) && so) return `${so} (văn bản hợp nhất ${doc.so_hieu})`;
  if (mmIsVbhn(doc)) return goc && goc.length <= 60 ? `${goc} (văn bản hợp nhất ${doc.so_hieu})` : `Văn bản hợp nhất ${doc.so_hieu}`;
  if (/^(?:Luật|Bộ luật)$/.test(doc.loai || "")) {
    const ten = /^(?:Luật|Bộ luật)(?=\s)/.test(goc) ? goc : `${doc.loai} ${goc}`;
    return goc && ten.length <= 60 && !/sửa đổi/i.test(ten) ? `${ten} số ${doc.so_hieu}` : `${doc.loai} số ${doc.so_hieu}`;
  }
  return [doc.loai, doc.so_hieu].filter(Boolean).join(" ");
}

function mmIsVbhn(doc) {
  return Boolean(doc.hop_nhat_cua)
    || /vbhn|hop[ _-]*nhat/.test(mmFold(`${doc.vai || ""} ${doc.so_hieu || ""}`));
}

function mmRegexEscape(text) {
  return text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function mmPickDoc(query, currentId) {
  const { byId } = mmIndex();
  const all = [...byId.values()];
  const selected = new Set();
  const typeNames = {
    "nghi dinh": "nghi dinh", nd: "nghi dinh",
    "thong tu": "thong tu", tt: "thong tu", luat: "luat"
  };

  function choose(candidates, mention) {
    if (!candidates.length) throw new Error(`Dữ liệu thiếu văn bản “${mention}”.`);
    const preferred = selected.values().next().value || currentId;
    const originals = candidates.filter(doc => !mmIsVbhn(doc));
    if (!candidates.some(doc => doc.id === preferred) && originals.length > 1) {
      /* Nhiều văn bản cùng tên/số (vd Luật Đấu thầu 22/2023 và 60/2026): không tự chọn, hỏi lại */
      throw new Error(`Tên văn bản gõ vào khớp ${originals.length} văn bản: ${originals.map(mmDocName).join("; ")}. Ghi thêm số hiệu, vd “luật 60/2026”.`);
    }
    const best = candidates.find(doc => doc.id === preferred)
      || originals[0] || candidates[0];
    selected.add(best.id);
  }

  const numbers = /\b(?:(nghi dinh|nd|thong tu|tt|luat)\s+(?:so\s+)?(\d+)(?:\s*\/\s*(\d{4})(?:\s*\/\s*([a-z0-9-]+))?)?|(\d+)\s*\/\s*(\d{4})(?:\s*\/\s*([a-z0-9-]+))?)\b/g;
  let rest = query.replace(numbers, (mention, type, n1, y1, s1, n2, y2, s2) => {
    const number = n1 || n2;
    const year = y1 || y2;
    const suffix = s1 || s2;
    choose(all.filter(doc => {
      const [n, y, s] = mmFold(doc.so_hieu).split(/\s*\/\s*/);
      const actualType = mmFold(doc.loai);
      const sameType = !type || actualType === typeNames[type]
        || (mmIsVbhn(doc) && mmFold(doc.ten).includes(typeNames[type]));
      const z = value => String(value ?? "").replace(/^0+(?=\d)/, "");
      return z(n) === z(number) && (!year || y === year) && (!suffix || s === suffix) && sameType;
    }), mention);
    return " ";
  });

  const names = new Map([["luat xay dung", []], ["luat dau thau", []]]);
  for (const doc of all) {
    const title = mmFold(doc.ten);
    const type = mmFold(doc.loai);
    const forms = new Set([title]);
    if (type && title && !title.startsWith(`${type} `)) forms.add(`${type} ${title}`);
    for (const name of forms) {
      if (name.length <= type.length || !name.includes(" ")) continue;
      if (!names.has(name)) names.set(name, []);
      names.get(name).push(doc);
    }
    const short = mmFold(doc.ten).match(/^(?:van ban hop nhat\s+)?(luat xay dung|luat dau thau)\b/);
    if (short && !names.get(short[1]).includes(doc)) names.get(short[1]).push(doc);
  }

  for (const [name, candidates] of [...names].sort(([a], [b]) => b.length - a.length)) {
    const pattern = new RegExp(`(^|[^a-z0-9])${mmRegexEscape(name)}(?=$|[^a-z0-9])`, "g");
    rest = rest.replace(pattern, (_, prefix) => {
      choose(candidates, name);
      return `${prefix} `;
    });
  }

  if (selected.size > 1) throw new Error("Có nhiều văn bản trong yêu cầu. Hãy nhập một số hiệu.");
  const id = selected.values().next().value || currentId;
  if (!byId.has(id)) throw new Error("Mở một văn bản trước.");
  return { id, rest: rest.replace(/\s+/g, " ").trim() };
}

function mmNumber(level, value) {
  if (level === "diem") {
    const point = String(value ?? "").trim().toLowerCase().replace(/\)$/, "");
    return /^(dd|mmddtoken)$/.test(point) ? "đ" : point;
  }
  const text = mmFold(value).replace(/^(?:chuong|muc|phu luc|dieu|khoan)\s+/, "");
  if (["chuong", "muc", "phu_luc"].includes(level)) {
    const roman = mmRoman.indexOf(text.toUpperCase());
    if (roman >= 0) return String(roman + 1);
  }
  return text.replace(/^0+(?=\d)/, "");
}

function mmFindUnit(docId, level, raw, scope, idealCode) {
  const number = mmNumber(level, raw);
  const [base, duplicate] = number.split("~");
  const candidates = (mmIndex().byDoc.get(docId) || []).filter(code => {
    const unit = units.get(code);
    if (unit.cap !== level) return false;
    if (scope && !mmAncestors(code).includes(scope)) return false;
    if (duplicate && !code.endsWith(`~${duplicate}`)) return false;
    const so = mmNumber(level, unit.so);
    return so === base || so === number
      || (idealCode && code.toLowerCase().replace(/~\d+$/, "") === idealCode.toLowerCase());
  });

  if (!duplicate && idealCode) {
    const canonical = candidates.find(code => code.toLowerCase() === idealCode.toLowerCase());
    if (canonical) return canonical;
  }
  if (candidates.length === 1) return candidates[0];

  if (candidates.length > 1 && mmActiveDocId() === docId) {
    if (level === "muc" && !scope) {
      const chapter = mmAtLevel(activeCode, "chuong");
      const local = chapter ? candidates.filter(code => mmAncestors(code).includes(chapter)) : [];
      if (local.length === 1) return local[0];
    }
    const viewing = mmAtLevel(activeCode, level);
    if (candidates.includes(viewing)) return viewing;
  }

  const label = `${mmLevels[level]} ${raw}`;
  if (candidates.length > 1) {
    throw new Error(`Có nhiều bản ghi cho ${label}. Hãy ghi thêm phạm vi hoặc hậu tố mã nếu có.`);
  }
  const within = scope ? ` trong ${mmUnitName(scope)}` : " trong văn bản đã chọn";
  throw new Error(`Dữ liệu thiếu ${label}${within}. Hãy kiểm tra số và phạm vi.`);
}

function mmWords(text) {
  return mmFold(text).match(/[a-z0-9]+/g) || [];
}

function mmTopic(query, id) {
  const text = query.replace(/\b(?:so do|tu duy|quy dinh|ve|lam|tao|cho|toi)\b/g, " ");
  const keywords = [...new Set(mmWords(text))];
  if (!keywords.length) return [];
  const { byId, byDoc } = mmIndex();
  const selected = byId.get(id);
  const groups = new Set(Array.isArray(selected.bo) ? selected.bo : []);
  const contains = (haystack, words) => {
    const terms = new Set(mmWords(haystack));
    return words.every(word => terms.has(word));
  };

  function matches(docId) {
    const hits = [];
    for (const code of byDoc.get(docId) || []) {
      const unit = units.get(code);
      if (unit.cap !== "dieu") continue;
      const title = contains(unit.tieu_de, keywords);
      if (!title) {
        const fullText = [unit.tieu_de, ...mmTree(code).map(key => units.get(key).noi_dung || "")].join(" ");
        if (!contains(fullText, keywords)) continue;
      }
      hits.push({ code, title, local: docId === id });
    }
    return hits;
  }

  const found = matches(id);
  if (found.length < 3) {
    for (const doc of byId.values()) {
      if (doc.id !== id && Array.isArray(doc.bo) && doc.bo.some(group => groups.has(group))) {
        found.push(...matches(doc.id));
      }
    }
  }
  return found.sort((a, b) => Number(b.title) - Number(a.title) || Number(b.local) - Number(a.local))
    .slice(0, 12).map(hit => hit.code);
}

function parseRequest(text, docId) {
  try {
    // Giữ riêng điểm d và điểm đ khi gọi fold().
    const raw = String(text ?? "").normalize("NFC").trim();
    const protectedText = raw.replace(
      /(^|[^\p{L}\p{N}])(?:điểm|diem)\s+đ(?=$|[^\p{L}\p{N}])/giu,
      "$1diem mmddtoken"
    );
    const { id, rest } = mmPickDoc(mmFold(protectedText), docId);
    const parts = new Map();
    const refs = /\b(phu luc|chuong|muc|dieu|khoan|diem)\s+([a-z0-9]+(?:~[0-9]+)?)(?![a-z0-9~])/g;
    for (const [, name, token] of rest.matchAll(refs)) {
      const level = name === "phu luc" ? "phu_luc" : name;
      const value = mmNumber(level, token);
      const valid = level === "diem" ? /^[a-zđ]$/u.test(value)
        : /^\d+[a-z]?(?:~\d+)?$/.test(value);
      if (!valid) continue;
      if (parts.has(level) && mmNumber(level, parts.get(level)) !== value) {
        throw new Error(`Có nhiều số ${mmLevels[level].toLowerCase()}. Hãy ghi một phạm vi.`);
      }
      parts.set(level, level === "diem" ? value : token);
    }

    if (parts.has("phu_luc")) {
      if (parts.size > 1) throw new Error("Hãy nhập riêng số Phụ lục cần xem.");
      return { kind: "phu_luc", code: mmFindUnit(id, "phu_luc", parts.get("phu_luc")), docId: id };
    }

    if (parts.has("khoan") && !parts.has("dieu")) throw new Error("Hãy ghi thêm số Điều.");
    if (parts.has("diem") && !parts.has("khoan")) throw new Error("Hãy ghi thêm số khoản và số Điều.");

    let code;
    for (const level of ["chuong", "muc", "dieu", "khoan", "diem"]) {
      if (!parts.has(level)) continue;
      const rawNumber = parts.get(level);
      const base = mmNumber(level, rawNumber).split("~")[0];
      let ideal;
      if (level === "dieu") ideal = `${id}/D${base}`;
      if (level === "khoan") ideal = `${code}/K${base}`;
      if (level === "diem") ideal = `${code}/${base}`;
      code = mmFindUnit(id, level, rawNumber, code, ideal);
    }
    if (code) return { kind: units.get(code).cap, code, docId: id };

    if (!mmWords(rest).length
      || /\b(?:tong quan|toan bo|toan van|ca luat|tong the|khai quat)\b/.test(rest)) {
      return { kind: "overview", code: null, docId: id };
    }

    const codes = mmTopic(rest, id);
    if (!codes.length) {
      throw new Error("Chưa tìm được Điều phù hợp. Thử “điều 3”, “tổng quan” hoặc từ khóa ngắn hơn.");
    }
    return { kind: "topic", code: null, docId: id, codes, topic: raw };
  } catch (error) {
    return { error: error.message };
  }
}

function mmCut(value, limit) {
  const text = window.boCT(String(value ?? "")).trim();
  if (text.length <= limit) return text;
  const start = text.slice(0, limit);
  const boundary = start.search(/\s+\S*$/u);
  return `${(boundary > 0 ? start.slice(0, boundary) : start).trimEnd()}…`;
}

function mmLead(value) {
  const text = String(value ?? "").replace(/\s+/gu, " ").trim();
  const low = text.toLowerCase();
  const cuts = [" là ", " gồm ", " bao gồm "].map(w => low.indexOf(w)).filter(i => i > 0 && i < 90);
  if (cuts.length) return text.slice(0, Math.min(...cuts)).trim();
  const colon = text.indexOf(":");
  if (colon > 0 && colon < 90) return text.slice(0, colon).trim();
  return mmCut(text, 70);
}

function mmUnitName(code, title = false) {
  const unit = units.get(code);
  if (!unit) return code || "";
  const label = [mmLevels[unit.cap], unit.so].filter(Boolean).join(" ") || code;
  return title && unit.tieu_de?.trim() ? `${label}. ${unit.tieu_de.trim()}` : label;
}

function mmBasis(code) {
  const unit = units.get(code);
  const doc = mmIndex().byId.get(unit.id_vb);
  const article = mmAtLevel(code, "dieu");
  const clause = mmAtLevel(code, "khoan");
  const docLabel = mmCite(doc);
  if (unit.cap === "diem") {
    return [mmUnitName(code).replace(/^Điểm/, "điểm"), mmUnitName(clause).replace(/^Khoản/, "khoản"),
      mmUnitName(article), docLabel].filter(Boolean).join(" ");
  }
  if (unit.cap === "khoan") {
    return [mmUnitName(code).replace(/^Khoản/, "khoản"), mmUnitName(article), docLabel]
      .filter(Boolean).join(" ");
  }
  return [mmUnitName(code), docLabel].filter(Boolean).join(" ");
}

function mmEdges(codes) {
  return [...new Set(codes)].flatMap(code => {
    const list = incoming instanceof Map ? incoming.get(code)
      : typeof incoming === "function" ? incoming(code) : incoming?.[code];
    return Array.isArray(list)
      ? list.filter(edge => Object.prototype.hasOwnProperty.call(mmVerbs, edge.loai))
      : [];
  });
}

function mmDate(value) {
  const date = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(value || ""));
  return date ? `${date[3]}/${date[2]}/${date[1]}` : String(value || "");
}

function mmToday() {
  const now = new Date();
  const two = n => String(n).padStart(2, "0");
  return `${now.getFullYear()}-${two(now.getMonth() + 1)}-${two(now.getDate())}`;
}

function mmFuture(value, today) {
  return /^\d{4}-\d{2}-\d{2}$/.test(value || "") && value > today;
}

function mmSourceId(edge) {
  return units.get(edge.nguon_ma)?.id_vb || String(edge.nguon_ma || "").split("/")[0];
}

function mmSourceName(edge) {
  if (!edge.nguon_ma) return "nguồn chưa có mã";
  if (units.has(edge.nguon_ma)) return refName(edge.nguon_ma) || edge.nguon_ma;
  const ma = String(edge.nguon_ma);   // 01/01/2027: nguồn ngoài kho, nguồn cấp văn bản
  return ma.startsWith("NGOAI:") ? ngoaiName(ma) : refName(ma) || ma;
}

function mmSourceDoc(edge) {
  if (String(edge.nguon_ma || "").startsWith("NGOAI:")) return ngoaiName(vbNguon(edge.nguon_ma));
  const id = mmSourceId(edge);
  const doc = mmIndex().byId.get(id);
  return doc ? [doc.loai, doc.so_hieu || doc.ten].filter(Boolean).join(" ")
    : id ? `${id} (thiếu bản ghi văn bản)` : "nguồn chưa có mã";
}

function mmTags(edges, grouped = false) {
  if (!grouped) {
    return edges.map(edge => ({
      code: edge.nguon_ma,
      text: `${mmVerbs[edge.loai]} ${mmSourceName(edge)}`
        + (edge.hieu_luc_tu ? ` (HL ${mmDate(edge.hieu_luc_tu)})` : "")
        + (mmFold(edge.nhan) === "suy luan" ? " · Suy luận" : "")
    }));
  }

  const groups = new Map();
  for (const edge of edges) {
    const key = `${edge.loai}/${mmSourceId(edge)}`;
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key).push(edge);
  }
  return [...groups.values()].map(group => {
    const first = group[0];
    const dates = [...new Set(group.map(edge => mmDate(edge.hieu_luc_tu)).filter(Boolean))];
    const inferred = group.filter(edge => mmFold(edge.nhan) === "suy luan").length;
    return {
      code: group.find(edge => units.has(edge.nguon_ma))?.nguon_ma,
      text: `${mmVerbs[first.loai]} ${mmSourceDoc(first)} (${group.length} chỗ)`
        + (dates.length === 1 ? ` · HL ${dates[0]}` : "")
        + (inferred ? ` · ${inferred} cạnh suy luận` : "")
    };
  });
}

/* 01/01/2027: tóm tắt soạn sẵn viết theo chữ của văn bản đang có trên trang, nên văn bản sửa đổi, bãi bỏ đến sau phải hiện thành nhãn
   (trước đây nhánh có tóm tắt thì giấu hết nhãn, dễ lấy nhầm mức đã bị bãi bỏ). Gom theo văn bản sửa đổi; bỏ văn bản đã gộp vào bản hợp nhất
   và văn bản tóm tắt đã nhắc số hiệu. */
function mmDoi(codes, today, chu = "", tren = false) {      // tren: nhãn chung ở đầu sơ đồ, việc bãi bỏ đã có lời báo riêng
  const goc = codes[0], id = units.get(goc)?.id_vb, nhom = new Map();
  const gop = new Set((DU_LIEU.nguon?.[id]?.hn?.sua || []).map(x => x.so));
  for (const edge of mmEdges(codes)) {
    if (edge.loai === "huong_dan" || tren && edge.loai === "bai_bo") continue;
    const ma = String(edge.nguon_ma || ""), ngoai = ma.startsWith("NGOAI:"), vb = ngoai ? null : mmIndex().byId.get(mmSourceId(edge));
    const so = ngoai ? (/^NGOAI:(\d+\/\d{4}\/[^/]+)/.exec(ma)?.[1] || "") : vb?.so_hieu || "";
    if (!so || gop.has(so) || chu.includes(so)) continue;
    if (String(units.get(edge.dich_ma)?.noi_dung || "").includes(`(Bổ sung theo ${so}`)) continue;      // chính khoản, điểm này do văn bản đó thêm vào
    const k = so + "/" + (edge.hieu_luc_tu || "");
    if (!nhom.has(k)) nhom.set(k, { so, ten: vb ? [vb.loai, so].filter(Boolean).join(" ") : (/\/NĐ-CP$/.test(so) ? "Nghị định " : /\/TT-/.test(so) ? "Thông tư " : "văn bản ") + so, ngay: edge.hieu_luc_tu, ds: [] });
    nhom.get(k).ds.push(edge);
  }
  const ra = [...nhom.values()].sort((a, c) => String(a.ngay || "").localeCompare(String(c.ngay || ""))).map(({ ten, ngay, ds }) => {
    const bo = ds.some(e => e.loai === "bai_bo" && e.dich_ma === goc), motPhan = !bo && ds.every(e => e.loai === "bai_bo");
    const sau = mmFuture(ngay, today), viec = bo ? "bãi bỏ" : motPhan ? "bãi bỏ một phần" : ds.every(e => e.loai === "bo_sung") ? "bổ sung" : "sửa đổi";
    return { code: ds.find(e => units.has(e.nguon_ma))?.nguon_ma, tron: true,
      text: sau ? `Từ ${mmDate(ngay)} bị ${viec} bởi ${ten}`.replace("bị bổ sung", "được bổ sung").replace("bị sửa đổi", "được sửa đổi") : `Đã ${bo || motPhan ? "bị" : "được"} ${viec} bởi ${ten}${ngay ? `, từ ${mmDate(ngay)}` : ""}` };
  });
  return ra.length > 4 ? [...ra.slice(0, 1), { text: `… và ${ra.length - 4} văn bản khác`, tron: true }, ...ra.slice(-3)] : ra;
}

function mmCurrent(code, today) {
  const text = units.get(code)?.ban_hien_hanh;
  if (!text?.trim()) return "";
  /* Chỉ hiện bản hiện hành khi đơn vị thật sự bị sửa/bổ sung/thay cụm từ (VBHN lệch chữ OCR thì bỏ qua) */
  if (!mmEdges([code]).some(edge => ["sua_doi", "bo_sung", "thay_cum_tu"].includes(edge.loai))) return "";
  const dates = [...new Set(mmEdges([code])
    .filter(edge => ["sua_doi", "bo_sung", "thay_cum_tu"].includes(edge.loai) && mmFuture(edge.hieu_luc_tu, today))
    .map(edge => mmDate(edge.hieu_luc_tu)))];
  const timing = dates.length ? `[Áp dụng từ ${dates.join(", ")}] ` : "";
  return `${timing}${mmCut(text, 300)}`;
}

function mmInactive(code, today) {
  const doc = mmIndex().byId.get(units.get(code)?.id_vb);
  const expired = /^\d{4}-\d{2}-\d{2}$/.test(doc?.het_hieu_luc || "")
    && doc.het_hieu_luc <= today;
  return expired || mmEdges([code, ...mmAncestors(code)])
    .some(edge => edge.loai === "bai_bo" && !mmFuture(edge.hieu_luc_tu, today));
}

function mmRow(code, label, body, options = {}) {
  return { code, label, body, basis: mmBasis(code), ...options };
}

function mmCaption(code) {
  const lead = mmLead(units.get(code).noi_dung);
  return [mmUnitName(code), lead].filter(Boolean).join(" · ");
}

function mmArticleRow(code, topic = false) {
  const article = units.get(code);
  const clauses = mmChildren(code, "khoan");
  const list = clauses.slice(0, 6).map(mmCaption);
  if (clauses.length > 6) list.push(`… và ${clauses.length - 6} khoản khác`);
  return mmRow(code, mmUnitName(code, true), clauses.length ? "" : mmCut(article.noi_dung, 900), {
    list,
    small: topic ? mmDocName(mmIndex().byId.get(article.id_vb)) : "",
    tags: mmTags(mmEdges(mmTree(code)), true)
  });
}

function mmChapterRow(code, articles, doc) {
  const keep = articles.length <= 16 ? articles.length : 14;
  const list = articles.slice(0, keep).map(key => mmUnitName(key, true));
  if (articles.length > keep) list.push(`… và ${articles.length - keep} Điều khác`);
  const first = units.get(articles[0])?.so;
  const last = units.get(articles[articles.length - 1])?.so;
  const range = first && last ? `, Điều ${first}${first !== last ? `–${last}` : ""}` : "";
  return mmRow(code, mmUnitName(code, true), articles.length ? "" : mmCut(units.get(code).noi_dung, 900), {
    list, basis: `${mmUnitName(code)}${range} ${mmCite(doc)}`
  });
}

function mmOverviewIntro(doc, codes, chapters, articles) {
  const values = [
    doc.ngay_ban_hanh ? `Ban hành ${mmDate(doc.ngay_ban_hanh)}` : "Thiếu ngày ban hành",
    doc.hieu_luc ? `Hiệu lực từ ${mmDate(doc.hieu_luc)}${doc.hieu_luc_ghi_chu ? " (theo văn bản gốc)" : ""}` : "Thiếu ngày hiệu lực",
    `${chapters.length} Chương, ${articles.length} Điều`
  ];
  if (doc.het_hieu_luc) values.push(`Mốc hết hiệu lực ${mmDate(doc.het_hieu_luc)}`);
  const lines = [values.join(" · ")];
  if (codes.some(code => units.get(code).cha && !mmIndex().up.has(code))) {
    lines.push("Một số đơn vị thiếu bản ghi cha. Số liệu được đếm từ các bản ghi có sẵn.");
  }
  const frequency = new Map();
  for (const edge of mmEdges(codes)) {
    if (edge.loai === "bai_bo") continue;
    const key = mmSourceId(edge);
    const count = frequency.get(key) || { name: mmSourceDoc(edge), n: 0 };
    count.n++;
    frequency.set(key, count);
  }
  const top = [...frequency.values()].sort((a, b) => b.n - a.n).slice(0, 5);
  if (top.length) {
    lines.push(`Văn bản sửa đổi, bổ sung, hướng dẫn: ${top.map(item => `${item.name} (${item.n} chỗ)`).join(", ")}.`);
  }
  return lines;
}

function mmBuild(request) {
  const { kind, code, docId } = request;
  const { byId, byDoc } = mmIndex();
  const doc = byId.get(docId);
  const unit = units.get(code);
  const today = mmToday();
  const model = {
    title: "", hub: "", detail: "", subtitle: mmDocName(doc), intro: [],
    introTags: [], rows: [], docs: new Set([docId]), today
  };

  if (kind === "overview") {
    const codes = byDoc.get(docId) || [];
    const articles = codes.filter(key => units.get(key).cap === "dieu");
    const chapters = codes.filter(key => units.get(key).cap === "chuong");
    model.title = `Tổng quan ${doc.ten || doc.loai || doc.id}`;
    model.hub = mmCut(doc.ten || doc.loai || doc.id, 55);
    model.detail = doc.so_hieu || "";
    model.intro = mmOverviewIntro(doc, codes, chapters, articles);
    if (chapters.length) {
      const byChapter = new Map(chapters.map(key => [key, []]));
      const loose = [];
      for (const article of articles) {
        const chapter = mmAtLevel(article, "chuong");
        if (byChapter.has(chapter)) byChapter.get(chapter).push(article);
        else loose.push(article);
      }
      model.rows = chapters.map(key => mmChapterRow(key, byChapter.get(key), doc));
      model.rows.push(...loose.map(key => mmArticleRow(key)));
    } else {
      model.rows = articles.map(key => mmArticleRow(key));
    }
  } else if (kind === "topic") {
    model.title = request.topic;
    model.hub = request.topic;
    model.rows = request.codes.map(key => mmArticleRow(key, true));
    model.docs = new Set(request.codes.map(key => units.get(key).id_vb));
    model.subtitle = [...model.docs].map(id => mmDocName(byId.get(id))).filter(Boolean).join(" · ");
    model.intro = [`Tìm được ${model.rows.length} Điều để hiển thị.`];
  } else {
    const article = mmAtLevel(code, "dieu");
    const clause = mmAtLevel(code, "khoan");
    const direct = mmEdges([code]);
    /* Bãi bỏ: xét cả cấp cha (khoản, Điều, Mục, Chương); mỗi cạnh nói đúng đơn vị bị bãi bỏ */
    const repeals = mmEdges([code, ...mmAncestors(code)]).filter(edge => edge.loai === "bai_bo");
    const roleOf = edge => edge.dich_ma === code
      ? (kind === "dieu" ? "Điều này" : `${mmUnitName(code)} này`)
      : `${mmUnitName(edge.dich_ma)} (chứa nội dung này)`;
    const dau = model.intro.length;
    for (const edge of repeals) {
      if (mmFuture(edge.hieu_luc_tu, today)) {
        model.intro.push(`${roleOf(edge)} sẽ bị bãi bỏ từ ${mmDate(edge.hieu_luc_tu)} theo ${mmSourceName(edge)}.`);
      } else if (edge.hieu_luc_tu) {
        model.intro.push(`${roleOf(edge)} đã bị bãi bỏ bởi ${mmSourceName(edge)}.`);
      } else {
        model.intro.push(`${roleOf(edge)} bị bãi bỏ bởi ${mmSourceName(edge)} (dữ liệu thiếu ngày hiệu lực).`);
      }
    }
    if (doc.het_hieu_luc && !mmFuture(doc.het_hieu_luc, today)) {
      model.intro.push(`Mốc hết hiệu lực của văn bản: ${mmDate(doc.het_hieu_luc)}.`);
    }
    model.canhBao = model.intro.slice(dau);

    model.introTags = mmTags([
      ...direct, ...repeals.filter(edge => !direct.includes(edge))
    ]);
    model.hub = mmUnitName(code);
    if (kind === "diem") {
      model.hub = [model.hub, mmUnitName(clause), mmUnitName(article)].filter(Boolean).join(" ");
    } else if (kind === "khoan") {
      model.hub = [model.hub, mmUnitName(article)].filter(Boolean).join(" ");
    }
    model.detail = unit.tieu_de || "";
    model.title = [model.hub, model.detail].filter(Boolean).join(" · ");

    if (kind === "dieu") {
      const clauses = mmChildren(code, "khoan");
      if (clauses.length && unit.noi_dung?.trim()) model.intro.push(mmCut(unit.noi_dung, 420));
      model.rows = clauses.length ? clauses.map(key => {
        const points = mmChildren(key, "diem");
        return mmRow(key, mmCaption(key), mmCut(units.get(key).noi_dung, 420), {
          list: points.map(point => `${units.get(point).so}) ${mmCut(units.get(point).noi_dung, 160)}`),
          current: mmCurrent(key, today),
          tags: [...mmTags(mmEdges([key])), ...points.flatMap(point =>
            mmTags(mmEdges([point])).map(tag => ({ ...tag, text: `${mmUnitName(point)}: ${tag.text}` })))]
        });
      }) : [mmRow(code, "Nội dung", mmCut(unit.noi_dung, 900), {
        current: mmCurrent(code, today)
      })];
    } else if (kind === "khoan") {
      const points = mmChildren(code, "diem");
      if (points.length && unit.noi_dung?.trim()) model.intro.push(unit.noi_dung);
      const current = mmCurrent(code, today);
      if (points.length && current) model.intro.push(`Bản hiện hành của khoản: ${current}`);
      model.rows = points.length ? points.map(key =>
        mmRow(key, mmCaption(key), units.get(key).noi_dung, {
          current: mmCurrent(key, today), tags: mmTags(mmEdges([key]))
        })
      ) : (String(unit.noi_dung || "").match(/[^]*?(?:[;.](?=\s|$)|$)/g) || [])
        .map(part => part.trim()).filter(Boolean)
        .map((part, i) => mmRow(code, mmLead(part) || "Nội dung", part, {
          current: i === 0 ? current : ""
        }));
    } else if (kind === "diem") {
      model.rows = [mmRow(code, "Nội dung", unit.noi_dung, { current: mmCurrent(code, today) })];
    } else {
      const articles = (byDoc.get(docId) || []).filter(key =>
        units.get(key).cap === "dieu" && mmAncestors(key).includes(code));
      if (unit.noi_dung?.trim()) model.intro.push(mmCut(unit.noi_dung, 420));
      model.rows = articles.map(key => mmArticleRow(key));
      if (!model.rows.length && kind === "phu_luc") {
        model.rows = mmChildren(code).map(key =>
          mmRow(key, mmUnitName(key, true), mmCut(units.get(key).noi_dung, 900), {
            tags: mmTags(mmEdges([key]))
          }));
      }
    }

    if (!model.rows.length) model.rows = [mmRow(code, "Nội dung", mmCut(unit.noi_dung, 900))];
  }

  if (!model.rows.length) throw new Error("Dữ liệu của văn bản chưa có đơn vị để dựng sơ đồ.");
  return model;
}

function mmNode(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text != null) node.append(window.veCT(String(text)));
  return node;
}

function mmButton(text, className, handler) {
  const button = mmNode("button", className, text);
  button.type = "button";
  button.addEventListener("click", handler);
  return button;
}

/* Nút Trở lại của trình duyệt / điện thoại: đóng ô xem nhanh, rồi đóng sơ đồ, về lại trang đang đọc */
let mmHist = 0, mmPopping = false, mmAfterPop = null;
function mmPush() { mmHist++; history.pushState({ mm: mmHist }, "", location.href); }
function mmHistBack(depth) {
  const n = mmHist - depth;
  if (n <= 0) return false;
  mmHist = depth; mmPopping = true; history.go(-n);
  return true;
}
window.addEventListener("popstate", ev => {
  if (mmPopping) { mmPopping = false; const f = mmAfterPop; mmAfterPop = null; if (f) f(); return; }
  const depth = (ev.state && ev.state.mm) || 0;
  mmHist = depth;
  if (depth < 2) mmPeekHideRaw();
  if (depth < 1) mmCloseRaw(true);
});
function mmGo(code) {
  mmPeekHideRaw();
  mmCloseRaw(false);
  if (mmHist > 0) { mmAfterPop = () => { location.hash = code; }; mmHistBack(0); }
  else location.hash = code;
}
let mmPeekCode = "";
/* 18/12/2026: bấm "điểm a khoản 1" phải thấy cả câu dẫn của khoản (mức phạt, "các hành vi sau") */
function leadOf(code) {
  const u = units.get(code);
  if (!u || u.cap !== "diem" || !u.cha) return "";
  const k = units.get(u.cha);
  if (!k || k.cap !== "khoan" || !k.noi_dung) return "";
  return (k.so ? k.so + ". " : "") + k.noi_dung;
}
function withLead(code, text) {
  const lead = leadOf(code), u = units.get(code);
  if (!lead || !text) return text;
  return lead + "\n   " + (u.so ? u.so + ") " : "") + text;
}
function mmJump(code, trigger) {      /* bấm nhánh / căn cứ: hiện nguyên văn tại chỗ, không rời sơ đồ */
  const peek = document.getElementById("mm-peek");
  const unit = units.get(code);
  if (!peek) return;
  if (!unit) {
    mmPeekCode = "";
    document.getElementById("mm-peek-title").textContent = mmUnitName(code, true) || code;
    document.getElementById("mm-peek-body").replaceChildren(mmNode("p", "", "Chưa có nguyên văn đơn vị này trong dữ liệu."));
    mmPeekShow(trigger);
    return;
  }
  mmPeekCode = code;
  const name = mmBasis(code);
  document.getElementById("mm-peek-title").textContent = name ? name.charAt(0).toUpperCase() + name.slice(1) : mmUnitName(code, true);
  const body = document.getElementById("mm-peek-body");
  body.replaceChildren();
  for (const line of withLead(code, mmFullText(code, 12000)).split("\n")) body.append(mmNode("p", "", line));
  if (mmCurrent(code)) body.append(mmNode("h4", "", "Nội dung hiện hành (sau sửa đổi)"), Object.assign(mmNode("p", "", unit.ban_hien_hanh), { style: "white-space:pre-wrap" }));
  // 18/12/2026: hiện luôn nguyên văn các điều, khoản mà đơn vị này dẫn tới
  for (const ref of mmRefs(code)) {
    body.append(mmNode("h4", "", "Nguyên văn " + (mmBasis(ref) || mmUnitName(ref, true))));
    for (const line of withLead(ref, mmFullText(ref, 4000)).split("\n")) body.append(mmNode("p", "", line));
    if (mmCurrent(ref)) body.append(mmNode("h4", "", "Nội dung hiện hành (sau sửa đổi)"), Object.assign(mmNode("p", "", units.get(ref).ban_hien_hanh), { style: "white-space:pre-wrap" }));
  }
  const tags = mmTags(mmEdges([code, ...mmAncestors(code)]));
  if (tags.length) {
    body.append(mmNode("h4", "", "Sửa đổi, hướng dẫn, bãi bỏ"));
    for (const t of tags) body.append(mmNode("p", "", "• " + t.text));
  }
  mmPeekShow(trigger);
  body.scrollTop = 0;
}
function mmPeekShow(trigger) {
  const peek = document.getElementById("mm-peek"), box = peek.querySelector(".mm-peek-box");
  document.getElementById("mm-peek-open").hidden = !mmPeekCode;
  const anchored = !!trigger && innerWidth >= 700;
  peek.classList.toggle("mm-anchored", anchored);
  box.style.left = box.style.top = "";
  if (peek.hidden && mmHist === 1) mmPush();
  peek.hidden = false;
  if (anchored) {
    const r = trigger.getBoundingClientRect(), w = box.offsetWidth, h = box.offsetHeight;
    const left = Math.max(10, Math.min(r.left, innerWidth - w - 10));
    const below = r.bottom + 6;
    const top = below + h <= innerHeight - 10 ? below : Math.max(10, r.top - h - 6);
    box.style.left = left + "px"; box.style.top = top + "px";
  }
  document.getElementById("mm-peek-close").focus({ preventScroll: true });
}
function mmPeekHideRaw() { const p = document.getElementById("mm-peek"); if (p) p.hidden = true; }
function mmPeekHide() {
  const p = document.getElementById("mm-peek");
  if (!p || p.hidden) return;
  mmPeekHideRaw();
  if (mmHist >= 2) mmHistBack(1);
}

function mmRenderTags(container, tags) {
  if (!tags?.length) return;
  const list = mmNode("div", "mm-tags");
  for (const item of tags) {
    const exists = units.has(item.code);
    list.append(exists ? mmButton(item.text, "mm-tag", ev => mmJump(item.code, ev.currentTarget))
      : mmNode("span", "mm-tag", item.tron ? item.text : `${item.text} · Thiếu đơn vị nguồn để mở`));
  }
  container.append(list);
}

function mmRender(model) {
  const sheet = document.getElementById("mm-sheet");
  const shown = model.rows.slice(0, 60);
  const board = mmNode("div", "mm-board" + (shown.length > 8 ? " mm-long" : ""));
  const wires = document.createElementNS("http://www.w3.org/2000/svg", "svg");
  wires.classList.add("mm-wires");
  wires.setAttribute("aria-hidden", "true");
  const hub = mmNode("div", "mm-hub");
  hub.style.gridRow = `1 / span ${shown.length}`;
  hub.append(mmNode("strong", "", model.hub.toLocaleUpperCase("vi")));
  if (model.detail) hub.append(mmNode("span", "", mmCut(model.detail, 60)));  /* vòng tròn chỉ chứa chữ ngắn; tên đầy đủ ở tiêu đề */
  board.append(wires, hub);

  for (const [i, item] of shown.entries()) {
    const color = mmInactive(item.code, model.today) ? "#646d76" : mmPalette[i % mmPalette.length];
    const row = mmNode("div", "mm-row");
    const branch = mmButton(item.label, "mm-branch", ev => mmJump(item.code, ev.currentTarget));
    const card = mmNode("div", "mm-card");
    branch.style.setProperty("--mm-accent", color);
    card.style.setProperty("--mm-accent", color);
    if (item.small) branch.append(mmNode("small", "", item.small));

    const body = mmNode("p");
    body.append(mmNode("strong", "", "Nội dung: "));
    if (item.pill) body.append(mmNode("span", "mm-pill", item.pill));
    if (item.ai) {
      mmRich(body, item.ai);
    } else if (item.body || !item.list?.length) {
      body.append(mmNode("span", "mm-verbatim", item.body || "Dữ liệu thiếu nội dung nguyên văn."));
    }
    card.append(body);

    if (item.list?.length && !item.ai) {
      const list = mmNode("ul");
      for (const line of item.list) list.append(mmNode("li", "", line));
      card.append(list);
    }
    if (item.current && !item.ai) {
      const current = mmNode("p");
      current.append(mmNode("strong", "", "Bản hiện hành: "), mmNode("span", "mm-verbatim", item.current));
      card.append(current);
    }

    const basis = mmNode("p", "mm-basis");
    basis.append(mmNode("strong", "", "Căn cứ: "));
    if (units.has(item.code)) {  /* 17/12/2026: bấm căn cứ → đóng sơ đồ, nhảy tới đúng Điều/khoản trong văn bản */
      const go = mmButton(item.basis, "mm-basis-link", ev => mmJump(item.code, ev.currentTarget));  /* 17/12/2026: hiện ô nguyên văn ngay trong sơ đồ, không rời sơ đồ */
      go.title = "Xem nguyên văn " + item.basis;
      basis.append(go);
    } else basis.append(document.createTextNode(item.basis));
    card.append(basis);
    mmRenderTags(card, item.ai ? item.doi : item.tags);
    row.append(branch, card);
    board.append(row);
  }

  const title = mmNode("h1", "mm-sheet-title", model.title);
  const subtitle = mmNode("p", "mm-subtitle", model.subtitle);
  const intro = mmNode("div", "mm-intro");
  for (const line of model.intro) { const p = mmNode("p"); mmRich(p, line); intro.append(p); }      // "Cách đọc" có chữ đậm **…**
  mmRenderTags(intro, model.introTags);
  if (model.introNode) intro.append(model.introNode);
  if (!intro.childNodes.length) intro.style.display = "none";   /* không có gì để nói thì bỏ khung, khỏi lặp lại tên văn bản */

  sheet.replaceChildren(title, subtitle, intro, board);
  if (model.aiNote) sheet.insertBefore(model.aiNote, board);
  if (model.rows.length > shown.length) {
    sheet.append(mmNode("p", "mm-limit", `Còn ${model.rows.length - shown.length} mục — gõ cụ thể hơn`));
  }

  const legal = [...model.docs].map(id => mmCite(mmIndex().byId.get(id))).filter(Boolean);
  sheet.append(mmNode("p", "mm-footer", `Căn cứ pháp lý: ${legal.join("; ")}.`));
  return board;
}

/* --- TÓM TẮT THEO MẪU bằng Claude (16/12/2026): chỉ chạy khi trang mở trong artifact có quyền "sample" --- */
function mmRich(container, text) {
  for (const [i, part] of String(text).split("**").entries()) {
    if (!part) continue;
    container.append(i % 2 ? mmNode("b", "", part) : window.veCT(part));
  }
}
const mmSampleP = (window.claude && typeof window.claude.use === "function")
  ? Promise.resolve(window.claude.use("sample")).catch(() => null) : Promise.resolve(null);
const mmAiCache = new Map();
let mmAiRun = 0;

function mmRefs(code, max = 6) {
  // Đơn vị được dẫn chiếu: (1) cạnh đi ra trong dữ liệu; (2) không có thì dò "khoản x Điều y" trong chữ,
  // văn bản đích lấy theo số hiệu ghi ở chính đơn vị hoặc câu dẫn của đơn vị cha (vd "…Luật Xây dựng số 135/2025/QH15…, bao gồm:")
  const out = [], seen = new Set([code]);
  const put = c => { if (!seen.has(c) && units.has(c) && out.length < max) { seen.add(c); out.push(c); } };
  const own = c => { const r = [c]; for (const k of children.get(c) || []) r.push(...own(k)); return r; };
  for (const c of own(code)) for (const e of outgoing.get(c) || [])
    if (e.loai !== "sua_doi" && e.loai !== "bo_sung" && e.loai !== "thay_cum_tu" && e.loai !== "bai_bo") put(e.dich_ma);
  if (out.length) return out;
  const u = units.get(code); if (!u) return out;
  const text = [u.tieu_de, u.noi_dung].filter(Boolean).join(" ");
  const findDoc = s => {
    for (const d of docs.values()) for (const h of [d.so_hieu, ...(d.so_hieu_khac || [])])
      if (h && s.includes(h) && d.id !== owner(code)) return d.id;
    return "";
  };
  let doc = findDoc(text);
  for (let c = parent.get(code); !doc && c; c = parent.get(c)) {
    const p = units.get(c); if (p) doc = findDoc([p.tieu_de, p.noi_dung].filter(Boolean).join(" "));
  }
  if (!doc) return out;
  const re = /(?<![\p{L}\p{N}_])(?:điểm\s+([a-zđ])\s+)?(?:khoản\s+(\d+[a-zđ]?)\s+)?điều\s+(\d+[a-zđ]?)(?![\p{L}\p{N}_])/giu;
  for (const m of text.matchAll(re)) {
    let c = `${doc}/D${m[3]}`;
    if (m[2]) c += `/K${m[2]}`;
    if (m[1] && m[2]) c += `/${m[1].toLowerCase()}`;
    put(c);
  }
  return out;
}
function mmFullText(code, limit) {
  const out = [];
  const walk = (key, depth) => {
    const u = units.get(key);
    if (!u || out.join("\n").length > limit) return;
    const head = depth ? mmUnitName(key) + ": " : "";
    out.push(head + [u.tieu_de, u.noi_dung].filter(Boolean).join(". "));
    for (const child of children.get(key) || u.con || []) walk(child, depth + 1);
  };
  walk(code, 0);
  return out.join("\n").slice(0, limit);
}

function mmAiPrompt(model, rows) {
  const per = Math.max(350, Math.min(1500, Math.floor(14000 / rows.length)));
  const data = rows.map((r, i) => ({
    stt: i + 1, ma: r.code, nhan_hien_tai: r.label, can_cu: r.basis,
    sua_doi_huong_dan: (r.tags || []).map(t => t.text).slice(0, 6),
    ban_hien_hanh: r.current ? mmCut(r.current, 900) : undefined,
    nguyen_van: mmFullText(r.code, per)
  }));
  return `Bạn là chuyên viên pháp chế ngành xây dựng – thủy lợi ở Việt Nam, đang làm SƠ ĐỒ TƯ DUY tóm tắt văn bản pháp luật cho cán bộ đọc nhanh.
Đề: "${model.title}" — ${model.subtitle}.
Mỗi nhánh dưới đây kèm nguyên văn. Viết lại từng nhánh theo khuôn:
- "nhan": tên nhánh ngắn gọn, ≤ 40 ký tự, nói đúng việc (vd "Hoạt động xây dựng", "Thời hạn đăng KHLCNT").
- "the": nhãn viên thuốc ≤ 26 ký tự nêu ý chốt hoặc mốc (vd "Đăng ≤ 05 ngày làm việc", "Tối đa 30%", "Định nghĩa", "Sửa đổi từ 01/03/2027", "Đã bãi bỏ").
- "noi_dung": tóm ý bằng câu của mình, 25–60 từ, giữ ĐÚNG mọi con số, mốc, hạn mức, chủ thể; bọc con số và cụm then chốt trong **...** để in đậm. Nếu có "ban_hien_hanh" thì tóm theo bản hiện hành và nói rõ đã sửa bởi văn bản nào, từ ngày nào.
- "can_cu": chép lại đúng trường can_cu (được rút gọn tên văn bản, không thêm điều khoản khác).
Ngoài ra: "phu_de" (1 dòng nêu văn bản, hiệu lực, văn bản sửa đổi nếu có), "cach_doc" (1–2 câu: nhánh nào quan trọng, điểm cần lưu ý), "vong_tron" (≤ 24 ký tự, chữ phụ trong vòng tròn).
CẤM bịa: chỉ dùng thông tin có trong dữ liệu; không chắc thì giữ sát nguyên văn. Trả về đúng một JSON:
{"phu_de":"","cach_doc":"","vong_tron":"","nhanh":[{"stt":1,"nhan":"","the":"","noi_dung":"","can_cu":""}]}
Dữ liệu:
${JSON.stringify(data)}`;
}

function mmAiStatus(model, text, isErr, retry) {
  const note = mmNode("div", "mm-ai" + (isErr ? " mm-ai-err" : ""), text);
  if (retry) note.append(mmButton("Thử lại", "mm-control", retry));
  model.aiNote = note;
  const sheet = document.getElementById("mm-sheet");
  const old = sheet.querySelector(".mm-ai");
  if (old) old.replaceWith(note); else sheet.querySelector(".mm-board")?.before(note);
}

async function mmAi(model, key) {
  const sample = await mmSampleP;
  if (!sample) return;
  const rows = model.rows.slice(0, 40);
  const run = ++mmAiRun;
  const apply = res => {
    if (run !== mmAiRun || document.getElementById("mm-overlay").hidden) return;
    const list = Array.isArray(res?.nhanh) ? res.nhanh : [];
    rows.forEach((r, i) => {
      const n = list.find(x => Number(x.stt) === i + 1) || list[i];
      if (!n?.noi_dung) return;
      r.ai = String(n.noi_dung); r.pill = String(n.the || "").slice(0, 40);
      if (n.nhan) { r.label = String(n.nhan).slice(0, 60); r.small = ""; }
    });
    if (res?.phu_de) model.subtitle = String(res.phu_de);
    if (res?.cach_doc) { model.intro = ["Cách đọc: " + String(res.cach_doc)]; model.introTags = []; }
    if (res?.vong_tron) model.detail = String(res.vong_tron);
    model.aiNote = mmNode("div", "mm-ai", "Nội dung đã được Claude tóm tắt từ nguyên văn. Bấm tên nhánh để mở nguyên văn đối chiếu trước khi trích dẫn.");
    const board = mmRender(model);
    mmObserver?.disconnect(); mmObserver?.observe(board);
    mmScheduleDraw();
  };
  if (mmAiCache.has(key)) return apply(mmAiCache.get(key));
  /* Có báo tiến độ + giới hạn thời gian: trước đây dùng sample.json, trên điện thoại chỉ thấy "đang tóm tắt" mà không biết chạy tới đâu */
  const t0 = Date.now(), ctl = new AbortController();
  let got = 0;
  const tick = () => {
    if (run !== mmAiRun) return clearInterval(timer);
    const sec = Math.round((Date.now() - t0) / 1000);
    mmAiStatus(model, got ? `Claude đang viết tóm tắt… ${got.toLocaleString("vi-VN")} ký tự (${sec} giây)`
      : `Claude đang đọc nguyên văn để tóm tắt… ${sec} giây. Lần đầu có thể phải bấm cho phép trang dùng Claude.`);
    if (sec >= 150) ctl.abort();
  };
  const timer = setInterval(tick, 1000);
  tick();
  try {
    const out = await sample(mmAiPrompt(model, rows), {
      modelTier: "default", signal: ctl.signal,
      onText: ({ text }) => { got = (text || "").length; }
    });
    clearInterval(timer);
    const txt = String(out?.text || "");
    const i = txt.indexOf("{"), j = txt.lastIndexOf("}");
    if (i < 0 || j <= i) throw { message: out?.truncated ? "câu trả lời bị cắt ngang" : "Claude không trả đúng khuôn" };
    const res = JSON.parse(txt.slice(i, j + 1));
    mmAiCache.set(key, res);
    apply(res);
  } catch (e) {
    clearInterval(timer);
    if (run !== mmAiRun) return;
    if (ctl.signal.aborted) e = { message: "quá 150 giây chưa xong" };
    if (e?.code === "not_granted") { model.aiNote = null; document.querySelector("#mm-sheet .mm-ai")?.remove(); return; }
    mmAiStatus(model, "Chưa tóm tắt được (" + (e?.message || e?.code || "lỗi") + "). Đang hiện nguyên văn.", true,
      e?.code === "rate_limited" ? null : () => mmAi(model, key));
  }
}

function mmDraw() {
  const overlay = document.getElementById("mm-overlay");
  if (!overlay || overlay.hidden) return;
  const board = overlay.querySelector(".mm-board");
  const svg = board?.querySelector(".mm-wires");
  if (!svg || getComputedStyle(svg).display === "none") return;
  const origin = board.getBoundingClientRect();
  const hub = board.querySelector(".mm-hub").getBoundingClientRect();
  if (!origin.width || !origin.height) return;

  svg.setAttribute("viewBox", `0 0 ${origin.width} ${origin.height}`);
  const paths = document.createDocumentFragment();
  for (const branch of board.querySelectorAll(".mm-branch")) {
    const box = branch.getBoundingClientRect();
    const x1 = hub.right - origin.left;
    const y1 = hub.top + hub.height / 2 - origin.top;
    const x2 = box.left - origin.left;
    const y2 = box.top + box.height / 2 - origin.top;
    const dx = (x2 - x1) * .55;
    const path = document.createElementNS("http://www.w3.org/2000/svg", "path");
    path.setAttribute("d", `M ${x1} ${y1} C ${x1 + dx} ${y1}, ${x2 - dx} ${y2}, ${x2} ${y2}`);
    path.setAttribute("fill", "none");
    path.setAttribute("stroke", branch.style.getPropertyValue("--mm-accent"));
    path.setAttribute("stroke-width", "1.6");
    paths.append(path);
  }
  svg.replaceChildren(paths);
}

/* 17/12/2026: Tải PDF màu — chụp sơ đồ thành ảnh rồi ghép trang A4 dọc, giữ nguyên màu, không phụ thuộc hộp thoại in */
function mmLoadJs(src) {
  return new Promise((ok, fail) => {
    const hong = () => fail(new Error("không tải được thư viện"));
    const cu = document.querySelector(`script[src="${src}"]`);
    if (cu?.dataset.xong) return ok();
    if (cu) { cu.addEventListener("load", ok); cu.addEventListener("error", hong); return; }      // đang tải dở: đợi chính thẻ đó
    const s = document.createElement("script"); s.src = src;
    s.onload = () => { s.dataset.xong = "1"; ok(); };
    s.onerror = () => { s.remove(); hong(); };      // gỡ thẻ hỏng: lần bấm sau tải lại, không tưởng là đã có thư viện
    document.head.append(s);
  });
}
async function mmPdf() {
  const btn = document.getElementById("mm-pdf");
  const sheet = document.getElementById("mm-sheet");
  const label = btn.textContent;
  btn.disabled = true; btn.textContent = "Đang tạo PDF…";
  const ycBam = mmYc, conDo = () => ycBam === mmYc && !document.getElementById("mm-overlay").hidden;      // sơ đồ lúc bấm vẫn đang mở; so theo yêu cầu chứ không theo số lần mở: bấm Thử lại hay đóng rồi mở lại chính sơ đồ đó thì vẫn xuất
  let tre = 2500;
  const box = document.createElement("div");
  try {
    await mmLoadJs("https://cdnjs.cloudflare.com/ajax/libs/html2canvas/1.4.1/html2canvas.min.js");
    await mmLoadJs("https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js");
    if (mmCho) {      // tóm tắt đang tải thì đợi cho PDF mang tóm tắt, quá 8 giây thì xuất bản đang hiện
      let hen;
      await Promise.race([mmCho.catch(() => {}), new Promise(ok => { hen = setTimeout(ok, 8000); })]);
      clearTimeout(hen);
    }
    if (!conDo()) { tre = 0; return; }      // trong lúc đợi (thư viện, tóm tắt) đã đóng sơ đồ hoặc mở sơ đồ khác: thôi, không xuất nhầm sơ đồ khác, không tải về khi đã đóng
    /* bản sao cố định khổ rộng 1000px để điện thoại và máy tính ra cùng một bố cục */
    box.style.cssText = "position:fixed;left:-10000px;top:0;width:1000px;background:#fff;padding:28px 32px;box-sizing:border-box";
    box.className = "mm-sheet mm-capture";
    box.innerHTML = sheet.innerHTML;
    box.querySelectorAll(".mm-ai button, .mm-limit button").forEach(b => b.remove());
    for (const o of box.querySelectorAll(".mm-cho")) o.textContent = mmChuaXong(o, "xuất");
    const brd = box.querySelector(".mm-board");
    const flat = brd && brd.classList.contains("mm-long");
    if (flat) brd.classList.add("mm-flat");
    document.body.append(box);
    if (brd && !flat) {   /* 19/12/2026: sơ đồ dài hơn 1 trang -> vòng tròn nằm giữa phần nhánh của trang 1 (không rơi xuống đáy trang) */
      const hb = brd.querySelector(".mm-hub"), trangPx = (297 - 16) * box.offsetWidth / (210 - 16);
      const dau = brd.getBoundingClientRect().top - box.getBoundingClientRect().top, cao = brd.offsetHeight;
      if (dau + cao > trangPx) {
        const giua = Math.min(cao, trangPx - dau - 20) / 2;
        hb.style.setProperty("align-self", "start", "important");
        hb.style.marginTop = Math.max(0, giua - hb.offsetHeight / 2) + "px";
      }
    }
    if (brd && !flat) {   /* sơ đồ ít nhánh: vẽ lại dây nối trên bản sao */
      const svg = brd.querySelector(".mm-wires"), o = brd.getBoundingClientRect(), h = brd.querySelector(".mm-hub").getBoundingClientRect();
      svg.setAttribute("viewBox", `0 0 ${o.width} ${o.height}`);
      svg.innerHTML = "";
      for (const b of brd.querySelectorAll(".mm-branch")) {
        const r = b.getBoundingClientRect(), x1 = h.right - o.left, y1 = h.top + h.height / 2 - o.top, x2 = r.left - o.left, y2 = r.top + r.height / 2 - o.top, dx = (x2 - x1) * .55;
        const p = document.createElementNS("http://www.w3.org/2000/svg", "path");
        p.setAttribute("d", `M ${x1} ${y1} C ${x1 + dx} ${y1}, ${x2 - dx} ${y2}, ${x2} ${y2}`);
        p.setAttribute("fill", "none"); p.setAttribute("stroke", b.style.getPropertyValue("--mm-accent")); p.setAttribute("stroke-width", "1.6");
        svg.append(p);
      }
    }
    /* điểm cắt trang an toàn: giữa các hàng nhánh, không cắt ngang chữ */
    const top0 = box.getBoundingClientRect().top;
    const hubR = box.querySelector(".mm-hub")?.getBoundingClientRect();
    const cuts = [...box.querySelectorAll(".mm-row > .mm-card, .mm-intro, .mm-hub, .mm-footer, .mm-ai, .mm-subtitle")]
      .map(e => e.getBoundingClientRect().bottom - top0 + 6)
      .filter(c => !hubR || c <= hubR.top - top0 || c >= hubR.bottom - top0 + 4);   /* không cắt trang ngang qua vòng tròn */
    const canvas = await window.html2canvas(box, { scale: 2, backgroundColor: "#ffffff", useCORS: true, logging: false });
    const { jsPDF } = window.jspdf;
    const pdf = new jsPDF({ orientation: "portrait", unit: "mm", format: "a4" });
    const pw = 210, ph = 297, m = 8, iw = pw - 2 * m, ih = ph - 2 * m;
    const pxPerMm = canvas.width / iw, pageH = ih * pxPerMm, k = canvas.width / box.offsetWidth;
    const safe = cuts.map(c => c * k).sort((a, b) => a - b);
    let y = 0, first = true;
    while (y < canvas.height - 2) {
      let end = Math.min(y + pageH, canvas.height);
      if (end < canvas.height) {
        const c = safe.filter(v => v > y + pageH * .35 && v <= end).pop();
        if (c) end = c;
      }
      const part = document.createElement("canvas");
      part.width = canvas.width; part.height = Math.ceil(end - y);
      const g = part.getContext("2d"); g.fillStyle = "#fff"; g.fillRect(0, 0, part.width, part.height);
      g.drawImage(canvas, 0, y, canvas.width, part.height, 0, 0, canvas.width, part.height);
      if (!first) pdf.addPage();
      pdf.addImage(part.toDataURL("image/jpeg", .92), "JPEG", m, m, iw, part.height / pxPerMm);
      first = false; y = end;
    }
    const ten = (sheet.querySelector(".mm-sheet-title")?.textContent || "So do tu duy").normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/đ/g, "d").replace(/Đ/g, "D").replace(/[^\w\- ]+/g, " ").replace(/\s+/g, " ").trim();
    /* 21/12/2026: trình duyệt mở từ ứng dụng (Zalo, Messenger…) có thể nạp lại trang gốc sau khi tải -> nhớ chỗ đang mở 15 phút */
    try {
      const mmNow = JSON.parse(sessionStorage.getItem("tlpl_mm") || "null");
      if (conDo()) localStorage.setItem("tlpl_pdf", JSON.stringify({ t: Date.now(), hash: location.hash, vao: mmHashVao, req: mmNow && mmNow.req, y: scrollY,      // đã đóng sơ đồ lúc đang vẽ PDF: không nhớ nữa
        mmY: document.getElementById("mm-overlay").scrollTop }));
    } catch (e) {}
    pdf.save(`So do - ${ten}.pdf`);
    btn.textContent = "✔ Đã tải PDF";
  } catch (e) {
    btn.textContent = "Lỗi: " + (e?.message || "không tạo được PDF") + " — dùng nút In";
  } finally {
    box.remove();
    setTimeout(() => { btn.disabled = false; btn.textContent = label; }, tre);
  }
}

function mmScheduleDraw() {
  cancelAnimationFrame(mmFrame);
  mmFrame = requestAnimationFrame(mmDraw);
}

/* Tóm tắt SOẠN SẴN (Gemini soạn theo mẫu PDF, máy kiểm số liệu) — 16/12/2026 */
const mmTT = (typeof window !== "undefined" && window.__TOM_TAT__) || /*__TOM_TAT__*/null || {};
/* 31/12/2026: trên mạng, tóm tắt chia theo văn bản (tt/<mã>.json), mở văn bản nào mới tải văn bản đó; data.tt = {mã: dấu của tệp} */
const mmTai = new Map();
function mmNapTT(ids) {      // -> null khi đã đủ, hoặc lời hứa xong khi tải đủ
  const cho = [];
  for (const id of new Set(ids)) {
    const dau = data.tt?.[id];
    if (!dau || mmTai.get(id) === true) continue;
    if (!mmTai.has(id)) mmTai.set(id, (async () => {
      let j;
      const ngat = new AbortController(), hen = setTimeout(() => ngat.abort(), 30000);      // mạng treo không trả lời: 30 giây cho cả hai lần hỏi, hết thì báo và cho Thử lại
      try {
        for (const cach of ["force-cache", "reload"]) {
          const r = await fetch(`tt/${id}.json?v=${dau}`, { cache: cach, signal: ngat.signal }).catch(() => null);
          const moi = r?.ok ? await r.json().catch(() => null) : null;
          if (moi?.tt) j = moi;      // lần hỏi lại hỏng thì giữ bản đã có
          if (j?.dau === dau || ngat.signal.aborted) break;      // máy chủ còn giữ bản cũ thì hỏi lại một lần, vẫn cũ thì dùng tạm
        }
      } finally { clearTimeout(hen); }
      if (!j?.tt) throw new Error("chưa tải được tóm tắt");
      Object.assign(mmTT, j.tt);
      mmTai.set(id, true);
    })().catch(e => { mmTai.delete(id); throw e; }));
    cho.push(mmTai.get(id));
  }
  /* đợi mọi tệp xong rồi mới báo: tệp nào tải được thì tóm tắt của nó vẫn dùng được dù tệp khác hỏng */
  return cho.length ? Promise.allSettled(cho).then(kq => { if (kq.some(x => x.status === "rejected")) throw new Error("chưa tải đủ tóm tắt"); }) : null;
}
function mmPre(model, request) {
  const { kind, code } = request;
  let used = 0;
  if (kind === "dieu" && mmTT[code]) {
    const s = mmTT[code];
    for (const r of model.rows) {
      const n = s.nhanh?.[r.code];
      if (!n?.noi_dung) continue;
      r.ai = n.noi_dung; r.pill = n.the || ""; if (n.nhan) { r.label = n.nhan; r.small = ""; }
      r.doi = mmDoi(mmTree(r.code), model.today, r.ai + " " + r.pill);
      used++;
    }
    if (used) {
      if (s.vong_tron) model.detail = s.vong_tron;
      if (s.cach_doc) {
        model.intro = [...(model.canhBao || []), "Cách đọc: " + s.cach_doc];
        model.introTags = model.rows.some(r => r.code === code) ? [] : mmDoi([code, ...mmAncestors(code)], model.today, s.cach_doc, true).filter(t => !model.rows.some(r => r.doi?.some(x => x.text === t.text)));
      }
    }
  } else if (kind === "khoan") {
    const d = mmAtLevel(code, "dieu"), n = d && mmTT[d]?.nhanh?.[code];
    if (n?.noi_dung) {
      model.intro = [...(model.canhBao || [])]; model.introTags = mmDoi([code, ...mmAncestors(code)], model.today, n.noi_dung, true);
      const p = mmNode("p"); p.append(mmNode("strong", "", "Tóm tắt khoản: ")); mmRich(p, n.noi_dung);
      model.introNode = p; used++;
    }
  } else {
    for (const r of model.rows) {
      const s = mmTT[r.code];
      if (!s?.tom_tat) continue;
      r.ai = s.tom_tat; r.pill = s.vong_tron || ""; r.doi = mmDoi(mmTree(r.code), model.today, r.ai); used++;
    }
  }
  if (used) model.aiNote = mmNode("div", "mm-ai", "Tóm tắt do AI soạn sẵn theo nguyên văn, máy đã kiểm con số. Bấm tên nhánh để xem nguyên văn trước khi trích dẫn.");
  return used > 0;
}

let mmLan = 0;      // lần mở sau cùng: tóm tắt tải xong muộn thì không vẽ đè sơ đồ khác
const mmHashVao = location.hash;      // địa chỉ lúc trang được mở: sau khi tải PDF, chỉ về chỗ cũ khi trang bị nạp lại đúng địa chỉ này (hoặc địa chỉ đang xem)
let mmCho = null;      // tóm tắt của sơ đồ đang mở còn đang tải: xuất PDF thì đợi
let mmYc = "";      // yêu cầu của sơ đồ đang mở: đang đợi để xuất PDF mà sơ đồ đã đổi sang yêu cầu khác thì thôi
// câu ghi trên bản PDF, bản in khi tóm tắt chưa về kịp; sơ đồ đã có một phần tóm tắt (data-co) thì không gọi cả bản là nguyên văn
const mmChuaXong = (o, luc) => o.dataset.co
  ? `Tóm tắt soạn sẵn chưa tải đủ lúc ${luc}: nhánh đã có tóm tắt là do AI soạn sẵn theo nguyên văn, nhánh còn thiếu hiện theo nguyên văn. Xem nguyên văn trước khi trích dẫn.`
  : `Tóm tắt soạn sẵn chưa tải xong lúc ${luc}: bản này hiện theo nguyên văn.`;
function mmOpen(request, trigger) {
  if (request.error) throw new Error(request.error);
  const model = mmBuild(request);
  const lan = ++mmLan, choTT = mmNapTT([request.code, ...model.rows.map(r => r.code)].filter(Boolean).map(owner));
  const preDone = mmPre(model, request);
  mmCho = choTT;
  try { mmYc = JSON.stringify(request); } catch (e) { mmYc = "?" + lan; }
  if (choTT) {
    model.aiNote = mmNode("div", "mm-ai mm-cho", "Đang tải tóm tắt soạn sẵn…");
    if (preDone) model.aiNote.dataset.co = "1";      // vài nhánh đã có tóm tắt (văn bản tải từ trước), phần còn lại đang tải
  }
  const overlay = document.getElementById("mm-overlay");
  const wasOpen = !overlay.hidden;
  if (!wasOpen) mmFocus = trigger;
  const board = mmRender(model);
  overlay.hidden = false;
  overlay.scrollTop = 0;
  document.body.classList.add("mm-open");
  document.getElementById("mm-close").focus();
  if (!wasOpen) {
    if (mmHist === 0) mmPush();
    mmInert = [...document.body.children].filter(node => node !== overlay && !node.hasAttribute("inert"));
    for (const node of mmInert) node.setAttribute("inert", "");
  }
  if (typeof ResizeObserver === "function") {
    mmObserver ||= new ResizeObserver(mmScheduleDraw);
    mmObserver.disconnect();
    mmObserver.observe(board);
  }
  mmScheduleDraw();
  document.fonts?.ready.then(mmScheduleDraw);
  const hoiAi = () => mmAi(model, JSON.stringify([request.kind, request.code, request.docId, request.query || ""]));
  const conMo = () => lan === mmLan && !overlay.hidden;
  const veLai = hong => {
    if (!conMo()) return;
    model.aiNote = null;
    const co = mmPre(model, request), cuon = overlay.scrollTop, ve = mmRender(model);
    mmObserver?.disconnect(); mmObserver?.observe(ve);
    overlay.scrollTop = cuon;
    mmScheduleDraw();
    if (hong) mmAiStatus(model, co ? "Chưa tải đủ tóm tắt soạn sẵn, nhánh còn thiếu đang hiện theo nguyên văn. " : "Chưa tải được tóm tắt soạn sẵn, sơ đồ đang hiện theo nguyên văn. ", true, () => mmOpen(request, null));
    else if (!co) hoiAi();
  };
  if (choTT) choTT.then(() => veLai(false), () => veLai(true));
  else if (!preDone) hoiAi();
  try { sessionStorage.setItem("tlpl_mm", JSON.stringify({ hash: location.hash, req: request })); } catch (e) {}
}

function mmClose(restoreFocus = true) {
  const overlay = document.getElementById("mm-overlay");
  if (overlay.hidden) return;
  mmPeekHideRaw();
  mmCloseRaw(restoreFocus);
  mmHistBack(0);
}
function mmCloseRaw(restoreFocus = true) {
  const overlay = document.getElementById("mm-overlay");
  if (overlay.hidden) return;
  mmObserver?.disconnect();
  cancelAnimationFrame(mmFrame);
  overlay.hidden = true;
  document.body.classList.remove("mm-open");
  try { sessionStorage.removeItem("tlpl_mm"); localStorage.removeItem("tlpl_pdf"); } catch (e) {}
  for (const node of mmInert) node.removeAttribute("inert");
  mmInert = [];
  if (restoreFocus && mmFocus?.isConnected) mmFocus.focus({ preventScroll: true });
  mmFocus = null;
}

function mmRequestBox(doc) {
  const form = mmNode("form", "mm-request");
  const label = mmNode("label", "", "🧠 Sơ đồ tư duy");
  const input = mmNode("input");
  const status = mmNode("p", "mm-request-status");
  const inputRow = mmNode("div", "mm-input-row");
  const suggestions = mmNode("div", "mm-suggestions");
  const submit = mmNode("button", "mm-control mm-control-primary", "Tạo sơ đồ");

  form.dataset.mmDoc = doc.id;
  input.type = "text";
  input.id = `mm-query-${++mmRequestId}`;
  input.placeholder = "vd: điều 3 · chương 3 · tổng quan · khoản 2 điều 88 · nhật ký thi công";
  input.autocomplete = "off";
  label.htmlFor = input.id;
  status.id = `${input.id}-status`;
  status.setAttribute("role", "status");
  input.setAttribute("aria-describedby", status.id);
  submit.type = "button";

  function run(request, trigger) {
    status.textContent = "";
    input.removeAttribute("aria-invalid");
    try {
      mmOpen(request, trigger);
    } catch (error) {
      status.textContent = error.message;
      input.setAttribute("aria-invalid", "true");
    }
  }

  /* Không dựa vào submit: khung xem file / artifact trên điện thoại (sandbox) chặn gởi form */
  const go = () => run(parseRequest(input.value, doc.id), submit);
  form.addEventListener("submit", event => { event.preventDefault(); go(); });
  submit.addEventListener("click", go);
  input.addEventListener("keydown", event => {
    if (event.key === "Enter" && !event.isComposing) { event.preventDefault(); go(); }
  });
  input.addEventListener("input", () => {
    status.textContent = "";
    input.removeAttribute("aria-invalid");
  });

  function addSuggestion(text, kind, code) {
    const button = mmButton(text, "mm-control", () =>
      run({ kind, code, docId: doc.id }, button));
    suggestions.append(button);
  }

  addSuggestion("Tổng quan văn bản", "overview", null);
  for (const [text, level] of [["Điều đang xem", "dieu"], ["Chương đang xem", "chuong"]]) {
    const button = mmButton(text, "mm-control", () => {
      const code = units.get(activeCode)?.id_vb === doc.id ? mmAtLevel(activeCode, level) : null;
      if (!code) {
        status.textContent = level === "dieu" ? "Bấm chọn một Điều ở mục lục trước." : "Điều đang xem không thuộc Chương nào.";
        return;
      }
      run({ kind: level, code, docId: doc.id }, button);
    });
    suggestions.append(button);
  }

  inputRow.append(input, submit);
  form.append(label, inputRow, suggestions, status);
  return form;
}

function mmInit() {
  const overlay = document.getElementById("mm-overlay");
  if (!overlay) return;

  document.getElementById("mm-close").addEventListener("click", () => mmClose());
  document.getElementById("mm-peek-close").addEventListener("click", mmPeekHide);
  document.getElementById("mm-peek-open").addEventListener("click", () => mmGo(mmPeekCode));
  document.getElementById("mm-peek").addEventListener("click", ev => { if (ev.target.id === "mm-peek") mmPeekHide(); });
  /* ô bật cạnh căn cứ: bấm ra ngoài hoặc cuộn sơ đồ thì đóng */
  document.addEventListener("click", ev => {
    const p = document.getElementById("mm-peek");
    if (!p || p.hidden || !p.classList.contains("mm-anchored")) return;
    if (ev.target.closest(".mm-peek-box, .mm-basis-link, .mm-branch, .mm-tag")) return;
    mmPeekHide();
  }, true);
  document.getElementById("mm-overlay")?.addEventListener("scroll", () => {
    const p = document.getElementById("mm-peek");
    if (p && !p.hidden && p.classList.contains("mm-anchored")) mmPeekHide();
  }, { passive: true });
  document.getElementById("mm-pdf").addEventListener("click", mmPdf);
  document.getElementById("mm-print").addEventListener("click", () => {
    mmDraw();
    window.print();
  });

  document.addEventListener("click", event => {
    const button = event.target.closest?.("[data-mm-shortcut]");
    if (!button) return;
    const status = button.parentElement.querySelector(".mm-shortcut-status");
    const activeId = mmActiveDocId();
    const form = [...document.querySelectorAll(".mm-request")].find(node =>
      node.dataset.mmDoc === activeId && node.getClientRects().length);
    clearTimeout(mmNoticeTimer);
    status.textContent = "";
    if (!form) {
      status.textContent = activeId ? "Chưa tìm thấy ô yêu cầu của văn bản đang mở." : "Mở một văn bản trước";
      mmNoticeTimer = setTimeout(() => { status.textContent = ""; }, 3000);
      return;
    }
    form.scrollIntoView({ block: "center" });
    form.querySelector("input").focus({ preventScroll: true });
  });

  document.addEventListener("keydown", event => {
    if (overlay.hidden) return;
    if (event.key === "Escape") {
      event.preventDefault();
      const peek = document.getElementById("mm-peek");
      if (peek && !peek.hidden) mmPeekHide(); else mmClose();
    } else if (event.key === "Tab") {
      const buttons = [...overlay.querySelectorAll("button:not([disabled])")];
      const first = buttons[0];
      const last = buttons[buttons.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    }
  });

  window.addEventListener("resize", mmScheduleDraw);
  overlay.addEventListener("scroll", mmScheduleDraw, { capture: true, passive: true });
  window.addEventListener("beforeprint", mmDraw);
  window.addEventListener("afterprint", mmScheduleDraw);
  /* in lúc tóm tắt còn đang tải: bản in không mang câu "Đang tải…" mà ghi rõ là bản nguyên văn; in xong trả lại câu cũ */
  window.addEventListener("beforeprint", () => { for (const o of document.querySelectorAll("#mm-sheet .mm-cho")) { o.dataset.cu ??= o.textContent; o.textContent = mmChuaXong(o, "in"); } });
  window.addEventListener("afterprint", () => { for (const o of document.querySelectorAll("#mm-sheet .mm-cho[data-cu]")) { o.textContent = o.dataset.cu; delete o.dataset.cu; } });
  window.matchMedia("print").addEventListener("change", mmDraw);
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", mmInit, { once: true });
} else {
  mmInit();
}

    /* =====================================================================
       CÔNG CỤ (31/12/2026). xuat_trang.py chép tệp này vào mau_trang.html tại
       dấu CONG_CU, cùng phạm vi script, trước lần dựng trang đầu tiên.
       Mỗi công cụ là một mục trong CONG_CU {ten, goi, mo, bt, ve}; mở bằng nút có
       data-tn-mo="<khóa>" hoặc openView({k: "<khóa>", v: ""}).
       Phần nằm giữa hai dấu [LOGIC] không đụng tới giao diện, kiểm bằng
       _cong cu kiem/kiem_cong_cu.js (chạy bằng Node).
       ===================================================================== */
    const CC_TRANG = "https://ngtiens2026-eng.github.io/tro-ly-phap-ly/";
    const ccTep = new Map(), ccDa = new Map();
    function ccTai(ten) {   // tệp dữ liệu đi kèm trang; bản mở từ máy (file:) thì lấy trên mạng
      if (!ccTep.has(ten)) {
        const h = fetch((location.protocol === "file:" ? CC_TRANG : "") + ten, { cache: "no-cache" })
          .then(r => { if (!r.ok) throw Error("HTTP " + r.status); return r.json(); })
          .then(d => {
            if (ten === "van_ban_moi.json") for (const x of d.ds) {   // danh sách do máy tự đưa lên mỗi ngày, có thể đi trước dữ liệu của trang
              if (x.nap && !docs.has(x.nap)) delete x.nap;
              if (!x.nap) {   // trang vừa nạp thêm mà danh sách chưa quét lại: cùng số, cùng ngày ban hành là đã có
                const h = /^(\d+)\/(?:(\d{4})\/)?(VBHN.*)$/i.exec(x.so), m = h ? rcTimVbhn(h[1], h[2], h[3], x.ngay) : rcMuc().so.get(rcKhoa(x.so));
                if (m?.id && m.ngay === x.ngay) x.nap = m.id;
              }
              if (x.dung?.length) {
                x.dung = x.dung.filter(y => docs.has(owner(y[0])));
                if (!x.dung.length) { x.nhom = "cung"; x.ngoaiKho = 1; }   // chỉ đụng tới văn bản mà bản trang đang mở chưa có
              }
            }
            ccDa.set(ten, d); return d;
          });
        h.catch(() => ccTep.delete(ten));
        ccTep.set(ten, h);
      }
      return ccTep.get(ten);
    }
    let vmLay = Date.now();
    document.addEventListener("visibilitychange", () => {   // thẻ mở lâu: quay lại sau hơn một giờ thì hỏi lại danh sách văn bản mới
      if (document.hidden || Date.now() - vmLay < 36e5) return;
      vmLay = Date.now();
      ccTep.delete("van_ban_moi.json");
      ccTai("van_ban_moi.json").catch(() => {});
      const nay = new Date(Date.now() + 7 * 36e5).toISOString().slice(0, 10);
      if (nay === today) return;   // để qua đêm: mọi phép so hiệu lực phải tính theo ngày mới
      const cu = today;
      today = nay;
      rankIx = rankDang = null;      // điểm xếp hạng tính theo văn bản còn hiệu lực hay không
      lucRanh(dungRanh);      // dựng lại lúc rảnh, khỏi khựng ở lần gõ tìm đầu của ngày mới
      if (ccNho.rcc?.ngay === cu) ccNho.rcc.ngay = nay;
      if (curView?.k === "rcc") for (const o of document.querySelectorAll("dialog .tn-khung input[type=date]")) if (o.value === cu) { o.value = nay; o.dispatchEvent(new Event("change")); }
    });
    function ccKhi(ten, khung, ve) {   // đã tải thì vẽ ngay, để bấm Quay lại không bị nháy
      if (ccDa.has(ten)) { ve(ccDa.get(ten)); return; }
      const cho = el("p", "Đang tải dữ liệu…", "tn-mo");
      cho.setAttribute("role", "status");
      khung.append(cho);
      const thu = () => ccTai(ten).then(d => {
        if (!khung.isConnected) return;
        cho.remove(); ve(d); positionDialog();
      }, () => {
        if (!khung.isConnected) return;
        cho.replaceChildren("Chưa tải được dữ liệu, có thể máy đang mất mạng. ", tnNut("Thử lại", () => { cho.textContent = "Đang tải dữ liệu…"; thu(); }));
      });
      thu();
    }
    function ccNgoai(url, chu, lop) {
      if (!/^https:\/\//.test(url || "")) return el("span", chu);
      const a = el("a", chu, lop);
      a.href = url; a.target = "_blank"; a.rel = "noopener noreferrer";
      return a;
    }
    function ccO(nhan, kieu, giaTri, them) {
      const l = el("label", nhan, "tn-truong"), o = el("input");
      o.type = kieu;
      if (giaTri !== undefined && giaTri !== null) o.value = giaTri;
      Object.assign(o, them || {});
      l.append(o);
      return [l, o];
    }
    function ccLuaChon(nhan, ds, giaTri) {
      const l = el("label", nhan, "tn-truong"), o = el("select");
      for (const [v, t] of ds) { const x = el("option", t); x.value = v; o.append(x); }
      o.value = giaTri;
      l.append(o);
      return [l, o];
    }
    function ccDanhDau(nhan, bat, khi) {
      const l = el("label", null, "cc-dau"), o = el("input");
      o.type = "checkbox"; o.checked = !!bat;
      o.addEventListener("change", () => khi(o.checked));
      l.append(o, el("span", nhan));
      return l;
    }
    function ccBoLoc(ds, dang, khi) {   // hàng nút chọn một; ds: [khóa, chữ, số lượng]
      const h = el("div", null, "cc-loc");
      h.setAttribute("role", "group");
      for (const [k, chu, n] of ds) {
        const b = el("button", chu + (n === undefined ? "" : ` (${n})`));
        b.type = "button";
        b.setAttribute("aria-pressed", String(k === dang));
        b.addEventListener("click", () => {
          for (const x of h.children) x.setAttribute("aria-pressed", String(x === b));
          khi(k);
        });
        h.append(b);
      }
      return h;
    }
    function ccNutChep(nhan, layChu, lop) {
      const b = tnNut(nhan, async () => {
        const ok = await tnChep(layChu());
        b.textContent = ok ? "Đã chép" : "Không chép được";
        setTimeout(() => { b.textContent = nhan; }, 1800);
      });
      if (lop) b.classList.add(lop);
      return b;
    }
    function ccTien(o, khi) {   // ô nhập tiền: tự chấm hàng nghìn, giữ con trỏ đúng chỗ
      o.inputMode = "numeric"; o.autocomplete = "off";
      o.addEventListener("input", () => {
        const sau = o.value.slice(o.selectionStart).replace(/\D/g, "").length;
        const so = o.value.replace(/\D/g, "").replace(/^0+(?=\d)/, "").slice(0, 15);
        o.value = so.replace(/\B(?=(\d{3})+(?!\d))/g, ".");
        let i = o.value.length;
        for (let n = 0; i > 0 && n < sau; i--) if (/\d/.test(o.value[i - 1])) n++;
        o.setSelectionRange(i, i);
        khi();
      });
    }
    const ccSo = o => +String(o.value).replace(/\D/g, "") || 0;
    const ccVn = (n, le) => n.toLocaleString("vi-VN", le === undefined ? undefined : { minimumFractionDigits: 0, maximumFractionDigits: le });
    const ccDong = n => ccVn(Math.round(n)) + " đồng";
    function ccNgayDai(iso) {   // 2025-08-04 -> 04 tháng 8 năm 2025 (ngày dưới 10 và tháng 1, 2 thêm số 0 theo NĐ 30/2020)
      const [n, t, g] = String(iso || "").split("-");
      return g ? `${g} tháng ${+t < 3 ? t : +t} năm ${n}` : "";
    }
    const ccNho = {};           // chữ và lựa chọn đang nhập ở từng công cụ, giữ khi bấm Quay lại (không ghi xuống máy)
    const ccLuu = (k, macDinh) => ccNho[k] || (ccNho[k] = macDinh);
    function ccLk(ma, chu) { return inPlace(routeLink(ma, chu), ma); }
    function ccDongChu(ds, the, lop) {   // ["chữ", {ma, chu}, {u, chu}] -> một dòng có liên kết
      const p = el(the || "p", null, "cc-dong" + (lop ? " " + lop : ""));
      for (const x of ds) p.append(typeof x === "string" ? x : x.ma ? ccLk(x.ma, x.chu) : x.u ? ccNgoai(x.u, x.chu) : el("b", x.chu));
      return p;
    }
    const ccThanhChu = ds => ds.map(x => typeof x === "string" ? x : x.chu).join("");

    const CONG_CU = {
      rcc: { bt: "✅", ten: "Rà căn cứ pháp lý", goi: "rà căn cứ pháp lý", mo: "Dán phần căn cứ hoặc mở tệp Word, xem văn bản nào đã hết hiệu lực, đã được sửa đổi hoặc ghi sai ngày.", tim: "ra soat can cu phap ly kiem tra van ban het hieu luc", ve: rcVe },
      vbm: { bt: "🆕", ten: "Văn bản mới", goi: "văn bản mới", mo: "Văn bản trung ương và tỉnh Cà Mau mới ban hành, văn bản nào liên quan văn bản trên trang.", tim: "van ban moi ban hanh cap nhat", ve: vmVe },
      htl: { bt: "⚖️", ten: "Hình thức chọn nhà thầu", goi: "hình thức chọn nhà thầu", mo: "Theo loại gói thầu và giá gói thầu: được dùng hình thức nào, thời gian tối thiểu bao lâu.", tim: "hinh thuc lua chon nha thau chi dinh thau chao hang canh tranh han muc dau thau rong rai", ve: hlVe },
      tdm: { bt: "🧮", ten: "Chi phí QLDA, tư vấn", goi: "chi phí quản lý dự án, tư vấn", mo: "Nội suy định mức Phụ lục VIII Thông tư 38/2026/TT-BXD, ghi rõ bảng, tỷ lệ, hệ số.", tim: "dinh muc chi phi quan ly du an tu van noi suy giam sat thiet ke tham tra", ve: tdVe },
      tth: { bt: "📅", ten: "Tính thời hạn", goi: "tính thời hạn", mo: "Ngày kết thúc hợp đồng, số ngày chậm, ngày làm việc trừ lễ Tết.", tim: "tinh thoi han ngay lam viec tien do hop dong cham ngay ket thuc", ve: thVe },
      ctl: { bt: "🌊", ten: "Công trình thủy lợi", goi: "công trình thủy lợi", mo: "4.017 kênh, cống, trạm bơm của tỉnh: Sở hay cấp xã quản lý, dài bao nhiêu, ở đâu.", tim: "cong trinh thuy loi kenh cong tram bom ai quan ly phan cap ca mau", ve: ctVe },
      cc: { ten: "Công cụ", goi: "danh sách công cụ", ve: ccMenu }
    };
    function ccThe(k, c = CONG_CU[k]) {
      const b = el("button", null, "cc-the");
      b.type = "button"; b.dataset.tnMo = k;
      const bt = el("span", c.bt, "cc-bt"), chu = el("span", null, "cc-chu");
      bt.setAttribute("aria-hidden", "true");
      chu.append(el("b", c.ten), el("small", c.mo));
      b.append(bt, chu);
      return b;
    }
    const CC_CU = [["tn", "📖", "Thuật ngữ", "Định nghĩa trong luật, nghị định, thông tư."], ["cu", "🔁", "Văn bản cũ → mới", "Gõ số văn bản cũ, xem văn bản đang áp dụng."], ["luu", "★", "Đã lưu", "Điều khoản đã đánh dấu và ghi chú trên máy này."]];
    function ccMenu() {
      tnKhung("Công cụ", khung => {
        const luoi = el("div", null, "cc-luoi");
        for (const k of Object.keys(CONG_CU)) if (k !== "cc") luoi.append(ccThe(k));
        for (const [k, bt, ten, mo] of CC_CU) luoi.append(ccThe(k, { bt, ten, mo }));
        khung.append(luoi);
      });
    }
    function ccTrangChu() {   // khung "Công cụ" ở trang chủ
      const s = el("section", null, "cc-nha"), luoi = el("div", null, "cc-luoi");
      s.append(el("h2", "Công cụ"));
      for (const k of Object.keys(CONG_CU)) if (k !== "cc") luoi.append(ccThe(k));
      const bao = el("p", null, "cc-bao");
      bao.hidden = true;
      s.append(luoi, bao);
      ccTai("van_ban_moi.json").then(d => {
        if (vmCham(d) > 3) s.append(el("p", vmLoiCham(d), "cc-canh"));
        const ds = d.ds.filter(x => x.nhom !== "cung" && !x.nap);
        if (!ds.length || !bao.isConnected) return;
        const b = el("button", `${ds.length} văn bản mới liên quan văn bản trên trang`);
        b.type = "button";
        b.addEventListener("click", () => { ccLuu("vbm", { loc: "dung", q: "" }).loc = "dung"; openView({ k: "vbm", v: "" }, null); });
        bao.append(b, " " + ds.slice(0, 3).map(x => x.so).join(", ") + (ds.length > 3 ? "…" : "") + ` · quét ${vmLuc(d.luc)}`);
        bao.hidden = false;
      }, () => {});
      return s;
    }
    function ccTimThay(q) {   // ô tìm kiếm: gõ tên công cụ thì hiện nút mở
      const ws = fold(q).split(" ").filter(Boolean);
      if (ws.length < 2) return [];
      return Object.keys(CONG_CU).filter(k => k !== "cc" && ws.every(w => (" " + CONG_CU[k].tim + " " + fold(CONG_CU[k].ten)).includes(" " + w)));
    }

    /* ---------------- 1. VĂN BẢN MỚI ---------------- */
    const VM_NHOM = { thay: ["Thay thế", "tn-het", "Thay thế"], sua: ["Sửa đổi", "tn-sap", "Sửa đổi, bổ sung"], hopnhat: ["Bản hợp nhất mới", "tn-dang", "Hợp nhất"], cung: ["Cùng lĩnh vực", "tn-thieu", ""] };
    const vmLuc = l => { const m = /^(\d{4}-\d{2}-\d{2}) (\d{2}:\d{2})$/.exec(l || ""); return m ? `${m[2]} ngày ${date(m[1])}` : l || "chưa rõ"; };
    const ccLui = n => new Date(Date.parse(n) - tnMotNgay).toISOString().slice(0, 10);   // ngày liền trước
    const vmTre = l => Math.round((Date.parse(today) - Date.parse(String(l || "").slice(0, 10))) / tnMotNgay);
    const vmHong = d => (d.nguon || []).filter(x => !x.ok);
    const vmCham = d => Math.max(vmTre(d.luc), ...vmHong(d).map(x => x.tot ? vmTre(x.tot) : 0));   // số ngày của phần cũ nhất
    function vmLoiCham(d) {
      const tre = vmTre(d.luc), hong = vmHong(d);
      return [tre > 3 && `Danh sách văn bản mới đã ${tre} ngày chưa cập nhật. Văn bản ban hành sau ngày ${date(d.luc.slice(0, 10))} có thể chưa có ở đây.`,
        hong.length && `Chưa đọc được ${hong.map(x => x.ten + (x.tot ? ` từ sau ngày ${date(x.tot)}` : "")).join(", ")}. Văn bản mới của nguồn này có thể thiếu.`].filter(Boolean).join(" ");
    }
    function vmThe(x) {
      const the = el("section", null, "tn-hop cc-vb"), dau = el("p", null, "vb-cu-ten"), n = VM_NHOM[x.nhom] || VM_NHOM.cung;
      dau.append(el("b", x.so), el("span", n[0], "tn-nhan " + n[1]));
      if (x.ng === "cm") dau.append(el("span", "Tỉnh Cà Mau", "tn-nhan cc-tinh"));
      dau.append(el("span", x.nap ? "Đã có trên trang" : "Chưa có trên trang", "tn-nhan " + (x.nap ? "tn-dang" : "tn-thieu")));
      const con = x.hl ? Math.round((Date.parse(x.hl) - Date.parse(today)) / tnMotNgay) : 0;
      the.append(dau, el("p", x.ten), el("p", `Ban hành ${date(x.ngay)}` + (x.hl ? ` · hiệu lực từ ${date(x.hl)}${con > 0 ? `, còn ${con} ngày` : ""}` : ""), "tn-mo"));
      for (const [ma, kieu, trich] of x.dung || []) {
        const p = el("p");
        p.append(el("b", (VM_NHOM[kieu]?.[2] || "Liên quan") + ": "), ccLk(ma, refName(ma)));
        the.append(p);
        if (trich) the.append(el("p", `“${trich}”`, "tn-mo"));
      }
      if (x.ngoaiKho) the.append(el("p", "Có thay thế hoặc sửa đổi văn bản mà bản trang đang mở chưa có. Tải lại trang để xem đủ.", "tn-mo"));
      if (x.chua_doc && !x.nap) the.append(el("p", "Máy chưa đọc hết nội dung văn bản này, có thể còn thay thế, sửa đổi văn bản khác. Xem bản gốc.", "tn-mo"));
      if (x.hen && x.hen > today) the.append(el("p", `Trang sẽ đổi sang bản này từ ${date(x.hen)}, ngày phần sửa đổi mới có hiệu lực.`, "tn-mo"));
      if (x.xet && !x.nap) the.append(el("p", "Đã xét: " + x.xet, "tn-mo"));
      const nut = el("p", null, "cc-mo");
      if (x.nap && docs.has(x.nap)) nut.append(routeLink(x.nap, "Mở trên trang"));
      if (x.lk) nut.append(ccNgoai(x.lk, "Bản gốc ↗"));
      the.append(nut);
      return the;
    }
    function vmTim(raw) {   // ô tìm kiếm: số hiệu thuộc văn bản mới chưa nạp thì vẫn chỉ ra được
      const q = fold(raw), ds = (ccDa.get("van_ban_moi.json")?.ds || []).filter(x => !x.nap);
      return [...q.matchAll(/(?:^|[^\d\/])(\d{1,4})\s*\/\s*(\d{4})(?!\d)/g)].flatMap(m => ds.filter(x => fold(x.so).replace(/^0+/, "").startsWith(`${+m[1]}/${m[2]}/`)));
    }
    function ngTim(raw) {   // văn bản trang không nạp toàn văn (van_ban_ngoai.json): tìm theo số hiệu hoặc theo tên
      const q = fold(raw), ds = DU_LIEU.ngoai?.ds || [], so = [...q.matchAll(/(?:^|[^\d\/])(\d{1,4})\s*\/\s*(\d{4})(?!\d)/g)].map(m => `${+m[1]}/${m[2]}/`);
      const ws = q.split(/\s+/).filter(w => w.length > 1);
      return ds.filter(x => so.some(k => fold(x.so).replace(/^0+/, "").startsWith(k)) || !so.length && ws.length >= 3 && ws.every(w => ` ${fold(x.loai + " " + x.ten)} `.includes(` ${w} `)));
    }
    function ctTimNut(raw) {   // gõ tên kênh, cống, trạm bơm: đưa sang bảng công trình thủy lợi
      const s = raw.normalize("NFC").toLocaleLowerCase("vi").replace(/["“”]/g, " ").trim();
      if (s.length > 60 || /\d\s*\/\s*\d{4}/.test(s)) return null;
      const dau = /[^\x00-\x7f]/.test(s), re = dau ? /(?:^|\s)(?:kênh|kinh|cống|trạm bơm|rạch)\s+\S/ : /(?:^|\s)(?:kenh|tram bom|rach)\s+\S/;
      if (!re.test(s)) return null;
      const b = ccThe("ctl", { bt: "🌊", ten: `Tìm “${raw.trim()}” trong bảng công trình thủy lợi`, mo: "4.017 kênh, cống, trạm bơm theo Quyết định 166/2026/QĐ-UBND." });
      delete b.dataset.tnMo;
      b.addEventListener("click", () => { hideResults(); openView({ k: "ctl", v: raw.replace(/["“”]/g, " ").trim() }, null); });
      return b;
    }
    function ngThe(x) {
      const the = el("section", null, "tn-hop cc-vb"), dau = el("p", null, "vb-cu-ten"), het = x.het && x.het <= today;
      dau.append(el("b", `${x.loai} ${x.so}`), el("span", het ? `Hết hiệu lực từ ${date(x.het)}` : "Chỉ có liên kết bản gốc", "tn-nhan " + (het ? "tn-het" : "tn-thieu")));
      the.append(dau, el("p", x.ten), el("p", `Ban hành ${date(x.ngay)}` + (x.hl ? ` · hiệu lực từ ${date(x.hl)}` : "") + (x.het && !het ? ` đến hết ngày ${date(ccLui(x.het))}` : ""), "tn-mo"));
      if (x.ghi) the.append(ccDongChu(x.ghi, "p"));
      if (x.lk) { const nut = el("p", null, "cc-mo"); nut.append(ccNgoai(x.lk, "Bản gốc ↗")); the.append(nut); }
      return the;
    }
    function vmVe(v) {
      const nho = ccLuu("vbm", { loc: "tat", q: "" });
      if (v) { nho.q = v; if (curView?.k === "vbm") curView.v = undefined; }
      tnKhung("Văn bản mới ban hành", khung => ccKhi("van_ban_moi.json", khung, d => {
        const nguon = (d.nguon || []).map(x => `${x.ten} ${x.ok ? ccVn(x.so) + " văn bản" : "lỗi, chưa quét được"}`).join(", ");
        khung.append(el("p", `Quét lúc ${vmLuc(d.luc)}, lấy văn bản ban hành từ ${date(d.tu)}: ${nguon}.`, "tn-mo"));
        khung.append(el("p", "Máy tự quét, tự đọc và tự xếp nhóm. Văn bản có dòng “Đã xét” đã được đối chiếu với bản gốc, các văn bản còn lại chưa có người kiểm. Đọc bản gốc trước khi áp dụng.", "tn-mo"));
        if (vmHong(d).length || vmCham(d) > 3) khung.append(el("p", vmLoiCham(d), "cc-canh"));
        const LOC = { tat: () => true, dung: x => x.nhom !== "cung", chua: x => !x.nap, tinh: x => x.ng === "cm" };
        const ds = [...d.ds].sort((a, b) => b.ngay.localeCompare(a.ngay));
        const dem = k => ds.filter(LOC[k]).length;
        const [nhan, tim] = ccO("Tìm theo số hiệu hoặc tên", "search", nho.q, { placeholder: "Ví dụ: thủy lợi, 85/2026" });
        const so = el("p", null, "tn-mo"), kq = el("div", null, "tn-ket-qua");
        so.setAttribute("role", "status");
        const loc = () => {
          nho.q = tim.value;
          const ws = fold(tim.value).split(" ").filter(Boolean);
          const co = ds.filter(x => LOC[nho.loc](x) && ws.every(w => fold(`${x.so} ${x.ten}`).includes(w)));
          so.textContent = co.length ? `${co.length} văn bản, mới nhất ở trên` : "Không có văn bản nào khớp.";
          kq.replaceChildren(...co.map(vmThe));
        };
        khung.append(ccBoLoc([["tat", "Tất cả", dem("tat")], ["dung", "Liên quan văn bản trên trang", dem("dung")], ["chua", "Chưa có trên trang", dem("chua")], ["tinh", "Tỉnh Cà Mau", dem("tinh")]],
          nho.loc, k => { nho.loc = k; loc(); }), nhan, so, kq);
        let hen;
        tim.addEventListener("input", () => { clearTimeout(hen); hen = setTimeout(loc, 120); });
        loc();
      }));
    }
    function vmDauVanBan(doc) {   // dưới tên văn bản: có văn bản mới nào sửa, thay, hợp nhất nó không
      const hop = el("div");
      hop.hidden = true;
      const ids = new Set([doc.id, doc.hop_nhat_cua, ...documents.filter(x => x.hop_nhat_cua === doc.id).map(x => x.id)].filter(Boolean));
      ccTai("van_ban_moi.json").then(d => {
        const ds = d.ds.filter(x => !x.nap && vmKieu(x, ids));
        if (!ds.length) return;
        for (const x of ds) {
          const p = el("p", null, "cc-moi");
          p.append(el("b", { thay: "Có văn bản mới thay thế: ", sua: "Có văn bản mới sửa đổi: ", hopnhat: "Có bản hợp nhất mới: " }[vmKieu(x, ids)]), ccNgoai(x.lk, `${x.so} ngày ${date(x.ngay)} ↗`), x.hl ? `, hiệu lực từ ${date(x.hl)}` : "",
            x.hen && x.hen > today ? `, trang sẽ đổi sang bản này từ ${date(x.hen)}` : x.xet ? `. Đã xét: ${x.xet}` : ". Trang chưa có nguyên văn; máy tự dò, chưa có người kiểm.");
          hop.append(p);
        }
        hop.hidden = false;
      }, () => {});
      return hop;
    }

    /* ---------------- 2. RÀ CĂN CỨ PHÁP LÝ ---------------- */
    /* [LOGIC] */
    // Bỏ dấu nhưng giữ nguyên độ dài chuỗi, để vị trí tìm thấy dùng được cho chuỗi gốc
    const rcGap = s => { const t = s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/đ/g, "d"); return t.length === s.length ? t : [...s].map(c => c.toLowerCase().normalize("NFD")[0].replace("đ", "d")).join(""); };
    const rcKhoa = s => rcGap(String(s || "").normalize("NFC")).replace(/\s+/g, "").replace(/^0+(?=\d)/, "").replace(/\/ndcp$/, "/nd-cp");
    // văn bản mới x làm gì với các văn bản trong ids: một nghị định có thể thay văn bản này mà chỉ sửa văn bản kia
    const vmKieu = (x, ids) => { const k = (x.dung || []).filter(d => ids.has(owner(d[0]))).map(d => d[1]); return ["thay", "sua", "hopnhat"].find(t => k.includes(t)) || ""; };
    const rcXep = ["Hiến pháp", "Bộ luật", "Luật", "Pháp lệnh", "Nghị định", "Thông tư liên tịch", "Thông tư", "Nghị quyết", "Quyết định", "Chỉ thị", "Công văn"];
    function rcLoaiMa(ma) {   // loại văn bản suy từ ký hiệu; "" = văn bản nội bộ, cá biệt
      const f = rcGap(ma);
      if (/^qh\d+$/.test(f)) return "Luật";
      if (/ubtvqh\d+$/.test(f)) return /^pl/.test(f) ? "Pháp lệnh" : "Nghị quyết";
      if (f === "nd-cp") return "Nghị định";
      if (f === "nq-cp" || f === "nq-hdnd") return "Nghị quyết";
      if (/^ttlt/.test(f)) return "Thông tư liên tịch";
      if (/^tt(-[a-z]+)?$/.test(f)) return "Thông tư";
      if (/^qd-(ttg|ubnd|ctubnd|bxd|btc|bnn|bnnmt|bnnptnt|btnmt|bkhdt|bnv|btp|bct|bkhcn|bldtbxh|bgtvt|bca|bgddt|byt|btttt|bqp|bvhttdl)$/.test(f)) return "Quyết định";
      if (/^ct-(ttg|ubnd)$/.test(f)) return "Chỉ thị";
      if (/^vbhn/.test(f)) return "Văn bản hợp nhất";
      return "";
    }
    const RC_CQ = { BXD: "Bộ trưởng Bộ Xây dựng", BTC: "Bộ trưởng Bộ Tài chính", BNNMT: "Bộ trưởng Bộ Nông nghiệp và Môi trường", BKHĐT: "Bộ trưởng Bộ Kế hoạch và Đầu tư", BNNPTNT: "Bộ trưởng Bộ Nông nghiệp và Phát triển nông thôn", BTNMT: "Bộ trưởng Bộ Tài nguyên và Môi trường", BNV: "Bộ trưởng Bộ Nội vụ", BTP: "Bộ trưởng Bộ Tư pháp", BCT: "Bộ trưởng Bộ Công Thương", BKHCN: "Bộ trưởng Bộ Khoa học và Công nghệ", BLĐTBXH: "Bộ trưởng Bộ Lao động - Thương binh và Xã hội", BGTVT: "Bộ trưởng Bộ Giao thông vận tải", BCA: "Bộ trưởng Bộ Công an" };
    function rcCoQuan(so) {
      const f = String(so).split("/").pop();
      if (/^(NĐ|NQ)-CP$/.test(f)) return "Chính phủ";
      if (/^(QĐ|CT)-TTg$/i.test(f)) return "Thủ tướng Chính phủ";
      if (/^NQ-HĐND$/.test(f)) return "Hội đồng nhân dân tỉnh Cà Mau";
      if (/^(QĐ|CT)-UBND$/.test(f)) return "Ủy ban nhân dân tỉnh Cà Mau";
      if (/^QĐ-CTUBND$/.test(f)) return "Chủ tịch Ủy ban nhân dân tỉnh Cà Mau";
      return RC_CQ[f.split("-").slice(1).join("-")] || "";
    }

    let rcMucLuc = null;
    function rcMuc() {   // danh bạ số hiệu: văn bản trong kho, văn bản cũ, văn bản sửa đổi, văn bản gốc của bản hợp nhất
      if (rcMucLuc) return rcMucLuc;
      const so = new Map(), theoId = new Map(), luat = new Map(), vbhn = [], nguon = DU_LIEU.nguon || {};
      const ghi = (k, m) => { const c = rcKhoa(k); if (c && !so.has(c)) so.set(c, m); return so.get(c); };
      const ten1 = t => String(t || "").replace(/\s*\((?:hợp nhất|thay|gộp|khoản|Điều)[^)]*\)\s*$/i, "").replace(/^(Luật|Bộ luật|Pháp lệnh)\s+(\p{Ll})(?!ửa đổi)/u, (_, a, b) => `${a} ${b.toUpperCase()}`).trim();
      for (const d of documents) {
        if (d.loai === "Văn bản hợp nhất") continue;
        const m = { loai: d.loai, so: d.so_hieu, ten: ten1(nguon[d.id]?.t || d.ten), ngay: d.ngay_ban_hanh || "", hl: d.hieu_luc || "", het: d.het_hieu_luc || "", id: d.id, sua: [] };
        for (const s of [d.so_hieu, ...(d.so_hieu_khac || [])]) ghi(s, m);
        theoId.set(d.id, m);
      }
      for (const d of documents) {
        if (d.loai !== "Văn bản hợp nhất") continue;
        const g = nguon[d.id] || {}, hn = g.hn;
        let m = theoId.get(d.hop_nhat_cua) || (hn && so.get(rcKhoa(hn.so)));
        if (!m && hn) {
          const loai = rcLoaiMa(hn.so.split("/").pop()) || "Văn bản";
          m = { loai, so: hn.so, ten: ten1(g.t || d.ten), ngay: hn.ngay, hl: hn.hl || d.hieu_luc || "", het: d.het_hieu_luc || "", id: "", sua: [] };
          ghi(hn.so, m);
        }
        if (m) { m.hn = d.id; if (hn) m.sua = hn.sua; theoId.set(d.id, m); }
        const ky = { loai: d.loai, so: d.so_hieu, ten: ten1(g.t || d.ten), ngay: d.ngay_ban_hanh || "", hl: d.hieu_luc || "", het: d.het_hieu_luc || "", id: d.id, goc: m, sua: [] };
        for (const s of [d.so_hieu, ...(d.so_hieu_khac || [])]) if (/VBHN/.test(s)) { ghi(s, ky); vbhn.push([s, ky]); }
      }
      for (const [id, ds] of Object.entries(DU_LIEU.ngoai?.hop_nhat || {})) if (theoId.has(id)) theoId.get(id).sua = [...theoId.get(id).sua || [], ...ds];
      for (const m of new Set(theoId.values())) for (const s of m.sua || []) if (!so.has(rcKhoa(s.so)))
        ghi(s.so, { loai: s.loai.replace(/^Luật .+/, "Luật"), so: s.so, ten: /^Luật ./.test(s.loai) ? s.loai : s.ten.replace(/^của (?:Quốc hội|Chính phủ|Bộ trưởng Bộ (?:Xây dựng|Tài chính|Nông nghiệp và Môi trường))\s*/, ""), ngay: s.ngay, hl: s.hl || "", het: "", id: "", trong: m, sua: [] });
      for (const x of vanBanCu.toan_bo) {
        const c = so.get(rcKhoa(x.so));
        if (c) { if (!c.het) c.het = x.het; c.cu = x; }
        else ghi(x.so, { loai: x.loai, so: x.so, ten: /^(Luật|Bộ luật|Pháp lệnh)$/.test(x.loai) ? `${x.loai} ${x.ten}` : x.ten, ngay: "", hl: "", het: x.het, id: "", cu: x, sua: [] });
      }
      for (const [s, cua, boi] of vanBanCu.sua_theo || []) if (!so.has(rcKhoa(s)))
        ghi(s, { loai: rcLoaiMa(s.split("/").pop()) || "Văn bản", so: s, ten: "", ngay: "", hl: "", het: "", id: "", suaCu: [cua, boi], sua: [] });
      // văn bản hay được dẫn mà trang không nạp toàn văn: chỉ có ngày, hiệu lực, bản gốc
      for (const x of DU_LIEU.ngoai?.ds || []) {
        const c = so.get(rcKhoa(x.so)), m = { loai: x.loai, so: x.so, ten: x.ten, ngay: x.ngay, hl: x.hl, het: x.het || "", id: "", ngoai: x, sua: [] };
        if (!c) ghi(x.so, m);
        else if (!c.id && !c.hn) { Object.assign(c, m); delete c.suaCu; delete c.trong; }
      }
      const motPhan = new Map(vanBanCu.mot_phan.map(x => [rcKhoa(x.so), x]));
      for (const x of vanBanCu.mot_phan) if (!so.has(rcKhoa(x.so))) ghi(x.so, { loai: x.loai, so: x.so, ten: "", ngay: "", hl: "", het: "", id: "", sua: [] });
      for (const m of new Set(so.values())) if (/^(Luật|Bộ luật|Pháp lệnh)$/.test(m.loai) && m.ten) {
        const t = rcGap(m.ten.normalize("NFC")).replace(/^(?:bo luat|luat|phap lenh)\s+/, "").replace(/\s+/g, " ").trim();
        if (t) add(luat, t, m);
      }
      const tenLuat = [...luat.keys()].sort((a, b) => b.length - a.length);
      return rcMucLuc = { so, theoId, luat, tenLuat, vbhn, motPhan };
    }
    function rcTimVbhn(so, nam, ma, ngay) {   // 222/VBHN-VPQH và 222/2026/VBHN-LQ-VPQH là một
      const cq = rcGap(ma).split("-").pop(), ra = [];
      for (const [s, m] of rcMuc().vbhn) {
        const p = s.split("/"), n = p.length === 3 ? p[1] : m.ngay.slice(0, 4);
        if (+p[0] !== +so || rcGap(p[p.length - 1]).split("-").pop() !== cq || nam && nam !== n) continue;
        if (!nam && ngay && ngay.slice(0, 4) !== n) continue;
        if (!ra.includes(m)) ra.push(m);
      }
      return ra.length === 1 ? ra[0] : null;
    }
    const RC_NGAY = "ngày\\s*(\\d{1,2})\\s*(?:tháng|[\\/.\\-])\\s*(\\d{1,2})\\s*(?:năm|[\\/.\\-])\\s*(\\d{4})";
    function rcIso(n, t, g) {
      const s = `${n}-${String(t).padStart(2, "0")}-${String(g).padStart(2, "0")}`;
      return tnNgay(s) || "sai";
    }
    function rcNgaySau(s) {   // ngày ban hành ghi ngay sau số hiệu hoặc tên luật
      const m = new RegExp("^([^;\\n\\d]{0,70}?)" + RC_NGAY, "i").exec(s);
      return m && !/hiệu lực|sửa đổi|bổ sung|thay thế|hợp nhất|áp dụng/i.test(m[1]) && !/(?:^|\s)(?:từ|đến|trước|sau|hết)\s*$/i.test(m[1]) && !/(?:^|[^\p{L}])(?:Luật|Nghị định|Thông tư|Nghị quyết|Quyết định)(?!\p{L})/iu.test(m[1]) ? rcIso(m[4], m[3], m[2]) : "";
    }
    function rcChuan(t) {
      return String(t ?? "").normalize("NFC").replace(/[\u200b-\u200d\ufeff\u00ad]/g, "").replace(/\r\n?/g, "\n")
        .replace(/[\u00a0\u2000-\u200a\u202f\t]/g, " ").replace(/[\u2010-\u2015\u2212]/g, "-")
        .replace(/(\d)\s*\/\s*(?=\d{4}\s*\/)/g, "$1/").replace(/\/(\d{4})\s*\/\s*(?=[A-ZĐ])/g, "/$1/").replace(/(\d)\s*\/\s*(?=(?:VBHN|QĐ|NQ|TT|NĐ)-)/g, "$1/")
        .replace(/\/(NĐ|ND|QĐ|QD|NQ|TT|TTLT|VBHN|CT)\s*-\s*(?=[A-ZĐ]{2})/g, "/$1-").replace(/\/N[ĐD]\s?CP(?![\p{L}\p{N}])/gu, "/NĐ-CP")
        .replace(/\/(n[đd]-cp|nq-cp|q[đd]-ttg|qh\d{1,2})(?![\p{L}\p{N}])/giu, m => m.toUpperCase().replace("ND-CP", "NĐ-CP").replace(/Q[DĐ]-TTG/, "QĐ-TTg"))
        .replace(/(\/(?:NĐ-CP|NQ-CP|QĐ-TTg|QĐ-UBND|NQ-HĐND|TT-BXD|TT-BTC|TT-BNNMT|QH\d{2}))(?=\p{Ll})/gu, "$1 ").replace(/ {2,}/g, " ")
        // "Luật sửa đổi … của Luật A; Luật B; Luật C ngày …": dấu chấm phẩy trong tên một luật, không phải ranh giới căn cứ
        .replace(/luật sửa đổi, bổ sung một số điều của (?:các )?luật[^\n\d]{0,420}?(?=,? (?:ngày|số) ?\d)/gi, m => (m.match(/; ?luật/gi) || []).length > 1 ? m.replace(/;(?= ?luật)/gi, ",") : m);
    }
    // "điểm a, b khoản 2, khoản 3 Điều 78 và Điều 80" -> [{d:78,k:2,c:a},{d:78,k:2,c:b},{d:78,k:3},{d:80}]
    function rcDocDieu(chu) {
      const muc = "(?:\\d{1,3}[a-zđ]?|[a-zđ])(?![\\p{L}\\p{N}])", nhom = `(điểm|khoản|điều)\\s+(${muc}(?:\\s*(?:,|và)\\s*${muc})*)`;
      const duoi = new RegExp(`(?:${nhom}(?:\\s|,|và|của|tại|các)*)+$`, "iu").exec(chu.replace(/(?:\s|,|của|tại|theo|trong|thuộc|và|quy định)+$/iu, ""));
      if (!duoi) return [];
      const ra = [];
      let diem = [], khoan = [], cuoi = "";
      for (const m of duoi[0].matchAll(new RegExp(nhom, "giu"))) {
        const ds = m[2].toLowerCase().split(/\s*(?:,|và)\s*/).filter(Boolean), loai = m[1].toLowerCase();
        if (loai === "điểm") diem = ds;
        else if (loai === "khoản") { for (const k of ds) for (const c of diem.length ? diem : [""]) khoan.push({ k, c }); diem = []; }
        else for (const d of ds) {
          const o = khoan.length ? khoan : diem.length ? diem.map(c => ({ k: "", c })) : [{ k: "", c: "" }];
          for (const x of o) ra.push({ d, ...x });
          khoan = []; diem = []; cuoi = d;
        }
      }
      if (cuoi && khoan.length) { ra.pop(); for (const x of khoan) ra.push({ d: cuoi, ...x }); }   // "Điều 78 khoản 4"
      return ra.filter(x => /^\d/.test(x.d));
    }
    const rcTenDieu = x => [x.c && `điểm ${x.c}`, x.k && `khoản ${x.k}`, `Điều ${x.d}`].filter(Boolean).join(" ");
    const RC_LOAI = "Văn bản hợp nhất|Bộ luật|Luật|Pháp lệnh|Nghị định|Nghị quyết liên tịch|Nghị quyết|Thông tư liên tịch|Thông tư|Quyết định|Chỉ thị|Công văn";
    const RC_TAT = { "NĐ": "Nghị định", "ND": "Nghị định", "TT": "Thông tư", "QĐ": "Quyết định", "NQ": "Nghị quyết" };
    function rcLuatSua(muc, ngay, ten) {   // luật sửa đổi ban hành ngày đó; nhiều luật cùng ngày thì chọn luật có tên khớp nhiều nhất với các luật bị sửa được kể
      if (!ngay || ngay === "sai") return null;
      const ds = [...new Set(muc.so.values())].filter(x => x.loai === "Luật" && x.ngay === ngay && /sửa đổi/i.test(x.ten || ""))
        .map(x => [ten.filter(k => k && rcGap(x.ten).includes("luat " + k)).length, x]).filter(x => x[0]).sort((a, b) => b[0] - a[0]);
      return ds.length && (ds.length === 1 || ds[0][0] > ds[1][0]) ? ds[0][1] : null;
    }
    // "Luật sửa đổi, bổ sung một số điều của Luật A, Luật B và Luật C [số …] ngày …", hoặc chỉ kể "Luật A, Luật B và Luật C ngày …": một văn bản, không phải nhiều văn bản
    function rcLuatGop(t, f, dau, i, dan, muc) {
      const sua = /^sua doi[^;\n]{0,60}?cua\s+(?:cac\s+)?(?=(?:bo luat|luat|phap lenh)\s)/.exec(f.slice(i)), khac = /Nghị định|Thông tư|Nghị quyết|Quyết định|Căn cứ/i;
      const khuc = /^[^;\n]{0,420}/.exec(t.slice(i))[0];
      if (sua) {
        const kia = dan.find(x => x.loai === "Luật" && !x.theoTen && x.dau > dau && x.dau <= i + khuc.length), giua = kia ? t.slice(i, kia.dau) : "";
        if (kia && !/\d/.test(giua) && !khac.test(giua)) return { kia };
      }
      const m = new RegExp("^([^;\\n\\d]{2,420}?)[\\s,]*" + RC_NGAY, "i").exec(t.slice(i));
      if (!m || khac.test(m[1]) || !/(?:,|và)\s+(?:Bộ luật|Luật|Pháp lệnh)\s/i.test(m[1]) || /hiệu lực|áp dụng|(?:^|\s)(?:từ|đến|trước|sau)\s*$/i.test(m[1])) return null;
      const ngay = rcIso(m[4], m[3], m[2]), ten = f.slice(i + (sua ? sua[0].length : 0), i + m[1].length).replace(/^(?:bo luat|luat|phap lenh)\s+/, "").split(/(?:,|\s+va)\s+(?:bo luat|luat|phap lenh)\s+/).map(x => x.trim());
      if (!sua) {   // ngày có thể chỉ là của luật cuối cùng trong câu
        if ((muc.luat.get(ten[ten.length - 1]) || []).some(x => x.ngay === ngay)) return null;
      }
      const g = rcLuatSua(muc, ngay, ten);
      return g || sua ? { b: i + m[1].length, m: g, nam: m[4] } : null;
    }
    function rcDoc(chuVao) {   // -> {chu, dan: [lượt dẫn], noiBo: số văn bản nội bộ, tc: [tiêu chuẩn]}
      const t = rcChuan(chuVao), f = rcGap(t), muc = rcMuc(), dan = [], chiem = [];
      const trong = (a, b) => chiem.some(([x, y]) => a < y && b > x);
      let noiBo = 0;
      const dauLoai = i => {   // tìm chữ "Nghị định", "Luật …" đứng trước số hiệu
        const tu = Math.max(0, i - 170, ...chiem.filter(c => c[1] <= i).map(c => c[1])), doan = t.slice(tu, i);
        const cat = Math.max(doan.lastIndexOf(";"), doan.lastIndexOf("\n")) + 1;
        let kq = null;
        for (const m of doan.slice(cat).matchAll(new RegExp(`(^|[^\\p{L}])(${RC_LOAI}|NĐ|ND|TT|QĐ|NQ)(?![\\p{L}])`, "giu"))) kq = { i: tu + cat + m.index + m[1].length, chu: m[2] };
        if (!kq) return { i, loai: "" };
        const xa = t.slice(kq.i + kq.chu.length, i), loai = RC_TAT[kq.chu] || RC_LOAI.split("|").find(x => x.toLowerCase() === kq.chu.toLowerCase()) || "";
        if (!/^(?:Luật|Bộ luật|Pháp lệnh)$/.test(loai) && xa.replace(/\s|số|:/g, "").length > 12) return { i, loai: "" };
        const ngoai = /(?:Luật|Nghị định|Thông tư)\s+sửa đổi[^;\n]{0,120}của\s+(?:các\s+)?$/i.exec(t.slice(tu + cat, kq.i));
        return { i: ngoai ? tu + cat + ngoai.index : kq.i, loai };
      };
      const them = (dau, a, b, m, them2) => { dan.push({ dau, a, b, m, chu: t.slice(dau, b).replace(/\s+/g, " ").trim(), ngay: rcNgaySau(t.slice(b, b + 110)), sau: t.slice(b, b + 260).split(/[;\n]/)[0], ...them2 }); chiem.push([dau, b]); };
      // a) số hiệu đầy đủ
      for (const m of t.matchAll(/(^|[^\d\/.,])(\d{1,5})\/(?:(\d{4})\/)?(\p{Lu}[\p{L}\p{N}&]*(?:-[\p{L}\p{N}&]+)*)/gu)) {
        const a = m.index + m[1].length, b = m.index + m[0].length, ma = m[4], loai = rcLoaiMa(ma);
        if (!loai || !m[3] && /^(?:Quyết định|Thông tư|Thông tư liên tịch|Nghị định|Luật)$/.test(loai) && !/^QĐ-(?!UBND$|CTUBND$)/.test(ma) && !muc.so.has(rcKhoa(t.slice(a, b)))) { noiBo++; chiem.push([a, b]); continue; }
        const d = dauLoai(a), sau = t.slice(b, b + 130);
        let g = loai === "Văn bản hợp nhất" ? rcTimVbhn(m[2], m[3], ma, rcNgaySau(sau)) : muc.so.get(rcKhoa(t.slice(a, b)));
        const tinh = /ubnd|hdnd/i.test(rcGap(ma)) && /(?:Ủy|Uỷ) ban nhân dân|Hội đồng nhân dân/i.test(sau) && /nhân dân\s+(?:tỉnh|thành phố|TP\.?)\s+([\p{Lu}][\p{L}]*(?:[ -][\p{Lu}][\p{L}]*)*)/u.exec(sau);
        if (tinh && rcGap(tinh[1]) !== "ca mau") g = null;
        if (g && d.loai === "Nghị quyết" && g.loai === "Luật") g = null;   // Luật và Nghị quyết của Quốc hội có thể trùng số
        them(d.i, a, b, g || null, { so: t.slice(a, b), loai, ghiLoai: d.loai, tinh: tinh && rcGap(tinh[1]) !== "ca mau" ? tinh[1] : "" });
      }
      // b) số hiệu ghi tắt: Nghị định 214/2025, TT 36/2026
      for (const m of t.matchAll(new RegExp(`(^|[^\\p{L}])(${RC_LOAI}|NĐ|TT|QĐ|NQ)\\s*(?:số\\s*)?(\\d{1,4})\\/(\\d{4})(?![\\d\\/])`, "giu"))) {
        const dau = m.index + m[1].length, b = m.index + m[0].length, a = b - m[3].length - 5;
        if (trong(dau, b)) continue;
        const loai = RC_TAT[m[2].toUpperCase()] || RC_LOAI.split("|").find(x => x.toLowerCase() === m[2].toLowerCase());
        const ung = [...new Set([...muc.so].filter(([k, v]) => k.startsWith(`${+m[3]}/${m[4]}/`) && v.loai === loai).map(x => x[1]))];
        them(dau, a, b, ung.length === 1 ? ung[0] : null, { so: `${m[3]}/${m[4]}`, loai, ghiLoai: loai, tat: true, nhieu: ung.length > 1 ? ung : null });
      }
      // c) luật ghi theo tên: Luật Đấu thầu ngày 23 tháng 6 năm 2023
      for (const m of t.matchAll(/(^|[^\p{L}])(Bộ [Ll]uật|BỘ LUẬT|Luật|LUẬT|Pháp lệnh|PHÁP LỆNH)\s+(?=\p{L})/gu)) {
        const dau = m.index + m[1].length, i = m.index + m[0].length;
        if (trong(dau, i)) continue;
        const gop = rcLuatGop(t, f, dau, i, dan, muc);
        if (gop) { if (gop.b) them(dau, dau, gop.b, gop.m, { so: "", loai: "Luật", ghiLoai: "Luật", theoTen: true, nam: gop.nam, suaNhieu: true }); else { gop.kia.dau = dau; gop.kia.chu = t.slice(dau, gop.kia.b).replace(/\s+/g, " ").trim(); chiem.push([dau, gop.kia.b]); } continue; }
        const sd = /^sua doi[^;\n]{0,120}?cua (?:cac )?(?:bo luat|luat|phap lenh)\s+/.exec(f.slice(i)), j = i + (sd ? sd[0].length : 0);
        const ten = muc.tenLuat.find(x => f.startsWith(x, j) && !/[\p{L}\p{N}]/u.test(t[j + x.length] || " ")) || (sd ? "" : null);
        const het = ten ? j + ten.length : j, ngay = rcNgaySau(t.slice(het, het + 90)), nam = ngay ? ngay.slice(0, 4) : /^\s*(?:năm\s*)?(\d{4})(?!\d|\/)/.exec(t.slice(het, het + 14))?.[1] || "";
        const dauDong = /(?:^|\n|;)\s*(?:[-+*•]\s*)?Căn cứ\s+(?:vào\s+)?$/i.test(t.slice(Math.max(0, dau - 30), dau));
        if (ten === null) {   // tên luật không có trong danh bạ: chỉ ghi nhận khi có ngày ban hành đi kèm
          const k = new RegExp("^([^;\\n\\d]{2,90}?)[\\s,]*(?:số\\s*\\d+\\/\\d{4}\\/QH\\d+\\s*)?" + RC_NGAY, "i").exec(t.slice(i));
          if (k && !/hiệu lực/i.test(k[1])) them(dau, dau, i + k[0].length, null, { so: "", loai: "Luật", ghiLoai: "Luật", theoTen: true, ngayGhi: rcIso(k[4], k[3], k[2]) });
          continue;
        }
        if (!nam && !dauDong) continue;            // nhắc tên luật chung chung trong câu văn: bỏ qua
        const ds = ten ? muc.luat.get(ten) || [] : [];
        let g = null, cu = null;
        if (sd) {
          g = rcLuatSua(muc, ngay, [ten]);
          cu = !g && ds.find(x => x.suaCu === undefined && x.het && nam && +x.so.split("/")[1] < +nam && x.het > nam) || null;
        } else if (nam) g = ds.find(x => ngay && x.ngay === ngay) || ds.find(x => x.so.split("/")[1] === nam) || null;
        them(dau, dau, het, g, { so: "", loai: "Luật", ghiLoai: "Luật", theoTen: true, nam, thieuNgay: !nam, cungTen: ds, suaLuatCu: cu });
      }
      dan.sort((x, y) => x.a - y.a);
      for (const x of dan) {
        const truoc = dan.filter(y => y !== x && y.b <= x.dau).pop();
        const giua = truoc ? t.slice(truoc.b, x.dau) : "";
        // nằm trong tên của văn bản đứng trước ("… sửa đổi, bổ sung một số điều của Nghị định số …"): không phải căn cứ
        x.trongTen = !!truoc && !/[;\n]/.test(giua) && /(?:một số điều|quy định chi tiết|thi hành|hướng dẫn|sửa đổi, bổ sung|thay thế|bãi bỏ|đính chính)[^;\n]*$/i.test(giua) && !/(?:sửa đổi, bổ sung|đính chính|hợp nhất)[^;\n]{0,40}(?:bởi|tại|theo)\s*$/i.test(giua);
        const tu = Math.max(0, x.dau - 200, truoc ? truoc.b : 0), doan = t.slice(tu, x.dau);
        x.dieu = rcDocDieu(doan.slice(Math.max(doan.lastIndexOf(";"), doan.lastIndexOf("\n"), doan.search(/\.\s+(?=\p{Lu}[^.]*$)/u)) + 1));
      }
      const tc = [...new Set([...t.matchAll(/(?:TCVN|QCVN|TCXDVN|TCXD|TCCS)\s*[\d.:\-\/]+(?:\/?[A-ZĐ]{2,})?/g)].map(x => x[0].replace(/[.:\-\/]+$/, "").replace(/\s+/g, " ")))];
      return { chu: t, dan, noiBo, tc };
    }
    const rcGon = m => m.loai === "Luật" || m.loai === "Bộ luật" || m.loai === "Pháp lệnh"
      ? (m.ten && !/^Luật sửa đổi|một số điều/i.test(m.ten) ? `${m.ten} số ${m.so}` : `${m.loai} số ${m.so}`) : `${m.loai} số ${m.so}`;
    const rcMa = m => m.hn || m.id;
    const rcLk = (m, chu) => rcMa(m) ? { ma: rcMa(m), chu: chu || rcGon(m) } : { chu: chu || rcGon(m) };
    function rcSuaDoi(m) {   // các văn bản đã sửa đổi, bổ sung văn bản này: gộp liên kết trong kho và lời dẫn của bản hợp nhất
      if (m.dsSua) return m.dsSua;
      const muc = rcMuc(), co = new Map();
      for (const id of [m.id, m.hn].filter(Boolean)) for (const e of changes.get(id) || []) {
        if (!tnLoaiSua.has(e.loai) || !e.nguon_ma || e.nguon_ma.startsWith("NGOAI:")) continue;
        const x = muc.theoId.get(owner(e.nguon_ma));
        if (!x || x === m) continue;
        const k = rcKhoa(x.so), hl = tnNgay(e.hieu_luc_tu) || x.hl || x.ngay, c = co.get(k), chinh = e.loai === "dinh_chinh" || x.loai === "Công văn" || /đính chính/i.test(x.ten);
        if (!c) co.set(k, { m: x, hl, chinh });
        else { if (hl < c.hl) c.hl = hl; if (!chinh) c.chinh = false; }
      }
      for (const s of m.sua || []) {
        const k = rcKhoa(s.so), x = muc.so.get(k);
        if (x && !co.has(k)) co.set(k, { m: x, hl: s.hl || x.hl || s.ngay, chinh: /đính chính/i.test(s.ten) });
      }
      return m.dsSua = [...co.values()].sort((a, b) => a.m.ngay.localeCompare(b.m.ngay) || parseInt(a.m.so, 10) - parseInt(b.m.so, 10));
    }
    function rcThayBang(m) {   // văn bản đang thay cho văn bản đã hết hiệu lực -> {m, ma: điều khoản làm căn cứ, tru}
      if (m.ngoai) { const g = m.ngoai.thay && rcMuc().so.get(rcKhoa(m.ngoai.thay)); return g ? { m: g, ma: "", tru: "" } : null; }
      if (m.cu) { const g = rcMuc().theoId.get(owner(vbThay(m.cu))); return g && g !== m ? { m: g, ma: m.cu.boi, tru: m.cu.tru } : null; }
      for (const id of [m.id, m.hn].filter(Boolean)) for (const e of changes.get(id) || []) if (e.loai === "thay_the_van_ban") {
        const g = rcMuc().theoId.get(owner(e.nguon_ma));
        if (g && g !== m) return { m: g, ma: e.nguon_ma, tru: "" };
      }
      return null;
    }
    function rcDu(id) {   // văn bản nạp đủ các Điều thì mới dám nói "không có Điều này"
      const so = (byDoc.get(id) || []).filter(c => units.get(c).cap === "dieu").map(c => parseInt(units.get(c).so, 10)).filter(Boolean);
      const cao = Math.max(0, ...so);
      return { cao, du: cao > 0 && new Set(so).size >= cao * .95 };
    }
    const rcTenNguon = ma => String(ma).startsWith("NGOAI:") ? ngoaiName(ma) : refName(ma);
    function rcKiemDieu(m, x, D) {   // -> {muc, dong, ma} cho một điểm, khoản, Điều được dẫn
      const ten = rcTenDieu(x), duoi = `/D${x.d}` + (x.k ? `/K${x.k}` : "") + (x.c ? `/${x.c}` : "");
      const ids = [m.hn, m.id].filter(Boolean), co = ids.map(i => i + duoi).find(c => units.has(c));
      if (!ids.length) return null;
      const dieu = ids.map(i => `${i}/D${x.d}`).find(c => units.has(c));
      if (!co) {
        if (!dieu) {
          const du = ids.map(rcDu).find(k => k.du);
          return du ? { muc: "do", dong: [x.d.replace(/\D/g, "") > du.cao ? `Không có Điều ${x.d}: văn bản này chỉ có ${du.cao} Điều.` : `Không tìm thấy Điều ${x.d} trong văn bản này.`] } : null;
        }
        const con = [...(children.get(dieu) || [])].length;
        if (!con) return { muc: "do", dong: [{ ma: dieu, chu: `Điều ${x.d}` }, " không chia khoản, điểm; nơi dẫn ghi “" + ten + "”."] };
        return { muc: "do", dong: [`Không có ${ten}. Xem lại `, { ma: dieu, chu: `Điều ${x.d}` }, "."] };
      }
      const xem = new Set(), sua = [];
      let bo = null;
      for (const id of ids) {
        const c = id + duoi;
        if (!units.has(c)) continue;
        for (let p = c; p && units.has(p) && ["dieu", "khoan", "diem"].includes(units.get(p).cap); p = parent.get(p)) xem.add(p);
        const xuong = p => { for (const k of children.get(p) || []) { xem.add(k); xuong(k); } };
        xuong(c);
        for (const p of xem) for (const e of incoming.get(p) || []) {
          const hl = tnNgay(e.hieu_luc_tu) || docs.get(owner(e.nguon_ma))?.hieu_luc || "";
          if (!tnLoaiSua.has(e.loai) || hl > D) continue;
          if (e.loai === "bai_bo" && (p === c || c.startsWith(p + "/"))) bo = e;
          else sua.push(e);
        }
      }
      const lk = { ma: co, chu: ten[0].toUpperCase() + ten.slice(1) };
      if (bo) return { muc: "do", ma: co, dong: [lk, " đã bị bãi bỏ theo ", { ma: bo.nguon_ma, chu: rcTenNguon(bo.nguon_ma) }, "."] };
      const boi = [...new Map(sua.map(e => [owner(e.nguon_ma), e])).values()].filter(e => owner(e.nguon_ma) !== m.id && owner(e.nguon_ma) !== m.hn);
      if (boi.length) return { muc: "vang", ma: co, dong: [lk, " đã được sửa đổi, bổ sung theo ", ...boi.slice(0, 3).flatMap((e, i) => [i ? "; " : "", { ma: e.nguon_ma, chu: rcTenNguon(e.nguon_ma) }]), ". Dùng nội dung sau sửa đổi."] };
      return { muc: "xanh", ma: co, dong: [lk, units.get(dieu)?.tieu_de ? `: ${units.get(dieu).tieu_de}.` : " có trong văn bản."] };
    }
    const RC_HANG = { do: 0, vang: 1, xam: 2, xanh: 3 };
    const rcTra = so => `https://www.google.com/search?q=${encodeURIComponent(`"${so}" site:chinhphu.vn`)}`;
    function rcRa(chuVao, D) {   // rà cả đoạn; D = ngày rà (yyyy-mm-dd)
      const { chu, dan, noiBo, tc } = rcDoc(chuVao), nhom = new Map(), muc = rcMuc();
      const khoaChu = rcKhoa(chu);
      for (const x of dan) {
        const k = x.m ? "m:" + rcKhoa(x.m.so) : "t:" + rcGap(x.so ? x.loai + x.so : x.chu);
        if (!nhom.has(k)) nhom.set(k, { m: x.m, dan: [] });
        nhom.get(k).dan.push(x);
      }
      const kq = [];
      for (const { m, dan: ds } of nhom.values()) {
        const dau = ds[0], chinh = ds.some(x => !x.trongTen), dong = [], r = { m, dan: ds, chinh, dong, dieu: [] };
        let cap = "xanh";
        const ghi = (c, ...o) => { if (RC_HANG[c] < RC_HANG[cap]) cap = c; dong.push({ muc: c, o }); };
        r.ten = m ? rcGon(m) : dau.chu;
        if (!m) {
          cap = "xam";
          if (dau.nhieu) dong.push({ muc: "xam", o: ["Ghi thiếu ký hiệu, có nhiều văn bản trùng số: ", ...dau.nhieu.flatMap((x, i) => [i ? "; " : "", rcLk(x)]), "."] });
          else if (dau.suaLuatCu) { cap = "do"; dong.push({ muc: "do", o: ["Văn bản này sửa đổi ", rcLk(dau.suaLuatCu), `, mà luật đó đã hết hiệu lực từ ${date(dau.suaLuatCu.het)}.`] }); const th = rcThayBang(dau.suaLuatCu); if (th) { r.thay = th.m; dong.push({ muc: "do", o: ["Nay áp dụng ", rcLk(th.m), ` ngày ${date(th.m.ngay)}.`] }); } }
          else if (dau.theoTen && dau.cungTen?.length) {
            const hop = dau.cungTen.filter(x => !(x.het && x.het <= D) && !(x.hl > D));
            cap = "do";
            if (dau.thieuNgay) { cap = "vang"; dong.push({ muc: "vang", o: ["Thiếu ngày ban hành nên không rõ là luật nào."] }); }
            else dong.push({ muc: "do", o: [`Không có luật nào tên này ban hành ${dau.ngay && dau.ngay !== "sai" ? "ngày " + date(dau.ngay) : "năm " + dau.nam}.`] });
            dong.push({ muc: cap, o: ["Trong kho có: ", ...dau.cungTen.flatMap((x, i) => [i ? "; " : "", rcLk(x), x.ngay ? ` ngày ${date(x.ngay)}` : "", x.het && x.het <= D ? " (đã hết hiệu lực)" : x.hl > D ? ` (hiệu lực từ ${date(x.hl)})` : x.het ? ` (hết hiệu lực từ ${date(x.het)})` : " (đang áp dụng)"]), "."] });
            if (hop.length === 1) r.thay = hop[0];
          } else {
            const p = dau.so.split("/"), gan = p.length === 3 && !dau.tinh ? [...muc.so].filter(([k]) => { const q = k.split("/"); return q.length === 3 && q[0] === String(+p[0]) && q[2] === rcKhoa("1/" + p[2]).slice(2) && Math.abs(q[1] - p[1]) <= 2; }).map(x => x[1]) : [];
            dong.push({ muc: "xam", o: [dau.tinh ? `Văn bản của ${dau.tinh}, trang chỉ có văn bản trung ương và tỉnh Cà Mau.` : "Chưa có trong kho của trang, phải tra riêng."] });
            if (gan.length) dong.push({ muc: "xam", o: ["Có thể ghi nhầm năm. Trong kho có ", ...gan.flatMap((x, i) => [i ? "; " : "", rcLk(x), x.ten ? ` (${x.ten.slice(0, 70)}${x.ten.length > 70 ? "…" : ""})` : ""]), "."] });
            // trùng số chưa phải trùng văn bản: tỉnh khác, ngày khác, luật và nghị quyết của Quốc hội đánh số riêng
            const vm = dau.so && !dau.tinh && (ccDa.get("van_ban_moi.json")?.ds || []).find(x => rcKhoa(x.so) === rcKhoa(dau.so) && (!dau.ngay || dau.ngay === "sai" || dau.ngay === x.ngay)
              && !(/\/QH\d+$/i.test(x.so) && dau.ghiLoai && (dau.ghiLoai === "Nghị quyết") === /^(?:Bộ l|L)uật/.test(x.ten)));
            if (vm) { dong.length = 0; dong.push({ muc: "xam", o: [`Văn bản mới, ban hành ngày ${date(vm.ngay)}${vm.hl ? `, hiệu lực từ ${date(vm.hl)}` : ""}: ${vm.ten}. Trang chưa có nguyên văn. ${vm.xet ? `Đã xét: ${vm.xet} ` : ""}`, { u: vm.lk, chu: "Bản gốc ↗" }] }); }
            else if (dau.so && !dau.tinh) r.tra = rcTra(dau.so);
          }
        } else {
          // hiệu lực tại ngày rà
          if (m.suaCu) {
            const cu = muc.so.get(rcKhoa(m.suaCu[0])), th = cu && rcThayBang(cu);
            // nhiều luật sửa luật cũ trong một điều riêng mà bản thân vẫn còn hiệu lực: chỉ báo đỏ khi nơi dẫn ghi rõ đây là văn bản sửa đổi
            const roi = cu?.het && cu.het <= D, sd = ds.some(x => /sửa đổi/i.test(x.sau) || /sửa đổi/i.test(x.chu));
            if (roi && sd) { ghi("do", "Đây là văn bản sửa đổi ", rcLk(cu), `, đã hết hiệu lực từ ${date(cu.het)} (`, { ma: m.suaCu[1], chu: refName(m.suaCu[1]) }, ")."); if (th) { r.thay = th.m; ghi("do", "Nay áp dụng ", rcLk(th.m), th.m.ngay ? ` ngày ${date(th.m.ngay)}.` : "."); } }
            else { cap = "xam"; dong.push({ muc: "xam", o: ["Chưa có trong kho của trang. Văn bản này có sửa đổi ", rcLk(cu || { loai: "Văn bản", so: m.suaCu[0] }), roi ? `, đã hết hiệu lực từ ${date(cu.het)}` : "", "; phần còn lại phải tra riêng."] }); r.tra = rcTra(m.so); }
          } else if (m.het && m.het <= D) {
            const th = rcThayBang(m);
            if (th) {
              r.thay = th.m;
              ghi("do", `Hết hiệu lực từ ${date(m.het)}. Nay áp dụng `, rcLk(th.m), th.m.ngay ? ` ngày ${date(th.m.ngay)}` : "", ...(th.ma ? [". Căn cứ: ", { ma: th.ma, chu: refName(th.ma) }] : []), ".");
              if (th.tru) ghi("do", "Ngoại lệ ghi tại điều khoản đó: " + th.tru + ".");
            } else ghi("do", `Hết hiệu lực từ ${date(m.het)}.`);
          } else if (m.hl && m.hl > D) ghi("do", `Chưa có hiệu lực tại ngày rà, có hiệu lực từ ${date(m.hl)}.`);
          else if (m.het) {
            const th = rcThayBang(m), con = Math.round((Date.parse(m.het) - Date.parse(D)) / tnMotNgay);
            ghi(con <= 180 ? "vang" : "xanh", `Còn hiệu lực đến hết ngày ${date(new Date(Date.parse(m.het) - tnMotNgay).toISOString().slice(0, 10))}, còn ${con} ngày.`, ...(th ? [" Sau đó áp dụng ", rcLk(th.m), th.m.ngay ? ` ngày ${date(th.m.ngay)}` : "", "."] : []));
          } else if (m.trong && !m.id) {
            const cu = m.trong.het && m.trong.het <= D;
            ghi(cu || !m.hl ? "vang" : "xanh", "Văn bản sửa đổi ", rcLk(m.trong), cu ? `, đã hết hiệu lực từ ${date(m.trong.het)}.` : `; nội dung đã gộp trong bản hợp nhất trên trang. ${m.hl ? `Có hiệu lực từ ${date(m.hl)}.` : "Trang chưa có ngày hiệu lực của văn bản này."}`);
          } else if (m.hl || !m.ngoai) ghi(m.hl ? "xanh" : "vang", m.hl ? `Đang có hiệu lực từ ${date(m.hl)}.` : "Trang chưa có ngày hiệu lực của văn bản này.");
          if (m.ngoai) {
            ghi("xanh", "Trang không có nguyên văn văn bản này", ...(m.ngoai.lk ? [": ", { u: m.ngoai.lk, chu: "Bản gốc ↗" }] : ["."]));
            if (m.ngoai.ghi) ghi(m.ngoai.muc || "xanh", ...m.ngoai.ghi);
          }
          const mp = muc.motPhan.get(rcKhoa(m.so));
          if (mp && mp.phan.some(p => (p.tu || "") <= D)) ghi("vang", "Một phần đã hết hiệu lực, xem ", ...mp.phan.filter(p => (p.tu || "") <= D).flatMap((p, i) => [i ? "; " : "", { ma: p.boi, chu: refName(p.boi) }]), ".");
          // ghi đúng số hiệu, loại, ngày
          for (const x of ds) {
            if (x.ngay === "sai") ghi("do", "Ngày ban hành ghi không có thật trên lịch.");
            else if (x.ngay && m.ngay && x.ngay !== m.ngay) ghi("do", `Ghi ngày ban hành ${date(x.ngay)}, đúng là ${date(m.ngay)}.`);
          }
          const saiLoai = ds.find(x => x.ghiLoai && x.so && m.loai && x.ghiLoai !== m.loai && !(m.loai === "Văn bản hợp nhất") && !(/^(Luật|Bộ luật)$/.test(x.ghiLoai) && /^(Luật|Bộ luật)$/.test(m.loai)));
          if (saiLoai) ghi("do", `Ghi loại văn bản là ${saiLoai.ghiLoai}, đúng là ${m.loai}.`);
          if (ds.every(x => x.tat)) ghi("vang", `Ghi thiếu ký hiệu, số hiệu đủ là ${m.so}.`);
          if (m.goc) ghi("vang", "Đây là bản hợp nhất, dùng để tra nội dung. Phần căn cứ nên dẫn văn bản gốc ", rcLk(m.goc), " và các văn bản sửa đổi.");
          // văn bản sửa đổi
          const hetRoi = m.het && m.het <= D;
          if (!hetRoi && !m.goc) {
            const sua = rcSuaDoi(m), da = sua.filter(s => s.hl <= D && !s.chinh), sap = sua.filter(s => s.hl > D && !s.chinh), dc = sua.filter(s => s.chinh && s.hl <= D);
            r.sua = da;
            if (da.length) {
              const thieu = da.filter(s => !khoaChu.includes(rcKhoa(s.m.so)));
              ghi("xanh", `Đã được sửa đổi, bổ sung bởi `, ...da.flatMap((s, i) => [i ? "; " : "", rcLk(s.m, `${s.m.loai} số ${s.m.so}`)]), thieu.length ? (thieu.length === da.length ? ". Nơi dẫn chưa ghi văn bản sửa đổi." : `. Nơi dẫn còn thiếu ${thieu.map(s => s.m.so).join(", ")}.`) : ". Nơi dẫn đã ghi đủ.");
            }
            if (sap.length) ghi("xanh", "Sắp được sửa đổi: ", ...sap.flatMap((s, i) => [i ? "; " : "", rcLk(s.m, `${s.m.loai} số ${s.m.so}`), ` (từ ${date(s.hl)})`]), ".");
            if (dc.length) ghi("xanh", "Có đính chính, hướng dẫn: ", ...dc.flatMap((s, i) => [i ? "; " : "", rcLk(s.m, `${s.m.loai} số ${s.m.so}`)]), ".");
          }
          const ids = new Set([m.id, m.hn, m.goc?.id].filter(Boolean));
          for (const x of ccDa.get("van_ban_moi.json")?.ds || []) {
            const n = x.nap || x.ngay > D ? "" : vmKieu(x, ids);
            if (n === "thay" || n === "sua") ghi("vang", `${x.xet ? "Có" : "Máy dò thấy"} văn bản mới ${n === "thay" ? "thay thế" : "sửa đổi"}${x.xet ? "" : ", chưa có người kiểm"}: ${x.so} ngày ${date(x.ngay)}${x.hl ? `, hiệu lực từ ${date(x.hl)}` : ""}. ${x.xet ? `Đã xét: ${x.xet} ` : ""}`, { u: x.lk, chu: "Bản gốc ↗" });
          }
          // điều khoản được dẫn
          const daXem = new Set();
          for (const x of ds) for (const d of x.dieu) {
            const k = rcTenDieu(d);
            if (daXem.has(k)) continue;
            daXem.add(k);
            const g = m.goc && !m.goc.id ? m : m.goc || m, z = rcKiemDieu(g.hn || g.id ? g : m, d, D);
            if (z) { r.dieu.push(z); if (RC_HANG[z.muc] < RC_HANG[cap]) cap = z.muc; }
          }
        }
        r.muc = !chinh ? "xam" : cap;
        r.phu = !chinh;
        kq.push(r);
      }
      return { kq, noiBo, tc, chu };
    }
    function rcCau(m, D, kieu) {   // câu căn cứ; mặc định theo Nghị định 30/2020/NĐ-CP: luật không ghi số
      const luat = /^(Luật|Bộ luật|Pháp lệnh)$/.test(m.loai);
      let s;
      if (luat) s = `${m.ten || m.loai}${kieu.soLuat || !m.ngay ? " số " + m.so : ""}${m.ngay ? " ngày " + ccNgayDai(m.ngay) : ""}`;
      else {
        const cq = rcCoQuan(m.so), ty = String(m.ten || "").trim();
        s = `${m.loai} số ${m.so}${m.ngay ? " ngày " + ccNgayDai(m.ngay) : ""}${cq ? " của " + cq : ""}${ty ? " " + ty[0].toLowerCase() + ty.slice(1) : ""}`;
      }
      const sua = kieu.kemSua ? rcSuaDoi(m).filter(x => x.hl <= D && !x.chinh) : [];
      if (sua.length) s += `, được sửa đổi, bổ sung bởi ${sua.map(x => `${x.m.loai} số ${x.m.so}${luat || !x.m.ngay ? "" : " ngày " + ccNgayDai(x.m.ngay)}`).join(", ")}`;
      return `Căn cứ ${s}`;
    }
    function rcDeNghi(kq, D, kieu) {   // danh mục căn cứ đề nghị, xếp theo cấp văn bản
      const co = new Set(), ra = [], rieng = [];
      for (const r of kq) {
        if (r.phu) continue;
        let m = r.thay || r.m;
        if (m?.goc) m = m.goc;
        if (!m || r.muc === "xam" && !r.thay) { rieng.push(`Căn cứ ${r.dan[0].chu}${r.dan[0].ngay && r.dan[0].ngay !== "sai" ? ` ngày ${ccNgayDai(r.dan[0].ngay)}` : ""} [chưa rà được, phải tra riêng]`); continue; }
        if (m.trong && !m.id && kieu.kemSua) { m = m.trong; if (m.het && m.het <= D) continue; }
        if (co.has(m)) continue;
        co.add(m); ra.push(m);
      }
      const hang = m => { const i = rcXep.indexOf(m.loai), t = /UBND|HĐND/.test(m.so) ? 20 : 0; return (i < 0 ? 15 : i) + t; };
      // văn bản chỉ sửa đổi một văn bản đã có trong danh mục thì không ghi thành dòng riêng khi đã ghi kèm
      const kem = new Set(kieu.kemSua ? ra.flatMap(m => rcSuaDoi(m).filter(x => x.hl <= D).map(x => x.m)) : []);
      const dong = ra.filter(m => !(kem.has(m) && /sửa đổi, bổ sung/i.test(m.ten || ""))).map((m, i) => [hang(m), i, rcCau(m, D, kieu)]).sort((a, b) => a[0] - b[0] || a[1] - b[1]).map(x => x[2]).concat(rieng);
      return dong.map((s, i) => s + (i === dong.length - 1 ? "." : ";")).join("\n");
    }
    /* [HẾT LOGIC] */

    async function rcMoWord(tep) {   // đọc .docx ngay trên máy: tìm word/document.xml trong tệp nén, giải nén, lấy chữ từng đoạn
      const b = new Uint8Array(await tep.arrayBuffer()), v = new DataView(b.buffer);
      let e = b.length - 22;
      while (e >= 0 && v.getUint32(e, true) !== 0x06054b50) e--;
      if (e < 0) throw Error("không phải tệp .docx");
      const n = v.getUint16(e + 10, true), chu = new TextDecoder();
      let p = v.getUint32(e + 16, true), xml = "";
      for (let i = 0; i < n && v.getUint32(p, true) === 0x02014b50; i++) {
        const nen = v.getUint16(p + 10, true), dai = v.getUint32(p + 20, true), lt = v.getUint16(p + 28, true), lp = v.getUint16(p + 30, true), lg = v.getUint16(p + 32, true), o = v.getUint32(p + 42, true);
        if (chu.decode(b.subarray(p + 46, p + 46 + lt)) === "word/document.xml") {
          const q = o + 30 + v.getUint16(o + 26, true) + v.getUint16(o + 28, true), d = b.subarray(q, q + dai);
          if (nen === 0) xml = chu.decode(d);
          else if (typeof DecompressionStream === "undefined") throw Error("trình duyệt cũ, hãy chép chữ rồi dán vào ô");
          else xml = await new Response(new Blob([d]).stream().pipeThrough(new DecompressionStream("deflate-raw"))).text();
          break;
        }
        p += 46 + lt + lp + lg;
      }
      if (!xml) throw Error("không tìm thấy nội dung văn bản");
      const W = "http://schemas.openxmlformats.org/wordprocessingml/2006/main", ra = [];
      for (const d of new DOMParser().parseFromString(xml, "application/xml").getElementsByTagNameNS(W, "p")) {
        let s = "";
        for (const x of d.getElementsByTagNameNS(W, "*")) s += x.localName === "t" ? x.textContent : x.localName === "tab" && x.parentNode.localName === "r" ? " " : x.localName === "br" ? "\n" : "";
        if (s.trim()) ra.push(s);
      }
      return ra.join("\n");
    }
    const RC_NHAN = { do: ["Phải sửa", "tn-het"], vang: ["Cần xem lại", "tn-sap"], xanh: ["Dùng được", "tn-dang"], xam: ["Chưa rà được", "tn-thieu"] };
    const RC_MAU = "Căn cứ Luật Xây dựng ngày 18 tháng 6 năm 2014;\nCăn cứ Luật Đấu thầu ngày 23 tháng 6 năm 2023;\nCăn cứ khoản 4 Điều 78 Nghị định số 214/2025/NĐ-CP ngày 04 tháng 8 năm 2025 của Chính phủ quy định chi tiết một số điều và biện pháp thi hành Luật Đấu thầu về lựa chọn nhà thầu;\nCăn cứ Nghị định số 10/2021/NĐ-CP ngày 09 tháng 02 năm 2021 của Chính phủ về quản lý chi phí đầu tư xây dựng;\nCăn cứ Thông tư số 36/2026/TT-BXD ngày 20 tháng 6 năm 2026 của Bộ trưởng Bộ Xây dựng;";
    function rcThe(r) {
      const the = el("section", null, "tn-hop cc-ra cc-" + r.muc), dau = el("p", null, "vb-cu-ten");
      dau.append(el("b", r.ten), el("span", r.phu ? "Nhắc trong tên văn bản khác" : RC_NHAN[r.muc][0], "tn-nhan " + RC_NHAN[r.muc][1]));
      if (r.dan.length > 1) dau.append(el("span", `${r.dan.length} chỗ dẫn`, "tn-so"));
      the.append(dau);
      if (r.m?.ten && !/^(Luật|Bộ luật|Pháp lệnh)$/.test(r.m.loai)) the.append(el("p", r.m.ten, "tn-mo"));
      for (const d of r.dong) the.append(ccDongChu(d.o, "p", "cc-y-" + d.muc));
      for (const d of r.dieu) the.append(ccDongChu(d.dong, "p", "cc-y-" + d.muc));
      if (r.tra) { const p = el("p"); p.append(ccNgoai(r.tra, "Tìm trên trang Chính phủ ↗")); the.append(p); }
      return the;
    }
    function rcCanhMoi(ds = [], D = today) {   // danh sách văn bản mới thiếu hoặc cũ thì phải nói, kẻo "đang có hiệu lực" bị hiểu là đã đối chiếu tới hôm nay
      const d = ccDa.get("van_ban_moi.json");
      if (!d) return "Chưa tải được danh sách văn bản mới, kết quả chưa đối chiếu với văn bản vừa ban hành.";
      // văn bản mới cùng lĩnh vực với văn bản được dẫn mà máy chưa đọc xong: có khi chính nó thay văn bản đang rà
      const mang = new Set(ds.filter(r => !r.phu && r.m).flatMap(r => docs.get(r.m.id || r.m.hn)?.bo || []));
      const chua = mang.size ? d.ds.filter(x => x.chua_doc && !x.nap && x.ngay <= D && (!x.mang || mang.has(x.mang))) : [];
      return [vmCham(d) > 3 && vmLoiCham(d), chua.length && `Còn ${chua.length} văn bản mới máy chưa đọc hết nội dung, chưa biết có thay thế, sửa đổi văn bản được dẫn hay không: ${chua.slice(0, 5).map(x => x.so).join(", ")}${chua.length > 5 ? "…" : ""}. Xem mục Văn bản mới.`].filter(Boolean).join(" ");
    }
    function rcVe(v) {
      const nho = ccLuu("rcc", { chu: "", ngay: today, soLuat: false, kemSua: true });
      if (v) nho.chu = v;
      tnKhung("Rà căn cứ pháp lý", khung => {
        const { label, o } = tnOChu("Dán phần căn cứ, hoặc cả tờ trình, quyết định, hợp đồng", nho.chu);
        o.rows = 7; o.placeholder = "Căn cứ Luật Xây dựng ngày …;\nCăn cứ Nghị định số …";
        const tep = el("input"); tep.type = "file"; tep.accept = ".docx,.txt"; tep.hidden = true;
        const nutTep = tnNut("Mở tệp Word (.docx)", () => tep.click()), bao = el("p", null, "tn-mo"), kq = el("div", null, "tn-ket-qua");
        bao.setAttribute("role", "status");
        const [lNgay, oNgay] = ccO("Rà tại ngày", "date", nho.ngay);
        const hang = el("div", null, "tn-cong-cu");
        hang.append(tnNut("Rà căn cứ", () => { hoi(); ra(); kq.scrollIntoView({ block: "start", behavior: "smooth" }); }), nutTep, tep, lNgay, tnNut("Xóa", () => { o.value = ""; bao.textContent = ""; ra(); o.focus(); }));
        hang.firstChild.classList.add("cc-chinh");
        khung.append(label, hang, el("p", "Chữ và tệp chỉ đọc trên máy này, không gửi đi đâu.", "tn-mo"), bao, kq);
        const hoi = () => { if (!ccDa.has("van_ban_moi.json")) ccTai("van_ban_moi.json").then(() => { if (khung.isConnected && o.value.trim()) ra(); }, () => {}); };
        const ra = () => {
          nho.chu = o.value; nho.ngay = tnNgay(oNgay.value) || today;
          kq.replaceChildren();
          if (!o.value.trim()) {
            const p = el("p", "Chưa có chữ nào. ", "tn-mo");
            p.append(tnNut("Thử với đoạn mẫu", () => { o.value = RC_MAU; ra(); }));
            kq.append(p); return;
          }
          const D = nho.ngay, { kq: ds, noiBo, tc } = rcRa(o.value, D), chinh = ds.filter(r => !r.phu);
          const dem = k => chinh.filter(r => r.muc === k).length;
          if (!ds.length) { kq.append(el("p", "Không thấy số hiệu văn bản quy phạm pháp luật nào trong đoạn này.", "tn-mo")); return; }
          const tom = el("p", null, "cc-tom");
          tom.append(el("b", `${chinh.length} văn bản được dẫn, rà tại ngày ${date(D)}: `));
          for (const k of ["do", "vang", "xanh", "xam"]) if (dem(k)) tom.append(el("span", `${dem(k)} ${RC_NHAN[k][0].toLowerCase()}`, "tn-nhan " + RC_NHAN[k][1]), " ");
          const xep = [...ds].sort((a, b) => a.phu - b.phu || RC_HANG[a.muc] - RC_HANG[b.muc]);
          const canhMoi = rcCanhMoi(ds, D);
          kq.append(tom, ...(canhMoi ? [el("p", canhMoi, "cc-canh")] : []), ...xep.filter(r => !r.phu).map(rcThe));
          const phu = xep.filter(r => r.phu);
          if (phu.length) { const d = details(`${phu.length} văn bản chỉ nhắc trong tên văn bản khác`, false); d.append(...phu.map(rcThe)); kq.append(d); }
          if (noiBo || tc.length) kq.append(el("p", [noiBo && `${noiBo} số hiệu nội bộ hoặc cá biệt (tờ trình, hợp đồng, quyết định không có năm trong số hiệu) không rà.`, tc.length && `Tiêu chuẩn, quy chuẩn chưa rà được, phải tra riêng: ${tc.join(", ")}.`].filter(Boolean).join(" "), "tn-mo"));
          // danh mục đề nghị
          const hop = el("section", null, "tn-hop"), oDe = el("textarea");
          oDe.readOnly = true; oDe.rows = 8; oDe.setAttribute("aria-label", "Danh mục căn cứ đề nghị");
          const viet = () => { oDe.value = rcDeNghi(ds, D, nho); oDe.rows = Math.min(16, oDe.value.split("\n").length * 2 + 1); };
          const lDe = el("div", null, "tn-truong"); lDe.append(oDe);
          const h2 = el("div", null, "tn-cong-cu");
          h2.append(ccNutChep("Chép danh mục", () => oDe.value, "cc-chinh"), ccNutChep("Chép kết quả rà", () => rcChuKetQua(xep, D, canhMoi)));
          hop.append(el("h3", "Danh mục căn cứ đề nghị"), ccDanhDau("Ghi văn bản sửa đổi, bổ sung kèm theo", nho.kemSua, b => { nho.kemSua = b; viet(); }), ccDanhDau("Ghi cả số hiệu của luật", nho.soLuat, b => { nho.soLuat = b; viet(); }), lDe, h2,
            ccDongChu(["Cách ghi theo ", { ma: "ND30_2020/PLI", chu: "Phụ lục I Nghị định 30/2020/NĐ-CP" }, ": luật, pháp lệnh không ghi số, ký hiệu và cơ quan ban hành. Danh mục chỉ thay văn bản cũ bằng văn bản đang áp dụng; văn bản nào thật sự cần làm căn cứ thì người soạn quyết định."], "p", "tn-mo"));
          viet();
          kq.append(hop);
        };
        tep.addEventListener("change", async () => {
          const t = tep.files[0]; tep.value = "";
          if (!t) return;
          if (/\.(doc|pdf)$/i.test(t.name)) { bao.textContent = /pdf$/i.test(t.name) ? "Tệp PDF: mở lên, chép phần căn cứ rồi dán vào ô." : "Tệp .doc đời cũ: mở bằng Word, lưu lại thành .docx rồi chọn lại."; return; }
          bao.textContent = "Đang đọc tệp…";
          try { o.value = /\.txt$/i.test(t.name) ? await t.text() : await rcMoWord(t); bao.textContent = `Đã đọc ${t.name}.`; ra(); }
          catch (e) { bao.textContent = `Không đọc được tệp: ${e.message}.`; }
        });
        let hen;
        o.addEventListener("input", () => { clearTimeout(hen); hen = setTimeout(() => { if (khung.isConnected) ra(); }, 500); });
        oNgay.addEventListener("change", ra);
        ra();
        hoi();
      });
    }
    function rcChuKetQua(ds, D, canhMoi = rcCanhMoi(ds, D)) {
      const dong = [`Kết quả rà căn cứ pháp lý tại ngày ${date(D)}`, canhMoi].filter(Boolean);
      let i = 0;
      for (const r of ds) if (!r.phu) {
        dong.push(`${++i}. ${r.ten}: ${RC_NHAN[r.muc][0].toLowerCase()}.`);
        for (const d of [...r.dong.map(x => x.o), ...r.dieu.map(x => x.dong)]) dong.push("   - " + ccThanhChu(d));
      }
      return dong.join("\n");
    }

    /* ---------------- 3. CÔNG TRÌNH THỦY LỢI ---------------- */
    /* [LOGIC] */
    function ctKhauDo(b) {   // "4,5" | "2x1,0" | "2+2,5+2" -> {cua: cửa rộng nhất, tong: tổng khẩu độ}
      const ds = String(b || "").toLowerCase().replace(/\s/g, "").replace(/×/g, "x").split("+").map(x => {
        const m = /^(?:(\d+)x)?(\d+(?:[.,]\d+)?)m?$/.exec(x);
        return m && [+(m[1] || 1), +m[2].replace(",", ".")];
      });
      if (!ds.length || ds.some(x => !x)) return null;
      return { cua: Math.max(...ds.map(x => x[1])), tong: ds.reduce((a, x) => a + x[0] * x[1], 0) };
    }
    function ctHanhLang(x) {   // khoản 2 Điều 5 Quyết định 166/2026/QĐ-UBND
      if (x.loai === "Kênh") { const m = { "Lớn": 20, "Vừa": 10, "Nhỏ": 5 }, ds = String(x.hang || "").split("/").filter(k => m[k]); return !ds.length ? "" : ds.length === 1 ? `từ mép kênh trở ra mỗi bên ${m[ds[0]]} m` : `từ mép kênh trở ra mỗi bên ${ds.map(k => `${m[k]} m nếu là kênh ${k.toLowerCase()}`).join(", ")}; Quyết định đánh dấu cả ${ds.length} cột phân loại`; }
      if (x.loai === "Trạm bơm") return "15 m về thượng lưu và hạ lưu; trạm có cống điều tiết thì tính như cống";
      if (x.loai !== "Cống") return "";
      const k = ctKhauDo(x.b);
      if (!k) return "50 m về thượng lưu và hạ lưu khi khẩu độ từ 3 m, 25 m khi dưới 3 m";
      const tung = k.cua >= 3, ca = k.tong >= 3;
      return tung === ca ? `${ca ? 50 : 25} m về thượng lưu và hạ lưu` : `50 m về thượng lưu và hạ lưu nếu tính tổng khẩu độ ${ccVn(k.tong)} m, 25 m nếu tính từng cửa ${ccVn(k.cua)} m; Quyết định không nói rõ cách tính`;
    }
    let ctKho = null;
    function ctChuanBi(d) {
      if (ctKho) return ctKho;
      ctKho = [];
      for (const p of d.phu_luc) for (const r of p.dong) {
        const x = { ten: r[0], dia: r[1], loai: p.loai, pl: p.pl, so: p.ql.startsWith("Sở"), trang: r[r.length - 1] };
        if (p.loai === "Kênh") Object.assign(x, { dai: r[2], dau: r[3], cuoi: r[4], hang: r[5], ghi: r[6], nhom: r[7] });
        else if (p.loai === "Cống") Object.assign(x, { kieu: r[2], b: r[3], day: r[4], cua: r[5], toa: r[6], he: r[7], hang: r[8], nhom: r[9] });
        else if (p.loai === "Trạm bơm") Object.assign(x, { cs: r[2], kieu: r[3], may: r[4], toa: r[5], he: r[6], hang: r[7], nhom: r[8] });
        else Object.assign(x, { tru: r[2], toa: r[3], ghi: r[4] });
        x.fTen = fold(x.ten);
        x.tim = " " + fold([x.ten, x.dia, x.nhom, x.he, x.dau, x.cuoi].filter(Boolean).join(" ")).replace(/[^a-z0-9]+/g, " ");
        ctKho.push(x);
      }
      return ctKho;
    }
    function ctLoc(ds, nho) {
      const q = fold(nho.q).replace(/[^a-z0-9]+/g, " ").trim(), ws = q.split(" ").filter(Boolean);
      return ds.filter(x => (nho.loai === "tat" || x.loai === nho.loai) && (nho.ql === "tat" || (nho.ql === "so") === x.so) && ws.every(w => x.tim.includes(" " + w)))
        .map((x, i) => [q && x.tim.startsWith(" " + q) ? 0 : q && x.fTen.includes(q) ? 1 : q && x.tim.includes(" " + q) ? 2 : 3, i, x]).sort((a, b) => a[0] - b[0] || a[1] - b[1]).map(x => x[2]);
    }
    function ctThongSo(x) {
      if (x.loai === "Kênh") return `Dài ${ccVn(x.dai)} m` + (x.dau || x.cuoi ? `, từ ${x.dau || "…"} đến ${x.cuoi || "…"}` : "") + (x.ghi ? ` (${x.ghi})` : "");
      if (x.loai === "Cống") return [x.kieu, x.b && `khẩu độ ${x.b} m`, x.day && `cao trình đáy ${x.day}`, x.cua && `cao trình cửa ${x.cua}`].filter(Boolean).join(", ");
      if (x.loai === "Trạm bơm") return [x.may && `${x.may} máy`, x.kieu, x.cs && `công suất ${x.cs} m³/h`].filter(Boolean).join(", ");
      return x.tru ? `Trữ lượng thiết kế ${x.tru}` : "";
    }
    /* [HẾT LOGIC] */
    function ctThe(x) {
      const the = el("section", null, "tn-hop cc-ct"), dau = el("p", null, "vb-cu-ten");
      dau.append(el("b", x.ten), el("span", x.so ? "Sở Nông nghiệp và Môi trường" : "Ủy ban nhân dân cấp xã", "tn-nhan " + (x.so ? "cc-so" : "cc-xa")), el("span", [x.loai, x.hang].filter(Boolean).join(" "), "tn-so"));
      the.append(dau, el("p", ctThongSo(x)), el("p", [x.dia, x.he && `hệ thống ${x.he}`].filter(Boolean).join(" · "), "tn-mo"));
      const h = ctHanhLang(x);
      if (h) the.append(el("p", "Hành lang bảo vệ khi chưa có hồ sơ thu hồi đất: " + h + ".", "tn-mo"));
      else if (x.loai === "Kênh" && !x.hang) the.append(el("p", "Quyết định để trống cột phân loại của kênh này, nên chưa xác định được hành lang bảo vệ.", "tn-mo"));
      const n = el("p", `Phụ lục ${x.pl}, trang ${x.trang} bản PDF`, "tn-mo");
      if (x.toa) n.append(" · ", ccNgoai(`https://www.google.com/maps/search/?api=1&query=${x.toa[0]},${x.toa[1]}`, "Xem bản đồ ↗"));
      the.append(n);
      return the;
    }
    function ctVe(v) {
      const nho = ccLuu("ctl", { q: "", loai: "tat", ql: "tat", so: 40 });
      if (v) { Object.assign(nho, { q: v, loai: "tat", ql: "tat", so: 40 }); if (curView?.k === "ctl") curView.v = undefined; }   // chữ tìm chỉ nạp một lần, bấm Quay lại không ghi đè chữ mới gõ
      tnKhung("Công trình thủy lợi tỉnh Cà Mau", khung => ccKhi("cong_trinh_thuy_loi.json", khung, d => {
        const ds = ctChuanBi(d), dem = f => ds.filter(f).length;
        khung.append(ccDongChu([`${ccVn(ds.length)} công trình trong các phụ lục của `, { ma: "QD166_CM", chu: "Quyết định 166/2026/QĐ-UBND" }, ". Công trình thuộc Phụ lục I, II, III, VII do Sở Nông nghiệp và Môi trường quản lý, khai thác; công trình thuộc Phụ lục IV, V, VI do Ủy ban nhân dân cấp xã quản lý, khai thác (", { ma: "QD166_CM/D4/K1", chu: "khoản 1 Điều 4" }, ")."], "p", "tn-mo"));
        const [nhan, tim] = ccO("Tìm theo tên công trình, xã, hệ thống", "search", nho.q, { placeholder: "Ví dụ: kênh Quản Lộ, cống Đá Bạc, xã Khánh An" });
        const tom = el("p", null, "cc-tom"), kq = el("div", null, "tn-ket-qua"), cuoi = el("div", null, "tn-cong-cu");
        tom.setAttribute("role", "status");
        let co = [];
        const ve = () => {
          nho.q = tim.value;
          co = ctLoc(ds, nho);
          const kenh = co.filter(x => x.loai === "Kênh"), km = kenh.reduce((a, x) => a + (+x.dai || 0), 0) / 1000;
          tom.textContent = co.length ? `${ccVn(co.length)} công trình` + (kenh.length ? `, trong đó ${ccVn(kenh.length)} kênh dài ${ccVn(km, 1)} km` : "") + `. Sở quản lý ${ccVn(co.filter(x => x.so).length)}, cấp xã quản lý ${ccVn(co.filter(x => !x.so).length)}.` : "Không có công trình nào khớp. Thử bỏ bớt chữ, hoặc tìm theo tên xã.";
          kq.replaceChildren(...co.slice(0, nho.so).map(ctThe));
          cuoi.replaceChildren();
          if (co.length > nho.so) cuoi.append(tnNut(`Hiện thêm ${Math.min(40, co.length - nho.so)}`, () => { nho.so += 40; ve(); }));
          if (co.length) cuoi.append(ccNutChep("Chép bảng kết quả", () => ["Tên\tLoại\tĐơn vị quản lý\tĐịa điểm\tThông số\tPhân loại\tHệ thống\tPhụ lục\tTrang\tVĩ độ\tKinh độ", ...co.map(x => [x.ten, x.loai, x.so ? "Sở Nông nghiệp và Môi trường" : "UBND cấp xã", x.dia, ctThongSo(x), x.hang, x.he, x.pl, x.trang, x.toa?.[0], x.toa?.[1]].map(y => y ?? "").join("\t"))].join("\n")));
        };
        const lai = () => { nho.so = 40; ve(); };
        khung.append(nhan,
          ccBoLoc([["tat", "Tất cả", ds.length], ...["Kênh", "Cống", "Trạm bơm", "Hồ chứa"].map(k => [k, k, dem(x => x.loai === k)])], nho.loai, k => { nho.loai = k; lai(); }),
          ccBoLoc([["tat", "Mọi đơn vị quản lý"], ["so", "Sở quản lý", dem(x => x.so)], ["xa", "Cấp xã quản lý", dem(x => !x.so)]], nho.ql, k => { nho.ql = k; lai(); }),
          tom, kq, cuoi);
        let hen;
        tim.addEventListener("input", () => { clearTimeout(hen); hen = setTimeout(lai, 150); });
        const lech = details(`${d.lech.length} chỗ tổng chiều dài kênh in trong Quyết định không khớp`, false), ul = el("ul");
        for (const [pl, xa, inRa, cong, n] of d.lech) ul.append(el("li", `Phụ lục ${pl}, ${xa[0] + xa.slice(1).toLowerCase()}: in ${ccVn(inRa)} m, cộng ${n} kênh được ${ccVn(cong)} m.`));
        lech.append(ul);
        khung.append(lech, ccDongChu(["Hành lang bảo vệ theo ", { ma: "QD166_CM/D5/K2", chu: "khoản 2 Điều 5" }, ". Đã có hồ sơ thu hồi đất thì tính từ ranh thu hồi đất. Kênh có bờ kết hợp đường giao thông thì theo hành lang của đường giao thông nhưng không nhỏ hơn mức trên. Công trình chưa có trong danh mục thì phân cấp theo ", { ma: "QD166_CM/D3", chu: "Điều 3" }, " và ", { ma: "QD166_CM/D4", chu: "Điều 4" }, "."], "p", "tn-mo"));
        ve();
      }));
    }

    /* ---------------- 4. TÍNH THỜI HẠN ---------------- */
    /* [LOGIC] */
    // Ngày nghỉ lễ, Tết của cán bộ, công chức, viên chức theo thông báo từng năm (tháng-ngày); bu = ngày thứ Bảy làm bù
    const TH_NAM = {
      2025: { nghi: "01-01 01-27 01-28 01-29 01-30 01-31 04-07 04-30 05-01 05-02 09-01 09-02", bu: "04-26" },
      2026: { nghi: "01-01 01-02 02-16 02-17 02-18 02-19 02-20 04-27 04-30 05-01 08-31 09-01 09-02 11-24", bu: "01-10 08-22" },
      2027: { nghi: "01-01 02-04 02-05 02-08 02-09 02-10 04-16 04-30 05-03 07-27 09-02 09-03 11-24", bu: "" }
    };
    const TH_AM = { 2022: ["02-01", "04-10"], 2023: ["01-22", "04-29"], 2024: ["02-10", "04-18"], 2028: ["01-26", "04-04"], 2029: ["02-13", "04-23"], 2030: ["02-02", "04-12"], 2031: ["01-23", "04-01"] };   // mùng 1 Tết, giỗ Tổ
    const thSo = iso => Math.round(Date.parse(iso) / 864e5), thIso = n => new Date(n * 864e5).toISOString().slice(0, 10);
    const thThu = iso => new Date(Date.parse(iso)).getUTCDay(), TH_THU = ["Chủ nhật", "thứ Hai", "thứ Ba", "thứ Tư", "thứ Năm", "thứ Sáu", "thứ Bảy"];
    const thDay = iso => `${TH_THU[thThu(iso)]} ngày ${date(iso)}`;
    const thRieng = { nghi: new Set(), lam: new Set() }, thKho = new Map();
    function thLich(nam) {
      if (thKho.has(nam)) return thKho.get(nam);
      const c = TH_NAM[nam], tach = s => new Set(s.split(" ").filter(Boolean).map(x => `${nam}-${x}`));
      let l;
      if (c) l = { nghi: tach(c.nghi), bu: tach(c.bu), chac: true };
      else {   // chưa có thông báo: tính theo số ngày nghỉ luật định, trùng cuối tuần thì nghỉ bù ngày làm việc kế tiếp
        const g = thSo(`${nam}-09-02`), ds = [`${nam}-01-01`, `${nam}-04-30`, `${nam}-05-01`, `${nam}-09-02`, thIso([0, 6].includes(thThu(thIso(g - 1))) ? g + 1 : g - 1)];
        if (nam >= 2027) ds.push(`${nam}-07-27`, `${nam}-11-24`);
        const a = TH_AM[nam];
        if (a) { const t = thSo(`${nam}-${a[0]}`); for (let i = -2; i < 3; i++) ds.push(thIso(t + i)); ds.push(`${nam}-${a[1]}`); }
        const nghi = new Set(ds);
        for (const x of [...nghi].sort()) if ([0, 6].includes(thThu(x))) { let k = thSo(x) + 1; while ([0, 6].includes(thThu(thIso(k))) || nghi.has(thIso(k))) k++; nghi.add(thIso(k)); }
        l = { nghi, bu: new Set(), chac: false, thieuTet: !a };
      }
      thKho.set(nam, l);
      return l;
    }
    function thNghi(iso) {   // "" = ngày làm việc
      if (thRieng.lam.has(iso)) return "";
      if (thRieng.nghi.has(iso)) return "ngày nghỉ tự thêm";
      const l = thLich(+iso.slice(0, 4));
      if (l.bu.has(iso)) return "";
      if (l.nghi.has(iso)) return "ngày nghỉ lễ, Tết";
      return [0, 6].includes(thThu(iso)) ? "ngày nghỉ cuối tuần" : "";
    }
    function thKeTiep(iso) { let k = thSo(iso); while (thNghi(thIso(k))) k++; return thIso(k); }
    function thCong(iso, n, dv, ca) {   // ca = tính cả ngày bắt đầu; dv: ngay | lam | tuan | thang | nam
      const b = thSo(iso), bot = ca ? 1 : 0;
      if (dv === "ngay") return thIso(b + n - bot);
      if (dv === "tuan") return thIso(b + 7 * n - bot);
      if (dv === "lam") { let k = b - bot; for (let con = n; con > 0;) if (!thNghi(thIso(++k))) con--; return thIso(k); }
      const [y, m, g] = iso.split("-").map(Number), t = y * 12 + m - 1 + n * (dv === "nam" ? 12 : 1), Y = Math.floor(t / 12), M = t % 12;
      const cuoi = new Date(Date.UTC(Y, M + 1, 0)).getUTCDate();
      return thIso(Date.UTC(Y, M, Math.min(g, cuoi)) / 864e5 - (g > cuoi ? 0 : bot));   // tháng cuối không có ngày tương ứng: ngày cuối tháng
    }
    function thDem(a, b) {   // đếm từ a đến b, tính cả hai đầu
      let lam = 0, le = 0, tuan = 0;
      for (let k = thSo(a); k <= thSo(b); k++) { const x = thNghi(thIso(k)); if (!x) lam++; else if (x === "ngày nghỉ cuối tuần") tuan++; else le++; }
      return { ca: thSo(b) - thSo(a) + 1, lam, le, tuan };
    }
    function thHopDong(p) {   // {bd, so, giaHan, dung, xong, nay}
      const tong = p.so + p.giaHan + p.dung, han = thCong(p.bd, tong, "ngay", true), r = { tong, han };
      if (p.xong) { r.thucTe = thSo(p.xong) - thSo(p.bd) + 1; r.lech = thSo(p.xong) - thSo(han); }
      else r.con = thSo(han) - thSo(p.nay);
      return r;
    }
    /* [HẾT LOGIC] */
    function thDocRieng() {
      try { const x = JSON.parse(localStorage.getItem("tlpl_lich") || "{}"); for (const k of ["nghi", "lam"]) thRieng[k] = new Set((x[k] || []).filter(tnNgay)); } catch { /* không đọc được thì dùng lịch có sẵn */ }
    }
    function thVe() {
      thDocRieng();
      const nho = ccLuu("tth", { tab: "han", bd: today, so: "30", dv: "ngay", ca: false, a: today, b: today, hd: today, hs: "120", gh: "0", td: "0", ht: "" });
      tnKhung("Tính thời hạn", khung => {
        const o = el("div", null, "cc-o"), kq = el("div", null, "tn-hop cc-kq");
        kq.setAttribute("role", "status");
        const thO = v => { const x = tnNgay(v); return x >= "1900" && x < "2200" ? x : ""; };   // đang gõ dở năm thì coi như chưa nhập
        const soN = (x, dv) => { const n = +String(x).replace(/\D/g, ""); return Math.min(n || 0, { nam: 100, thang: 1200, tuan: 5200 }[dv] || 36500); };
        const ngay = (nhan, k) => { const [l, x] = ccO(nhan, "date", nho[k]); x.addEventListener("input", () => { nho[k] = x.value; tinh(); }); return l; };
        const soO = (nhan, k) => { const [l, x] = ccO(nhan, "text", nho[k], { inputMode: "numeric", autocomplete: "off", maxLength: 5 }); x.addEventListener("input", () => { nho[k] = x.value; tinh(); }); return l; };
        const dong = (chu, lop) => kq.append(typeof chu === "string" ? el("p", chu, lop) : ccDongChu(chu, "p", lop));
        const nam = (...ds) => {   // cảnh báo khi rơi vào năm chưa có lịch nghỉ chính thức
          const y = [...new Set(ds.filter(Boolean).map(x => +x.slice(0, 4)))], [a, b] = [Math.min(...y), Math.max(...y)], thieu = [];
          for (let n = a; n <= b && thieu.length < 9; n++) if (!thLich(n).chac) thieu.push(n);
          if (thieu.length) dong(`Lịch nghỉ năm ${thieu.join(", ")} là tạm tính theo số ngày nghỉ luật định, chưa theo thông báo chính thức.`, "tn-mo");
        };
        const tinh = () => {
          kq.replaceChildren();
          if (nho.tab === "han") {
            const bd = thO(nho.bd), n = soN(nho.so, nho.dv);
            if (!bd || !n) { dong("Nhập ngày bắt đầu và số lượng để tính.", "tn-mo"); return; }
            const kt = thCong(bd, n, nho.dv, nho.ca), nghi = thNghi(kt);
            kq.append(el("p", "Ngày kết thúc", "tn-mo"), el("p", thDay(kt), "cc-to"));
            dong(nho.ca ? `Tính cả ngày ${date(bd)} là ngày thứ nhất.` : [`Không tính ngày ${date(bd)}, đếm từ ngày kế tiếp (khoản 2 Điều 147 `, { ma: "BLDS91/D147/K2", chu: "Bộ luật Dân sự" }, ")."], "tn-mo");
            if (nghi && nho.dv !== "lam") dong([`Ngày này là ${nghi}. Nếu không có thỏa thuận hoặc quy định khác, thời hạn kết thúc khi hết ngày làm việc tiếp theo: `, { chu: thDay(thKeTiep(kt)) }, " (khoản 5 Điều 148 Bộ luật Dân sự)."]);
            if (nho.dv === "lam" || nghi) nam(bd, kt);
          } else if (nho.tab === "dem") {
            let a = thO(nho.a), b = thO(nho.b);
            if (!a || !b) { dong("Nhập đủ hai ngày để tính.", "tn-mo"); return; }
            if (a > b) [a, b] = [b, a];
            if (thSo(b) - thSo(a) > 36500) { dong("Khoảng cách quá 100 năm, kiểm tra lại ngày.", "tn-mo"); return; }
            const r = thDem(a, b);
            kq.append(el("p", `Từ ${thDay(a)} đến ${thDay(b)}`, "tn-mo"), el("p", `${ccVn(r.ca)} ngày tính cả ngày đầu và ngày cuối`, "cc-to"));
            dong(`${ccVn(r.ca - 1)} ngày nếu không tính ngày đầu.`);
            dong(`${ccVn(r.lam)} ngày làm việc, tính cả ngày đầu và ngày cuối; trừ ${ccVn(r.tuan)} ngày thứ Bảy, Chủ nhật và ${ccVn(r.le)} ngày nghỉ lễ, Tết.`);
            nam(a, b);
          } else {
            const bd = thO(nho.hd), n = soN(nho.hs), xong = thO(nho.ht);
            if (!bd || !n) { dong("Nhập ngày bắt đầu và số ngày thực hiện.", "tn-mo"); return; }
            const r = thHopDong({ bd, so: n, giaHan: soN(nho.gh), dung: soN(nho.td), xong, nay: today });
            kq.append(el("p", "Phải hoàn thành chậm nhất", "tn-mo"), el("p", thDay(r.han), "cc-to"));
            dong(`${date(bd)} + ${ccVn(r.tong)} ngày − 1` + (soN(nho.gh) || soN(nho.td) ? ` (${ccVn(n)} ngày theo hợp đồng` + (soN(nho.gh) ? `, gia hạn ${ccVn(soN(nho.gh))} ngày` : "") + (soN(nho.td) ? `, tạm dừng ${ccVn(soN(nho.td))} ngày` : "") + ")" : "") + ". Ngày bắt đầu là ngày thứ nhất.", "tn-mo");
            if (xong && xong < bd) dong("Ngày hoàn thành đang trước ngày bắt đầu, kiểm tra lại.", "cc-canh");
            else if (xong) { dong(`Thời gian thực tế ${ccVn(r.thucTe)} ngày, từ ${date(bd)} đến hết ${date(xong)}.`); kq.append(el("p", r.lech > 0 ? `Chậm ${ccVn(r.lech)} ngày` : r.lech < 0 ? `Sớm ${ccVn(-r.lech)} ngày` : "Đúng hạn", "cc-to" + (r.lech > 0 ? " cc-do" : ""))); }
            else dong(r.con > 0 ? `Còn ${ccVn(r.con)} ngày tính từ hôm nay ${date(today)}.` : r.con === 0 ? "Hôm nay là ngày cuối." : `Đã quá hạn ${ccVn(-r.con)} ngày tính đến hôm nay ${date(today)}.`);
          }
          kq.append(ccNutChep("Chép kết quả", () => [...kq.querySelectorAll("p")].map(p => p.textContent).join("\n")));
        };
        const dung = () => {
          o.replaceChildren();
          if (nho.tab === "han") {
            const [l, x] = ccLuaChon("Đơn vị", [["ngay", "ngày"], ["lam", "ngày làm việc"], ["tuan", "tuần"], ["thang", "tháng"], ["nam", "năm"]], nho.dv);
            x.addEventListener("change", () => { nho.dv = x.value; tinh(); });
            o.append(ngay("Ngày bắt đầu", "bd"), soO("Số lượng", "so"), l, ccDanhDau("Tính cả ngày bắt đầu (cách ghi ngày kết thúc trong hợp đồng, biên bản nghiệm thu hoàn thành, mẫu thanh toán)", nho.ca, b => { nho.ca = b; tinh(); }));
          } else if (nho.tab === "dem") o.append(ngay("Từ ngày", "a"), ngay("Đến ngày", "b"));
          else o.append(ngay("Ngày bắt đầu, khởi công", "hd"), soO("Số ngày thực hiện", "hs"), soO("Gia hạn (ngày)", "gh"), soO("Tạm dừng được chấp thuận (ngày)", "td"), ngay("Ngày hoàn thành thực tế (nếu đã xong)", "ht"));
          tinh();
        };
        khung.append(ccBoLoc([["han", "Ngày kết thúc"], ["dem", "Đếm số ngày"], ["hd", "Tiến độ hợp đồng"]], nho.tab, k => { nho.tab = k; dung(); }), o, kq);
        // lịch nghỉ
        const lich = details("Ngày nghỉ lễ, Tết đang dùng", false), noi = el("div");
        const veLich = () => {
          noi.replaceChildren();
          const y = +today.slice(0, 4), gon = s => [...s].sort().map(x => x.slice(8) + "/" + x.slice(5, 7)).join(", ");
          for (let n = Math.min(y - 1, 2025); n <= y + 1; n++) { const l = thLich(n); noi.append(el("p", `${n}: nghỉ ${gon(l.nghi)}${l.bu.size ? `; làm bù ${gon(l.bu)}` : ""}${l.chac ? "" : " (tạm tính)"}.`)); }
          noi.append(el("p", "Ngày hoán đổi và làm bù áp dụng cho cơ quan nhà nước, đơn vị sự nghiệp; doanh nghiệp có thể khác. Ngày Giỗ Tổ Hùng Vương năm 2027 quy đổi từ âm lịch.", "tn-mo"));
          const them = (nhan, k) => {
            const { label, o: t } = tnOChu(nhan, [...thRieng[k]].sort().map(date).join(", "));
            t.addEventListener("change", () => {
              thRieng[k] = new Set([...t.value.matchAll(/(\d{1,2})\/(\d{1,2})\/(\d{4})/g)].map(m => tnNgay(`${m[3]}-${m[2].padStart(2, "0")}-${m[1].padStart(2, "0")}`)).filter(Boolean));
              t.value = [...thRieng[k]].sort().map(date).join(", ");
              try { localStorage.setItem("tlpl_lich", JSON.stringify({ nghi: [...thRieng.nghi], lam: [...thRieng.lam] })); } catch { /* máy chặn lưu thì chỉ dùng trong lần này */ }
              tinh();
            });
            return label;
          };
          noi.append(them("Thêm ngày nghỉ (dd/mm/yyyy, cách nhau dấu phẩy)", "nghi"), them("Thêm ngày làm việc", "lam"));
        };
        veLich();
        lich.append(noi);
        khung.append(lich, ccDongChu(["Cách tính theo ", { ma: "BLDS91/D145", chu: "Điều 145 đến Điều 148 Bộ luật Dân sự" }, "; ngày nghỉ theo Điều 111, Điều 112 ", { u: TH_BLLD, chu: "Bộ luật Lao động" }, " và thông báo nghỉ lễ, Tết hằng năm. Hợp đồng hoặc luật chuyên ngành có cách tính riêng thì theo cách đó."], "p", "tn-mo"));
        dung();
      });
    }
    const TH_BLLD = "https://vanban.chinhphu.vn/?pageid=27160&docid=220874";

    /* ---------------- 5. CHI PHÍ QUẢN LÝ DỰ ÁN, TƯ VẤN ---------------- */
    /* [LOGIC] */
    const TD_LOAI = ["Dân dụng", "Công nghiệp", "Giao thông", "Thủy lợi, nông nghiệp và môi trường", "Hạ tầng kỹ thuật"], TD_CAP = ["Cấp đặc biệt", "Cấp I", "Cấp II", "Cấp III", "Cấp IV"];
    const TD_BUOC = [["ktkt", "Báo cáo kinh tế - kỹ thuật"], ["ktsc", "Báo cáo kinh tế - kỹ thuật sửa chữa để bảo trì (nhóm C)"], ["kt1", "Báo cáo nghiên cứu khả thi, thiết kế bản vẽ thi công"], ["kt2", "Báo cáo nghiên cứu khả thi, thiết kế kỹ thuật và thiết kế bản vẽ thi công"]];
    const TD_VIEC = [["moi", "Xây dựng mới"], ["sc1", "Sửa chữa, cải tạo, nâng cấp: giữ kết cấu chịu lực"], ["sc2", "Sửa chữa, cải tạo: đổi kết cấu chịu lực, không gồm móng; hoặc cải tạo dây chuyền, thêm thiết bị"], ["sc3", "Sửa chữa, cải tạo: đổi cả kết cấu chịu lực và móng"], ["mr", "Mở rộng, có kết nối dây chuyền công nghệ hiện có"]];
    const TD_VIEC3 = [["moi", "Xây dựng mới"], ["sc1", "Cải tạo, sửa chữa, mở rộng"]];
    // hệ số thiết kế theo đặc thù, xếp theo cấp: đặc biệt, I, II, III, IV
    const TD_DAC = {
      0: { qg: ["Công trình cấp quốc gia, trụ sở Bộ, trụ sở UBND thành phố trực thuộc trung ương", [1.2, 1.2, 1.2, 1.2, 1.2], "mục 3.11"] },
      1: { tba: ["Trạm biến áp", [1.95, 2.03, 2.03, 2.15, 2.15], "mục 3.12"], dd: ["Đường dây trên không", [.64, .76, .85, .93, .93], "mục 3.12"] },
      2: { ham: ["Hầm, bán hầm, nút giao khác mức", [1.3, 1.5, 1.65, 1.86, 1.86], "mục 3.13"] },
      3: { navet: ["Nạo vét kênh mương thủy lợi, kênh tưới, kênh tiêu", null, "mục 3.14"], kdd: ["Kênh dẫn dòng, tuyến ống dẫn dòng", [.8, .8, .8, .8, .8], "mục 3.14"], cdd: ["Cống dẫn dòng, đường hầm thủy công, tuy nen dẫn dòng", [1.1, 1.1, 1.1, 1.1, 1.1], "mục 3.14"], dm: ["Đập, tràn xả lũ, tường chắn, kè thuộc công trình đầu mối", [1, 1.1, 1.2, 1.35, 1.35], "mục 3.14"] },
      4: { ns: ["Nhà máy nước, trạm bơm nước thô, nước sạch (không gồm đường ống)", [1, 1.2, 1.3, 1.44, 1], "mục 3.15"], nt: ["Trạm bơm nước mưa, nước thải; xử lý nước thải, bùn, chất thải rắn", [1, 1.15, 1.25, 1.35, 1.35], "mục 3.15"], ong: ["Đường ống cấp nước, cống thoát nước", [1.2, 1.2, 1.2, 1.2, 1.2], "mục 3.15"] }
    };
    const TD_MAU = [["", "Không dùng"], ["m1", "Thiết kế mẫu, điển hình: công trình thứ nhất"], ["m2", "Thiết kế mẫu, điển hình: công trình thứ hai trở đi"], ["l2", "Thiết kế lặp lại: công trình thứ hai"], ["l3", "Thiết kế lặp lại: công trình thứ ba trở đi"]];
    const TD_NHO = {   // hai bảng nhỏ nằm trong phần hướng dẫn thiết kế
      DD1: { moc: [5, 15, 25, 50, 100, 200, 500, 1000, 3000], so: [[.6, .5, .45, .4, .36, .33, .28, .22, .16]], kieu: "ngang", cuoi: "" },
      TL1: { moc: [2, 5, 20, 50, 100, 200, 500], so: [[2.89, 2.53, 1.46, 1.42, 1.07, .89, .75], [2.58, 2.26, 1.29, 1.23, .9, .74, .62]], kieu: "ngang", cuoi: "" }
    };
    function tdNoiSuy(moc, ds, cuoi, g) {   // Nt = Nb − (Nb − Na) / (Ga − Gb) × (Gt − Gb)
      const n = moc.length - 1, s = x => ccVn(x, 9);
      if (g > moc[n] && cuoi !== "≥") return { loi: `Lớn hơn mức cuối ${s(moc[n])} tỷ đồng của bảng, phải lập dự toán.` };
      let i = moc.findIndex(x => g <= x);
      if (i < 0) i = n;
      const thang = i === 0 || g >= moc[i];
      if (ds[i] == null || !thang && ds[i - 1] == null) return { loi: "Bảng không có định mức cho cấp và quy mô này, phải lập dự toán." };
      if (thang) return { tl: ds[i], ct: "" };
      const ga = moc[i], gb = moc[i - 1], na = ds[i], nb = ds[i - 1];
      return { tl: nb - (nb - na) / (ga - gb) * (g - gb), ct: `${s(nb)} − (${s(nb)} − ${s(na)}) / (${s(ga)} − ${s(gb)}) × (${s(g)} − ${s(gb)})` };
    }
    function tdTinh(p, dm) {   // p: loai, cap, xd, tb, ck, tv, ks (đồng), buoc, viec, dac, mau, tron và các cờ -> danh sách khoản
      const L = p.loai, xd = p.xd, tb = p.tb, tong = xd + tb, ra = [], bang = b => dm[b] || TD_NHO[b], tyTb = tong ? tb / tong : 0;
      const TX = "chi phí xây dựng", TT = "chi phí xây dựng và thiết bị", lam = x => p.tron === "" ? x : +(Math.round(+(x + "e" + p.tron)) + "e-" + p.tron);
      const them = (ma, ten, b, hang, goc, tenGoc, hs, o = {}) => {
        if (!goc) return null;
        const t = bang(b), r = tdNoiSuy(t.moc, t.kieu === "doc" ? t.so.map(x => x[hang]) : t.so[hang], t.cuoi, goc / 1e9), x = { ma, ten, bang: b, goc, tenGoc, hs: hs.filter(Boolean), ...o };
        if (r.loi) x.loi = r.loi;
        else {
          x.tl = lam(r.tl); x.ct = r.ct;
          const k = x.hs.reduce((a, h) => a * h[0], 1), tien = goc * x.tl / 100 * k;
          x.tien = Math.round(tien);
          if (o.it && x.tien < o.it) { x.duoi = x.tien; x.tien = o.it; }
        }
        ra.push(x);
        return x;
      };
      const kho = p.bien || p.khokhan, mauM = p.mau[0] === "m";
      // quản lý dự án
      them("qlda", "Quản lý dự án", "1.1", L, tong, TT, [kho && [1.35, "biển, đảo, xã đặc biệt khó khăn, mục 1.3"], p.tinh2 && [1.1, "nhiều tỉnh, mục 1.3"], p.tuql && [.8, "chủ đầu tư tự quản lý dự án, mục 1.4"], tyTb >= .5 && [.8, "thiết bị từ 50%, mục 1.5"]]);
      // lập báo cáo
      const hsBc = [p.viec !== "moi" && p.noi && [1.15, "kết nối công trình hiện có, mục 2.7a"], p.tinh2 && [1.1, "hai tỉnh trở lên, mục 2.7b"], p.mau && [.8, mauM ? "thiết kế mẫu, mục 2.7c" : "thiết kế lặp lại, mục 2.7d"]];
      const kt = p.buoc === "ktkt" || p.buoc === "ktsc";
      them("dxct", "Lập báo cáo đề xuất chủ trương đầu tư", "2.1", L, tong, TT, [], { bat: false });
      if (p.buoc === "ktkt") them("lap", "Lập báo cáo kinh tế - kỹ thuật", "2.4", L, tong, TT, hsBc, { it: 5e6 });
      else if (p.buoc === "ktsc") them("lap", "Lập báo cáo kinh tế - kỹ thuật (sửa chữa để bảo trì)", "2.5", L, xd, TX, hsBc, { it: 5e6 });
      else them("lap", "Lập báo cáo nghiên cứu khả thi", "2.3", L, tong, TT, hsBc);
      // thiết kế sau khi dự án được duyệt (báo cáo kinh tế - kỹ thuật đã gồm thiết kế bản vẽ thi công)
      if (!kt) {
        const dac = TD_DAC[L]?.[p.dac], navet = p.dac === "navet", hs = [];
        if (navet) hs.push([.8, "nạo vét, mục 3.14"]);
        else {
          if (dac && dac[1][p.cap] !== 1) hs.push([dac[1][p.cap], dac[0].split(/[,:(]/)[0].toLowerCase() + ", " + dac[2]]);
          if (p.viec !== "moi") hs.push(L === 3 ? [1.5, "cải tạo, sửa chữa, mở rộng, mục 3.14"] : p.dac === "tba" ? [[1.1, 1.3, 1.5, 1.5, 1.5][p.cap], "sửa chữa, mở rộng trạm biến áp, mục 3.12"] : [{ sc1: 1.1, sc2: 1.2, sc3: 1.3, mr: 1.15 }[p.viec], "sửa chữa, cải tạo, mở rộng, mục 3.5a"]);
        }
        if (p.bien || p.scada) hs.push([1.15, "biển, đảo hoặc SCADA/DCS, mục 3.5b"]);
        if (p.mau) hs.push([p.mau === "m1" || p.mau === "l2" ? .424 : .262, "0,9 × k + 0,1, mục 3.5c"]);
        const cap = navet ? 4 : p.cap;
        if (p.buoc === "kt1" || navet) them("tk", "Thiết kế bản vẽ thi công", "2." + (8 + 2 * L), cap, xd, TX, hs, { cap });
        else {
          them("tkkt", "Thiết kế kỹ thuật", "2." + (7 + 2 * L), cap, xd, TX, hs, { cap });
          them("tk", "Thiết kế bản vẽ thi công", "2." + (7 + 2 * L), cap, xd, TX, [...hs, L === 1 ? [.6, "60% thiết kế kỹ thuật, mục 3.12"] : [.55, "55% thiết kế kỹ thuật, mục 3." + (11 + L)]], { cap });
        }
        if (L === 0 && tyTb >= .5) them("tktb", "Thiết kế phần thiết bị (thiết bị từ 50%)", "DD1", 0, tb, "chi phí thiết bị", []);
        if (L === 3) them("tkck", "Thiết kế chế tạo thiết bị cơ khí", "TL1", p.cap < 2 ? 0 : 1, p.ck, "chi phí thiết bị cơ khí", []);
      }
      // thẩm tra
      const hsM = p.mau === "m2" && [.36, "thiết kế mẫu từ công trình thứ hai"], hsTb = tyTb >= .25 && [1.2, "thiết bị từ 25%, mục 6.3"];
      them("ttct", "Thẩm tra báo cáo đề xuất chủ trương đầu tư", "2.17", L, tong, TT, [[.4, "mục 4.3"]], { bat: false });
      if (kt) {
        them("tt1", "Thẩm tra báo cáo kinh tế - kỹ thuật, phần thiết kế", "2.19", L, xd, TX, [[1.2, "mục 4.4"]]);
        them("tt2", "Thẩm tra báo cáo kinh tế - kỹ thuật, phần dự toán", "2.20", L, xd, TX, [[1.2, "mục 4.4"]]);
      } else {
        them("ttkt", "Thẩm tra báo cáo nghiên cứu khả thi", "2.18", L, tong, TT, []);
        if (p.buoc === "kt2" && p.dac !== "navet") {
          them("tt1", "Thẩm tra thiết kế kỹ thuật", "2.19", L, xd, TX, [hsM], { it: 2e6 });
          them("tt2", "Thẩm tra dự toán bước thiết kế kỹ thuật", "2.20", L, xd, TX, [hsM, hsTb], { it: 2e6 });
          them("tt3", "Thẩm tra thiết kế bản vẽ thi công", "2.19", L, xd, TX, [hsM, [.4, "40% thẩm tra thiết kế kỹ thuật"]], { it: 2e6 });
          them("tt4", "Thẩm tra dự toán bước bản vẽ thi công", "2.20", L, xd, TX, [hsM, hsTb], { it: 2e6 });
        } else {
          them("tt1", "Thẩm tra thiết kế bản vẽ thi công", "2.19", L, xd, TX, [hsM], { it: 2e6 });
          them("tt2", "Thẩm tra dự toán", "2.20", L, xd, TX, [hsM, hsTb], { it: 2e6 });
        }
      }
      // lựa chọn nhà thầu, giám sát
      const hsyc = p.hsyc && [.6, "hồ sơ yêu cầu, hồ sơ đề xuất, mục 7.6"], hsGs = (kho || p.nhieunoi) && [1.2, "mục 8.5"], ten = p.hsyc ? "Lập hồ sơ yêu cầu, đánh giá hồ sơ đề xuất" : "Lập hồ sơ mời thầu, đánh giá hồ sơ dự thầu";
      them("lc1", ten + " tư vấn", "2.21", 0, p.tv, "chi phí tư vấn của gói thầu", [hsyc], { chia: true });
      them("lc2", ten + " thi công", "2.22", L, xd, TX, [hsyc], { chia: true });
      them("lc3", ten + " thiết bị", "2.23", L, tb, "chi phí thiết bị", [hsyc], { chia: true });
      them("gsks", "Giám sát khảo sát xây dựng", "2.26", 0, p.ks, "chi phí khảo sát", []);
      them("gs1", "Giám sát thi công xây dựng", "2.24", L, xd, TX, [hsGs]);
      them("gs2", "Giám sát lắp đặt thiết bị", "2.25", L, tb, "chi phí thiết bị", [hsGs]);
      return ra;
    }
    const tdSo = x => ccVn(x, 6);
    function tdCongThuc(x) {
      return `Bảng ${x.bang}${x.cap === undefined ? "" : ", " + TD_CAP[x.cap].toLowerCase()}: ${tdSo(x.tl)}% × ${ccVn(x.goc)}` + x.hs.map(h => ` × ${tdSo(h[0])}`).join("");
    }
    /* [HẾT LOGIC] */
    function tdVe() {
      const nho = ccLuu("tdm", { loai: 3, cap: 4, buoc: "ktkt", viec: "moi", dac: "", mau: "", xd: "10.000.000.000", tb: "", ck: "", tv: "", ks: "", tron: "", chon: {}, them: false });
      const dm = DU_LIEU.dinh_muc;
      tnKhung("Chi phí quản lý dự án và tư vấn", khung => {
        const o = el("div", null, "cc-o"), kq = el("div", null, "tn-ket-qua");
        const chon = (nhan, ds, k, so) => { const [l, x] = ccLuaChon(nhan, ds, String(nho[k])); x.addEventListener("change", () => { nho[k] = so ? +x.value : x.value; if (k === "loai") { nho.dac = ""; nho.viec = "moi"; } dung(); }); return l; };
        const tien = (nhan, k) => { const [l, x] = ccO(nhan, "text", nho[k], { placeholder: "0" }); ccTien(x, () => { nho[k] = x.value; tinh(); }); return l; };
        const co = (nhan, k) => ccDanhDau(nhan, nho[k], b => { nho[k] = b; tinh(); });
        const tinh = () => {
          const so = k => +String(nho[k]).replace(/\D/g, "") || 0, kt = nho.buoc === "ktkt" || nho.buoc === "ktsc";
          const ds = tdTinh({ ...nho, xd: so("xd"), tb: so("tb"), ck: so("ck"), tv: so("tv"), ks: so("ks") }, dm);
          kq.replaceChildren();
          if (!so("xd") && !so("tb")) { kq.append(el("p", "Nhập chi phí xây dựng, chi phí thiết bị trước thuế để tính.", "tn-mo")); return; }
          if (nho.buoc === "ktkt" && so("xd") + so("tb") > 40e9) kq.append(el("p", "Bảng 2.4 chỉ áp dụng cho dự án có tổng mức đầu tư không quá 40 tỷ đồng, không gồm bồi thường, giải phóng mặt bằng, tiền sử dụng đất.", "cc-canh"));
          const bat = x => !x.loi && (nho.chon[x.ma] ?? x.bat !== false), tong = el("p", null, "cc-to"), hop = el("div", null, "cc-khoan");
          const cong = () => { tong.textContent = "Tổng các khoản đang chọn: " + ccDong(ds.filter(bat).reduce((a, x) => a + x.tien, 0)); };
          for (const x of ds) {
            const r = el("div", null, "cc-k"), l = el("label"), c = el("input"), t = el("div");
            c.type = "checkbox"; c.checked = bat(x); c.disabled = !!x.loi;
            c.addEventListener("change", () => { nho.chon[x.ma] = c.checked; r.classList.toggle("cc-tat", !c.checked); cong(); });
            r.classList.toggle("cc-tat", !c.checked);
            l.append(c, el("span", x.ten));
            r.append(l, el("b", x.loi ? "Lập dự toán" : ccDong(x.tien)), t);
            if (x.loi) t.append(el("p", `Bảng ${x.bang}. ${x.loi}`, "tn-mo"));
            else {
              t.append(el("p", `${tdCongThuc(x)} đồng`, "tn-mo"));
              if (x.hs.length) t.append(el("p", "Hệ số: " + x.hs.map(h => `${tdSo(h[0])} (${h[1]})`).join("; ") + ".", "tn-mo"));
              if (x.ct) t.append(el("p", `Nội suy: ${x.ct} = ${tdSo(x.tl)}%`, "tn-mo"));
              if (x.duoi !== undefined) t.append(el("p", `Tính theo tỷ lệ được ${ccDong(x.duoi)}, lấy mức tối thiểu ${ccDong(x.tien)}.`, "tn-mo"));
              if (x.chia) t.append(el("p", `Lập hồ sơ 45%: ${ccDong(x.tien * .45)}; đánh giá 55%: ${ccDong(x.tien - Math.round(x.tien * .45))}.`, "tn-mo"));
            }
            hop.append(r);
          }
          cong();
          kq.append(el("h3", "Kết quả, chưa có thuế giá trị gia tăng"), hop, tong, ccNutChep("Chép bảng tính", () => ["Khoản mục\tBảng\tChi phí để tính (đồng)\tTỷ lệ (%)\tHệ số\tThành tiền trước thuế (đồng)\tGhi chú", ...ds.filter(bat).map(x => [x.ten, x.bang, x.goc, String(+x.tl.toFixed(6)).replace(".", ","), x.hs.map(h => tdSo(h[0])).join(" × ") || "1", x.tien, [x.hs.map(h => h[1]).join("; "), x.duoi !== undefined && "lấy mức tối thiểu"].filter(Boolean).join("; ")].join("\t")), `Tổng\t\t\t\t\t${ds.filter(bat).reduce((a, x) => a + x.tien, 0)}\t`].join("\n"), "cc-chinh"));
          const lk = (ten, ...ds2) => ccDongChu([ten, ...ds2], "li"), luu = el("ul", null, "tn-mo cc-luu");
          luu.append(el("li", "Quản lý dự án trong dự toán xây dựng công trình dùng đúng tỷ lệ % đã tính trong tổng mức đầu tư được duyệt, không tra lại theo dự toán (mục 1.2)."));
          if (kt) luu.append(lk("Báo cáo kinh tế - kỹ thuật đã gồm thiết kế bản vẽ thi công (", { ma: "VBHN146/D25/K1", chu: "khoản 1 Điều 25 Luật Xây dựng" }, "), nên không có dòng thiết kế riêng."));
          if (kt && ds.some(x => /^tt[12]$/.test(x.ma) && x.tien < 2e6)) luu.append(el("li", "Phần thẩm tra thiết kế, thẩm tra dự toán có mức tối thiểu 2.000.000 đồng. Thông tư không nói rõ mức này có áp dụng khi thẩm tra báo cáo kinh tế - kỹ thuật hay không, nên bảng tính chưa áp dụng."));
          luu.append(el("li", "Có nhiều gói thầu thì tính riêng từng gói theo chi phí của gói đó (mục 5.2, 6.2, 7.4, 8.4)."),
            el("li", "Chủ đầu tư tự thẩm định thiết kế, dự toán, không thuê thẩm tra: được 80% chi phí thẩm tra, cộng vào nguồn chi phí quản lý dự án."),
            el("li", "Chưa gồm khảo sát, cắm mốc, đo đạc hiện trạng, thiết kế phá dỡ, báo cáo môi trường (mục 3.9), văn phòng giám sát tại hiện trường (mục 8.7) và việc điều chỉnh báo cáo, thiết kế; các việc này lập dự toán."));
          kq.append(luu);
        };
        const dung = () => {
          const kt = nho.buoc === "ktkt" || nho.buoc === "ktsc";
          o.replaceChildren(tien("Chi phí xây dựng trước thuế (đồng)", "xd"), tien("Chi phí thiết bị trước thuế (đồng)", "tb"),
            chon("Loại công trình", TD_LOAI.map((t, i) => [String(i), t]), "loai", true), chon("Cấp công trình", TD_CAP.map((t, i) => [String(i), t]), "cap", true),
            chon("Bước lập dự án, thiết kế", TD_BUOC, "buoc"), chon("Tính chất", nho.loai === 3 ? TD_VIEC3 : TD_VIEC, "viec"));
          const d = details("Đặc điểm riêng, khoản khác, cách làm tròn", nho.them);
          d.addEventListener("toggle", () => { nho.them = d.open; });
          const g = el("div", null, "cc-o");
          if (!kt) g.append(chon("Đặc thù khi thiết kế", [["", "Không có"], ...Object.entries(TD_DAC[nho.loai] || {}).map(([k, v]) => [k, v[0]])], "dac"));
          g.append(chon("Thiết kế mẫu, thiết kế lặp lại", TD_MAU, "mau"), tien("Giá gói thầu tư vấn cần đấu thầu (đồng)", "tv"), tien("Chi phí khảo sát (đồng)", "ks"));
          if (!kt && nho.loai === 3) g.append(tien("Chi phí cửa van, thiết bị đóng mở, lưới chắn rác phải thiết kế chế tạo (đồng)", "ck"));
          g.append(chon("Làm tròn tỷ lệ % sau nội suy", [["", "Không làm tròn"], ["4", "4 số lẻ"], ["3", "3 số lẻ"], ["2", "2 số lẻ"]], "tron"));
          const c = el("div", null, "cc-co");
          if (nho.viec !== "moi") c.append(co("Có tính toán kết nối với công trình hiện có", "noi"));
          c.append(co("Xã đặc biệt khó khăn, bãi ngang ven biển, biên giới, an toàn khu", "khokhan"), co("Công trình trên biển, ngoài hải đảo", "bien"), co("Nhiều công trình riêng biệt ở từ hai tỉnh trở lên", "tinh2"), co("Chủ đầu tư tự quản lý dự án bằng bộ máy của mình (Điều 48 Nghị định 217/2026/NĐ-CP)", "tuql"), co("Một gói thầu gồm nhiều công trình trải dài ở nhiều nơi", "nhieunoi"), co("Có hệ thống điều khiển SCADA, DCS", "scada"), co("Dùng hồ sơ yêu cầu, hồ sơ đề xuất thay cho hồ sơ mời thầu, hồ sơ dự thầu", "hsyc"));
          d.append(g, c);
          o.append(d);
          tinh();
        };
        khung.append(o, kq, ccDongChu(["Theo ", { ma: "TT38/PLVIII", chu: "Phụ lục VIII Thông tư 38/2026/TT-BXD" }, ", áp dụng từ 01/7/2026. Quy mô nằm giữa hai mức thì nội suy theo công thức (1); nhiều hệ số thì nhân với nhau. Công trình mỏ, nhà máy điện, đường sắt, thông tin có hệ số riêng, bảng tính chưa có."], "p", "tn-mo"));
        dung();
      });
    }

    /* ---------------- 6. HÌNH THỨC LỰA CHỌN NHÀ THẦU ---------------- */
    /* [LOGIC] */
    const HL_MOI = "2027-03-01", HL_LOAI = [["xl", "Xây lắp"], ["hh", "Mua sắm hàng hóa"], ["ptv", "Dịch vụ phi tư vấn"], ["tv", "Dịch vụ tư vấn"], ["hon", "Hỗn hợp"]];
    function hlTinh(p) {   // {ngay, loai, thuoc: da|dt, gia (đồng)} -> [{ten, muc: duoc|dk|khong|cho, dong: [[chữ | {ma, chu}…]…]}]
      const g = p.gia, tv = p.loai === "tv", ra = [], ty = x => ccVn(x / 1e9) + " tỷ đồng", N = "VBHN36/", Lu = "VBHN74/", M = "LDT60/";
      const them = (ten, muc, ...dong) => ra.push({ ten, muc, dong });
      if (p.ngay >= HL_MOI) {
        them("Chỉ định thầu", "cho", ["Hạn mức do Chính phủ quy định (", { ma: M + "D19/K6/e", chu: "điểm e khoản 6 Điều 19" }, "). Nghị định hướng dẫn luật mới chưa có trên trang, nên chưa kết luận được theo giá gói thầu."], ["Ngoài hạn mức, còn các trường hợp khẩn cấp, đặc thù, chỉ có một nhà cung cấp… tại ", { ma: M + "D19/K6", chu: "khoản 6 Điều 19" }, "."]);
        them("Đấu thầu rộng rãi", "duoc", ["Áp dụng được, không hạn chế số lượng nhà thầu tham dự (", { ma: M + "D19/K1", chu: "khoản 1 Điều 19" }, ")."]);
        if (!tv) them("Chào giá trực tuyến", "cho", ["Hình thức mới, dùng cho gói thầu trong hạn mức do Chính phủ quy định (", { ma: M + "D19/K4", chu: "khoản 4 Điều 19" }, ")."]);
        them("Đàm phán cạnh tranh", "dk", ["Hình thức mới, khi chưa xác định được đầy đủ phạm vi công việc, yêu cầu kỹ thuật hoặc giá gói thầu; mời từ hai nhà thầu trở lên (", { ma: M + "D19/K3", chu: "khoản 3 Điều 19" }, ")."]);
        them("Đấu thầu hạn chế", "dk", ["Chỉ có một số nhà thầu đáp ứng yêu cầu đặc thù về kỹ thuật, hoặc nhà tài trợ yêu cầu (", { ma: M + "D19/K2", chu: "khoản 2 Điều 19" }, ")."]);
        them("Tham gia thực hiện của cộng đồng", g <= 5e9 ? "dk" : "khong", ["Gói thầu không quá 05 tỷ đồng thuộc chương trình mục tiêu quốc gia, chương trình đầu tư công mà Nhà nước và Nhân dân cùng làm (", { ma: M + "D19/K5", chu: "khoản 5 Điều 19" }, ")."]);
        them("Tự thực hiện", "dk", ["Chủ đầu tư có chức năng phù hợp, đủ năng lực và có phương án huy động nhân sự, máy móc (", { ma: M + "D19/K8", chu: "khoản 8 Điều 19" }, ")."]);
        if (p.loai !== "xl") them("Đặt hàng", "dk", ["Sản phẩm, dịch vụ công ích, dịch vụ sự nghiệp công và các trường hợp khác tại ", { ma: M + "D19/K7", chu: "khoản 7 Điều 19" }, "."]);
        them("Chào hàng cạnh tranh, mua sắm trực tiếp", "khong", ["Luật mới không còn hai hình thức này. Mua lại hàng hóa của nhà thầu đã trúng thầu nay thuộc chỉ định thầu (", { ma: M + "D19/K6/h", chu: "điểm h khoản 6 Điều 19" }, ")."]);
        return ra;
      }
      const han = p.thuoc === "dt" ? 1e9 : tv ? 3e9 : 5e9, trong = g <= han;
      if (g <= 1e8) them("Thủ trưởng đơn vị quyết định mua sắm", "duoc", ["Gói thầu hoặc nội dung mua sắm không quá 100 triệu đồng: Thủ trưởng cơ quan, đơn vị quyết định và chịu trách nhiệm, phải đủ hóa đơn, chứng từ (", { ma: N + "D80/K4", chu: "khoản 4 Điều 80 Nghị định 214/2025" }, ")."], ["Không cần các điều kiện tại ", { ma: N + "D79/K2", chu: "khoản 2 Điều 79" }, " và quy trình tại ", { ma: N + "D80/K3", chu: "khoản 3 Điều 80" }, "."]);
      if (trong) them("Chỉ định thầu rút gọn", "duoc",
        [`Trong hạn mức ${ty(han)} ${p.thuoc === "dt" ? "của gói thầu thuộc dự toán mua sắm" : tv ? "của gói thầu tư vấn thuộc dự án" : "của gói thầu thuộc dự án"} (`, { ma: N + "D78/K4", chu: "khoản 4 Điều 78 Nghị định 214/2025" }, ")."],
        ["Điều kiện: kế hoạch lựa chọn nhà thầu được duyệt; có kế hoạch bố trí vốn; có dự toán gói thầu được duyệt nếu pháp luật quản lý ngành, lĩnh vực quy định phải lập dự toán (", { ma: N + "D79/K2", chu: "khoản 2 Điều 79" }, ")."],
        ["Trình tự: gửi dự thảo hợp đồng qua Hệ thống mạng đấu thầu quốc gia, hoàn thiện hợp đồng và thương thảo giá, phê duyệt và công khai kết quả, ký hợp đồng (", { ma: N + "D80/K3", chu: "khoản 3 Điều 80" }, ")."],
        ["Cấm chia nhỏ dự án, dự toán mua sắm thành các gói thầu để chỉ định thầu (", { ma: Lu + "D16/K6/l", chu: "điểm l khoản 6 Điều 16 Luật Đấu thầu" }, ")."]);
      else them("Chỉ định thầu", "dk", [`Vượt hạn mức ${ty(han)}. Chỉ áp dụng khi thuộc trường hợp cấp bách, khẩn cấp (`, { ma: N + "D78/K1", chu: "khoản 1" }, "), cần đẩy nhanh tiến độ (", { ma: N + "D78/K2", chu: "khoản 2" }, ") hoặc đặc thù (", { ma: N + "D78/K5", chu: "khoản 5 Điều 78 Nghị định 214/2025" }, ")."]);
      const nhoHon = g <= ((p.loai === "xl" || p.loai === "hon") ? 20e9 : 10e9);
      them("Đấu thầu rộng rãi", "duoc", ["Áp dụng được, không hạn chế số lượng nhà thầu tham dự (", { ma: Lu + "D21", chu: "Điều 21 Luật Đấu thầu" }, ")."],
        tv ? ["Thời gian chuẩn bị hồ sơ dự thầu tối thiểu 18 ngày (trong nước), 35 ngày (quốc tế); tư vấn đơn giản hoặc cấp bách, đấu thầu trong nước: 07 ngày (", { ma: N + "D65/K2", chu: "khoản 2 Điều 65" }, ", ", { ma: N + "D28/K2/a", chu: "điểm a khoản 2 Điều 28 Nghị định 214/2025" }, ")."]
          : [`Thời gian chuẩn bị hồ sơ dự thầu tối thiểu ${nhoHon ? "09 ngày (trong nước), 18 ngày (quốc tế)" : "18 ngày (trong nước), 35 ngày (quốc tế)"} (`, { ma: N + "D28/K2/a", chu: "điểm a khoản 2 Điều 28 Nghị định 214/2025" }, ")."],
        [`Sửa hồ sơ mời thầu trước ngày đóng thầu tối thiểu ${!tv && nhoHon ? "03 ngày làm việc" : "10 ngày"}${tv ? " (tư vấn đơn giản, cấp bách: 03 ngày làm việc)" : ""} (`, { ma: N + "D28/K2/b", chu: "điểm b khoản 2 Điều 28" }, ")."]);
      if (!tv) {
        const dk = { ptv: ["a", "dịch vụ thông dụng, đơn giản"], hh: ["b", "hàng hóa thông dụng, sẵn có trên thị trường, đặc tính kỹ thuật được tiêu chuẩn hóa"], xl: ["c", "công trình đơn giản đã có thiết kế bản vẽ thi công được duyệt"], hon: ["d", "cung cấp hàng hóa và xây lắp, phần xây lắp là công trình đơn giản đã có thiết kế bản vẽ thi công được duyệt"] }[p.loai];
        if (g <= 10e9) them("Chào hàng cạnh tranh", "dk", [`Không quá 10 tỷ đồng (`, { ma: N + "D81", chu: "Điều 81 Nghị định 214/2025" }, `) và là ${dk[1]} (`, { ma: `${Lu}D24/K1/${dk[0]}`, chu: `điểm ${dk[0]} khoản 1 Điều 24 Luật Đấu thầu` }, ")."],
          ["Thời gian chuẩn bị hồ sơ dự thầu tối thiểu 07 ngày làm việc (", { ma: N + "D81/K2/b", chu: "điểm b khoản 2 Điều 81" }, "). Không phải thẩm định hồ sơ mời thầu và kết quả lựa chọn nhà thầu."],
          ...(trong ? [["Gói thầu đủ điều kiện chỉ định thầu mà chủ đầu tư chọn chào hàng cạnh tranh thì không phải đáp ứng điều kiện của hình thức này (", { ma: Lu + "D29b/K2", chu: "khoản 2 Điều 29b Luật Đấu thầu" }, ")."]] : []));
        else them("Chào hàng cạnh tranh", "khong", ["Vượt hạn mức 10 tỷ đồng (", { ma: N + "D81", chu: "Điều 81 Nghị định 214/2025" }, ")."]);
      }
      them("Đấu thầu hạn chế", "dk", ["Chỉ có một số nhà thầu đáp ứng yêu cầu đặc thù về kỹ thuật, hoặc nhà tài trợ yêu cầu (", { ma: Lu + "D22", chu: "Điều 22 Luật Đấu thầu" }, ")."]);
      if (p.loai === "hh") them("Mua sắm trực tiếp", "dk", ["Hàng hóa tương tự của gói đã đấu thầu rộng rãi hoặc hạn chế; mỗi loại một lần; khối lượng dưới 130%; đơn giá không vượt gói trước; từ ngày ký hợp đồng trước đến ngày duyệt kết quả không quá 12 tháng (", { ma: Lu + "D25/K2", chu: "khoản 2 Điều 25 Luật Đấu thầu" }, ")."]);
      them("Tự thực hiện", "dk", ["Chủ đầu tư có chức năng phù hợp, đủ năng lực và có phương án huy động nhân sự, máy móc (", { ma: Lu + "D26", chu: "Điều 26 Luật Đấu thầu" }, "). Không được chuyển nhượng cho tổ chức, cá nhân khác khối lượng công việc có giá trị từ 10% trở lên hoặc trên 50 tỷ đồng tính trên giá trị tại thỏa thuận giao việc (", { ma: Lu + "D26/K3", chu: "khoản 3 Điều 26" }, ")."]);
      if (p.loai === "ptv" || p.loai === "hh") them("Đặt hàng", "dk", ["Sản phẩm, dịch vụ công ích, dịch vụ sự nghiệp công, trong đó có dịch vụ thủy lợi đặt hàng theo pháp luật quản lý ngành, lĩnh vực (", { ma: Lu + "D29a", chu: "Điều 29a Luật Đấu thầu" }, ")."]);
      if (p.loai !== "tv") them("Tham gia thực hiện của cộng đồng", g <= 5e9 ? "dk" : "khong", ["Gói thầu không quá 05 tỷ đồng thuộc chương trình mục tiêu quốc gia, chương trình đầu tư công mà Nhà nước và Nhân dân cùng làm (", { ma: Lu + "D27", chu: "Điều 27 Luật Đấu thầu" }, ")."]);
      return ra;
    }
    /* [HẾT LOGIC] */
    const HL_NHAN = { duoc: ["Áp dụng được", "tn-dang"], dk: ["Khi đủ điều kiện", "tn-sap"], khong: ["Không áp dụng", "tn-het"], cho: ["Chờ nghị định", "tn-thieu"] };
    function hlVe() {
      const nho = ccLuu("htl", { ngay: today, loai: "xl", thuoc: "da", gia: "3.000.000.000" });
      tnKhung("Hình thức lựa chọn nhà thầu", khung => {
        const o = el("div", null, "cc-o"), kq = el("div", null, "tn-ket-qua");
        const chon = (nhan, ds, k) => { const [l, x] = ccLuaChon(nhan, ds, nho[k]); x.addEventListener("change", () => { nho[k] = x.value; tinh(); }); return l; };
        const [lg, og] = ccO("Giá gói thầu (đồng)", "text", nho.gia, { placeholder: "0" }), [ln, on] = ccO("Ngày lựa chọn nhà thầu", "date", nho.ngay);
        ccTien(og, () => { nho.gia = og.value; tinh(); });
        on.addEventListener("input", () => { nho.ngay = on.value; tinh(); });
        o.append(lg, chon("Loại gói thầu", HL_LOAI, "loai"), chon("Nguồn", [["da", "Thuộc dự án"], ["dt", "Thuộc dự toán mua sắm, không hình thành dự án"]], "thuoc"), ln);
        const tinh = () => {
          const g = ccSo(og), ngay = tnNgay(nho.ngay) || today;
          kq.replaceChildren();
          if (!g) { kq.append(el("p", "Nhập giá gói thầu để xem.", "tn-mo")); return; }
          const moi = ngay >= HL_MOI;
          kq.append(moi ? ccDongChu(["Từ 01/3/2027 áp dụng ", { ma: "LDT60", chu: "Luật Đấu thầu số 60/2026/QH16" }, ". Gói thầu đã phát hành hồ sơ mời thầu, hồ sơ yêu cầu trước ngày đó thì tiếp tục theo Luật Đấu thầu số 22/2023/QH15; đã duyệt kế hoạch lựa chọn nhà thầu mà chưa phát hành hồ sơ thì phải điều chỉnh kế hoạch nếu có nội dung trái luật mới (", { ma: "LDT60/D59/K1", chu: "khoản 1 Điều 59" }, ")."], "p", "cc-canh")
            : ccDongChu(["Áp dụng ", { ma: "VBHN74", chu: "Luật Đấu thầu 2023 (hợp nhất)" }, " và ", { ma: "VBHN36", chu: "Nghị định 214/2025/NĐ-CP (hợp nhất)" }, ` đến hết 28/02/2027.`], "p", "tn-mo"));
          for (const x of hlTinh({ ...nho, ngay, gia: g })) {
            const the = el("section", null, "tn-hop cc-hl-" + x.muc), d = el("p", null, "vb-cu-ten");
            d.append(el("b", x.ten), el("span", HL_NHAN[x.muc][0], "tn-nhan " + HL_NHAN[x.muc][1]));
            the.append(d, ...x.dong.map(y => ccDongChu(y, "p")));
            kq.append(the);
          }
        };
        khung.append(o, kq, el("p", "Công cụ xét theo loại gói thầu và giá gói thầu. Hình thức cuối cùng là hình thức ghi trong kế hoạch lựa chọn nhà thầu được duyệt.", "tn-mo"));
        tinh();
      });
    }

    window.addEventListener("hashchange", route);
    $("footer").textContent = `Dữ liệu tạo lúc ${data.tao_luc || "chưa ghi"}; nhãn: ${legend}.`;
    route();

    /* 21/12/2026: tải PDF trên điện thoại rồi bấm Trở lại, trình duyệt có thể nạp lại trang
       -> giữ chỗ đang đọc (vị trí cuộn + sơ đồ đang mở) trong sessionStorage và mở lại đúng chỗ đó */
    (() => {
      const luuViTri = () => {
        try {
          const ov = document.getElementById("mm-overlay");
          sessionStorage.setItem("tlpl_vt", JSON.stringify({ hash: location.hash, y: scrollY, w: innerWidth, mmY: ov && !ov.hidden ? ov.scrollTop : 0 }));
        } catch (e) {}
      };
      addEventListener("pagehide", luuViTri);
      addEventListener("hashchange", () => { try { localStorage.removeItem("tlpl_pdf"); } catch (e) {} });
      document.addEventListener("visibilitychange", () => { if (document.visibilityState === "hidden") luuViTri(); });
      let vt = null, mm = null, pdfVt = null;
      try { vt = JSON.parse(sessionStorage.getItem("tlpl_vt") || "null"); mm = JSON.parse(sessionStorage.getItem("tlpl_mm") || "null"); } catch (e) {}
      /* 31/12/2026: chỉ về chỗ cũ khi tải lại hoặc bấm Trở lại, và bề ngang màn hình chưa đổi; mở một liên kết mới thì phải tới đúng Điều đó */
      const kieuMo = (performance.getEntriesByType && performance.getEntriesByType("navigation")[0] || {}).type;
      if (vt && (kieuMo === "navigate" || (vt.w && vt.w !== innerWidth))) vt = null;
      try { pdfVt = JSON.parse(localStorage.getItem("tlpl_pdf") || "null"); localStorage.removeItem("tlpl_pdf"); } catch (e) {}
      /* vừa tải PDF (≤ 15 phút) mà trang bị nạp lại từ đầu (mất cả lịch sử, vd khung trình duyệt của Zalo) -> đưa về đúng chỗ cũ */
      /* 31/12/2026: chỉ khi địa chỉ đang mở là địa chỉ lúc tải PDF hoặc địa chỉ lúc vào trang; mở một liên kết tới Điều khác thì phải tới đúng Điều đó */
      if (pdfVt && Date.now() - pdfVt.t < 15 * 60 * 1000 && pdfVt.hash && !((history.state && history.state.mm) > 0) && (location.hash === pdfVt.hash || location.hash === (pdfVt.vao || ""))) {
        /* giữ trang chủ làm bước lùi: [trang chủ] -> [văn bản] -> [sơ đồ] */
        if (location.hash !== pdfVt.hash) { history.pushState(null, "", pdfVt.hash); route(); }
        vt = { hash: pdfVt.hash, y: pdfVt.y, mmY: pdfVt.mmY };
        if (pdfVt.req) {
          mm = { hash: pdfVt.hash, req: pdfVt.req };
          history.pushState({ mm: 1 }, "", location.href);
        }
      }
      const depth = (history.state && history.state.mm) || 0;
      if (mm && mm.req && mm.hash === location.hash && depth > 0) {
        try {
          mmHist = depth;            /* mục lịch sử của sơ đồ vẫn còn -> không đẩy thêm */
          mmOpen(mm.req, null);
          const ov = document.getElementById("mm-overlay");
          if (vt && vt.hash === location.hash && vt.mmY) [200, 500, 900, 1500].forEach(ms => setTimeout(() => { if (Math.abs(ov.scrollTop - vt.mmY) > 4) ov.scrollTop = vt.mmY; }, ms));
        } catch (e) { mmHist = 0; }
      } else if (mm && depth === 0) {
        try { sessionStorage.removeItem("tlpl_mm"); } catch (e) {}
      }
      if (vt && vt.hash === location.hash && vt.y > 0) {
        const t0 = Date.now();
        const ve = () => {          /* đợi văn bản dựng đủ dài rồi cuộn về chỗ cũ */
          if (document.documentElement.scrollHeight >= vt.y + innerHeight || (mounted && mounted.done) || Date.now() - t0 > 4000) {
            pendingJump = ""; window.scrollTo(0, vt.y);
          } else requestAnimationFrame(ve);
        };
        requestAnimationFrame(ve);
      }
    })();
  
    /* Khung nhắc khi rê chuột lên đoạn tô vàng (như thư viện pháp luật) */
    (() => {
      const tip = document.createElement("div");
      tip.className = "tip"; tip.hidden = true; tip.setAttribute("role", "tooltip");
      document.body.append(tip);
      const canHover = matchMedia("(hover: hover)");
      function fill(code) {
        tip.replaceChildren();
        const ds = incoming.get(code) || [];
        const b = document.createElement("b");
        const coSua = ds.some(e => e.loai !== "huong_dan"), coHd = ds.some(e => e.loai === "huong_dan");
        b.textContent = coSua && coHd ? "Nội dung này được sửa đổi và hướng dẫn bởi:" : coSua ? "Nội dung này được sửa đổi, bổ sung bởi:" : "Nội dung này được hướng dẫn bởi:";
        tip.append(b);
        for (const e of ds.slice(0, 5)) {
          const d = document.createElement("span"); d.className = "dong";
          d.textContent = "• " + (groups.get(e.loai) || e.loai) + ": " + routeLink(e.nguon_ma).textContent + (e.hieu_luc_tu ? " (HL " + date(e.hieu_luc_tu) + ")" : "");
          tip.append(d);
        }
        if (ds.length > 5) { const d = document.createElement("span"); d.className = "dong"; d.textContent = "… và " + (ds.length - 5) + " liên kết khác"; tip.append(d); }
        const g = document.createElement("span"); g.className = "goi-y"; g.textContent = "Bấm vào phần tô vàng để xem chi tiết.";
        tip.append(g);
      }
      function place(ev) {
        const w = tip.offsetWidth, h = tip.offsetHeight;
        let x = ev.clientX + 14, y = ev.clientY + 18;
        if (x + w > innerWidth - 8) x = innerWidth - w - 8;
        if (y + h > innerHeight - 8) y = ev.clientY - h - 12;
        tip.style.left = Math.max(8, x) + "px"; tip.style.top = Math.max(8, y) + "px";
      }
      document.addEventListener("mouseover", ev => {
        if (!canHover.matches) return;
        const h = ev.target.closest?.(".hit[data-code]");
        if (!h) return;
        fill(h.dataset.code); tip.hidden = false; place(ev);
      });
      document.addEventListener("mousemove", ev => { if (!tip.hidden) place(ev); });
      document.addEventListener("mouseout", ev => {
        const h = ev.target.closest?.(".hit[data-code]");
        if (h && !h.contains(ev.relatedTarget)) tip.hidden = true;
      });
      document.addEventListener("click", () => { tip.hidden = true; }, true);
      addEventListener("scroll", () => { tip.hidden = true; }, { passive: true });
    })();

    /* Lối tắt trên thanh đầu trang */
    (() => {
      const st = document.getElementById("stats");
      if (st && documents.length) st.textContent = `${documents.length} văn bản · ${edges.length.toLocaleString("vi-VN")} liên kết · cập nhật ${String(data.tao_luc || "").split(" ")[0]}`;
      for (const c of document.querySelectorAll(".chip[data-go]")) c.addEventListener("click", ev => {
        const go = c.dataset.go;
        if (go === "faq") { ev.preventDefault(); document.querySelector(".faq")?.scrollIntoView({ behavior: "smooth" }); return; }
        if (go) {
          const f = document.getElementById("field");
          const ten = { xay_dung: "Xây dựng", dau_thau: "Đấu thầu", hop_dong_quyet_toan: "Hợp đồng – Quyết toán", thuy_loi: "Thủy lợi", gia_tai_chinh: "Giá – Tài chính", tai_nguyen_nuoc: "Tài nguyên nước", xu_phat: "Xử phạt", van_thu_luu_tru: "Văn thư – Lưu trữ", ca_mau: "Tỉnh Cà Mau" }[go];
          if (f && ten && [...f.options].some(o => o.value === ten)) { f.value = ten; f.dispatchEvent(new Event("change")); }
          setTimeout(() => document.getElementById("bo-" + go)?.scrollIntoView({ behavior: "smooth", block: "start" }), 250);
        }
      });
    })();

    /* === HỎI ĐÁP AI (17/12/2026) — trang tự chọn điều liên quan, chỉ gửi MÃ lên máy chủ; máy chủ tự tải nguyên văn === */
    (() => {
      const XEM_THU = /[?&]xem-thu-ai\b/.test(location.search);   /* bản xem thử khi chưa dựng máy chủ */
      const AI_URL = (localStorage.getItem("tlpl_ai_url") || "https://tro-ly-phap-ly.chanhkien.workers.dev").replace(/\/+$/, "");
      const KEY = "tlpl_ai_chat";
      const fab = document.getElementById("ai-fab"), panel = document.getElementById("ai-panel");
      const log = document.getElementById("ai-log"), form = document.getElementById("ai-form");
      const input = document.getElementById("ai-q"), send = document.getElementById("ai-send");
      if (!fab || !panel || !DU_LIEU) return;
      let hist = [];
      try { hist = JSON.parse(localStorage.getItem(KEY) || "[]"); if (!Array.isArray(hist)) hist = []; } catch (e) { hist = []; }
      let busy = false;
      const GOI_Y = [
        ["Đấu thầu", "Gói thầu xây lắp thuộc dự án có giá bao nhiêu thì được áp dụng chỉ định thầu?"],
        ["Xây dựng", "Công trình chỉ cần lập báo cáo kinh tế - kỹ thuật đầu tư xây dựng trong trường hợp nào?"],
        ["Hợp đồng", "Mức tạm ứng hợp đồng thi công xây dựng tối thiểu và tối đa là bao nhiêu?"],
        ["Quyết toán", "Thời hạn lập hồ sơ quyết toán dự án hoàn thành là bao lâu?"],
        ["Chất lượng", "Nhật ký thi công xây dựng công trình phải ghi những nội dung gì?"],
        ["Thủy lợi", "Phạm vi bảo vệ cống thủy lợi được quy định như thế nào?"],
        ["Xử phạt", "Thời hiệu xử phạt vi phạm hành chính là bao lâu?"],
        ["Tài nguyên nước", "Khai thác nước mặt cho công trình thủy lợi có phải xin giấy phép không?"],
        ["Lưu trữ", "Thời hạn nộp hồ sơ, tài liệu vào lưu trữ cơ quan là bao lâu?"]
      ];

      /* ---------- chọn điều liên quan (BM25 trên từ đơn + thưởng cụm 2 từ) ---------- */
      /* so khớp CÓ DẤU (cống ≠ công, bảo ≠ bao); câu gõ không dấu thì dùng bộ chỉ mục không dấu */
      const STOP_DAU = new Set("và của là có cho các những được trong khi thì này đó để theo tại với về từ đến một hai ba bốn năm cũng nếu hoặc không đã sẽ đang bị bởi như ra vào lên xuống lại còn chỉ mới nào gì sao tôi anh chị em bạn ơi à hả nhé vậy ai hay phải cần muốn hỏi xin cảm ơn thế".split(" "));
      const STOP_KD = new Set([...STOP_DAU].map(w => fold(w)));
      const BO_CUM = /quy định (như )?thế nào|như thế nào|thế nào|bao nhiêu|là gì|ra sao|được không|có được|quy dinh (nhu )?the nao|nhu the nao|the nao|bao nhieu|la gi|ra sao|duoc khong/g;
      const coDau = s => /[à-ỹđ]/i.test(String(s).normalize("NFC"));
      const tachDau = s => String(s || "").toLowerCase().normalize("NFC").replace(/[^\p{L}\p{N}]+/gu, " ").split(" ").filter(x => x && !STOP_DAU.has(x));
      const tachKd = s => fold(s).replace(/[^a-z0-9]+/g, " ").split(" ").filter(x => x && !STOP_KD.has(x));
      const IXS = {};
      let IX = null, toks = tachDau;
      function buildIx(tk) {
        const goc = new Map();                 // văn bản gốc -> văn bản hợp nhất
        for (const d of documents) if (d.hop_nhat_cua) goc.set(d.hop_nhat_cua, d.id);
        const arts = [], inv = new Map(), byCode = new Map();
        for (const [code, u] of units) {
          if ((u.cap !== "dieu" && u.cap !== "phu_luc") || code.split("/").length !== 2) continue;
          const doc = docs.get(u.id_vb);
          if (!doc) continue;
          const parts = [u.tieu_de, u.tieu_de, u.tieu_de, u.noi_dung];
          const walk = c => { const x = units.get(c); if (!x) return; parts.push(x.noi_dung || x.tieu_de || ""); (x.con || []).forEach(walk); };
          (u.con || []).forEach(walk);
          const t = tk(parts.join(" "));
          const tf = new Map();
          for (const w of t) if (w.length > 1 || /\d/.test(w)) tf.set(w, (tf.get(w) || 0) + 1);
          const i = arts.length;
          arts.push({ code, doc, len: t.length || 1, text: " " + t.join(" ") + " ", tde: " " + tk(u.tieu_de).join(" ") + " ", goc: goc.has(doc.id), pl: u.cap === "phu_luc" });
          byCode.set(code, i);
          for (const [w, n] of tf) { let p = inv.get(w); if (!p) inv.set(w, p = []); p.push(i, n); }
        }
        const avg = arts.reduce((a, x) => a + x.len, 0) / Math.max(1, arts.length);
        const den = new Map();                 // điều đích -> cạnh đến (bỏ dẫn chiếu)
        for (const e of edges) {
          if (e.loai === "dan_chieu" || String(e.nguon_ma).startsWith("NGOAI:")) continue;
          const k = String(e.dich_ma).split("/").slice(0, 2).join("/");
          if (!den.has(k)) den.set(k, []);
          den.get(k).push(e);
        }
        const faq = questions.map(q => ({ id: q.id, set: new Set(tk(q.cau_hoi)) }));
        return { arts, inv, avg, N: arts.length, goc, den, byCode, faq };
      }
      const idf = w => { const p = IX.inv.get(w); const df = p ? p.length / 2 : 0; return Math.log(1 + (IX.N - df + .5) / (df + .5)); };

      /* 19/12/2026: chuẩn hóa tiền viết tắt ("100tr", "1,5 tỏi") và mở rộng ý câu hỏi để bắt đúng điều */
      /* 30/12/2026: so theo chữ CÓ DẤU khi câu có dấu (phạt ≠ phát, sập ≠ sắp, kiện ≠ điều kiện); câu không dấu chỉ dùng mẫu không gây nhầm */
      const cauSach = q => " " + String(q || "").toLowerCase().normalize("NFC").replace(/[^\p{L}\p{N}\/.,]+/gu, " ").replace(/[.,](?!\d)/g, " ").replace(/\s+/g, " ").trim() + " ";
      const NOI_THUONG = [   // [mẫu có dấu, chữ thêm vào, true = dùng được cả khi gõ không dấu]
        [/ (thi công|tiến độ|hợp đồng|nhà thầu|làm) .*(chậm|trễ|kéo dài) (?!trả|thanh)|(chậm|trễ|kéo dài|gia hạn) (tiến độ|hợp đồng|thi công)|(tiến độ|hợp đồng|thi công) .*gia hạn /, "điều chỉnh thời gian tiến độ thực hiện hợp đồng xây dựng", / (cham|tre) tien do | gia han .*(hop dong|tien do) | (hop dong|tien do) .*gia han /],
        [/ bỏ dở | bỏ ngang | bỏ trốn | không làm nữa | (nhà thầu|đơn vị thi công) bỏ công trình /, "chấm dứt hợp đồng xây dựng vi phạm hợp đồng", true],
        [/ (sập|đổ sập|sụt lún|lún nứt) /, "báo cáo giải quyết sự cố công trình xây dựng"],
        [/ trượt giá | bù giá | tăng giá | giá (?!trị)([^ ]+ ){0,4}tăng /, "điều chỉnh đơn giá và giá hợp đồng xây dựng", true],
        [/ hoàn công /, "hồ sơ hoàn thành công trình xây dựng", true],
        [/ ứng (tiền|vốn|trước) | cho ứng /, "tạm ứng"],
        [/ trả tiền /, "thanh toán", true],
        [/ vật tư /, "vật liệu xây dựng, sản phẩm, cấu kiện, thiết bị", true],
        [/ (cất|xây|làm) nhà (?!thầu).*(kênh|cống|đập|đê|sông) /, "xây dựng nhà ở, công trình trong phạm vi bảo vệ công trình thủy lợi giấy phép"],
        [/ hết (vốn|tiền) /, "tạm dừng hợp đồng xây dựng"],
        [/ đập bỏ | đập đi | phá bỏ | tháo dỡ /, "phá dỡ công trình xây dựng", true],
        [/ tạm ngưng | ngưng (thi công|làm) | dừng thi công /, "tạm dừng hợp đồng xây dựng", true],
        [/ (thay đổi|sửa|đổi) (lại )?(thiết kế|bản vẽ) /, "điều chỉnh thiết kế xây dựng", true],
        [/ thủy lợi phí | tiền nước /, "hỗ trợ tiền sử dụng sản phẩm, dịch vụ công ích thủy lợi"],
        [/ (có quyền|được quyền|được|ai) (xử )?phạt | phạt tới (đa )?(bao nhiêu|mấy) /, "thẩm quyền xử phạt vi phạm hành chính của Chủ tịch Ủy ban nhân dân"],
        [/ hết (hạn )?phạt | bao lâu .*phạt /, "thời hiệu xử phạt vi phạm hành chính"],
        [/ quan hệ với | sân sau | người nhà /, "độc lập pháp lý tài chính bảo đảm cạnh tranh trong đấu thầu"],
        [/ (chỉ có|có) (một|1) .*(dự thầu|nộp thầu|tham dự) /, "xử lý tình huống trong đấu thầu chỉ có một nhà thầu"],
        [/ định mức .*(không|chưa) có | (không|chưa) có .*định mức /, "xác định, sử dụng định mức xây dựng mới, định mức điều chỉnh"],
        [/ lấn chiếm /, "vi phạm phạm vi bảo vệ công trình", true],
        [/ (khiếu nại|(?<! (?:điều|sự|văn|cấu|linh|phụ|bưu) )kiện) .*(thầu|kết quả) /, "giải quyết kiến nghị về kết quả lựa chọn nhà thầu"]
      ].map(([re, chu, kd]) => [re, kd instanceof RegExp ? kd : kd ? new RegExp(fold(re.source.replace(/ /g, "\u0001")).replace(/\u0001/g, " ")) : null, chu]);
      const PHAT_HD = / phạt (vi phạm )?hợp đồng | phạt chậm |hợp đồng .* phạt | phạt .* hợp đồng /;
      function laHoiPhat(q) {   // "bị phạt bao nhiêu", "mức phạt" là hỏi xử phạt; phạt hợp đồng, phát hành, phát sinh thì không
        const s = cauSach(q);
        if (/xu phat|phat tien|vi pham hanh chinh/.test(fold(s))) return true;
        if (coDau(s)) return / phạt /.test(s) && !PHAT_HD.test(s);
        return / (bi|muc) phat (?!sinh|hanh|hien|trien)| phat (bao nhieu|the nao|ra sao|may) /.test(s) && !/ hop dong /.test(s);
      }
      function chuanCau(q) {
        q = String(q || "").normalize("NFC");
        q = coDau(q)
          ? q.replace(/(?<![\d\/.,])(\d{1,4}(?:[.,]\d+)?)\s*(?:tr|triệu|củ)(?=$|[^\p{L}])/giu, "$1 triệu").replace(/(?<![\d\/.,])(\d{1,4}(?:[.,]\d+)?)\s*(?:tỷ|tỉ|tỏi)(?=$|[^\p{L}])(?!\s*(?:lệ|trọng))/giu, "$1 tỷ")
          : q.replace(/(?<![\d\/.,])(\d{1,4}(?:[.,]\d+)?)\s*(?:tr|trieu)(?=$|[^\p{L}])/giu, "$1 trieu").replace(/(?<![\d\/.,])(\d{1,4}(?:[.,]\d+)?)\s*(?:ty|ti)(?=$|[^\p{L}])(?!\s*(?:le|trong)\b)/giu, "$1 ty");
        const f = fold(q), them = [];
        const thau = /goi thau|nha thau|dau thau|chi dinh thau|chao hang|mua sam|lua chon nha thau/.test(f);
        if (thau && /\d+(?:[.,]\d+)?\s*(trieu|ty)\b/.test(f)) them.push("hạn mức chỉ định thầu rút gọn giá gói thầu không quá");
        if (thau && /trinh tu|thu tuc|quy trinh|cac buoc/.test(f)) them.push("quy trình lựa chọn nhà thầu");
        /* 29/12/2026: "dự án / công trình / vốn nhà nước + số tiền" mà không nói gói thầu -> kéo cả đường chi thường xuyên (NĐ 104/2026) và hạn mức chỉ định thầu */
        const tien = /\d+(?:[.,]\d+)?\s*(trieu|ty)\b/.test(f);
        if (!thau && tien && /du an|cong trinh|von nha nuoc|ngan sach|sua chua|cai tao|nang cap|hang muc/.test(f)
            && /quy trinh|thu tuc|trinh tu|cac buoc|lam gi|the nao|phai lam/.test(f) && !/dinh muc|chi phi|quyet toan|tham tra|thanh toan/.test(f)) {
          them.push("chi thường xuyên sửa chữa cải tạo nâng cấp hạng mục công trình dự toán kinh phí thực hiện");
          them.push("hạn mức chỉ định thầu rút gọn giá gói thầu không quá");
        }
        const s = cauSach(q), dauQ = coDau(q);
        for (const [re, kd, chu] of NOI_THUONG) if (dauQ ? re.test(s) : kd && kd.test(s)) them.push(chu);
        return them.length ? q + " " + them.join(" ") : q;
      }

      function chon(q) {
        const qGoc = q, dau = coDau(q);   // xét dấu trên câu gốc, trước khi thêm chữ
        q = chuanCau(q);
        toks = dau ? tachDau : tachKd;
        IX = IXS[dau ? "d" : "k"] || (IXS[dau ? "d" : "k"] = buildIx(toks));
        const qf = fold(q);
        q = String(q).toLowerCase().normalize("NFC").replace(BO_CUM, " ");
        const cu = /chuyen tiep|het hieu luc|truoc day|van ban cu|nam 20(1\d|2[0-4])/.test(qf);
        const moi = /sap co hieu luc|chua co hieu luc|luat moi|van ban moi|nam 2027|tu ngay 01\/03\/2027/.test(qf);
        const hoiPhat = laHoiPhat(qGoc);
        const linhVuc = hoiPhat ? "xu_phat" : /goi thau|nha thau|dau thau|chi dinh thau|chao hang|mua sam|lua chon nha thau/.test(qf) ? "dau_thau"
          : /thuy loi|kenh|cong thuy loi|de dieu/.test(qf) ? "thuy_loi" : "";
        /* văn bản được nhắc: số hiệu "214/2025", "nghị định 214", "luật 90/2025" ; tên văn bản */
        const nhac = new Set();
        const nums = new Set();
        for (const m of qf.matchAll(/(?<![\d\/])(\d{1,4})\s*\/\s*(\d{4})/g)) nums.add(Number(m[1]) + "/" + m[2]);
        for (const m of qf.matchAll(/(?:nghi dinh|nd|thong tu|tt|luat|quyet dinh|qd|vbhn|van ban hop nhat)\s*(?:so\s*)?(\d{1,4})(?!\s*\/\s*\d{4})\b/g)) nums.add(String(Number(m[1])));
        for (const d of documents) {
          const sh = fold(d.so_hieu || "").replace(/^0+/, "");
          for (const n of nums) if (n.includes("/") ? sh.startsWith(n + "/") : sh.split("/")[0] === n) nhac.add(d.id);
          const ten = fold(d.ten || "");
          if (ten.length >= 12 && qf.includes(ten)) nhac.add(d.id);
        }
        /* 30/12/2026: câu hỏi nêu số hiệu văn bản cũ (15/2021, 06/2021...) -> ưu tiên văn bản thay + gửi kèm điều ghi việc hết hiệu lực */
        const dieuCu = [];
        const cuDs = typeof vanBanCu === "undefined" ? [] : vanBanCu.toan_bo;
        const nhacSo = [...qf.matchAll(/(?<![\d\/])(\d{1,3})\s*\/\s*(\d{4})(\/[a-z][a-z0-9-]*)?/g)].map(m => {
          const tr = qf.slice(Math.max(0, m.index - 14), m.index);
          const loai = /(nghi dinh|\bnd)\s*(so\s*)?$/.test(tr) ? "Nghị định" : /(thong tu|\btt)\s*(so\s*)?$/.test(tr) ? "Thông tư" : /luat\s*(so\s*)?$/.test(tr) ? "Luật" : "";
          return { so: Number(m[1]), nam: m[2], duoi: m[3] || "", loai };
        });
        for (const x of cuDs) {
          const p = x.so.split("/"), n0 = Number(p[0]);
          const coNam = nhacSo.some(n => n.so === n0 && n.nam === p[1] && (!n.loai || n.loai === x.loai) && (!n.duoi || fold("/" + p.slice(2).join("/")).startsWith(n.duoi)));
          const goi = { "Nghị định": "(?:nghi dinh|\\bnd)", "Thông tư": "(?:thong tu|\\btt)", "Luật": "luat" }[x.loai];
          const khongNam = !coNam && goi && new RegExp(goi + "\\s*(?:so\\s*)?0?" + n0 + "(?!\\s*/|\\d)").test(qf) &&
            !documents.some(d => d.loai === x.loai && Number(String(d.so_hieu).split("/")[0]) === n0);
          if (!coNam && !khongNam) continue;
          const ma = typeof vbThay === "function" ? vbThay(x) : x.boi;
          nhac.add(ma.split("/")[0]);
          for (const c of new Set([x.boi, ma].map(m => m.split("/").slice(0, 2).join("/")))) if (!dieuCu.includes(c)) dieuCu.push(c);
        }
        for (const id of [...nhac]) if (IX.goc.has(id)) nhac.add(IX.goc.get(id));
        const qt = toks(q), qset = [...new Set(qt.filter(w => w.length > 1 || /\d/.test(w)))];
        const sc = new Map();
        for (const w of qset) {
          const p = IX.inv.get(w); if (!p) continue;
          const f = idf(w);
          for (let j = 0; j < p.length; j += 2) {
            const a = IX.arts[p[j]], tf = p[j + 1];
            const v = f * tf * 2.2 / (tf + 1.2 * (.25 + .75 * a.len / IX.avg));
            sc.set(p[j], (sc.get(p[j]) || 0) + v);
          }
        }
        const pairs = [];
        for (let i = 0; i + 1 < qt.length; i++) pairs.push([" " + qt[i] + " " + qt[i + 1] + " ", idf(qt[i]) + idf(qt[i + 1])]);
        let ds = [...sc].map(([i, v]) => [i, v]).filter(([i]) => { const a = IX.arts[i]; return !a.goc && (cu || !expired(a.doc)); });
        ds = ds.map(([i, v]) => [i, nhac.has(IX.arts[i].doc.id) ? v * 2.4 : v]);
        ds.sort((x, y) => y[1] - x[1]);
        ds = ds.slice(0, 150).map(([i, v]) => {
          const a = IX.arts[i];
          let s = v;
          for (const [ph, w] of pairs) { if (a.text.includes(ph)) s += w * .9; if (a.tde.includes(ph)) s += w * .8; }
          if (a.pl) s *= .55;
          if (a.doc.vai === "sua_doi") s *= .8;
          if (a.doc.hieu_luc && a.doc.hieu_luc > today && !nhac.has(a.doc.id) && !moi) s *= .45;   // chưa có hiệu lực
          if (linhVuc === "dau_thau" && (a.doc.bo || []).includes(linhVuc)) s *= 1.3;
          if (linhVuc !== "xu_phat" && (a.doc.bo || []).includes("xu_phat")) s *= .5;   // 29/12/2026: không hỏi xử phạt thì hạ điểm văn bản xử phạt
          if (linhVuc === "xu_phat" && (a.doc.bo || []).includes("xu_phat") && a.doc.loai !== "Luật") s *= 1.6;
          /* 31/12/2026: luật nền và văn bản mảng riêng không được chen lên trước văn bản chuyên ngành khi câu hỏi không nhắc tới */
          if (!nhac.has(a.doc.id)) {
            if (a.doc.id === "BLDS91") s *= /dan su|thua ke|boi thuong|dat coc|bao lanh|the chap|cam co|uy quyen|dai dien|phap nhan|thoi hieu|thoi han|bat kha khang|vo hieu|lai (?:suat|cham)|vay /.test(qf) ? .75 : .35;
            else if (a.doc.id === "ND433_2026" && !/nuoc sach|cap nuoc/.test(qf)) s *= .35;
          }
          return [i, s];
        }).sort((x, y) => y[1] - x[1]);
        const out = [], dem = new Map();
        /* "Điều N" + văn bản được nhắc -> lấy đúng điều đó trước */
        const dn = /(?:^|\s)dieu\s*(\d+[a-z]?)\b/.exec(qf)?.[1];
        if (dn) for (const id of nhac) {
          const c = id + "/D" + dn;
          const a = IX.arts[IX.byCode.get(c)];
          if (a && !a.goc && (cu || !expired(a.doc)) && out.length < 4) out.push(c);
        }
        for (const c of dieuCu.slice(0, 3)) if (IX.byCode.has(c) && !out.includes(c)) out.push(c);
        const top = ds.length ? ds[0][1] : 0;
        for (const [i, s] of ds) {
          if (out.length >= 12 || s < top * .2) break;
          const a = IX.arts[i];
          if ((dem.get(a.doc.id) || 0) >= 5 || out.includes(a.code)) continue;
          dem.set(a.doc.id, (dem.get(a.doc.id) || 0) + 1);
          out.push(a.code);
        }
        /* kéo theo điều sửa đổi / bổ sung / bãi bỏ / hướng dẫn điều đã chọn (đang có hiệu lực) */
        const them = [];
        const UU = { sua_doi: 0, bo_sung: 0, bai_bo: 0, thay_cum_tu: 1, thay_the_van_ban: 1, thay_phu_luc: 1, huong_dan: 2 };
        for (const c of out.slice(0, 6)) {
          const d = docs.get(c.split("/")[0]);
          const ks = [c];
          if (d?.hop_nhat_cua) ks.push(d.hop_nhat_cua + "/" + c.split("/")[1]);
          for (const k of ks) for (const e of IX.den.get(k) || []) {
            let n = String(e.nguon_ma).split("/").slice(0, 2).join("/");
            if (IX.goc.has(n.split("/")[0])) n = IX.goc.get(n.split("/")[0]) + "/" + n.split("/")[1];
            const nd = docs.get(n.split("/")[0]);
            if (!nd || !IX.byCode.has(n) || out.includes(n) || them.some(x => x[0] === n)) continue;
            if (expired(nd) && !cu) continue;
            them.push([n, UU[e.loai] ?? 3]);
          }
        }
        them.sort((x, y) => x[1] - y[1]);
        let soHd = 0, soThem = 0;
        for (const [n, uu] of them) { if (out.length >= 16 || soThem >= 5) break; if (uu === 2 && ++soHd > 3) continue; out.push(n); soThem++; }
        /* câu hỏi thường gặp đã kiểm gần giống */
        const wq = qset.reduce((a, w) => a + idf(w), 0) || 1;
        const hd = IX.faq.map(f => [f.id, qset.reduce((a, w) => a + (f.set.has(w) ? idf(w) : 0), 0) / wq])
          .filter(x => x[1] >= .5).sort((x, y) => y[1] - x[1]).slice(0, 2).map(x => x[0]);
        return { ma: out, hd };
      }

      /* ---------- hiển thị ---------- */
      const esc = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", "\"": "&quot;" }[c]));
      const LOAI = [["luat", "Luật"], ["nghi dinh", "Nghị định"], ["thong tu", "Thông tư"], ["van ban hop nhat", "Văn bản hợp nhất"], ["quyet dinh", "Quyết định"]];
      function timVb(loai, so) {
        const f = fold(so).replace(/[.,;:)]+$/, "");
        const ds = documents.filter(d => { const sh = fold(d.so_hieu || ""); return sh === f || (f.length >= 3 && sh.startsWith(f)); });
        const l = LOAI.find(x => x[0] === fold(loai))?.[1];
        return ds.find(d => d.loai === l && !expired(d)) || ds.find(d => d.loai === l) || ds.find(d => !expired(d)) || ds[0];
      }
      function maDan(doc, dieu, khoan, diem) {
        let id = doc.id;
        const hn = documents.find(d => d.hop_nhat_cua === id && !expired(d));
        const thu = base => [base + "/D" + dieu + (khoan ? "/K" + khoan + (diem ? "/" + diem : "") : ""), base + "/D" + dieu + (khoan ? "/K" + khoan : ""), base + "/D" + dieu];
        for (const b of hn ? [hn.id, id] : [id]) for (const c of thu(b)) if (units.has(c)) return c;
        return "";
      }
      /* "điểm a khoản 2 Điều 78 Nghị định 214/2025/NĐ-CP" -> liên kết tới đúng chỗ trong trang */
      const RE_DAN = /((?:điểm\s+([a-zđ])\s+)?(?:khoản\s+(\d+[a-z]?)\s+)?Điều\s+(\d+[a-z]?)\s+(?:của\s+)?(Luật|Nghị định|Thông tư|Văn bản hợp nhất|Quyết định)(?:\s+[^\d\n,;.()]{1,45}?)?\s+(?:số\s+)?([0-9]+\/[0-9A-Za-zĐđ\/\-]+))/gu;
      function inline(s) {
        let h = esc(s);
        h = h.replace(/\*\*(.+?)\*\*/g, "<b>$1</b>");
        h = h.replace(/\[(Đã xác minh|Suy luận|Chưa xác minh)\]/g, (_, n) => `<span class="ai-nhan ${n === "Đã xác minh" ? "xm" : n === "Suy luận" ? "sl" : "cx"}">${n}</span>`);
        h = h.replace(/(https?:\/\/[^\s<)]+)/g, '<a href="$1" target="_blank" rel="noopener">$1</a>');
        h = h.replace(RE_DAN, (all, _x, diem, khoan, dieu, loai, so) => {
          const doc = timVb(loai, so);
          const c = doc && maDan(doc, dieu, khoan, diem);
          return c ? `<a class="ai-ref" href="#${c.split("/").map(encodeURIComponent).join("/")}" data-code="${esc(c)}">${all}</a>` : all;
        });
        return h;
      }
      /* 19/12/2026: AI đôi khi vẫn dẫn trơ "điểm c khoản 3 Điều 80". Trong CÙNG câu trả lời, nếu Điều đó
         chỉ được ghi kèm đúng MỘT văn bản ở chỗ khác thì trang tự ghi thêm tên văn bản; Điều mơ hồ (nhiều văn bản) thì để nguyên. */
      const TEN_VB = "(?:Luật (?:Đấu thầu|Xây dựng|Thủy lợi|Đầu tư công|Đầu tư|Tài nguyên nước|Xử lý vi phạm hành chính|Ngân sách nhà nước|Lưu trữ|Văn thư|Đất đai|Phòng, chống tham nhũng|Thanh tra|Kiểm toán nhà nước)(?: (?:số )?\\d+\\/\\d{4}\\/QH\\d+)?|Luật (?:số )?\\d+\\/\\d{4}\\/QH\\d+|Nghị định (?:số )?\\d+\\/\\d{4}\\/NĐ-CP|Thông tư (?:số )?\\d+\\/\\d{4}\\/[A-ZĐ\\-]+|Văn bản hợp nhất (?:số )?\\d+\\/(?:\\d{4}\\/)?VBHN-[A-ZĐ\\-]+|Quyết định (?:số )?\\d+\\/[0-9A-Za-zĐđ\\/\\-]+)";
      const DAN = "(?:điểm [a-zđ](?:(?:,| và) [a-zđ])* )?(?:khoản \\d+[a-z]?(?:(?:,| và) \\d+[a-z]?)* )?Điều (\\d+[a-z]?)";
      const NOI_VB = "(?:(?:[,;]|,? và| hoặc)\\s+(?:điểm [a-zđ](?:(?:,| và) [a-zđ])* )?(?:khoản \\d+[a-z]?(?:(?:,| và) \\d+[a-z]?)* )?Điều \\d+[a-z]?)*\\s*(?:\\(|của\\s+)?\\s*(?:Luật|Nghị định|Thông tư|Văn bản hợp nhất|Quyết định|Hiến pháp|NĐ|VBHN|TT|QĐ|Bộ luật|Pháp lệnh|này|đó|nêu trên|nói trên)";
      function vaTenVb(text) {
        const ban = new Map();
        const ghi = (d, ten) => { if (!ban.has(d)) ban.set(d, new Set()); ban.get(d).add(ten.replace(/ số /, " ")); };
        for (const m of text.matchAll(new RegExp("Điều (\\d+[a-z]?)\\s+(?:của\\s+)?(" + TEN_VB + ")", "g"))) ghi(m[1], m[2]);
        for (const line of text.split("\n")) {          /* dòng căn cứ: "- Nghị định 214/2025/NĐ-CP (...): khoản 4 Điều 78; Điều 80" */
          const m = new RegExp("^\\s*[-•*]?\\s*(?:\\*\\*)?(" + TEN_VB + ")[^:\\n]{0,120}:\\s(.*)$").exec(line);
          if (m) for (const x of m[2].matchAll(/Điều (\d+[a-z]?)(?!\s+(?:của\s+)?(?:Luật|Nghị định|Thông tư|Văn bản|Quyết định))/g)) ghi(x[1], m[1]);
        }
        const chon = d => {
          let ds = [...(ban.get(d) || [])];
          ds = ds.filter(a => !ds.some(b => b !== a && b.startsWith(a)));          /* "Luật Đấu thầu" ⊂ "Luật Đấu thầu 22/2023/QH15" */
          if (ds.length > 1 && ds.some(a => !a.startsWith("Văn bản hợp nhất"))) ds = ds.filter(a => !a.startsWith("Văn bản hợp nhất"));
          return ds.length === 1 ? ds[0] : "";
        };
        const RE = new RegExp(DAN + "(?!\\d|[a-z]|" + NOI_VB + ")", "g");
        return text.split("\n").map(line => {
          if (new RegExp("^\\s*[-•*]?\\s*(?:\\*\\*)?(" + TEN_VB + ")[^:\\n]{0,120}:\\s").test(line)) return line;   /* dòng căn cứ đã có tên ở đầu */
          return line.replace(RE, (all, d) => { const ten = chon(d); return ten ? all + " " + ten : all; });
        }).join("\n");
      }
      function md(text) {
        const out = [];
        let ul = false;
        for (const raw of vaTenVb(String(text)).split("\n")) {
          const line = raw.trimEnd();
          const li = /^\s*[-•*]\s+(.*)$/.exec(line);
          if (li) { if (!ul) { out.push("<ul>"); ul = true; } out.push("<li>" + inline(li[1]) + "</li>"); continue; }
          if (ul) { out.push("</ul>"); ul = false; }
          if (line.trim()) out.push("<p>" + inline(line.replace(/^#+\s*/, "")) + "</p>");
        }
        if (ul) out.push("</ul>");
        return out.join("");
      }
      function luu() {
        try { localStorage.setItem(KEY, JSON.stringify(hist.slice(-30))); }
        catch (e) {   /* đầy bộ nhớ máy: bỏ ảnh nhỏ của các câu cũ, giữ chữ */
          try { const h = hist.slice(-30).map((m, i, a) => i < a.length - 4 && m.anh ? Object.assign({}, m, { anh: undefined }) : m); localStorage.setItem(KEY, JSON.stringify(h)); } catch (e2) {}
        }
      }
      function bubble(m) {
        const box = el("div", null, "ai-msg " + (m.role === "user" ? "u" : "a"));
        const b = el("div", null, "ai-b");
        if (m.role === "user") {
          b.textContent = m.content;
          if (m.anh && m.anh.length) {
            const g = el("div", null, "ai-imgs");
            for (const u of m.anh) { if (!/^data:image\/(jpeg|png|webp);base64,/.test(u)) continue; const im = document.createElement("img"); im.src = u; im.alt = "Ảnh đính kèm"; im.loading = "lazy"; im.addEventListener("click", () => xemAnh(u)); g.append(im); }
            box.append(g);
          }
        }
        else b.innerHTML = m.content ? md(m.content) : '<span class="ai-wait ai-dots">Đang tra kho văn bản và soạn câu trả lời</span>';
        if (m.role !== "user") veCTNut(b);
        box.append(b);
        if (m.role !== "user") {
          if (m.ma && m.ma.length) {
            const det = el("details", null, "ai-src");
            det.append(el("summary", `📚 ${m.ma.length} điều đã tra trong kho`));
            for (const c of m.ma) { const a = routeLink(c); a.title = refName(c); det.append(a); }
            box.append(det);
          }
          if (m.content && m.done) {
            const tools = el("div", null, "ai-tools");
            const cp = el("button", "📋 Chép"); cp.type = "button";
            cp.onclick = async () => { try { await navigator.clipboard.writeText(m.content.replace(/\*\*/g, "")); cp.textContent = "✓ Đã chép"; } catch (e) { cp.textContent = "Không chép được"; } setTimeout(() => cp.textContent = "📋 Chép", 1600); };
            tools.append(cp);
            box.append(tools);
          }
        }
        return box;
      }
      function ve() {
        log.replaceChildren();
        if (!hist.length) {
          const hi = el("div", null, "ai-hello");
          hi.innerHTML = "<h3>Anh/chị cần tra quy định gì?</h3>Trợ lý đọc nguyên văn các điều liên quan trong kho " + documents.length + " văn bản của trang (đã tính sửa đổi, hướng dẫn, hiệu lực) rồi trả lời kèm điều khoản. Bấm vào điều khoản được dẫn để mở đúng chỗ trong văn bản.<ul><li>Hỏi càng cụ thể càng đúng: loại công trình, nguồn vốn, giá trị gói thầu…</li><li>Hỏi tiếp được theo mạch câu trước.</li></ul>";
          log.append(hi);
          const sg = el("div", null, "ai-sugg");
          sg.append(el("div", "Câu hỏi gợi ý", "ai-sg-t"));
          for (const [nhom, q] of GOI_Y) { const b = el("button", null); b.type = "button"; b.innerHTML = `<b>${esc(nhom)}:</b> ${esc(q)}`; b.onclick = () => hoi(q); sg.append(b); }
          log.append(sg);
          return;
        }
        for (const m of hist) log.append(bubble(m));
        log.scrollTop = log.scrollHeight;
      }

      /* ---------- mở / đóng + nút Trở lại ---------- */
      /* 19/12/2026: màn hình rộng — khung mở thì GIỮ NGUYÊN khi chuyển văn bản, bấm điều dẫn, tải lại trang;
         chỉ ẩn khi bấm Đóng. Điện thoại (khung che kín màn hình) giữ cách cũ: nút Trở lại đóng khung. */
      const rong = () => matchMedia("(min-width: 900px)").matches;
      const KHOA_MO = "tlpl_ai_mo";
      function hien(push) {
        panel.hidden = false; document.body.classList.add("ai-open"); fab.setAttribute("aria-expanded", "true");
        try { localStorage.setItem(KHOA_MO, "1"); } catch (e) {}
        if (rong()) push = false;
        if (push) history.pushState({ tlplAi: 1 }, "", location.href);
        ve();
        setTimeout(() => input.focus(), 60);
      }
      function an() { panel.hidden = true; document.body.classList.remove("ai-open"); fab.setAttribute("aria-expanded", "false"); }
      function dong() { try { localStorage.setItem(KHOA_MO, "0"); } catch (e) {} an(); }
      fab.addEventListener("click", () => { if (panel.hidden) hien(!(history.state && history.state.tlplAi)); });
      document.getElementById("ai-close").addEventListener("click", () => { if (!rong() && history.state && history.state.tlplAi) { try { localStorage.setItem(KHOA_MO, "0"); } catch (e) {} history.back(); } else dong(); });
      document.getElementById("ai-clear").addEventListener("click", () => { if (busy) return; if (hist.length && !confirm("Xóa toàn bộ cuộc hỏi đáp trên máy này?")) return; hist = []; luu(); ve(); });
      addEventListener("popstate", ev => { if (rong()) return; const want = !!(ev.state && ev.state.tlplAi); if (want && panel.hidden) hien(false); else if (!want && !panel.hidden) an(); });
      panel.addEventListener("keydown", ev => { if (ev.key === "Escape") document.getElementById("ai-close").click(); });
      log.addEventListener("click", ev => {
        const a = ev.target.closest("a[data-code]");
        if (!a) return;
        ev.preventDefault();
        if (!rong()) an();                      /* điện thoại: ẩn để xem điều; bấm Trở lại là quay về cuộc hỏi đáp. Màn hình rộng: giữ khung */
        location.hash = a.getAttribute("href").slice(1);
      });

      /* ---------- hỏi ---------- */
      input.addEventListener("input", () => { input.style.height = "auto"; input.style.height = Math.min(140, input.scrollHeight) + "px"; });
      input.addEventListener("keydown", ev => { if (ev.key === "Enter" && !ev.shiftKey && !ev.isComposing) { ev.preventDefault(); form.requestSubmit(); } });
      form.addEventListener("submit", ev => {
        ev.preventDefault();
        if (anhCho.some(a => !a.d)) return;               /* ảnh còn đang nén */
        let q = input.value.trim();
        if (!q && anhCho.length) q = "Đọc nội dung trong ảnh đính kèm và cho biết quy định pháp lý liên quan, chỗ nào cần lưu ý.";
        if (q) hoi(q);
      });

      /* ---------- đính kèm ảnh (21/12/2026) ---------- */
      const MAX_ANH = 4, CANH = 1600, CANH_NHO = 160;
      const fileIn = document.getElementById("ai-file"), attBtn = document.getElementById("ai-att"), thumbs = document.getElementById("ai-thumbs");
      let anhCho = [];   /* {d: base64 JPEG gửi máy chủ, nho: dataURL ảnh nhỏ để hiện} */
      function xemAnh(u) { const o = el("div", null, "ai-xem"); const im = document.createElement("img"); im.src = u; o.append(im); o.addEventListener("click", () => o.remove()); document.body.append(o); }
      function napAnh(file, canh, chat) {
        return new Promise((ok, loi) => {
          const url = URL.createObjectURL(file), im = new Image();
          im.onload = () => {
            const k = Math.min(1, canh / Math.max(im.naturalWidth, im.naturalHeight));
            const c = document.createElement("canvas"); c.width = Math.max(1, Math.round(im.naturalWidth * k)); c.height = Math.max(1, Math.round(im.naturalHeight * k));
            const g = c.getContext("2d"); g.fillStyle = "#fff"; g.fillRect(0, 0, c.width, c.height); g.drawImage(im, 0, 0, c.width, c.height);
            URL.revokeObjectURL(url); ok(c.toDataURL("image/jpeg", chat));
          };
          im.onerror = () => { URL.revokeObjectURL(url); loi(new Error("khong_doc_duoc_anh")); };
          im.src = url;
        });
      }
      function veAnh() {
        thumbs.replaceChildren();
        thumbs.hidden = !anhCho.length;
        attBtn.innerHTML = "📎" + (anhCho.length ? '<span class="n">' + anhCho.length + "</span>" : "");
        anhCho.forEach((a, i) => {
          const t = el("div", null, "ai-th" + (a.d ? "" : " dang"));
          if (a.nho) { const im = document.createElement("img"); im.src = a.nho; im.alt = "Ảnh " + (i + 1); t.append(im); }
          const x = el("button", "✕"); x.type = "button"; x.title = "Bỏ ảnh này"; x.addEventListener("click", () => { anhCho.splice(i, 1); veAnh(); });
          t.append(x); thumbs.append(t);
        });
        if (anhCho.length) thumbs.append(el("span", anhCho.length + "/" + MAX_ANH + " ảnh — gõ câu hỏi rồi bấm Gửi (để trống thì AI đọc ảnh và nêu quy định liên quan)", "ai-th-t"));
      }
      async function themAnh(files) {
        const ds = [...files].filter(f => f && /^image\//.test(f.type));
        if (!ds.length) return;
        for (const f of ds) {
          if (anhCho.length >= MAX_ANH) { alert("Mỗi câu hỏi đính kèm tối đa " + MAX_ANH + " ảnh."); break; }
          const a = { d: "", nho: "" }; anhCho.push(a); veAnh();
          try {
            const [lon, nho] = await Promise.all([napAnh(f, CANH, .85), napAnh(f, CANH_NHO, .7)]);
            a.d = lon.slice(lon.indexOf(",") + 1); a.nho = nho;
          } catch (e) { anhCho = anhCho.filter(x => x !== a); alert("Không đọc được ảnh " + (f.name || "") + ". Anh/chị chọn ảnh JPG hoặc PNG."); }
          veAnh();
        }
        input.focus();
      }
      attBtn.addEventListener("click", () => fileIn.click());
      fileIn.addEventListener("change", () => { themAnh(fileIn.files); fileIn.value = ""; });
      input.addEventListener("paste", ev => { const f = [...(ev.clipboardData?.files || [])].filter(x => /^image\//.test(x.type)); if (f.length) { ev.preventDefault(); themAnh(f); } });
      form.addEventListener("dragover", ev => { if ([...ev.dataTransfer.types].includes("Files")) { ev.preventDefault(); form.classList.add("keo"); } });
      form.addEventListener("dragleave", () => form.classList.remove("keo"));
      form.addEventListener("drop", ev => { form.classList.remove("keo"); if (ev.dataTransfer.files.length) { ev.preventDefault(); themAnh(ev.dataTransfer.files); } });

      async function hoi(q) {
        if (busy) return;
        busy = true; send.disabled = true;
        input.value = ""; input.style.height = "";
        const anh = anhCho.filter(a => a.d); anhCho = []; veAnh();
        const truoc = hist.filter(m => m.role === "user").slice(-1)[0]?.content || "";
        let sel = { ma: [], hd: [] };
        const tiep = truoc && (q.length < 45 || /^(còn|vậy|thế|nếu|trường hợp|còn nếu|điều này|khoản này|văn bản này|ý trên|như trên|con|vay|neu)\b/i.test(q.trim()));
        try { sel = chon(tiep ? q + " " + truoc : q); } catch (e) { console.warn("ai_chon", e); }
        if (/(dieu|khoan|diem|van ban) nay/.test(fold(q)) && activeCode && owner(activeCode)) {
          const c = activeCode.split("/").slice(0, 2).join("/");
          if (units.has(c) && !sel.ma.includes(c)) sel.ma.unshift(c);
          sel.ma = sel.ma.slice(0, 16);
        }
        const turns = hist.filter((m, i) => m.content && m.done !== false && !m.loi && !(m.role === "user" && hist[i + 1]?.loi)).slice(-6).map(m => ({ role: m.role, content: m.content }));
        hist.push(anh.length ? { role: "user", content: q, anh: anh.map(a => a.nho) } : { role: "user", content: q });
        const m = { role: "assistant", content: "", ma: sel.ma, done: false };
        hist.push(m);
        ve();
        const nut = log.lastElementChild;
        const capNhat = () => { const n = bubble(m); cur.replaceWith(n); cur = n; return n; };
        let cur = nut, hen = 0;
        if (XEM_THU) {
          const ds = sel.ma.map(c => "- " + refName(c).replace(/^(.*?)(Điều|Phụ lục)/, "$1$2") + (units.get(c)?.tieu_de ? " — " + units.get(c).tieu_de : ""));
          const loi = "**Bản xem thử — chưa nối máy chủ AI.** Khi chạy thật, trợ lý đọc nguyên văn các điều dưới đây (trang tự chọn từ kho, đã tính văn bản hợp nhất, sửa đổi, hướng dẫn, hiệu lực) rồi soạn câu trả lời có dẫn điều khoản, ví dụ: khoản 4 Điều 78 Nghị định 214/2025/NĐ-CP.\n\nCác điều trang chọn cho câu hỏi này (" + sel.ma.length + "):\n" + ds.join("\n") + (sel.hd.length ? "\n\nKèm câu hỏi thường gặp đã kiểm: " + sel.hd.join(", ") : "");
          for (let i = 0; i < loi.length; i += 24) { m.content = loi.slice(0, i + 24); capNhat(); await new Promise(o => setTimeout(o, 12)); }
          m.done = true; m.loi = true; luu(); ve(); busy = false; send.disabled = false;
          return;
        }
        try {
          const r = await fetch(AI_URL + "/api/ask", { method: "POST", headers: { "content-type": "application/json" },
            body: JSON.stringify(Object.assign({ q, ma: sel.ma, hd: sel.hd, turns }, anh.length ? { anh: anh.map(a => a.d) } : {})) });
          if (!r.ok) {
            let j = {}; try { j = await r.json(); } catch (e) {}
            m.loi = true;
            m.content = j.error === "het_luot" ? (j.msg || "Đã hết lượt hỏi hôm nay.") : j.error === "chua_cai_khoa" ? "Máy chủ hỏi đáp chưa được cài khóa API. Báo người quản trị trang giúp."
              : j.error === "qua_dai" || r.status === 413 ? "Ảnh đính kèm quá lớn. Anh/chị bớt số ảnh hoặc chụp gọn lại rồi gửi lại."
              : j.error === "anh_sai" ? "Máy chủ không nhận được ảnh (định dạng lạ). Anh/chị chụp lại ảnh JPG/PNG rồi gửi lại."
              : j.error === "ai_tam_nghi" ? "Dịch vụ AI đang tạm nghỉ (mã " + (j.status || r.status) + "). Anh/chị thử lại sau ít phút."
              : "Máy chủ hỏi đáp báo lỗi (" + r.status + "). Anh/chị thử lại sau.";
          } else {
            const rd = r.body.getReader(), dec = new TextDecoder();
            for (;;) {
              const { done, value } = await rd.read();
              if (done) break;
              m.content += dec.decode(value, { stream: true });
              if (!hen) hen = requestAnimationFrame(() => { hen = 0; const dinh = log.scrollHeight - log.scrollTop - log.clientHeight < 80; capNhat(); if (dinh) log.scrollTop = log.scrollHeight; });
            }
          }
        } catch (e) {
          m.loi = !m.content;
          m.content = (m.content ? m.content + "\n\n" : "") + "Không kết nối được máy chủ hỏi đáp. Anh/chị kiểm tra mạng rồi hỏi lại.";
        }
        if (hen) cancelAnimationFrame(hen);
        m.done = true;
        if (!m.content.trim()) m.content = "Máy chủ không trả lời. Anh/chị hỏi lại giúp.";
        luu();
        ve();
        busy = false; send.disabled = false;
      }
      window.__tlplAiChon = chon;   /* để kiểm thử */
      /* nút chỉ hiện khi máy chủ sẵn sàng (đã cài khóa) — chưa dựng Worker thì trang vẫn như cũ */
      (async () => {
        if (XEM_THU) { fab.hidden = false; attBtn.hidden = false; document.getElementById("ai-title").textContent = "Hỏi đáp AI (xem thử)"; }
        else try {
          const ac = new AbortController(); setTimeout(() => ac.abort(), 8000);
          const j = await (await fetch(AI_URL + "/api/ping", { signal: ac.signal })).json();
          if (j && j.key) fab.hidden = false;
          if (j && j.anh) attBtn.hidden = false;   /* máy chủ đã nhận ảnh thì mới hiện nút 📎 */
        } catch (e) {}
        if (!fab.hidden) {
          let moLai = false; try { moLai = localStorage.getItem(KHOA_MO) === "1"; } catch (e) {}
          if ((history.state && history.state.tlplAi) || (rong() && moLai)) hien(false);   /* màn hình rộng: lần trước để mở thì mở lại */
        }
      })();
    })();
