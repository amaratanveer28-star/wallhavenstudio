const CATS = ["KPK", "Kashmir", "Sindh", "Balochistan", "Punjab", "Gilgit-Baltistan", "World", "Abstract Art"];
const RES = [["All", "All resolutions"], ["UHD", "UltraHD 4K"], ["WIDE", "Widescreen 16:9"], ["MOBILE", "Mobile / iPhone"], ["DUAL", "Dual monitor"]];
const PER_PAGE = 9;
const TITLES = { latest: "Latest wallpapers", top: "Top rated wallpapers", favs: "Your favourites" };
const THEMES = ["silver", "gray", "black"];

let items = [];
let pageItems = [];
let openIndex = 0;
let toastTimer;
const favs = new Set(JSON.parse(localStorage.getItem("wh-favs") || "[]"));
const state = { view: "latest", cat: "All", res: "All", q: "", sort: "new", ori: "land", page: 1 };
const artCache = {};

// ---------- photos ----------

function makePhoto(num, info, ext) {
  return {
    id: 5000 + num,
    order: 5000 + num,
    url: "images/" + num + "." + (ext || "jpg"),
    name: info.name || "Wallpaper " + num,
    cat: info.cat || "World",
    tags: info.tags || ["WIDE"],
    rate: info.rate || 4.5,
    dl: info.dl || 0
  };
}

// data.js ke baad wali nayi photos dhoondta hai: 101.jpg, 102.jpg ...
// 3 number lagataar na milen to ruk jata hai
function findNewPhotos(num, missed) {
  if (missed >= 3 || location.protocol === "file:") return;

  const types = ["jpg", "jpeg", "png", "webp"];

  function tryType(i) {
    if (i === types.length) {
      findNewPhotos(num + 1, missed + 1);
      return;
    }
    $.ajax({ url: "images/" + num + "." + types[i], type: "HEAD" })
      .done(function () {
        items.push(makePhoto(num, {}, types[i]));
        render();
        findNewPhotos(num + 1, 0);
      })
      .fail(function () {
        tryType(i + 1);
      });
  }

  tryType(0);
}

// photo ho to file ka path, abstract art ho to SVG bana kar do
function imageSrc(item) {
  if (item.url) return item.url;

  const portrait = state.ori === "port";
  const key = item.id + state.ori;
  if (!artCache[key]) {
    const svg = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="' + (portrait ? "195 0 250 400" : "0 0 640 400") + '">' +
      GEN[item.style](rng(item.seed)) + "</svg>";
    artCache[key] = "data:image/svg+xml;utf8," + encodeURIComponent(svg);
  }
  return artCache[key];
}

// ---------- download ----------

function saveFile(href, name) {
  const link = $("<a>").attr({ href: href, download: name }).appendTo("body");
  link[0].click();
  link.remove();
  toast("Download started: " + name);
}

function download(item) {
  const portrait = state.ori === "port";
  const name = item.name.replace(/[^\w\- ]/g, "").trim() || "wallpaper";

  // landscape photo seedhi original file se download hoti hai
  if (item.url && !portrait) {
    const ext = item.file ? item.file.name.split(".").pop() : item.url.split(".").pop();
    saveFile(item.url, name + "." + ext);
    return;
  }

  const img = new Image();
  img.onload = function () {
    let w = 1920, h = 1200;

    if (item.url) {
      // beech me se 9:16 hissa kaat lo
      h = img.naturalHeight;
      w = Math.min(img.naturalWidth, Math.round(h * 9 / 16));
    } else if (portrait) {
      w = 1080;
      h = 1920;
    }

    const canvas = $("<canvas>").attr({ width: w, height: h })[0];
    const ctx = canvas.getContext("2d");

    if (item.url) {
      ctx.drawImage(img, (img.naturalWidth - w) / 2, 0, w, h, 0, 0, w, h);
    } else {
      ctx.drawImage(img, 0, 0, w, h);
    }

    try {
      canvas.toBlob(function (blob) {
        const link = URL.createObjectURL(blob);
        saveFile(link, name + (portrait ? " portrait" : "") + ".jpg");
        setTimeout(function () { URL.revokeObjectURL(link); }, 1500);
      }, "image/jpeg", 0.92);
    } catch (e) {
      toast("Portrait download GitHub ya local server par chalega");
    }
  };
  img.onerror = function () { toast("Could not download this wallpaper"); };
  img.src = imageSrc(item);
}

