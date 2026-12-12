{
  let finishBook2 = function(b) {
    b.wc = b.chapters.map((c) => c.paras.reduce((n, p) => n + p.split(/\s+/).length, 0));
    b.words = b.wc.reduce((a, n) => a + n, 0);
    b.cum = b.wc.reduce((a, w, i) => (a.push(a[i] + w), a), [0]);
    const sample2 = b.chapters.slice(0, 30).map((c) => c.paras.join(" ")).join(" ").toLowerCase();
    b.isNeuro = b.source === "sample" || (sample2.match(/wintermute/g) || []).length > 15 && (sample2.match(/armitage/g) || []).length > 15;
    b.exact = b.isNeuro && b.chapters.length === 24 && b.source !== "sample";
    b.id = b.id || "b" + hash(b.title + "|" + b.words);
    return b;
  }, loadScript2 = function(src) {
    return new Promise((res, rej) => {
      if ([...document.scripts].some((s2) => s2.src === src)) return res();
      const s = document.createElement("script");
      s.src = src;
      const tm = setTimeout(() => rej(new Error("Timed out loading " + src.split("/").slice(-2).join("/"))), 25e3);
      s.onload = () => {
        clearTimeout(tm);
        res();
      };
      s.onerror = () => {
        clearTimeout(tm);
        rej(new Error("Could not load " + src.split("/").slice(-2).join("/")));
      };
      document.head.appendChild(s);
    });
  }, repairLig2 = function(t) {
    return t.replace(/[A-Za-z#\/]*[#\/][A-Za-z]+|[A-Za-z]+/g, (w) => {
      const f = LIGFIX[w.toLowerCase()];
      if (!f) return w;
      const up = /^[#\/]?[A-Z]/.test(w) && !/^[a-z]/.test(w.replace(/^[#\/]/, ""));
      return up ? f[0].toUpperCase() + f.slice(1) : f;
    });
  }, chapterize2 = function(paras) {
    const marks = [];
    let expect = 1, part = "";
    for (let i = 0; i < paras.length; i++) {
      const t = paras[i].trim(), nxt = paras[i + 1] || "";
      if (/^(part\s+\w+|coda)$/i.test(t)) {
        let title = [], j = i + 1;
        while (j < paras.length && paras[j].length < 60 && !/^\d{1,3}$/.test(paras[j].trim())) {
          title.push(paras[j]);
          j++;
        }
        part = (t + (title.length ? " \xB7 " + title.join(" ") : "")).replace(/\s+/g, " ");
        marks.push({ i, part, skip: j - i, isPart: true });
        i = j - 1;
        continue;
      }
      const m = /^(?:chapter\s+)?(\d{1,3})$/i.exec(t) || /^chapter\s+([a-z-]+)$/i.exec(t);
      if (m && paras.slice(i + 1, i + 4).join(" ").length > 80 && !/^(?:chapter\s+)?\d{1,3}$|^(part\s+\w+|coda)$/i.test(nxt.trim())) {
        const v = +m[1];
        if (isNaN(v) || v === expect || v === expect + 1) {
          marks.push({ i, n: isNaN(v) ? marks.filter((x) => !x.isPart).length + 1 : v, part });
          part = "";
          expect = (isNaN(v) ? expect : v) + 1;
        }
      }
    }
    const chs = marks.filter((m) => !m.isPart);
    if (chs.length >= 3) {
      return chs.map((m, k) => {
        const end = k + 1 < chs.length ? chs[k + 1].i : paras.length;
        const body = paras.slice(m.i + 1, end).filter((p, j, a) => {
          const pm = marks.find((x) => x.isPart && x.i === m.i + 1 + j);
          return !pm;
        });
        const clean = [];
        for (let j = m.i + 1; j < end; j++) {
          const pm = marks.find((x) => x.isPart && x.i === j);
          if (pm) {
            j += pm.skip - 1;
            continue;
          }
          clean.push(paras[j]);
        }
        return { title: "Chapter " + m.n, part: m.part, paras: clean };
      });
    }
    const out = [];
    let cur = { title: "Section 1", part: "", paras: [] }, n = 0;
    paras.forEach((p) => {
      cur.paras.push(p);
      n += p.split(" ").length;
      if (n > 2600) {
        out.push(cur);
        cur = { title: "Section " + (out.length + 1), part: "", paras: [] };
        n = 0;
      }
    });
    if (cur.paras.length) out.push(cur);
    return out;
  }, openBook2 = function(book, keepPos) {
    stop2();
    S.book = book;
    LS.set("dc:last", book.id);
    S.st = Object.assign({ ch: 0, p: 0, w: 0, far: 1, met: [], vis: [], notes: [] }, LS.get("dc:st:" + book.id, {}));
    S.st.met = new Set(S.st.met);
    S.st.vis = S.st.vis || [];
    $("#chap").innerHTML = book.chapters.map((c, i) => {
      const sc = book.isNeuro && book.source !== "sample" ? storyCh(i, 0) : 0;
      const pt = sc && partOf(sc);
      return `<option value="${i}">${esc(chLabel(book, i))}${pt ? " \xB7 " + esc(pt.name) : c.part ? " \xB7 " + esc(c.part) : ""}</option>`;
    }).join("");
    counts2();
    renderChapter2(S.st.ch || 0, S.st.p || 0, S.st.w || 0, true);
    Cloud.adopt(true);
  }, cover2 = function() {
    const b = S.book;
    if (b.source === "sample") return `<section class="cover"><p class="kick">Neuromancer reading terminal</p><h1>Dead Channel</h1><p>${esc(SAMPLE.byline)}</p><div class="row"><button class="btn hot" type="button" data-act="open">Open your copy</button><button class="btn" type="button" data-act="sound">Turn on sound</button></div><div class="legend"><span><span class="lg-lore">Underlined</span>: tap for the codex</span><span><span class="lg-cue">Dotted</span>: the page reacts</span><span class="lg-note">1984 tags</span>: then and now</div><p style="font-size:13px;margin-top:14px">Sample scenes</p></section>`;
    return `<section class="cover"><p class="kick">${esc(b.author || "Your book")}</p><h1>${esc(b.title)}</h1><p>${b.chapters.length} chapters \xB7 ${b.words.toLocaleString()} words \xB7 ${b.isNeuro ? "codex, map and dossiers follow the story as you read" : "reader mode for a book without a codex"}.</p></section>`;
  }, tokenise2 = function(text, p, notesDone) {
    const toks = text.split(/(\s+)/);
    let out = "", wi = 0;
    const cues = [], lores = [], notes = [];
    for (let i = 0; i < toks.length; i++) {
      const tk = toks[i];
      if (!tk) continue;
      if (/^\s+$/.test(tk)) {
        out += tk;
        continue;
      }
      let matched = null, span = 1;
      for (let n = Math.min(LMAX, 4); n >= 1 && !matched; n--) {
        const parts = [];
        let j = i, ok = true;
        for (let k = 0; k < n; k++) {
          while (j < toks.length && /^\s*$/.test(toks[j])) j++;
          if (j >= toks.length) {
            ok = false;
            break;
          }
          parts.push(toks[j]);
          j++;
        }
        if (!ok) continue;
        const key = parts.map(lkey).join(" "), id = LIDX.get(key);
        if (id && !(n === 1 && CAP.has(key) && !/^[A-Z]/.test(parts[0].replace(/^[^A-Za-z\u00C0-\u024F]+/, "")))) {
          matched = id;
          span = n;
        }
      }
      const core = tk.toLowerCase().replace(/^[^a-z0-9]+|[^a-z0-9]+$/g, "").replace(/['’]s$/, "");
      const cue = cueOf(core), nk = NOTE_IDX.get(core);
      if (nk && notesDone && !notesDone.has(nk)) {
        notesDone.add(nk);
        notes.push(nk);
      }
      if (matched) {
        let seg = "", j = i, c = 0;
        while (c < span) {
          seg += toks[j];
          if (!/^\s+$/.test(toks[j])) c++;
          j++;
        }
        const cls = "w lore" + (cue ? " cue" : "");
        out += `<span class="${cls}" tabindex="0" role="button" data-l="${matched}" data-i="${wi}"${cue ? ` data-c="${cue}"` : ""}>${esc(seg)}</span>`;
        lores.push({ id: matched, wi });
        if (cue) cues.push({ cue, wi });
        wi += span;
        i = j - 1;
        continue;
      }
      if (cue) {
        out += `<span class="w cue" data-c="${cue}" data-i="${wi}">${esc(tk)}</span>`;
        cues.push({ cue, wi });
      } else out += esc(tk);
      wi++;
    }
    const tags = notes.map((n) => `<button class="note-tag" type="button" data-n="${n}" title="${esc(NOTE_BY[n].title)}">1984</button>`).join("");
    return { html: tags + out, cues, lores, notes, words: wi };
  }, computeScenes2 = function(ch) {
    const b = S.book, paras = b.chapters[ch].paras;
    let def = b.source === "sample" ? b.chapters[ch].scene : b.isNeuro ? CH_SCENE[storyCh(ch, 0) - 1] : "sprawl";
    let state = def, meat = def === "matrix" ? "straylight" : def, stim = false, stimLeft = 0, quiet = 0, pend = null;
    const sc = [], st = [];
    for (const t of paras) {
      const low = t.toLowerCase(), score = {};
      for (const k in SCENE_WORDS) {
        score[k] = (low.match(SCENE_WORDS[k]) || []).length;
      }
      if (JACK_OUT.test(t)) {
        state = meat;
        stim = false;
        quiet = 0;
      } else if (STIM_IN.test(t)) {
        stim = true;
        stimLeft = 10;
        if (state === "matrix") state = meat;
      } else if (JACK_IN.test(t) || score.matrix >= 3) {
        state = "matrix";
        stim = false;
        quiet = 0;
      } else {
        score[def] = (score[def] || 0) + 1;
        let best = null, bv = 1;
        for (const k in score) if (k !== "matrix" && score[k] > bv) {
          best = k;
          bv = score[k];
        }
        const strong = best && (bv >= 3 || bv >= 2 && pend === best);
        pend = best;
        if (strong && best !== meat && (state !== "matrix" || score.matrix === 0)) {
          state = best;
          meat = best;
        } else if (strong && state !== "matrix") {
          state = best;
        }
        if (state === "matrix") {
          quiet = score.matrix ? 0 : quiet + 1;
          if (quiet >= 6) {
            state = meat;
            quiet = 0;
          }
        }
      }
      if (stim && --stimLeft <= 0) stim = false;
      sc.push(state);
      st.push(stim);
    }
    return { sc, st };
  }, renderChapter2 = function(ch, p = 0, w = 0, first) {
    const b = S.book;
    ch = Math.max(0, Math.min(b.chapters.length - 1, ch));
    S.ch = ch;
    $("#chap").value = ch;
    const c = b.chapters[ch], notesDone = /* @__PURE__ */ new Set(), marks = LS.get("dc:bm:" + b.id, []);
    const sChap = storyCh(ch, 0), pt = b.isNeuro && b.source !== "sample" ? partOf(sChap) : null;
    let html = ch === 0 ? cover2() : "";
    html += `<section class="chap"><p class="part">${esc(pt ? pt.name : c.part || (b.source === "sample" ? "Sample scene" : b.title))}</p><h2>${esc(b.source === "sample" ? c.title : b.isNeuro ? "Chapter " + (b.exact ? ch + 1 : chLabel(b, ch).replace("Ch. ", "")) : c.title)}</h2><p class="meta">${b.wc[ch].toLocaleString()} words \xB7 about ${Math.max(1, Math.round(b.wc[ch] / S.set.wpm))} min at ${S.set.wpm} wpm</p>`;
    S.cueSpans = [];
    S.loreSpans = [];
    S.words = [];
    S.fired = [];
    c.paras.forEach((t, i) => {
      const r = tokenise2(t, i, notesDone);
      S.cueSpans.push(r.cues);
      S.loreSpans.push(r.lores);
      S.words.push(Math.max(1, r.words));
      S.fired.push(/* @__PURE__ */ new Set());
      const scene = /^(\*\s*){3}$|^#$|^[-~*•· ]{3,}$/.test(t.trim());
      html += scene ? `<div class="sep" data-p="${i}">\xB7 \xB7 \xB7</div>` : `<p class="t" data-p="${i}">${marks.some((m) => m.ch === ch && m.p === i) ? '<i class="bm-flag" aria-hidden="true"></i>' : ""}${r.html}</p>`;
    });
    html += `<div class="chap-end">${ch < b.chapters.length - 1 ? `<button class="btn hot" type="button" data-act="next">Next: ${esc(chLabel(b, ch + 1))}</button>` : `<span>End of the book.</span>`}${ch > 0 ? `<button class="btn" type="button" data-act="prev">Previous chapter</button>` : ""}</div></section>`;
    $("#col").innerHTML = html;
    const sm = computeScenes2(ch);
    S.scene = sm.sc;
    S.stim = sm.st;
    S.paras = $$("#col [data-p]");
    S.active = -1;
    S.phrases = [];
    measure2();
    requestAnimationFrame(() => {
      scrollToPara2(p, w, true);
      tick2(true);
      if (S.set.mode === "burst") enterBurst2();
    });
    if (!first) save2();
  }, measure2 = function() {
    S.tops = S.paras.map((e) => e.getBoundingClientRect().top + scrollY);
    S.hs = S.paras.map((e) => e.offsetHeight || 1);
  }, scrollToPara2 = function(p, w = 0, instant) {
    if (!S.paras.length) return;
    p = Math.max(0, Math.min(S.paras.length - 1, p));
    const y = p === 0 && w === 0 && S.ch === 0 ? 0 : S.tops[p] + S.hs[p] * (w / S.words[p]) - innerHeight * 0.4 + 4;
    scrollTo({ top: Math.max(0, y), behavior: instant ? "instant" : "smooth" });
  }, where2 = function() {
    const y = scrollY + innerHeight * 0.4;
    let lo = 0, hi = S.tops.length - 1, p = -1;
    while (lo <= hi) {
      const m = lo + hi >> 1;
      if (S.tops[m] <= y) {
        p = m;
        lo = m + 1;
      } else hi = m - 1;
    }
    if (p < 0) return { p: -1, w: 0 };
    const f = Math.max(0, Math.min(1, (y - S.tops[p]) / S.hs[p]));
    return { p, w: f * S.words[p], f };
  }, react2 = function(el, cue) {
    const fx = CUE_FX[cue] || { w: "n" };
    if (el && S.set.fx) {
      el.classList.remove("lit-n", "lit-g", "lit-r");
      void el.offsetWidth;
      el.classList.add("lit-" + fx.w);
    }
    if (S.set.cues && S.sound) Audio.play(cue);
    const now = performance.now();
    if (S.set.fx && fx.bg && now - lastFx > 700) {
      lastFx = now;
      Backdrop.fx(fx.bg);
    }
  }, tick2 = function(force) {
    if (S.set.mode === "burst" || !S.paras.length) return;
    const { p, w, f } = where2();
    const pi = Math.max(0, p);
    if (p !== S.active || force) {
      const jump = Math.abs(p - S.active) > 2;
      for (let i = 0; i < pi; i++) if (S.fired[i]) S.cueSpans[i].forEach((c) => S.fired[i].add(c.wi));
      S.active = p;
      setScene2(pi);
      markProgress2(pi, f || 0);
      if (jump) S.loreSpans.slice(0, pi).forEach((ls) => ls.forEach((l) => meet2(l.id)));
    }
    if (p < 0) return;
    for (const c of S.cueSpans[p]) if (c.wi <= w && !S.fired[p].has(c.wi)) {
      S.fired[p].add(c.wi);
      react2(S.paras[p].querySelector(`[data-c][data-i="${c.wi}"]`), c.cue);
    }
    for (const l of S.loreSpans[p]) if (l.wi <= w) meet2(l.id);
    $("#prog").style.width = (bookFrac(p, f || 0) * 100).toFixed(2) + "%";
  }, meet2 = function(id) {
    if (S.st.met.has(id)) return;
    S.st.met.add(id);
    counts2();
  }, counts2 = function() {
    const n = S.book ? LORE.filter((e) => isMet(e)).length : 0;
    $("#n-codex").textContent = n;
    $("#n-marks").textContent = S.book ? LS.get("dc:bm:" + S.book.id, []).length : 0;
  }, markProgress2 = function(p, f) {
    const b = S.book;
    const sc = storyCh(S.ch, (S.words.slice(0, p).reduce((a, n) => a + n, 0) + f * S.words[p]) / (b.wc[S.ch] || 1));
    if (sc > S.st.far && sc !== 99) {
      S.st.far = sc;
      counts2();
    }
    S.st.p = p;
    S.st.ch = S.ch;
    S.st.w = Math.round(f * S.words[p]);
    S.st.u = Date.now();
    clearTimeout(saveT);
    saveT = setTimeout(save2, 700);
  }, save2 = function() {
    if (!S.book) return;
    LS.set("dc:st:" + S.book.id, Object.assign({}, S.st, { met: [...S.st.met] }));
    Cloud.push();
  }, setScene2 = function(p) {
    let sc = S.scene[p] || "title", stim = !!S.stim[p];
    if (sc === "matrix" && !S.set.jack) sc = S.book.isNeuro ? CH_SCENE[storyCh(S.ch, 0) - 1] === "matrix" ? "straylight" : CH_SCENE[storyCh(S.ch, 0) - 1] : "sprawl";
    if (S.book.source === "sample" && S.ch === 0 && p < 0) sc = "title";
    const def = SCENES[sc] || { label: "Dead Channel", mode: "Idle", accent: "#29e3ff", accent2: "#ff3d8b" };
    if (sc !== S.curScene) {
      const was = S.curScene;
      S.curScene = sc;
      Backdrop.set(sc);
      document.body.dataset.scene = sc;
      document.documentElement.style.setProperty("--acc", def.accent);
      document.documentElement.style.setProperty("--acc2", def.accent2);
      if (sc === "matrix" && !S.jacked) {
        S.jacked = true;
        document.body.classList.add("jacked");
        const j = $("#jackfx");
        j.classList.remove("go");
        void j.offsetWidth;
        if (S.set.fx) j.classList.add("go");
        if (S.sound) Audio.jackIn();
      } else if (sc !== "matrix" && S.jacked) {
        S.jacked = false;
        document.body.classList.remove("jacked");
        if (S.set.fx) Backdrop.fx("static");
        if (S.sound) Audio.jackOut();
      }
      if (S.sound) Audio.setScene(sc);
      if (SCENES[sc] && !S.st.vis.includes(sc)) S.st.vis.push(sc);
    }
    if (stim !== S.stimOn) {
      S.stimOn = stim;
      document.body.classList.toggle("stim-on", stim && S.set.fx);
      if (S.sound) Audio.setStim(stim);
    }
    $("#loc-name").textContent = def.label;
    const b = S.book, sch = storyCh(S.ch, 0), pt = b.isNeuro && b.source !== "sample" ? partOf(sch) : null;
    $("#loc-sub").textContent = `\xB7 ${b.source === "sample" ? "Sample " + (S.ch + 1) + " of " + b.chapters.length : chLabel(b, S.ch) + " of " + b.chapters.length}${pt ? " \xB7 " + pt.name : ""}`;
    $("#loc-mode").textContent = stim ? b.isNeuro ? "Simstim \xB7 Molly" : "Simstim" : def.mode;
  }, loop2 = function(ts) {
    if (!S.playing || S.set.mode !== "scroll") return;
    const dt = lastT ? Math.min(0.1, (ts - lastT) / 1e3) : 0;
    lastT = ts;
    const { p } = where2();
    const i = Math.max(0, p);
    const pxw = (S.hs[i] || 30) / (S.words[i] || 10);
    acc += dt * (S.set.wpm / 60) * pxw;
    const step2 = Math.floor(acc);
    if (step2 >= 1) {
      acc -= step2;
      scrollBy(0, step2);
    }
    if (innerHeight + scrollY >= document.documentElement.scrollHeight - 2) {
      if (S.ch < S.book.chapters.length - 1) {
        stop2();
        setTimeout(() => {
          renderChapter2(S.ch + 1);
          play2();
        }, 1600);
      } else stop2();
      return;
    }
    raf = requestAnimationFrame(loop2);
  }, play2 = function() {
    S.playing = true;
    if (innerWidth <= 700 && document.body.classList.contains("ui")) setTimeout(() => setUI(false), 900);
    $("#play-ico").innerHTML = ICO_PAUSE;
    $("#play").setAttribute("aria-label", "Pause");
    if (S.set.mode === "scroll") {
      lastT = 0;
      acc = 0;
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(loop2);
    } else burstNext2(true);
  }, stop2 = function() {
    S.playing = false;
    $("#play-ico").innerHTML = ICO_PLAY;
    $("#play").setAttribute("aria-label", "Play");
    cancelAnimationFrame(raf);
    clearTimeout(burstT);
  }, buildPhrases2 = function() {
    S.phrases = [];
    S.book.chapters[S.ch].paras.forEach((t, p) => {
      const ws = t.split(/\s+/);
      let cur = [], start = 0;
      ws.forEach((w, i) => {
        cur.push(w);
        if (cur.length >= 10 || /[.!?;:,—)]["”’]?$/.test(w) && cur.length >= 4 || /[.!?]["”’]?$/.test(w) || i === ws.length - 1) {
          S.phrases.push({ p, w: start, text: cur.join(" ") });
          start = i + 1;
          cur = [];
        }
      });
    });
  }, enterBurst2 = function() {
    if (!S.phrases.length) buildPhrases2();
    const { p, w } = S.active >= 0 ? { p: S.st.p, w: S.st.w } : { p: 0, w: 0 };
    let k = S.phrases.findIndex((x) => x.p > p || x.p === p && x.w + x.text.split(" ").length > w);
    showPhrase2(k < 0 ? 0 : k);
  }, showPhrase2 = function(k) {
    if (!S.phrases.length) buildPhrases2();
    k = Math.max(0, Math.min(S.phrases.length - 1, k));
    S.pi = k;
    const ph = S.phrases[k];
    const r = tokenise2(ph.text, ph.p, null);
    const el = $("#ph");
    el.innerHTML = r.html;
    el.style.animation = "none";
    void el.offsetWidth;
    el.style.animation = "";
    $("#ph-ctx").textContent = `${S.book.source === "sample" ? S.book.chapters[S.ch].title : chLabel(S.book, S.ch)} \xB7 ${k + 1} / ${S.phrases.length}`;
    if (ph.p !== S.active) {
      S.active = ph.p;
      setScene2(ph.p);
    }
    markProgress2(ph.p, ph.w / S.words[ph.p]);
    $("#prog").style.width = (bookFrac(ph.p, ph.w / S.words[ph.p]) * 100).toFixed(2) + "%";
    const per = 6e4 / S.set.wpm;
    r.cues.forEach((c) => setTimeout(() => react2(el.querySelector(`[data-c][data-i="${c.wi}"]`), c.cue), c.wi * per * 0.8));
    r.lores.forEach((l) => meet2(l.id));
    return r.words;
  }, burstNext2 = function(fromPlay) {
    clearTimeout(burstT);
    if (!fromPlay) showPhrase2(S.pi + 1);
    const ph = S.phrases[S.pi];
    if (!ph) return;
    if (!S.playing) return;
    const n = ph.text.split(" ").length, dur = n * 6e4 / S.set.wpm + (/[.!?]["”’]?$/.test(ph.text) ? 380 : 140);
    burstT = setTimeout(() => {
      if (S.pi >= S.phrases.length - 1) {
        if (S.ch < S.book.chapters.length - 1) {
          renderChapter2(S.ch + 1);
          S.phrases = [];
          buildPhrases2();
          showPhrase2(0);
          burstNext2(true);
        } else stop2();
      } else burstNext2();
    }, dur);
  }, setMode2 = function(m) {
    S.set.mode = m;
    saveSet();
    document.body.dataset.mode = m;
    $$(".seg button").forEach((b) => b.setAttribute("aria-pressed", b.dataset.mode === m));
    const was = S.playing;
    stop2();
    if (m === "burst") enterBurst2();
    else {
      const ph = S.phrases[S.pi];
      measure2();
      if (ph) scrollToPara2(ph.p, ph.w, true);
      setTimeout(() => tick2(true), 60);
    }
    if (was) play2();
  }, factsHTML2 = function(e) {
    const far = S.st.far, f = e.facts || [];
    const open = f.filter((x) => x[0] <= far), shut = f.filter((x) => x[0] > far);
    return (open.length || S.set.spoil && shut.length ? `<ul class="facts">${open.map((x) => `<li>${esc(x[1])}</li>`).join("")}${S.set.spoil ? shut.map((x) => `<li class="lk">Spoiler: ${esc(x[1])}</li>`).join("") : ""}</ul>` : "") + (!S.set.spoil && shut.length ? `<p style="color:var(--dim);font-size:13px">${shut.length} more ${shut.length > 1 ? "lines unlock" : "line unlocks"} as you read.</p>` : "");
  }, openCard2 = function(id, anchor) {
    const e = LORE_BY[id];
    if (!e) return;
    meet2(id);
    const c = $("#card");
    const rel = (e.rel || []).map((r) => LORE_BY[r]).filter((r) => r && (isMet(r) || S.set.spoil));
    $("#card-b").innerHTML = `<p class="k">${esc(e.kind)} \xB7 ${esc(e.tag)}</p><h4>${esc(e.name)}</h4>${e.gear ? `<p class="gear">${esc(e.gear)}</p>` : ""}<p>${esc(e.text)}</p>${factsHTML2(e)}<div class="rel">${WEB_NODES[id] ? `<button type="button" data-dos="${id}" style="border-color:var(--acc);color:var(--acc)">Open dossier</button>` : ""}${rel.map((r) => `<button type="button" data-l="${r.id}">${esc(r.name)}</button>`).join("")}</div>`;
    c.hidden = false;
    const cw = c.offsetWidth, ch = c.offsetHeight;
    if (anchor && anchor.getBoundingClientRect) {
      const r = anchor.getBoundingClientRect();
      let top = r.bottom + 10;
      if (top + ch > innerHeight - 100) top = Math.max(70, r.top - ch - 10);
      c.style.top = top + "px";
      c.style.left = Math.max(12, Math.min(innerWidth - cw - 12, r.left + r.width / 2 - cw / 2)) + "px";
    } else {
      c.style.top = "84px";
      c.style.left = Math.max(12, $("#side").hidden ? innerWidth / 2 - cw / 2 : innerWidth - $("#side").offsetWidth - cw - 16) + "px";
    }
    $("#card-x").focus({ preventScroll: true });
  }, openNote2 = function(id) {
    const n = NOTE_BY[id];
    if (!n) return;
    S.st.notes.includes(id) || S.st.notes.push(id);
    save2();
    const c = $("#card");
    $("#card-b").innerHTML = `<p class="k">1984 \u2192 now</p><h4>${esc(n.title)}</h4><div class="note-c"><h4>In the book</h4><p>${esc(n.then)}</p><h4>Today</h4><p>${esc(n.now)}</p></div>`;
    c.hidden = false;
    c.style.top = "84px";
    c.style.left = Math.max(12, innerWidth / 2 - c.offsetWidth / 2) + "px";
  }, side2 = function(kind, title, html) {
    sideKind = kind;
    $("#side-t").textContent = title;
    $("#side-b").innerHTML = html;
    $("#side").hidden = false;
    $$(".tools .btn").forEach((b) => b.classList.toggle("hot", b.id === "b-" + kind));
  }, closeSide2 = function() {
    $("#side").hidden = true;
    sideKind = "";
    $$(".tools .btn").forEach((b) => b.classList.remove("hot"));
  }, showOpen2 = function(parsing) {
    const lib = LS.get("dc:lib", []);
    side2("open", "Library", `<label class="lib" for="file"><b>${parsing ? "Reading your book\u2026" : "Open a book"}</b><span>${parsing ? "Pulling text, repairing broken ligatures, finding chapters." : "PDF, EPUB or TXT. Drop it anywhere on the page."}</span>${parsing ? '<div class="bar2"><i id="parse-bar"></i></div><span id="parse-step" style="display:block;margin-top:8px;font-size:13px">Starting\u2026</span>' : ""}</label>
 <p class="sub">The file is read in this browser and kept here for next time. Nothing is uploaded; only your place, bookmarks and notes sync${Cloud.ready ? " to your Claude account" : " when you are signed in to Claude"}.</p>
 ${lib.map((x) => `<div class="bm"><button class="it" type="button" data-book="${esc(x.id)}"><span class="nm">${esc(x.title)}<small>${x.ch} ch</small></span><span class="tx">${esc(x.author || "")} \xB7 ${Number(x.words).toLocaleString()} words</span></button><button class="ib" type="button" data-rm="${esc(x.id)}" aria-label="Remove ${esc(x.title)}"><svg viewBox="0 0 12 12"><path d="M2 2l8 8M10 2l-8 8" stroke="currentColor" stroke-width="1.6"/></svg></button></div>`).join("")}
 <div class="bm"><button class="it" type="button" data-book="sample"><span class="nm">Sample scenes<small>4 scenes</small></span><span class="tx">Original scenes written for this reader</span></button></div>
 ${Drive.section(lib)}`);
    if (Drive.ok && !parsing) Drive.list("");
  }, showCodex2 = function() {
    const kinds = [["all", "All"], ["Person", "People"], ["Place", "Places"], ["Group", "Groups"], ["Tech", "Tech"], ["Street", "Street"]];
    side2("codex", "Codex", `<p class="sub">${S.book.isNeuro ? "Names and terms collect here as you read past them. File lines unlock with the story." : "This codex is written for Neuromancer; it will match names it knows."}</p>
  <label for="cx-q" class="vh">Search the codex</label><input class="inp" id="cx-q" type="search" placeholder="Search names and terms" value="${esc(cxQ)}">
  <div class="chips" role="group" aria-label="Filter">${kinds.map(([k, l]) => `<button type="button" data-k="${k}" aria-pressed="${k === cxFilter}">${l}</button>`).join("")}</div><div id="cx-list"></div>`);
    codexList2();
  }, codexList2 = function() {
    const q = cxQ.trim().toLowerCase();
    let list = LORE.filter((e) => (cxFilter === "all" || e.kind === cxFilter) && (!q || (e.name + " " + e.aliases.join(" ") + " " + e.tag).toLowerCase().includes(q)));
    const met = list.filter(isMet), un = list.filter((e) => !isMet(e));
    const item = (e) => `<button class="it${isMet(e) ? "" : " locked"}" type="button" data-l="${e.id}"><span class="nm">${esc(e.name)}<small>${esc(e.kind)} \xB7 ${esc(e.tag)}</small></span><span class="tx">${esc(e.text)}</span></button>`;
    $("#cx-list").innerHTML = (met.length ? met.map(item).join("") : '<p class="empty">Nothing met yet. Read on, or tap an underlined word.</p>') + (un.length ? S.set.spoil ? `<p class="sub" style="margin-top:16px">Not met yet</p>` + un.map(item).join("") : `<p class="empty">${un.length} more ${un.length > 1 ? "entries" : "entry"} not met yet.</p>` : "");
  }, showMarks2 = function() {
    const bms = LS.get("dc:bm:" + S.book.id, []);
    side2("marks", "Bookmarks", `<p class="sub">Press B or the bookmark button to save the spot under the reading line. ${Cloud.ready ? "Bookmarks and notes sync to your Claude account." : "Bookmarks stay in this browser."}</p>${bms.length ? bms.map((m) => `<div class="bm"><div style="flex:1"><button class="it" type="button" data-jump="${m.t}"><span class="nm">${esc(m.label)}<small>${new Date(m.t).toLocaleDateString()}</small></span><span class="tx">${esc(snipOf(m))}</span></button><label class="vh" for="bn-${m.t}">Note</label><textarea id="bn-${m.t}" data-note="${m.t}" placeholder="Add a note">${esc(m.note || "")}</textarea></div><button class="ib" type="button" data-del="${m.t}" aria-label="Delete bookmark"><svg viewBox="0 0 12 12"><path d="M2 2l8 8M10 2l-8 8" stroke="currentColor" stroke-width="1.6"/></svg></button></div>`).join("") : '<p class="empty">No bookmarks yet.</p>'}`);
  }, addMark2 = function() {
    if (!S.book) return;
    const b = S.book, p = Math.max(0, S.set.mode === "burst" ? (S.phrases[S.pi] || {}).p || 0 : where2().p), w = S.set.mode === "burst" ? (S.phrases[S.pi] || {}).w || 0 : Math.round(where2().w || 0);
    const bms = LS.get("dc:bm:" + b.id, []);
    const txt = b.chapters[S.ch].paras[p] || "";
    bms.unshift({ t: Date.now(), ch: S.ch, p, w, label: `${b.source === "sample" ? b.chapters[S.ch].title : chLabel(b, S.ch)} \xB7 ${SCENES[S.curScene] ? SCENES[S.curScene].label : ""}`, note: "" });
    LS.set("dc:bm:" + b.id, bms);
    Cloud.push();
    counts2();
    const el = S.paras[p];
    if (el && el.tagName === "P" && !el.querySelector(".bm-flag")) el.insertAdjacentHTML("afterbegin", '<i class="bm-flag" aria-hidden="true"></i>');
    toast("Bookmarked");
    if (sideKind === "marks") showMarks2();
  }, showNotes2 = function() {
    side2("notes", "1984 \u2192 now", `<p class="sub">What Gibson imagined in 1984 next to how it turned out. Tags marked 1984 appear beside the text where a topic first comes up in a chapter.</p>${NOTES.map((n) => `<button class="it" type="button" data-n="${n.id}"><span class="nm">${esc(n.title)}<small>${S.st.notes.includes(n.id) ? "read" : ""}</small></span><span class="tx">${esc(n.then)}</span></button>`).join("")}`);
  }, showSettings2 = function() {
    const T = (k, l) => `<label class="tg"><input type="checkbox" data-set="${k}"${S.set[k] ? " checked" : ""}> ${l}</label>`;
    side2("set", "Settings", `${T("jack", "Jack-in mode: switch to cyberspace when Case jacks in")}${T("fx", "Visual reactions: glitches, flashes, simstim tint")}${T("cues", "Word sounds (with sound on)")}${T("lore", "Underline codex words")}${T("cueline", "Underline words that react")}${T("spoil", "Show spoilers in codex and dossiers")}
 <label class="rng" style="margin:14px 0" for="tsize">Text size <input id="tsize" type="range" min="0.85" max="1.3" step="0.05" value="${S.set.size}"></label>
 <p class="sub" style="margin-top:20px">Keys: Space play or pause \xB7 \u2190 \u2192 phrase in Burst \xB7 B bookmark \xB7 C codex \xB7 D dossiers \xB7 M map \xB7 Esc close</p>
 <button class="btn" type="button" data-act="reset">Forget my progress in this book</button>`);
  }, applySet2 = function() {
    document.body.classList.toggle("nolore", !S.set.lore);
    document.body.classList.toggle("nocue", !S.set.cueline);
    document.documentElement.style.fontSize = 16 * S.set.size + "px";
    if (!S.set.fx) document.body.classList.remove("stim-on");
  }, openOv2 = function(kind) {
    ovKind = kind;
    closeCard();
    closeSide2();
    $("#ov").hidden = false;
    if (kind === "crew") drawCrew2();
    else drawMap2();
    $("#ov-x").focus({ preventScroll: true });
  }, closeOv2 = function() {
    $("#ov").hidden = true;
    ovKind = "";
  }, drawCrew2 = function() {
    $("#ov-t").textContent = "Dossiers";
    $("#ov-s").textContent = S.set.spoil ? "Showing everything, spoilers included." : "People and ties appear as you reach them in the story. Tap a name for the file.";
    $("#ov-tools").innerHTML = `<button type="button" data-spoil aria-pressed="${S.set.spoil}">Spoilers</button>`;
    const vis = (id) => S.set.spoil || isMet(LORE_BY[id]);
    const edges = WEB_EDGES.filter(([a, b, , ch]) => vis(a) && vis(b) && (S.set.spoil || ch <= S.st.far));
    const nodes = Object.keys(WEB_NODES).filter(vis);
    let svg = `<defs><filter id="gl"><feGaussianBlur stdDeviation="3"/></filter></defs>`;
    edges.forEach(([a, b, l]) => {
      const [x12, y12] = WEB_NODES[a], [x2, y2] = WEB_NODES[b];
      const on = a === dosSel || b === dosSel;
      svg += `<line x1="${x12}" y1="${y12}" x2="${x2}" y2="${y2}" stroke="${on ? "var(--acc)" : "rgba(231,234,238,.22)"}" stroke-width="${on ? 2 : 1.2}"/><text x="${(x12 + x2) / 2}" y="${(y12 + y2) / 2 - 4}" text-anchor="middle" font-size="13" fill="${on ? "#fff" : "rgba(231,234,238,.55)"}" stroke="#06070a" stroke-width="4" paint-order="stroke">${esc(l)}</text>`;
    });
    nodes.forEach((id) => {
      const [x, y] = WEB_NODES[id], e = LORE_BY[id], c = KCOL(id), lbl = e.name.length > 16 ? e.name.split(" ").slice(-1)[0] : e.name, ini = lbl.replace(/^(Lady|The)\s+/, "").slice(0, 2).toUpperCase();
      svg += `<g class="node${id === dosSel ? " on" : ""}" data-node="${id}" tabindex="0" role="button" aria-label="${esc(e.name)}"><circle cx="${x}" cy="${y}" r="${id === "case" ? 26 : 21}" fill="#0b0d12" stroke="${c}" stroke-width="2"/><circle cx="${x}" cy="${y}" r="${id === "case" ? 26 : 21}" fill="${c}" opacity=".15" filter="url(#gl)"/><text x="${x}" y="${y + 5}" text-anchor="middle" font-size="15" font-weight="600" fill="${c}">${esc(ini)}</text><text x="${x}" y="${y + (id === "case" ? 46 : 40)}" text-anchor="middle" font-size="14" fill="#e7eaee" stroke="#06070a" stroke-width="4" paint-order="stroke">${esc(lbl)}</text></g>`;
    });
    const xs = nodes.map((id) => WEB_NODES[id][0]), ys = nodes.map((id) => WEB_NODES[id][1]);
    let x0 = Math.min(...xs) - 90, x1 = Math.max(...xs) + 90, y0 = Math.min(...ys) - 60, y1 = Math.max(...ys) + 70;
    if (x1 - x0 < 560) {
      const m = (x0 + x1) / 2;
      x0 = m - 280;
      x1 = m + 280;
    }
    if (y1 - y0 < 380) {
      const m = (y0 + y1) / 2;
      y0 = m - 190;
      y1 = m + 190;
    }
    const svgEl = $("#ov-svg");
    svgEl.setAttribute("viewBox", `${x0} ${y0} ${x1 - x0} ${y1 - y0}`);
    svgEl.setAttribute("preserveAspectRatio", "xMidYMid meet");
    svgEl.innerHTML = svg;
    dossier2(vis(dosSel) ? dosSel : "case");
  }, dossier2 = function(id) {
    dosSel = id;
    const e = LORE_BY[id];
    const far = S.st.far, f = e.facts || [];
    const ties = WEB_EDGES.filter(([a, b, , ch]) => (a === id || b === id) && (S.set.spoil || ch <= far && isMet(LORE_BY[a === id ? b : a])));
    $("#ov-side").innerHTML = `<p class="k">File \xB7 ${esc(e.tag)}</p><h4>${esc(e.name)}</h4><dl><dt>First seen</dt><dd>${S.book.isNeuro && S.book.source !== "sample" ? "Chapter " + e.first : "Early"}</dd>${e.gear ? `<dt>Kit</dt><dd>${esc(e.gear)}</dd>` : ""}<dt>Ties</dt><dd>${ties.length || "None yet"}</dd></dl><p>${esc(e.text)}</p>
 <ol>${f.map(([ch, t]) => ch <= far ? `<li><span class="c">Ch. ${ch}</span>${esc(t)}</li>` : S.set.spoil ? `<li class="lk"><span class="c">Ch. ${ch} \xB7 spoiler</span>${esc(t)}</li>` : `<li class="lk"><span class="c">Classified</span>Unlocks later in the book.</li>`).join("") || '<li class="lk">No file lines yet.</li>'}</ol>
 <div class="rel" style="display:flex;gap:6px;flex-wrap:wrap">${ties.map(([a, b, l]) => {
      const o = a === id ? b : a;
      return `<button class="btn" type="button" data-node="${o}" style="min-height:34px;font-size:13px">${esc(LORE_BY[o].name.split(" ").slice(-1)[0])} \xB7 ${esc(l)}</button>`;
    }).join("")}</div>`;
    $$("#ov-svg .node").forEach((n) => n.classList.toggle("on", n.dataset.node === id));
  }, drawMap2 = function() {
    $("#ov-t").textContent = "Map";
    $("#ov-s").textContent = "Where the story has taken you so far. The orbit band sits above the Earth, and two places are on no map at all.";
    $("#ov-tools").innerHTML = "";
    const X = (lon) => 30 + (lon + 180) / 360 * 940, Y = (lat) => 190 + (78 - lat) / (78 + 58) * 350;
    const pos = (k) => PLACES[k].xy || [X(PLACES[k].ll[0]), Y(PLACES[k].ll[1])];
    const vis = S.st.vis.filter((v) => PLACES[v]), cur = S.curScene;
    let svg = `<rect x="20" y="10" width="960" height="150" rx="6" fill="rgba(41,227,255,.04)" stroke="rgba(231,234,238,.12)"/><text x="34" y="34" font-size="14" fill="rgba(231,234,238,.6)">High orbit</text>
  <path d="M60 150 Q 500 -10 800 120" fill="none" stroke="rgba(231,234,238,.25)" stroke-dasharray="3 6"/><rect x="580" y="84" width="150" height="16" rx="8" fill="#9fd8d0" opacity=".85"/><circle cx="742" cy="70" r="10" fill="#7a2030" stroke="#ff4a5c"/><path d="M730 92 L742 80" stroke="#c9a46a"/>
  ${[0, 1, 2, 3, 4, 5].map((i) => `<rect x="${505 + i % 3 * 12}" y="${52 + (i / 3 | 0) * 12}" width="9" height="9" fill="#a88a4a"/>`).join("")}
  <line x1="815" y1="20" x2="815" y2="150" stroke="rgba(231,234,238,.12)"/><text x="828" y="34" font-size="14" fill="rgba(231,234,238,.6)">On no map</text>
  <rect x="838" y="44" width="44" height="22" fill="none" stroke="#3dffa2"/><path d="M838 55h44M860 44v22" stroke="#3dffa2" opacity=".5"/><rect x="910" y="102" width="44" height="18" fill="#8b857a"/>`;
    for (let lat = -60; lat <= 75; lat += 15) svg += `<line x1="30" x2="970" y1="${Y(lat)}" y2="${Y(lat)}" stroke="rgba(231,234,238,.06)"/>`;
    for (let lon = -180; lon <= 180; lon += 30) svg += `<line y1="${Y(78)}" y2="${Y(-58)}" x1="${X(lon)}" x2="${X(lon)}" stroke="rgba(231,234,238,.06)"/>`;
    LAND.forEach((poly) => svg += `<polygon points="${poly.map(([lo, la]) => X(lo).toFixed(1) + "," + Y(la).toFixed(1)).join(" ")}" fill="rgba(231,234,238,.08)" stroke="rgba(231,234,238,.28)" stroke-width="1"/>`);
    svg += `<line x1="${X(-71)}" y1="${Y(42.4)}" x2="${X(-84.4)}" y2="${Y(33.7)}" stroke="#ff9d3c" stroke-width="3" stroke-linecap="round"/>`;
    if (vis.length > 1) svg += `<polyline points="${vis.map((v) => pos(v).join(",")).join(" ")}" fill="none" stroke="var(--acc)" stroke-width="1.5" stroke-dasharray="5 5" opacity=".7"/>`;
    Object.keys(PLACES).forEach((k) => {
      const [x, y] = pos(k), e = LORE_BY[PLACES[k].lore], seen = vis.includes(k) || PLACES[k].fixed && isMet(e), here = k === cur, lab = SCENES[k] ? SCENES[k].label : e.name;
      if (!seen && !S.set.spoil && !here) {
        svg += `<circle cx="${x}" cy="${y}" r="3" fill="rgba(231,234,238,.25)"/>`;
        return;
      }
      svg += `<g class="node" data-place="${k}" tabindex="0" role="button" aria-label="${esc(lab)}">${here ? `<circle cx="${x}" cy="${y}" r="16" fill="none" stroke="var(--acc)"><animate attributeName="r" values="8;20;8" dur="2s" repeatCount="indefinite"/><animate attributeName="opacity" values="1;0;1" dur="2s" repeatCount="indefinite"/></circle>` : ""}<circle cx="${x}" cy="${y}" r="${here ? 7 : 5}" fill="${here ? "var(--acc)" : "#e7eaee"}"/><text x="${PLACES[k].end ? x - 10 : x + 10}" y="${PLACES[k].end ? y + 18 : y - 8}" text-anchor="${PLACES[k].end ? "end" : "start"}" font-size="15" fill="#e7eaee" stroke="#06070a" stroke-width="4" paint-order="stroke">${esc(lab)}</text></g>`;
    });
    const svgEl = $("#ov-svg");
    svgEl.setAttribute("viewBox", "10 0 990 560");
    svgEl.innerHTML = svg;
    placeInfo2(SCENES[cur] ? cur : vis[vis.length - 1] || "chiba");
  }, placeInfo2 = function(k) {
    const e = LORE_BY[PLACES[k].lore];
    const b = S.book;
    const chs = b.isNeuro && b.source !== "sample" ? CH_SCENE.map((s, i) => s === k ? i + 1 : 0).filter((n) => n && (S.set.spoil || n <= S.st.far)) : [];
    $("#ov-side").innerHTML = `<p class="k">${esc(e.kind)} \xB7 ${esc(e.tag)}</p><h4>${esc(e.name)}</h4><p>${esc(e.text)}</p>${factsHTML2(e)}${chs.length ? `<dl><dt>Chapters</dt><dd>${chs.join(", ")}</dd></dl>` : ""}<p class="sub" style="color:var(--dim);font-size:14px">${k === S.curScene ? "You are here." : S.st.vis.includes(k) ? "Visited." : ""}</p>
 <p class="k" style="margin-top:16px">Visited, in order</p><p>${S.st.vis.filter((v) => SCENES[v]).map((v) => esc(SCENES[v].label)).join(" \u2192 ") || "Nowhere yet."}</p>`;
  }, toggleSound2 = function() {
    if (!S.sound) {
      Promise.resolve(Audio.init()).then(() => {
        S.sound = true;
        Audio.volume(S.set.vol);
        Audio.reset();
        Audio.setScene(S.curScene || "title");
        if (S.stimOn) Audio.setStim(true);
        $("#snd").setAttribute("aria-pressed", "true");
        $("#snd-l").textContent = "Sound on";
        $("#vol-w").hidden = false;
      }).catch(() => toast("This browser blocked audio."));
    } else {
      S.sound = false;
      Audio.setStim(false);
      Audio.pause();
      $("#snd").setAttribute("aria-pressed", "false");
      $("#snd-l").textContent = "Turn on sound";
      $("#vol-w").hidden = true;
    }
  };
  var finishBook = finishBook2, loadScript = loadScript2, repairLig = repairLig2, chapterize = chapterize2, openBook = openBook2, cover = cover2, tokenise = tokenise2, computeScenes = computeScenes2, renderChapter = renderChapter2, measure = measure2, scrollToPara = scrollToPara2, where = where2, react = react2, tick = tick2, meet = meet2, counts = counts2, markProgress = markProgress2, save = save2, setScene = setScene2, loop = loop2, play = play2, stop = stop2, buildPhrases = buildPhrases2, enterBurst = enterBurst2, showPhrase = showPhrase2, burstNext = burstNext2, setMode = setMode2, factsHTML = factsHTML2, openCard = openCard2, openNote = openNote2, side = side2, closeSide = closeSide2, showOpen = showOpen2, showCodex = showCodex2, codexList = codexList2, showMarks = showMarks2, addMark = addMark2, showNotes = showNotes2, showSettings = showSettings2, applySet = applySet2, openOv = openOv2, closeOv = closeOv2, drawCrew = drawCrew2, dossier = dossier2, drawMap = drawMap2, placeInfo = placeInfo2, toggleSound = toggleSound2;
  const $ = (s) => document.querySelector(s), $$ = (s) => [...document.querySelectorAll(s)];
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
  const LS = { get(k, d) {
    try {
      const v = localStorage.getItem(k);
      return v == null ? d : JSON.parse(v);
    } catch (e) {
      return d;
    }
  }, set(k, v) {
    try {
      localStorage.setItem(k, JSON.stringify(v));
    } catch (e) {
    }
  }, del(k) {
    try {
      localStorage.removeItem(k);
    } catch (e) {
    }
  } };
  const hash = (s) => {
    let h = 2166136261;
    for (let i = 0; i < s.length; i++) {
      h ^= s.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return (h >>> 0).toString(36);
  };
  const toast = (msg, ms = 2600, act) => {
    const t = $("#toast");
    t.textContent = msg;
    if (act) {
      const b = document.createElement("button");
      b.type = "button";
      b.className = "btn hot";
      b.style.cssText = "margin-left:10px;min-height:32px";
      b.textContent = act.label;
      b.onclick = () => {
        t.hidden = true;
        act.fn();
      };
      t.appendChild(b);
    }
    t.hidden = false;
    clearTimeout(toast.id);
    toast.id = setTimeout(() => t.hidden = true, ms);
  };
  const fromEntries = (arr) => {
    const o = {};
    arr.forEach(([k, v]) => o[k] = v);
    return o;
  };
  const LORE_BY = fromEntries(LORE.map((e) => [e.id, e]));
  const WCH = "A-Za-z0-9\xC0-\u024F\u0370-\u03FF\u0400-\u04FF", RE_EDGE = new RegExp("^[^" + WCH + "]+|[^" + WCH + "]+$", "g"), RE_NON = new RegExp("[^" + WCH + "]", "g");
  const lkey = (t) => t.toLowerCase().replace(RE_EDGE, "").replace(/['’]s$/, "").replace(RE_NON, "");
  const CAP = /* @__PURE__ */ new Set(["case", "chat", "finn", "peter", "rio", "wage", "roland", "pierre", "michele", "mich\xE8le", "deck", "villa"]);
  const LIDX = /* @__PURE__ */ new Map();
  let LMAX = 1;
  LORE.forEach((e) => [e.name, ...e.aliases].forEach((a) => {
    const k = a.split(/\s+/).map(lkey).filter(Boolean);
    if (!k.length) return;
    const key = k.join(" ");
    if (!LIDX.has(key)) LIDX.set(key, e.id);
    LMAX = Math.max(LMAX, k.length);
  }));
  const NOTE_IDX = /* @__PURE__ */ new Map();
  NOTES.forEach((n) => n.triggers.forEach((t) => NOTE_IDX.set(t, n.id)));
  const NOTE_BY = fromEntries(NOTES.map((n) => [n.id, n]));
  const cueOf = (core) => {
    for (const [re, c] of CUES) if (re.test(core)) return c;
    return null;
  };
  const CUM = CH_WORDS.reduce((a, w, i) => (a.push((a[i] || 0) + w), a), [0]);
  const CTOT = CUM[CUM.length - 1];
  const partOf = (ch) => PARTS.find((p) => ch >= p.from && ch <= p.to);
  const S = {
    set: Object.assign({ jack: true, fx: true, cues: true, lore: true, cueline: true, spoil: false, size: 1, wpm: 230, mode: "scroll", vol: 0.7 }, LS.get("dc:set", {})),
    book: null,
    ch: 0,
    st: null,
    paras: [],
    tops: [],
    hs: [],
    words: [],
    cueSpans: [],
    loreSpans: [],
    noteTags: [],
    fired: [],
    scene: [],
    stim: [],
    active: -1,
    playing: false,
    phrases: [],
    pi: 0,
    curScene: "title",
    jacked: false,
    stimOn: false,
    sound: false
  };
  const saveSet = () => LS.set("dc:set", S.set);
  const IDB = /* @__PURE__ */ (() => {
    let dbp;
    const open = () => dbp || (dbp = new Promise((res, rej) => {
      try {
        const r = indexedDB.open("deadchannel", 1);
        r.onupgradeneeded = () => r.result.createObjectStore("books");
        r.onsuccess = () => res(r.result);
        r.onerror = () => rej(r.error);
      } catch (e) {
        rej(e);
      }
    }));
    const tx = (mode, fn) => open().then((db) => new Promise((res, rej) => {
      const t = db.transaction("books", mode), s = t.objectStore("books"), r = fn(s);
      t.oncomplete = () => res(r && r.result);
      t.onerror = () => rej(t.error);
    }));
    const to = (p) => Promise.race([p, new Promise((res) => setTimeout(() => res(null), 4e3))]).catch(() => null);
    return { put: (k, v) => to(tx("readwrite", (s) => s.put(v, k))), get: (k) => to(tx("readonly", (s) => s.get(k))), del: (k) => to(tx("readwrite", (s) => s.delete(k))) };
  })();
  const storyCh = (ch, frac) => {
    const b = S.book;
    if (!b || b.source === "sample") return 2;
    if (!b.isNeuro) return 99;
    if (b.exact) return ch + 1;
    const f = (b.cum[ch] + frac * b.wc[ch]) / b.words * CTOT;
    let i = 0;
    while (i < 23 && CUM[i + 1] <= f) i++;
    return i + 1;
  };
  const chLabel = (b, i) => b.isNeuro && b.source !== "sample" ? `Ch. ${b.exact ? i + 1 : b.chapters[i].title.replace(/^chapter\s*/i, "") || i + 1}` : b.chapters[i].title;
  const PDFJS = "https://cdn.jsdelivr.net/npm/pdfjs-dist@3.11.174/legacy/build/";
  async function readPDF(buf, onp) {
    await loadScript2(PDFJS + "pdf.min.js");
    await loadScript2(PDFJS + "pdf.worker.min.js");
    const lib = window.pdfjsLib;
    const pdf = await lib.getDocument({ data: buf, isEvalSupported: false, disableFontFace: true }).promise;
    let meta = {};
    try {
      meta = (await pdf.getMetadata()).info || {};
    } catch (e) {
    }
    const lines = [];
    for (let n = 1; n <= pdf.numPages; n++) {
      const pg = await pdf.getPage(n), tc = await pg.getTextContent();
      let cur = null;
      const pl = [];
      for (const it of tc.items) {
        if (!("str" in it)) continue;
        const y = it.transform[5], x = it.transform[4], fs = Math.hypot(it.transform[2], it.transform[3]) || 10;
        if (!cur || Math.abs(y - cur.y) > fs * 0.45) {
          if (cur && cur.text.trim()) pl.push(cur);
          cur = { y, x0: x, x1: x + it.width, text: "", fs, page: n };
        }
        if (it.str) {
          it.str = it.str.replace(/[\u0001-\u0008\u000b\u000c\u000e-\u001f]/g, "f").replace(/\u0000/g, "");
          if (cur.text && x - cur.x1 > fs * 0.18 && !/\s$/.test(cur.text) && !/^\s/.test(it.str)) cur.text += " ";
          cur.text += it.str;
          cur.x1 = Math.max(cur.x1, x + it.width);
        }
      }
      if (cur && cur.text.trim()) pl.push(cur);
      const rights = pl.filter((l) => l.text.length > 40).map((l) => l.x1).sort((a, b) => a - b), lefts = pl.filter((l) => l.text.length > 40).map((l) => l.x0).sort((a, b) => a - b);
      const R = rights[Math.floor(rights.length * 0.85)] || 0, L = lefts[Math.floor(lefts.length * 0.15)] || 0;
      pl.forEach((l, i) => {
        l.R = R;
        l.L = L;
        l.gap = i ? pl[i - 1].y - l.y : 0;
      });
      lines.push(...pl);
      if (onp) onp(n / pdf.numPages * 0.9);
      pg.cleanup && pg.cleanup();
    }
    const gaps = lines.map((l) => l.gap).filter((g) => g > 0).sort((a, b) => a - b), G = gaps[Math.floor(gaps.length / 2)] || 12;
    const paras = [];
    let buf2 = "";
    const push = () => {
      const t = buf2.replace(/\s+/g, " ").trim();
      if (t) paras.push(repairLig2(t));
      buf2 = "";
    };
    lines.forEach((l, i) => {
      const t = l.text.trim(), nx = lines[i + 1], W = l.R - l.L || 400;
      const head = /^(part\s+\w+|coda|\d{1,3}|chapter\s+\w+)$/i.test(t) || t.length < 60 && t === t.toUpperCase() && /[A-Z]{3}/.test(t);
      if (head) {
        push();
        paras.push(t);
        return;
      }
      if (buf2 && /[A-Za-z]-$/.test(buf2) && /^[A-Za-z]/.test(t)) buf2 += t;
      else buf2 += (buf2 ? " " : "") + t;
      const short = l.R && l.x1 < l.R - W * 0.07, bigGap = nx && nx.page === l.page && nx.gap > G * 1.7, indent = nx && nx.page === l.page && nx.x0 > l.L + W * 0.025;
      if (short || bigGap || indent || !nx) push();
    });
    return { title: (meta.Title || "").trim(), author: (meta.Author || "").trim(), paras, source: "pdf" };
  }
  async function readEPUB(buf, onp) {
    step("Loading the EPUB tools\u2026");
    await loadScript2("https://cdnjs.cloudflare.com/ajax/libs/jszip/3.10.1/jszip.min.js");
    step("Unpacking the EPUB\u2026");
    const zip = await JSZip.loadAsync(buf), P = new DOMParser();
    const cont = await zip.file("META-INF/container.xml").async("text");
    const opfPath = /full-path="([^"]+)"/.exec(cont)[1], base = opfPath.includes("/") ? opfPath.replace(/[^/]+$/, "") : "";
    const opf = P.parseFromString(await zip.file(opfPath).async("text"), "application/xml");
    const g = (tag) => {
      const el = opf.getElementsByTagName(tag)[0] || opf.getElementsByTagName("dc:" + tag)[0];
      return el ? el.textContent.trim() : "";
    };
    const man = {};
    [...opf.getElementsByTagName("item")].forEach((i) => man[i.getAttribute("id")] = i.getAttribute("href"));
    const spine = [...opf.getElementsByTagName("itemref")].map((r) => man[r.getAttribute("idref")]).filter(Boolean);
    const chapters = [];
    let part = "";
    for (let i = 0; i < spine.length; i++) {
      const path = decodeURIComponent((base + spine[i]).replace(/#.*$/, "")), f = zip.file(path);
      if (!f) continue;
      const html = await f.async("text");
      let doc = P.parseFromString(html, "application/xhtml+xml");
      if (doc.getElementsByTagName("parsererror").length) doc = P.parseFromString(html, "text/html");
      const body = doc.body || doc.getElementsByTagName("body")[0];
      if (!body) continue;
      let els = [...body.querySelectorAll("h1,h2,h3,h4,p,li,blockquote")].filter((e) => !e.querySelector("p"));
      if (!els.filter((e) => e.tagName.toLowerCase() === "p").length) els = [...body.querySelectorAll("div")].filter((d) => !d.querySelector("div,p"));
      const blocks = els.map((e) => ({ h: /^h[1-4]$/i.test(e.tagName), t: e.textContent.replace(/\s+/g, " ").trim() })).filter((b) => b.t);
      const words = blocks.reduce((n, b) => n + b.t.split(" ").length, 0), head = blocks.find((b) => b.h);
      if (words < 60) {
        const t = blocks.map((b) => b.t).join(" \xB7 ");
        if (/\b(part|coda|book)\b/i.test(t)) part = t;
        continue;
      }
      if (head && /contents|copyright|acknowledg|also by|about the author|praise for/i.test(head.t)) continue;
      let ch = { title: head ? head.t : "Chapter " + (chapters.length + 1), part, paras: [] };
      part = "";
      blocks.forEach((b) => {
        if (b.h) {
          if (ch.paras.length > 3) {
            chapters.push(ch);
            ch = { title: b.t, part: "", paras: [] };
          } else if (b.t !== ch.title) ch.title = ch.title === b.t ? b.t : /^\d+$/.test(ch.title) ? ch.title : b.t;
        } else ch.paras.push(b.t);
      });
      if (ch.paras.length) chapters.push(ch);
      if (onp) onp(i / spine.length * 0.9);
      step(`Reading section ${i + 1} of ${spine.length}\u2026`);
    }
    return { title: g("title"), author: g("creator"), chapters, source: "epub" };
  }
  const step = (t) => {
    const e = $("#parse-step");
    if (e) e.textContent = t;
  };
  async function openFile(file, drive) {
    if (!file) return;
    const name = file.name || "book", ext = name.split(".").pop().toLowerCase();
    showOpen2(true);
    const bar = $("#parse-bar");
    const prog = (v) => {
      if (bar) bar.style.width = Math.round(v * 100) + "%";
    };
    try {
      step("Reading the file\u2026");
      const buf = file.arrayBuffer ? await file.arrayBuffer() : await new Promise((res, rej) => {
        const fr = new FileReader();
        fr.onload = () => res(fr.result);
        fr.onerror = () => rej(fr.error || new Error("Could not read the file"));
        fr.readAsArrayBuffer(file);
      });
      let raw;
      const head = String.fromCharCode.apply(null, new Uint8Array(buf.slice(0, 4)));
      const kind = head.indexOf("%PDF") === 0 ? "pdf" : head.indexOf("PK") === 0 ? "epub" : ext;
      step("Opening it as " + (kind || "text").toUpperCase() + "\u2026");
      if (kind === "pdf") raw = await readPDF(buf, prog);
      else if (kind === "epub") raw = await readEPUB(buf, prog);
      else {
        const txt = new TextDecoder().decode(buf);
        let paras = txt.split(/\r?\n\s*\r?\n/).map((s) => s.replace(/\s+/g, " ").trim()).filter(Boolean);
        if (paras.length < 20) paras = txt.split(/\r?\n/).map((s) => s.trim()).filter(Boolean);
        raw = { title: "", author: "", paras, source: "txt" };
      }
      const book = { title: raw.title || name.replace(/\.[^.]+$/, "").replace(/[_]+/g, " "), author: raw.author || "", source: raw.source, chapters: raw.chapters || chapterize2(raw.paras) };
      book.chapters = book.chapters.filter((c) => c.paras.length);
      if (!book.chapters.length) throw new Error("No readable text found. If this is a scanned PDF, try an EPUB instead.");
      finishBook2(book);
      if (book.isNeuro && /z-lib|1lib|neuromancer_/i.test(book.title)) book.title = "Neuromancer";
      if (book.isNeuro && !book.author) book.author = "William Gibson";
      if (drive) {
        book.driveId = drive.id;
        book.driveName = drive.title;
      }
      step("Saving for next time\u2026");
      prog(1);
      IDB.put(book.id, book);
      const lib = LS.get("dc:lib", []).filter((x) => x.id !== book.id);
      lib.unshift({ id: book.id, title: book.title, author: book.author, words: book.words, ch: book.chapters.length, driveId: book.driveId || null });
      LS.set("dc:lib", lib.slice(0, 12));
      openBook2(book);
      closeSide2();
      toast(`${book.title}: ${book.chapters.length} chapters, ${book.words.toLocaleString()} words${book.isNeuro ? ". Codex, map and dossiers are synced to the story." : ""}`, 4200);
    } catch (e) {
      console.error(e);
      toast("Could not open that file: " + (e.message || e), 5200);
      showOpen2();
    }
  }
  let lastFx = 0;
  const bookFrac = (p, f) => {
    const b = S.book;
    let before = 0;
    for (let i = 0; i < p; i++) before += S.words[i] || 0;
    return (b.cum[S.ch] + before + f * (S.words[p] || 0)) / b.words;
  };
  const isMet = (e) => S.st.met.has(e.id) || S.book.isNeuro && S.book.source !== "sample" && e.first < S.st.far;
  let saveT;
  let raf = 0, acc = 0, lastT = 0;
  const ICO_PLAY = '<path d="M3 1.5v11l9-5.5z" fill="currentColor"/>', ICO_PAUSE = '<path d="M3 1.5h3v11H3zM8 1.5h3v11H8z" fill="currentColor"/>';
  let burstT = 0;
  const closeCard = () => $("#card").hidden = true;
  let sideKind = "";
  let cxFilter = "all", cxQ = "";
  const snipOf = (m) => {
    const t = ((S.book.chapters[m.ch] || {}).paras || [])[m.p] || "";
    return t.split(/\s+/).slice(0, 14).join(" ") + (t ? "\u2026" : "");
  };
  let ovKind = "", dosSel = "case";
  const KCOL = (id) => ({ wintermute: "#3dffa2", neuromancer: "#3dffa2", dixie: "#3dffa2", "3jane": "#ff4a5c", ashpool: "#ff4a5c", mariefrance: "#ff4a5c", hideo: "#ff4a5c", maelcum: "#ffd447", aerol: "#ffd447", turingcops: "#b49bff" })[id] || (id === "case" ? "#29e3ff" : id === "molly" ? "#ff3d8b" : "#e7eaee");
  const LAND = [
    [[-165, 65], [-140, 70], [-95, 72], [-75, 62], [-60, 50], [-67, 45], [-75, 35], [-81, 25], [-97, 26], [-97, 18], [-88, 15], [-80, 8], [-105, 22], [-117, 32], [-124, 40], [-124, 48], [-135, 58], [-150, 60]],
    [[-50, 60], [-30, 68], [-20, 78], [-50, 82], [-65, 76]],
    [[-80, 8], [-60, 10], [-50, 0], [-35, -7], [-40, -22], [-48, -28], [-58, -38], [-65, -55], [-73, -50], [-72, -30], [-70, -18], [-81, -5]],
    [[-10, 36], [-9, 43], [-2, 44], [-5, 48], [2, 51], [8, 54], [10, 58], [5, 62], [15, 69], [28, 71], [40, 67], [45, 55], [40, 47], [30, 45], [28, 41], [20, 40], [15, 38], [12, 44], [8, 44], [3, 43]],
    [[-5, 50], [2, 51], [-2, 56], [-5, 58], [-6, 54]],
    [[-17, 15], [-17, 21], [-10, 30], [-6, 36], [10, 37], [20, 32], [32, 31], [35, 28], [43, 12], [51, 12], [40, -2], [40, -15], [33, -25], [27, -34], [18, -34], [12, -18], [13, -5], [8, 4], [-8, 5], [-15, 10]],
    [[28, 41], [36, 36], [35, 32], [43, 13], [57, 22], [62, 25], [67, 24], [73, 18], [78, 8], [80, 15], [88, 22], [92, 22], [98, 16], [103, 2], [105, 10], [109, 20], [118, 24], [122, 30], [121, 40], [128, 38], [130, 43], [140, 48], [143, 55], [140, 60], [160, 60], [170, 65], [180, 68], [180, 72], [140, 73], [110, 77], [70, 73], [60, 69], [45, 68], [40, 67], [45, 55], [40, 47], [30, 45]],
    [[130, 31], [135, 34], [140, 35], [141, 39], [141, 41], [140, 43], [145, 44], [142, 46], [139, 41], [136, 36], [131, 34]],
    [[114, -22], [122, -18], [130, -12], [137, -12], [142, -11], [146, -19], [153, -25], [150, -37], [141, -38], [131, -31], [115, -34]]
  ];
  const PLACES = {
    chiba: { ll: [140.1, 35.6], lore: "chiba" },
    sprawl: { ll: [-77, 38.5], lore: "sprawl" },
    istanbul: { ll: [29, 41], lore: "istanbul" },
    berne: { ll: [7.45, 46.95], lore: "berne", fixed: true },
    rio: { ll: [-43.2, -22.9], lore: "rio", fixed: true },
    memphis: { ll: [-90, 35.1], lore: "memphis", fixed: true, end: true },
    freeside: { xy: [640, 92], lore: "freeside" },
    straylight: { xy: [742, 70], lore: "straylight" },
    zion: { xy: [520, 64], lore: "zionplace" },
    matrix: { xy: [860, 48], lore: "matrix" },
    beach: { xy: [930, 112], lore: "beachplace" }
  };
  const Drive = {
    ok: LS.get("dc:drv", false),
    busy: false,
    err(e) {
      const c = e && e.code;
      return { needs_reauth: "Google Drive needs reconnecting: claude.ai Settings \u2192 Connectors.", server_not_connected: "Add the Google Drive connector in claude.ai Settings \u2192 Connectors, then try again.", selection_required: "Choose which Google Drive connector to use in the prompt claude.ai shows, then try again.", not_in_manifest: "Google Drive is switched off for this page. Allow it in the page\u2019s connector settings.", blocked_by_policy: "Google Drive is not available to this page.", approval_required: "Drive needs your approval. Click again and allow it.", response_too_large: "This file is too big to come through the Drive connector. Try an EPUB copy, or open the file from this device.", server_unavailable: "Google Drive did not answer. Try again in a moment.", not_granted: "Connectors are not available in this view. Open the artifact on claude.ai.", capability_disabled: "Connectors are not available in this view. Open the artifact on claude.ai.", held_export: e && e.message || "Connectors cannot run on this copy of the page." }[c] || "Drive error: " + (e && e.message || c || e);
    },
    section(lib) {
      const synced = Object.values(Cloud.remote).filter((r) => r.driveId && !lib.some((x) => x.id === r.bookId));
      return `<h3 style="font-family:var(--f-ui);font-size:18px;margin:22px 0 6px">Google Drive</h3>
  <p class="sub">Keep your copy in your own Drive and open it here on any device. The reader fetches it with your Drive sign-in and keeps it in this browser.</p>
  ${synced.map((r) => `<div class="bm"><button class="it" type="button" data-drv="${esc(r.driveId)}" data-title="${esc(r.driveName || r.title)}"><span class="nm">${esc(r.title)}<small>from your other device</small></span><span class="tx">Continue at ${esc(r.where || "your last spot")}. Loads from Drive.</span></button></div>`).join("")}
  <div style="display:flex;gap:8px"><label for="drv-q" class="vh">Search Drive</label><input class="inp" id="drv-q" type="search" placeholder="Search your Drive" style="margin:0;flex:1"><button class="btn hot" type="button" data-act="drive" style="flex:none">${Drive.ok ? "Search" : "Browse"}</button></div>
  <div id="drv-list" style="margin-top:6px"></div>`;
    },
    async mcp() {
      if (!window.claude) throw { code: "not_granted" };
      const m = await window.claude.use("mcp");
      if (!m) throw { code: "not_granted" };
      return m;
    },
    async list(q) {
      const box = $("#drv-list");
      if (!box) return;
      box.innerHTML = '<p class="empty">Looking in your Drive\u2026</p>';
      try {
        const m = await Drive.mcp();
        const safe = q.trim().replace(/[\\']/g, (c) => "\\" + c);
        const input = { query: `(mimeType = 'application/pdf' or mimeType = 'application/epub+zip' or mimeType = 'text/plain') and trashed = false${safe ? ` and title contains '${safe}'` : ""}`, excludeContentSnippets: true, pageSize: 25 };
        if (!safe) input.orderBy = "modifiedTime desc";
        const r = await m.callTool("Google Drive", "search_files", input, { cache: false });
        Drive.ok = true;
        LS.set("dc:drv", true);
        const files = Drive.files(r.payload);
        if (!$("#drv-list")) return;
        $("#drv-list").innerHTML = files.length ? files.map((f) => `<div class="bm"><button class="it" type="button" data-drv="${esc(f.id)}" data-title="${esc(f.title)}" data-mime="${esc(f.mime)}"><span class="nm">${esc(f.title)}<small>${esc(f.kind)}${f.size ? " \xB7 " + (f.size / 1048576).toFixed(1) + " MB" : ""}</small></span></button></div>`).join("") : `<p class="empty">No PDF, EPUB or TXT files${q ? " matching that" : ""} in your Drive. Upload your copy to Drive, then search again.</p>`;
      } catch (e) {
        if ($("#drv-list")) $("#drv-list").innerHTML = `<p class="empty">${esc(Drive.err(e))}</p>`;
      }
    },
    files(p) {
      const out = [];
      const walk = (x, d) => {
        if (!x || typeof x !== "object" || d > 5) return;
        if (Array.isArray(x)) {
          x.forEach((v) => {
            if (v && typeof v === "object" && (v.id || v.fileId) && (v.title || v.name)) out.push(v);
            else walk(v, d + 1);
          });
          return;
        }
        Object.values(x).forEach((v) => walk(v, d + 1));
      };
      walk(typeof p === "string" ? (() => {
        try {
          return JSON.parse(p);
        } catch (e) {
          return {};
        }
      })() : p, 0);
      return out.map((v) => {
        const mime = String(v.mimeType || ""), title = String(v.title || v.name);
        return { id: String(v.id || v.fileId), title, mime, size: +(v.size || v.fileSize || 0), kind: /epub/.test(mime) || /\.epub$/i.test(title) ? "EPUB" : /pdf/.test(mime) || /\.pdf$/i.test(title) ? "PDF" : "Text" };
      });
    },
    b64(r) {
      let best = "";
      const walk = (x, d) => {
        if (typeof x === "string") {
          if (x.length > best.length && x.length > 200 && /^[A-Za-z0-9+/=_\-\s]+$/.test(x.slice(0, 4e3))) best = x;
          return;
        }
        if (!x || typeof x !== "object" || d > 6) return;
        Object.values(x).forEach((v) => walk(v, d + 1));
      };
      walk(r.payload, 0);
      if (!best) walk(r.content, 0);
      return best;
    },
    async open(id, title, mime) {
      if (Drive.busy) return;
      Drive.busy = true;
      showOpen2(true);
      try {
        const m = await Drive.mcp();
        const r = await m.callTool("Google Drive", "download_file_content", { fileId: id }, { cache: false });
        const b = Drive.b64(r);
        if (!b) throw { message: "Drive sent no file content." };
        const bin = atob(b.replace(/\s+/g, "").replace(/-/g, "+").replace(/_/g, "/")), bytes = new Uint8Array(bin.length);
        for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
        const head = String.fromCharCode(...bytes.slice(0, 4));
        const ext = head.startsWith("%PDF") ? "pdf" : head.startsWith("PK") ? "epub" : (/\.(pdf|epub|txt)$/i.exec(title) || [, "txt"])[1].toLowerCase();
        Drive.busy = false;
        await openFile(new File([bytes], title.replace(/\.(pdf|epub|txt)$/i, "") + "." + ext), { id, title });
      } catch (e) {
        Drive.busy = false;
        showOpen2();
        toast(Drive.err(e), 6e3);
      }
    }
  };
  const Cloud = {
    ready: false,
    db: null,
    uid: null,
    remote: {},
    meta: null,
    t: 0,
    writing: false,
    again: false,
    col() {
      return Cloud.db.collection("data/users/" + Cloud.uid);
    },
    async init() {
      if (!window.claude) return;
      try {
        const [user, db] = await Promise.all([window.claude.use("user"), window.claude.use("db")]);
        if (!user || !db) return;
        Cloud.uid = await user.id();
        if (!Cloud.uid) return;
        Cloud.db = db;
      } catch (e) {
        return;
      }
      try {
        const snap = await Cloud.col().get();
        snap.docs.forEach((d) => {
          const v = d.data();
          if (v && v.bookId) Cloud.remote[v.bookId] = v;
          else if (d.id === "meta") Cloud.meta = v;
        });
      } catch (e) {
        return;
      }
      Cloud.ready = true;
      Cloud.adopt(true);
      if (!S.book || S.book.source === "sample") {
        const last = Cloud.meta && Cloud.remote[Cloud.meta.last];
        if (last && last.driveId) {
          IDB.get(last.bookId).then((b) => {
            if (b) openBook2(b);
            else toast(`Continue ${last.title} from your Drive?`, 12e3, { label: "Load", fn: () => Drive.open(last.driveId, last.driveName || last.title, "") });
          });
        }
      }
    },
    adopt(announce) {
      if (!Cloud.ready || !S.book || S.book.source === "sample") return;
      const r = Cloud.remote[S.book.id];
      if (!r) {
        Cloud.push();
        return;
      }
      const id = S.book.id, loc = LS.get("dc:bm:" + id, []), del = /* @__PURE__ */ new Set([...LS.get("dc:bmdel:" + id, []), ...r.del || []]);
      const by = /* @__PURE__ */ new Map();
      [...r.bms || [], ...loc].forEach((m) => {
        if (del.has(m.t)) return;
        const o = by.get(m.t);
        if (!o || (m.nu || 0) >= (o.nu || 0)) by.set(m.t, m);
      });
      LS.set("dc:bm:" + id, [...by.values()].sort((a, b) => b.t - a.t));
      LS.set("dc:bmdel:" + id, [...del].slice(-200));
      const rs = r.st || {};
      S.st.far = Math.max(S.st.far || 1, rs.far || 1);
      (rs.met || []).forEach((x) => S.st.met.add(x));
      (rs.vis || []).forEach((v) => S.st.vis.includes(v) || S.st.vis.push(v));
      (rs.notes || []).forEach((n) => S.st.notes.includes(n) || S.st.notes.push(n));
      if (!S.book.driveId && r.driveId) {
        S.book.driveId = r.driveId;
        S.book.driveName = r.driveName;
        IDB.put(S.book.id, S.book);
      }
      counts2();
      if ((rs.u || 0) > (S.st.u || 0) + 2e3 && (rs.ch !== S.st.ch || Math.abs((rs.p || 0) - (S.st.p || 0)) > 1)) {
        const go = () => {
          S.st.ch = rs.ch;
          S.st.p = rs.p;
          S.st.w = rs.w || 0;
          S.st.u = rs.u;
          renderChapter2(rs.ch, rs.p, rs.w || 0);
        };
        if (announce) toast(`You read further on another device: ${chLabel(S.book, rs.ch)}.`, 1e4, { label: "Jump there", fn: go });
        else go();
      }
      LS.set("dc:st:" + id, Object.assign({}, S.st, { met: [...S.st.met] }));
    },
    push() {
      if (!Cloud.ready || !S.book || S.book.source === "sample") return;
      clearTimeout(Cloud.t);
      Cloud.t = setTimeout(Cloud.write, 2500);
    },
    async write() {
      if (Cloud.writing) {
        Cloud.again = true;
        return;
      }
      Cloud.writing = true;
      const b = S.book, st = S.st;
      const doc = {
        bookId: b.id,
        title: b.title,
        author: b.author || "",
        words: b.words,
        chapters: b.chapters.length,
        driveId: b.driveId || null,
        driveName: b.driveName || null,
        where: chLabel(b, st.ch || 0),
        st: { ch: st.ch || 0, p: st.p || 0, w: st.w || 0, u: st.u || Date.now(), far: st.far || 1, met: [...st.met], vis: st.vis, notes: st.notes },
        bms: LS.get("dc:bm:" + b.id, []).map((m) => ({ t: m.t, ch: m.ch, p: m.p, w: m.w, label: m.label, note: m.note || "", nu: m.nu || 0 })),
        del: LS.get("dc:bmdel:" + b.id, []).slice(-200),
        u: Date.now()
      };
      try {
        await Cloud.col().doc("b_" + b.id).set(doc);
        Cloud.remote[b.id] = doc;
        await Cloud.col().doc("meta").set({ last: b.id, u: Date.now() });
      } catch (e) {
        console.warn("sync", e && e.code);
      }
      Cloud.writing = false;
      if (Cloud.again) {
        Cloud.again = false;
        Cloud.push();
      }
    }
  };
  document.addEventListener("click", (ev) => {
    const t = ev.target.closest("button,[data-l],[data-node],[data-place],label");
    if (!t) {
      if (!ev.target.closest("#card")) closeCard();
      return;
    }
    const d = t.dataset;
    if (d.l) {
      ev.stopPropagation();
      openCard2(d.l, t.closest("#col,#ph") ? t : null);
      return;
    }
    if (t.classList.contains("note-tag") || d.n && t.closest("#side")) {
      openNote2(d.n);
      return;
    }
    if (d.dos) {
      dosSel = d.dos;
      openOv2("crew");
      return;
    }
    if (d.node) {
      dossier2(d.node);
      return;
    }
    if (d.place) {
      placeInfo2(d.place);
      return;
    }
    if (d.book) {
      if (d.book === "sample") openBook2(finishBook2(Object.assign({ source: "sample", id: "sample" }, JSON.parse(JSON.stringify(SAMPLE)))));
      else IDB.get(d.book).then((b) => b ? openBook2(b) : toast("That book is no longer stored here. Open the file again."));
      closeSide2();
      return;
    }
    if (d.drv) {
      Drive.open(d.drv, t.dataset.title || "book", t.dataset.mime || "");
      return;
    }
    if (d.act === "drive") {
      Drive.list(($("#drv-q") || {}).value || "");
      return;
    }
    if (d.rm) {
      IDB.del(d.rm);
      LS.set("dc:lib", LS.get("dc:lib", []).filter((x) => x.id !== d.rm));
      LS.del("dc:st:" + d.rm);
      showOpen2();
      return;
    }
    if (d.jump) {
      const m = LS.get("dc:bm:" + S.book.id, []).find((x) => String(x.t) === d.jump);
      if (m) {
        closeSide2();
        if (m.ch !== S.ch) renderChapter2(m.ch, m.p, m.w);
        else {
          scrollToPara2(m.p, m.w);
          if (S.set.mode === "burst") enterBurst2();
        }
      }
      return;
    }
    if (d.del) {
      LS.set("dc:bm:" + S.book.id, LS.get("dc:bm:" + S.book.id, []).filter((x) => String(x.t) !== d.del));
      const dl = LS.get("dc:bmdel:" + S.book.id, []);
      dl.push(+d.del);
      LS.set("dc:bmdel:" + S.book.id, dl);
      Cloud.push();
      counts2();
      showMarks2();
      return;
    }
    if (d.k) {
      cxFilter = d.k;
      showCodex2();
      return;
    }
    if ("spoil" in d) {
      S.set.spoil = !S.set.spoil;
      saveSet();
      drawCrew2();
      return;
    }
    if (d.mode) {
      setMode2(d.mode);
      return;
    }
    if (d.act === "open") {
      showOpen2();
      return;
    }
    if (d.act === "sound") {
      toggleSound2();
      return;
    }
    if (d.act === "next") {
      renderChapter2(S.ch + 1);
      return;
    }
    if (d.act === "prev") {
      renderChapter2(S.ch - 1);
      return;
    }
    if (d.act === "reset") {
      LS.del("dc:st:" + S.book.id);
      openBook2(S.book);
      closeSide2();
      toast("Progress cleared for this book");
      return;
    }
  });
  document.addEventListener("keydown", (ev) => {
    if (ev.target.closest("input,textarea,select")) {
      if (ev.key === "Escape") ev.target.blur();
      return;
    }
    if (ev.key === "Enter" && ev.target.matches("[data-l],[data-node],[data-place]")) {
      ev.target.click();
      return;
    }
    const k = ev.key.toLowerCase();
    if (k === " ") {
      ev.preventDefault();
      S.playing ? stop2() : play2();
    } else if (k === "arrowright" && S.set.mode === "burst") {
      showPhrase2(S.pi + 1);
    } else if (k === "arrowleft" && S.set.mode === "burst") {
      showPhrase2(S.pi - 1);
    } else if (k === "b") addMark2();
    else if (k === "c") sideKind === "codex" ? closeSide2() : showCodex2();
    else if (k === "d") ovKind === "crew" ? closeOv2() : openOv2("crew");
    else if (k === "m") ovKind === "map" ? closeOv2() : openOv2("map");
    else if (k === "escape") {
      if (!$("#card").hidden) closeCard();
      else if (ovKind) closeOv2();
      else closeSide2();
    }
  });
  $("#b-open").onclick = () => sideKind === "open" ? closeSide2() : showOpen2();
  $("#b-codex").onclick = () => sideKind === "codex" ? closeSide2() : showCodex2();
  $("#b-marks").onclick = () => sideKind === "marks" ? closeSide2() : showMarks2();
  $("#b-notes").onclick = () => sideKind === "notes" ? closeSide2() : showNotes2();
  $("#b-set").onclick = () => sideKind === "set" ? closeSide2() : showSettings2();
  $("#b-crew").onclick = () => openOv2("crew");
  $("#b-map").onclick = () => openOv2("map");
  const setUI = (v) => {
    document.body.classList.toggle("ui", v);
    $("#b-ui").setAttribute("aria-pressed", v);
    $("#b-ui").setAttribute("aria-label", v ? "Hide controls" : "Show controls");
  };
  $("#b-ui").onclick = () => setUI(!document.body.classList.contains("ui"));
  $("#burst").addEventListener("click", (ev) => {
    if (ev.target.closest("[data-l],button")) return;
    const x = ev.clientX / innerWidth;
    if (x < 0.3) showPhrase2(S.pi - 1);
    else if (x > 0.7) showPhrase2(S.pi + 1);
    else S.playing ? stop2() : play2();
  });
  $("#side-x").onclick = closeSide2;
  $("#card-x").onclick = closeCard;
  $("#ov-x").onclick = closeOv2;
  $("#side-b").addEventListener("input", (ev) => {
    const t = ev.target;
    if (t.id === "cx-q") {
      cxQ = t.value;
      codexList2();
    }
    if (t.dataset.note) {
      const bms = LS.get("dc:bm:" + S.book.id, []);
      const m = bms.find((x) => String(x.t) === t.dataset.note);
      if (m) {
        m.note = t.value;
        m.nu = Date.now();
        LS.set("dc:bm:" + S.book.id, bms);
        Cloud.push();
      }
    }
    if (t.dataset.set) {
      S.set[t.dataset.set] = t.checked;
      saveSet();
      applySet2();
      if (t.dataset.set === "jack") {
        S.curScene = "";
        setScene2(Math.max(0, S.active));
      }
    }
    if (t.id === "tsize") {
      S.set.size = +t.value;
      saveSet();
      applySet2();
      measure2();
    }
  });
  $("#file").addEventListener("change", (ev) => {
    const f = ev.target.files && ev.target.files[0];
    if (!f) {
      toast("No file came through from the picker. Try saving the book to On My iPad first.", 6e3);
      return;
    }
    openFile(f);
    setTimeout(() => {
      ev.target.value = "";
    }, 0);
  });
  $("#chap").addEventListener("change", (ev) => renderChapter2(+ev.target.value));
  $("#play").onclick = () => S.playing ? stop2() : play2();
  $("#k-back").onclick = () => showPhrase2(S.pi - 1);
  $("#k-fwd").onclick = () => showPhrase2(S.pi + 1);
  $("#bm-add").onclick = addMark2;
  const wpm = $("#wpm");
  wpm.value = S.set.wpm;
  $("#wpm-out").textContent = S.set.wpm + " wpm";
  wpm.addEventListener("input", () => {
    S.set.wpm = +wpm.value;
    $("#wpm-out").textContent = S.set.wpm + " wpm";
    saveSet();
  });
  $("#vol").value = S.set.vol;
  $("#vol").addEventListener("input", (ev) => {
    S.set.vol = +ev.target.value;
    Audio.volume(S.set.vol);
    saveSet();
  });
  $("#snd").onclick = toggleSound2;
  let sT = 0;
  addEventListener("scroll", () => {
    if (sT) return;
    sT = requestAnimationFrame(() => {
      sT = 0;
      tick2();
    });
  }, { passive: true });
  let rT;
  addEventListener("resize", () => {
    clearTimeout(rT);
    rT = setTimeout(() => {
      const { p, w } = where2();
      measure2();
    }, 200);
  });
  ["wheel", "touchstart"].forEach((e) => addEventListener(e, () => {
    if (S.playing && S.set.mode === "scroll" && e === "touchstart") stop2();
  }, { passive: true }));
  let dragN = 0;
  addEventListener("dragenter", (e) => {
    var _a;
    if ([...((_a = e.dataTransfer) == null ? void 0 : _a.types) || []].includes("Files")) {
      dragN++;
      $("#drop").hidden = false;
    }
  });
  addEventListener("dragleave", () => {
    if (--dragN <= 0) {
      dragN = 0;
      $("#drop").hidden = true;
    }
  });
  addEventListener("dragover", (e) => e.preventDefault());
  addEventListener("drop", (e) => {
    var _a, _b;
    e.preventDefault();
    dragN = 0;
    $("#drop").hidden = true;
    const f = (_b = (_a = e.dataTransfer) == null ? void 0 : _a.files) == null ? void 0 : _b[0];
    if (f) openFile(f);
  });
  document.fonts && document.fonts.ready.then(() => {
    measure2();
    tick2(true);
  });
  document.body.dataset.mode = S.set.mode;
  $$(".seg button").forEach((b) => b.setAttribute("aria-pressed", b.dataset.mode === S.set.mode));
  applySet2();
  const sample = () => finishBook2(Object.assign({ source: "sample", id: "sample" }, JSON.parse(JSON.stringify(SAMPLE))));
  const lastId = LS.get("dc:last", null);
  setTimeout(() => Cloud.init(), 0);
  if (lastId && lastId !== "sample") IDB.get(lastId).then((b) => openBook2(b || sample())).catch(() => openBook2(sample()));
  else openBook2(sample());
}
