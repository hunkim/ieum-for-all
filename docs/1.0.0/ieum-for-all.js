/*! ieum-for-all - 웹페이지에 이음큐브 둥둥이를 다는 한 줄 스크립트. MIT License. */
(function () {
  "use strict";

  var script = document.currentScript;
  var opt = (script && script.dataset) || {};
  if (window.__ieumForAll) return;
  window.__ieumForAll = true;

  var SDK = opt.sdk || "https://search1.daumcdn.net/search/statics/moai/inside/latest/inside-loader.js";
  var PARTNER = opt.partner || "ieum-for-all";
  var MARK = "data-moai-context"; // SDK가 "여기가 본문"으로 읽는 표시
  var SKIP = "data-moai-ignore"; // SDK가 건너뛰는 표시
  var MIN = 200; // SDK가 <main>을 본문으로 인정하는 최소 글자 수
  var ANSWER = "https://ai.daum.net/moai?w=ai&q=";
  var SECRET = /token|auth|session|secret|passw|^pw$|^sid$|^code$|^key$|email|phone|^tel$|^name$|^user|^uid$|access/i;
  // tab: 페이지 안에서 묻고 이음큐브 새 탭에서 답한다. inside: 답도 페이지 안에서 한다(ai.daum.net에 파트너 등록 필요).
  var INSIDE = opt.mode === "inside";
  var marks = [];

  function mark(el, name) {
    if (el.hasAttribute(name)) return; // 사이트가 직접 단 표시는 건드리지 않는다
    el.setAttribute(name, "");
    marks.push([el, name]);
  }

  function all(selector) {
    try {
      return Array.prototype.slice.call(document.querySelectorAll(selector));
    } catch (e) {
      console.warn("[ieum-for-all] data-context 선택자가 잘못됐습니다: " + selector);
      return [];
    }
  }

  function long(el) {
    return (el.textContent || "").trim().length >= MIN;
  }

  // SDK는 <main>이 없으면 본문을 읽지 못한다. 그런 페이지에서 본문을 찾아 표시한다.
  function findContext() {
    marks.splice(0).forEach(function (m) { m[0].removeAttribute(m[1]); });

    var chosen = opt.context ? all(opt.context) : [];
    if (chosen.length) return chosen.forEach(function (el) { mark(el, MARK); });
    if (all("[" + MARK + "]").length || all("main,[role=main]").some(long)) return;

    var articles = all("article").filter(long);
    if (articles.length === 1) return mark(articles[0], MARK);

    all("nav,footer,[role=navigation],[role=contentinfo]").forEach(function (el) { mark(el, SKIP); });
    mark(document.body, MARK);
  }

  function number(value, fallback) {
    var n = parseFloat(value);
    return n >= 0 ? n : fallback;
  }

  // 주소에 든 토큰이나 이메일은 빼고 보낸다.
  function pageUrl() {
    var url = new URL(location.href);
    Array.from(url.searchParams.keys()).forEach(function (key) {
      if (SECRET.test(key) || /@/.test(url.searchParams.get(key))) url.searchParams.delete(key);
    });
    url.hash = url.username = url.password = "";
    return url.href;
  }

  var SKIP_TEXT = "script,style,noscript,template,svg,iframe,canvas,textarea,select,nav,footer,[role=navigation],[role=contentinfo]," +
    "[contenteditable]:not([contenteditable=false]),[aria-hidden=true],ins.adsbygoogle,ins.kakao_ad_area,[data-copilot-root],[" + SKIP + "]";
  var PRIVATE = [
    /[\w.+-]+@[\w-]+(?:\.[\w-]+)+/g, // 이메일
    /\b\d{6}-[1-8]\d{6}\b/g, // 주민등록번호
    /\b0\d{1,2}[- ]?\d{3,4}[- ]?\d{4}\b/g, // 전화번호
    /\b\d(?:[ -]?\d){14,15}\b/g, // 카드번호
    /\b(?=[\w-]*\d)(?=[\w-]*[A-Za-z])[\w-]{32,}\b/g // 키, 토큰
  ];

  // 화면에 보이는 글만 모은다. except 안의 글은 뺀다.
  function visibleText(root, except) {
    var walker = document.createTreeWalker(root, NodeFilter.SHOW_ELEMENT | NodeFilter.SHOW_TEXT, function (node) {
      if (node.nodeType === 3) return NodeFilter.FILTER_ACCEPT;
      if (node === except || node.matches(SKIP_TEXT)) return NodeFilter.FILTER_REJECT;
      if (node.checkVisibility && getComputedStyle(node).display !== "contents" && !node.checkVisibility()) return NodeFilter.FILTER_REJECT;
      return NodeFilter.FILTER_SKIP;
    });
    var out = [];
    while (walker.nextNode()) out.push(walker.currentNode.nodeValue);
    var text = out.join(" ").replace(/\s+/g, " ").trim();
    PRIVATE.forEach(function (pattern) { text = text.replace(pattern, "(가림)"); });
    return text;
  }

  // 길면 앞부분과, 질문에 나온 말이 많은 부분을 원래 순서대로 남긴다.
  function pick(text, question, max) {
    if (text.length <= max) return text;
    var SIZE = 300, parts = [], words = [];
    for (var i = 0; i < text.length; i += SIZE) parts.push({ at: i, text: text.slice(i, i + SIZE) });
    question.toLowerCase().split(/[^\p{L}\p{N}]+/u).forEach(function (word) {
      for (var j = 0; j + 2 <= word.length; j++) words.push(word.slice(j, j + 2));
    });
    parts.forEach(function (part, index) {
      var low = part.text.toLowerCase();
      part.score = (index < 3 ? 1000 : 0) + words.filter(function (w) { return low.includes(w); }).length;
    });
    return parts.sort(function (x, y) { return y.score - x.score || x.at - y.at; })
      .slice(0, Math.floor(max / SIZE))
      .sort(function (x, y) { return x.at - y.at; })
      .map(function (part) { return part.text; }).join("");
  }

  function pageText(question) {
    var own = all(opt.context || "[" + MARK + "]");
    if (own.length) return pick(own.map(function (e) { return visibleText(e); }).join(" "), question, 3500);
    var articles = all("article").filter(long);
    var main = all("main,[role=main]").filter(long)[0] || (articles.length === 1 ? articles[0] : null);
    if (!main) return pick(visibleText(document.body), question, 3500);
    // 본문 밖의 알림 띠나 옆 글도 조금 싣는다.
    return pick(visibleText(main), question, 3000) + " " + visibleText(document.body, main).slice(0, 500);
  }

  function answerUrl(question, withPage) {
    var q = question.trim().replace(/\s+/g, " ");
    if (withPage) {
      // 이음큐브가 주소를 열어 읽는다. 주소로 읽을 수 없는 페이지만 data-text="on"으로 글을 함께 보낸다.
      var text = opt.text === "on" ? pageText(q).trim() : "";
      q += " (지금 보는 페이지: " + (document.title || "").slice(0, 100) + " " + pageUrl() + " )" +
        (text ? " 아래 페이지 내용을 먼저 보고, 없으면 아는 대로 답해줘. [페이지 내용] " + text : "");
    }
    return ANSWER + encodeURIComponent(q.toWellFormed ? q.toWellFormed() : q);
  }

  function openAnswer(url) {
    var size = "";
    if (opt.open === "window") {
      size = ",popup,width=420,height=" + Math.min(760, screen.availHeight) +
        ",left=" + (screenX + outerWidth - 440) + ",top=" + (screenY + Math.max(0, outerHeight - 780));
    }
    window.open(url, "_blank", "noopener" + size);
  }

  var CSS = ":host{all:initial}*{box-sizing:border-box;font-family:Pretendard,'Apple SD Gothic Neo','Malgun Gothic',system-ui,sans-serif}" +
    ".box{--bg:#fff;--ink:#1d1d22;--sub:#6a6a72;--soft:#f3f4f6;--go:#1d1d22;--on:#fff;position:fixed;z-index:2147483646;width:min(380px,calc(100vw - 24px));padding:18px;border-radius:22px;background:var(--bg);color:var(--ink);box-shadow:0 8px 36px rgba(0,0,0,.24);font-size:16px;line-height:1.45}" +
    ".dark{--bg:#232328;--ink:#f4f4f6;--sub:#a9a9b2;--soft:#34343b;--go:#f4f4f6;--on:#1d1d22}" +
    ".box[hidden]{display:none}.top{display:flex;align-items:center;justify-content:space-between;font-weight:700}" +
    "button{border:0;background:none;color:inherit;font-size:15px;cursor:pointer;min-height:40px}button:focus-visible{outline:2px solid #3f87f5;outline-offset:1px}" +
    ".x{min-width:40px;font-size:22px;margin:-6px -8px -6px 0}.tips{display:flex;flex-wrap:wrap;gap:8px;margin:12px 0 14px}.tips button{padding:0 14px;border-radius:20px;background:var(--soft)}" +
    ".in{border-radius:20px;padding:1.5px;background:linear-gradient(100deg,#4fa4ff,#e28eff,#ff71a4,#ffa841)}.in>div{border-radius:18.5px;padding:10px 10px 8px 14px;background:var(--bg)}" +
    ".page{display:flex;align-items:center;max-width:100%;width:fit-content;border-radius:18px;background:var(--soft);padding-left:12px;font-size:14px}.page span{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.page button{min-width:36px;min-height:34px;flex:none;font-size:17px}.page[hidden]{display:none}" +
    "textarea{display:block;width:100%;height:58px;margin-top:8px;border:0;outline:0;resize:none;background:none;color:inherit;font-size:16px;line-height:1.45}textarea::placeholder{color:var(--sub)}" +
    ".end{display:flex;align-items:center;justify-content:space-between;gap:8px}.end small{color:var(--sub);font-size:13px}.go{flex:none;width:40px;border-radius:50%;background:var(--go);color:var(--on);font-size:19px}.go:disabled{opacity:.3;cursor:default}";

  function el(tag, props, children) {
    var node = Object.assign(document.createElement(tag), props);
    (children || []).forEach(function (child) { node.append(child); });
    return node;
  }

  // 둥둥이를 누르면 뜨는 입력창
  function panel(sdk, right, bottom) {
    var withPage = true;
    var chip = el("span");
    var input = el("textarea", { maxLength: 500, placeholder: "무엇이든 물어보세요", ariaLabel: "질문" });
    var go = el("button", { className: "go", type: "button", textContent: "↑", ariaLabel: "질문 보내기", disabled: true });
    var note = el("small");
    var remove = el("button", { type: "button", textContent: "×", ariaLabel: "이 페이지 빼고 묻기" });
    var page = el("div", { className: "page" }, [chip, remove]);
    var close = el("button", { className: "x", type: "button", textContent: "×", ariaLabel: "닫기" });
    var tips = el("div", { className: "tips" }, ["세 줄로 요약해줘", "쉽게 설명해줘"].map(function (text) {
      return el("button", { type: "button", textContent: text, onclick: function () { send(text); } });
    }));
    var box = el("div", { className: "box", hidden: true, role: "dialog", ariaLabel: "이음큐브에게 물어보기" }, [
      el("div", { className: "top" }, [el("span", { textContent: "이음큐브에게 물어보세요" }), close]),
      tips,
      el("div", { className: "in" }, [el("div", {}, [page, input, el("div", { className: "end" }, [note, go])])])
    ]);
    var host = el("div");
    host.setAttribute("data-copilot-root", ""); // SDK가 이 창을 본문으로 읽지 않게 한다
    host.attachShadow({ mode: "open" }).append(el("style", { textContent: CSS }), box);
    document.body.append(host);

    function attach(on) {
      withPage = on;
      page.hidden = tips.hidden = !on;
      tips.style.display = on ? "" : "none";
      box.querySelector(".in").style.marginTop = on ? "" : "12px";
      note.textContent = on ? "새 탭에서 전송을 눌러 주세요" : "새 탭에서 바로 답합니다";
    }
    function show(on) {
      if (on) {
        attach(true);
        chip.textContent = document.title || location.hostname;
        var dark = opt.theme === "dark" || (opt.theme !== "light" && matchMedia("(prefers-color-scheme: dark)").matches);
        box.className = dark ? "box dark" : "box";
        box.style.right = Math.min(right, Math.max(12, innerWidth - 392)) + "px";
        box.style.bottom = bottom + "px";
      }
      box.hidden = !on;
      if (on) { sdk.fab.hide(); input.focus(); return; }
      sdk.fab.show();
    }
    function send(text) {
      if (!text.trim()) return;
      openAnswer(answerUrl(text, withPage));
      input.value = "";
      go.disabled = true;
      show(false);
    }

    close.onclick = function () { show(false); };
    remove.onclick = function () { attach(false); input.focus(); };
    go.onclick = function () { send(input.value); };
    input.oninput = function () { go.disabled = !input.value.trim(); };
    box.addEventListener("keydown", function (e) {
      e.stopPropagation(); // 사이트의 단축키가 글자를 가로채지 않게 한다
      if (e.isComposing || e.keyCode === 229) return; // 한글을 조합하는 중
      if (e.key === "Escape") show(false);
      if (e.key === "Enter" && !e.shiftKey && e.target === input) { e.preventDefault(); send(input.value); }
    });
    return show;
  }

  function start(sdk) {
    var offset = { right: number(opt.right, 24), bottom: number(opt.bottom, 24) };
    var options = { partner: PARTNER, theme: opt.theme || "system", offset: offset };
    if (opt.message) options.message = opt.message;
    if (INSIDE) return startInside(sdk, options);

    sdk.init(options);
    var fab = sdk.fab.element;
    if (!fab) return;
    var show = panel(sdk, offset.right, offset.bottom);
    var from = [0, 0];
    fab.addEventListener("pointerdown", function (e) { from = [e.clientX, e.clientY]; }, true);
    // SDK가 등록되지 않은 창을 열기 전에 클릭을 받아 입력창을 띄운다. 끌어서 옮긴 것은 클릭으로 치지 않는다.
    fab.addEventListener("click", function (e) {
      e.stopPropagation();
      var moved = e.detail > 0 && Math.hypot(e.clientX - from[0], e.clientY - from[1]) > 8;
      if (!moved) show(true);
    }, true);
  }

  function startInside(sdk, options) {
    var ready = false, timer;
    // 창이 본문을 달라고 할 때마다 다시 찾는다. 화면이 바뀌는 앱(SPA)에서도 지금 보는 내용을 읽는다.
    // SDK보다 먼저 등록해야 SDK가 읽기 전에 표시가 끝난다.
    window.addEventListener("message", function (e) {
      var type = e.data && e.data.type;
      if (type === "inside:collect") findContext();
      if (type === "inside:ready") { ready = true; clearTimeout(timer); }
    });

    sdk.init(options);
    sdk.on("open", function () {
      clearTimeout(timer);
      if (!ready) timer = setTimeout(function () {
        console.warn("[ieum-for-all] 이음큐브가 응답하지 않습니다. 파트너 '" + PARTNER + "'가 " +
          location.origin + "에서 허용되는지 확인해 주세요.");
      }, 10000);
    });
  }

  if (window.InsideSDK && window.InsideSDK.init) return start(window.InsideSDK);
  document.addEventListener("insidesdk:ready", function (e) { start(e.detail || window.InsideSDK); }, { once: true });
  var tag = document.createElement("script");
  tag.src = SDK;
  tag.async = true;
  tag.onerror = function () { console.warn("[ieum-for-all] 둥둥이를 불러오지 못했습니다: " + SDK); };
  document.head.appendChild(tag);
})();