// ---------- page ----------

function escapeText(text) {
  return $("<div>").text(text).html().replace(/"/g, "&quot;");
}

function starText(rate) {
  const full = Math.round(rate);
  return "★".repeat(full) + "☆".repeat(5 - full);
}

function toast(msg) {
  $("#toast").text(msg).addClass("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(function () { $("#toast").removeClass("show"); }, 3000);
}

function filtered() {
  const q = state.q.toLowerCase();
  const list = items.filter(function (x) {
    return (state.cat === "All" || x.cat === state.cat) &&
      (state.res === "All" || x.tags.includes(state.res)) &&
      (x.name + " " + x.cat).toLowerCase().includes(q) &&
      (state.view !== "favs" || favs.has(x.id));
  });

  const sort = state.view === "top" ? "rate" : state.sort;
  return list.sort(function (a, b) {
    if (sort === "rate") return b.rate - a.rate || b.dl - a.dl;
    if (sort === "dl") return b.dl - a.dl;
    return b.order - a.order;
  });
}

function cardHtml(x, i) {
  const name = escapeText(x.name);
  return `<div class="card" data-i="${i}" tabindex="0" role="button" aria-label="Open ${name}">
    <img loading="lazy" src="${imageSrc(x)}" alt="${name} wallpaper">
    <button class="card-dl" aria-label="Download ${name}">⬇ Download</button>
    <button class="fav ${favs.has(x.id) ? "on" : ""}" aria-label="Favourite">♥</button>
    <div class="m">
      <div class="t">${name}</div>
      <div class="r"><span>${x.tags.join(" ")}</span><span class="st">${starText(x.rate)}</span></div>
    </div>
  </div>`;
}

function renderPager(pages) {
  let html = `<button data-p="${state.page - 1}" ${state.page === 1 ? "disabled" : ""}>« Previous</button>`;
  let last = 0;

  for (let i = 1; i <= pages; i++) {
    if (i !== 1 && i !== pages && Math.abs(i - state.page) > 1) continue;
    if (i - last > 1) html += "<span>…</span>";
    html += `<button data-p="${i}" class="${i === state.page ? "on" : ""}">${i}</button>`;
    last = i;
  }

  html += `<button data-p="${state.page + 1}" ${state.page === pages ? "disabled" : ""}>Next »</button>`;
  $("#pg").html(html);
}

function renderSidebar() {
  $("#cats").html(["All"].concat(CATS).map(function (c) {
    return `<button class="chip ${state.cat === c ? "on" : ""}" data-c="${c}">${c === "All" ? "All categories" : c}</button>`;
  }).join(""));

  $("#res").html(RES.map(function (r) {
    return `<button class="chip ${state.res === r[0] ? "on" : ""}" data-r="${r[0]}">${r[1]}</button>`;
  }).join(""));
}

function render() {
  const list = filtered();
  const pages = Math.max(1, Math.ceil(list.length / PER_PAGE));
  state.page = Math.min(Math.max(1, state.page), pages);
  pageItems = list.slice((state.page - 1) * PER_PAGE, state.page * PER_PAGE);

  $("#title").text(TITLES[state.view]);
  $("#count").text(`${list.length} wallpapers · page ${state.page} of ${pages}`);
  $("#grid").toggleClass("port", state.ori === "port")
    .html(pageItems.map(cardHtml).join("") || '<div class="empty">No wallpapers found here yet.</div>');

  renderPager(pages);
  renderSidebar();
}

function goTo(page) {
  state.page = page;
  render();
  window.scrollTo({ top: 0, behavior: "smooth" });
}

function openPreview(i) {
  openIndex = i;
  const x = pageItems[i];
  const name = escapeText(x.name);
  const dialog = $("#dlg")[0];

  $("#dbody").html(`<img class="${x.url ? "photo" : ""}" src="${imageSrc(x)}" alt="${name}">
    <div class="mb">
      <h2>${name}</h2><span class="tag">${x.cat}</span>
      <span class="st">${starText(x.rate)}</span>
      <span class="sp"></span>
      <button class="btn go" id="dl">⬇ Download</button>
      <button class="btn" id="pv">‹ Prev</button>
      <button class="btn" id="nx">Next ›</button>
      <button class="btn" id="cl">Close</button>
    </div>`);

  $(dialog).toggleClass("port", state.ori === "port");
  if (!dialog.open) dialog.showModal();
}

function step(dir) {
  openPreview((openIndex + dir + pageItems.length) % pageItems.length);
}

function setTheme(theme) {
  $("html").attr("data-theme", theme);
  $("#th").text("◐ " + theme.charAt(0).toUpperCase() + theme.slice(1));
  localStorage.setItem("wh-theme2", theme);
}

// ---------- events ----------

$(function () {
  const art = Array.from({ length: 200 }, function (_, i) { return mk(i); });
  const photos = PHOTOS.map(function (info, i) { return makePhoto(i + 1, info); });
  items = photos.concat(art);

  $("#upcat").html(CATS.slice(0, -1).map(function (c) { return `<option>${c}</option>`; }).join(""));
  setTheme(localStorage.getItem("wh-theme2") || "silver");
  render();
  findNewPhotos(PHOTOS.length + 1, 0);

  $("#grid")
    .on("click", ".card", function () { openPreview($(this).data("i")); })
    .on("keydown", ".card", function (e) { if (e.key === "Enter") openPreview($(this).data("i")); })
    .on("click", ".card-dl", function (e) {
      e.stopPropagation();
      download(pageItems[$(this).parent().data("i")]);
    })
    .on("click", ".fav", function (e) {
      e.stopPropagation();
      const id = pageItems[$(this).parent().data("i")].id;
      favs.has(id) ? favs.delete(id) : favs.add(id);
      localStorage.setItem("wh-favs", JSON.stringify([...favs]));
      render();
    });

  $("#dlg")
    .on("click", function (e) { if (e.target === this) this.close(); })
    .on("click", "#dl", function () { download(pageItems[openIndex]); })
    .on("click", "#pv", function () { step(-1); })
    .on("click", "#nx", function () { step(1); })
    .on("click", "#cl", function () { $("#dlg")[0].close(); });

  $(document).on("keydown", function (e) {
    if ($("#dlg")[0].open) {
      if (e.key === "ArrowRight") step(1);
      if (e.key === "ArrowLeft") step(-1);
    }
  });

  $("#pg").on("click", "button", function () { goTo($(this).data("p")); });
  $("#cats").on("click", ".chip", function () { state.cat = $(this).data("c"); goTo(1); });
  $("#res").on("click", ".chip", function () { state.res = $(this).data("r"); goTo(1); });

  $("#nav button").on("click", function () {
    state.view = $(this).data("v");
    $(this).addClass("on").siblings().removeClass("on");
    goTo(1);
  });

  $("#ori button").on("click", function () {
    state.ori = $(this).data("o");
    $(this).addClass("on").siblings().removeClass("on");
    render();
  });

  $("#q").on("input", function () { state.q = this.value; state.page = 1; render(); });
  $("#sort").on("change", function () { state.sort = this.value; goTo(1); });

  $("#logo").on("click", function () {
    Object.assign(state, { view: "latest", cat: "All", res: "All", q: "", sort: "new", page: 1 });
    $("#q").val("");
    $("#sort").val("new");
    $("#nav button").removeClass("on").first().addClass("on");
    render();
  });

  $("#th").on("click", function () {
    const now = THEMES.indexOf($("html").attr("data-theme"));
    setTheme(THEMES[(now + 1) % THEMES.length]);
  });

  // sirf isi browser me preview, permanent karne ke liye images folder use karein
  $("#up").on("click", function () { $("#file").click(); });
  $("#file").on("change", function () {
    $.each(this.files, function (_, f) {
      const id = 9000 + items.length;
      items.push({ id: id, order: id, file: f, url: URL.createObjectURL(f), cat: $("#upcat").val(), name: f.name.replace(/\.[^.]+$/, ""), tags: ["WIDE"], rate: 5, dl: 0 });
    });
    state.cat = $("#upcat").val();
    state.view = "latest";
    goTo(1);
  });
});
