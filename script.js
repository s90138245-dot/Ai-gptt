var EMBEDDED_API_KEY = "sk-r0D5jXRcBFK3N03s72mXBWejWxyzjsknRvuqxSXWv91lI4dP";
var FIXED_MODEL = "gpt-4o-mini";
var API_URLS = ["https://api.openai.com/v1/chat/completions", "https://1xai.ir/v1/chat/completions"];

// ⚠️ کلید عمومی جدید شما در اینجا قرار گرفت
var EMAILJS_PUBLIC = "tlbAbbFFuxed5n0eO"; 
var EMAILJS_SERVICE = "service_ahuvevr";
var EMAILJS_TEMPLATE = "template_iy6tf3o";

// مقداردهی اولیه EmailJS
try { if (typeof emailjs !== "undefined") { emailjs.init(EMAILJS_PUBLIC); } } catch (e) { }

function getApiKey() {
    var s = "";
    try { s = localStorage.getItem("arzan_api_key") || localStorage.getItem("arzan_general_key") || ""; } catch (e) { }
    if (s) return s.trim();
    return (EMBEDDED_API_KEY || "").trim();
}

(function () {
    var cv = document.getElementById("stars");
    var cx = cv.getContext("2d");
    var stars = [];
    function rs() { cv.width = innerWidth; cv.height = innerHeight; }
    rs(); addEventListener("resize", rs);
    for (var i = 0; i < 160; i++) stars.push({ x: Math.random() * 2000, y: Math.random() * 2000, r: Math.random() * 1.8 + .4, s: Math.random() * .5 + .1, tw: Math.random() * 6 });
    (function anim() {
        cx.clearRect(0, 0, cv.width, cv.height);
        for (var k = 0; k < stars.length; k++) {
            var p = stars[k]; p.y += p.s; p.tw += .03;
            if (p.y > cv.height) p.y = 0;
            cx.globalAlpha = .5 + Math.sin(p.tw) * .5;
            cx.beginPath(); cx.arc(p.x % cv.width, p.y, p.r, 0, 7);
            cx.fillStyle = k % 4 === 0 ? "#c4b5fd" : "#fff"; cx.fill();
        }
        cx.globalAlpha = 1;
        requestAnimationFrame(anim);
    })();
})();

var tempEl = document.getElementById("temp");
var tempVal = document.getElementById("tempVal");
var msgEl = document.getElementById("messages");
var inputEl = document.getElementById("input");
var statusEl = document.getElementById("status");
var previewEl = document.getElementById("preview");
var sendBtn = document.getElementById("send");
var obWrap = document.getElementById("onboarding");
var obStep1 = document.getElementById("obStep1");
var obStep2 = document.getElementById("obStep2");
var userNameEl = document.getElementById("userName");
var userEmailEl = document.getElementById("userEmail");
var obError = document.getElementById("obError");
var verifyCodeEl = document.getElementById("verifyCode");
var obCodeError = document.getElementById("obCodeError");
var codeHint = document.getElementById("codeHint");
var apiKeyInput = document.getElementById("apiKeyInput");
var startBtn = document.getElementById("startBtn");
var verifyBtn = document.getElementById("verifyBtn");
var resendBtn = document.getElementById("resendBtn");

var pendingImages = [];
var pendingFiles = [];
var awaitingAfterLogin = false;
var pendingName = "";
var pendingEmail = "";
var pendingCode = "";
var profile = null;

try { profile = JSON.parse(localStorage.getItem("arzan_profile") || "null"); } catch (e) { }
try { apiKeyInput.value = getApiKey(); } catch (e) { }

var history = [{ role: "system", content: "تو ارزون هوش هستی، فقط با مدل ChatGPT جواب می‌دهی. فارسی، صمیمی و دقیق باش." }];
if (profile && profile.name && profile.verified) {
    history[0].content = "تو ارزون هوش هستی. کاربر " + profile.name + " نام دارد. فارسی و صمیمی جواب بده.";
}

function isVerified() { return !!(profile && profile.name && profile.email && profile.verified); }
function getGreeting() {
    if (isVerified()) return "سلام " + profile.name + "! من ChatGPT ارزون هوش هستم 🌌 بنویس تا جواب بدهم.";
    return "سلام! من ChatGPT ارزون هوش هستم 🌌 بنویس تا جواب بدهم.";
}

function showOnboarding() {
    obWrap.classList.add("show");
    obStep1.style.display = "block";
    obStep2.style.display = "none";
}
function showCodeStep() {
    obStep1.style.display = "none";
    obStep2.style.display = "block";
}

tempEl.oninput = function () { tempVal.textContent = tempEl.value; };

document.getElementById("saveKeys").onclick = function () {
    try {
        localStorage.setItem("arzan_api_key", apiKeyInput.value.trim());
        statusEl.textContent = "کلید ذخیره شد ✨ حالا پیام بده";
    } catch (e) { statusEl.textContent = "ذخیره نشد"; }
};

function makeCode() { return Math.floor(100000 + Math.random() * 900000).toString(); }

// ⚠️ تابع ارسال ایمیل (اصلاح شده برای هماهنگی با {{user_email}} در قالب)
async function sendLoginEmail(name, email, code) {
    if (typeof emailjs === "undefined") throw new Error("emailjs-load");
    
    // فقط user_email را می‌فرستیم تا با قالب شما هماهنگ باشد
    return emailjs.send(EMAILJS_SERVICE, EMAILJS_TEMPLATE, {
        user_email: email,   
        user_name: name,
        code: code,
        time: "15 minutes"
    });
}

startBtn.onclick = async function () {
    var n = userNameEl.value.trim();
    var m = userEmailEl.value.trim();
    obError.textContent = "";
    
    if (n.length < 2) { obError.textContent = "یه اسم بذار، حداقل ۲ حرف"; return; }
    if (!/.+@.+\..+/.test(m)) { obError.textContent = "ایمیل درست وارد کن"; return; }
    
    pendingName = n;
    pendingEmail = m;
    pendingCode = makeCode();
    
    startBtn.disabled = true;
    startBtn.textContent = "در حال ارسال کد... ⏳";
    
    try {
        await sendLoginEmail(n, m, pendingCode);
        codeHint.textContent = "کد ۶ رقمی به " + m + " فرستادیم. پوشه اسپم رو هم چک کن.";
        obCodeError.textContent = "";
        showCodeStep();
        verifyCodeEl.focus();
        statusEl.textContent = "کد ورود به ایمیل ارسال شد 📩";
    } catch (err) {
        var msg = (err && (err.text || err.message)) ? (err.text || err.message) : "";
        if (String(msg).toLowerCase().includes("emailjs") || msg === "emailjs-load") {
            obError.textContent = "کتابخانه ایمیل لود نشد. فیلترشکن رو خاموش کن و رفرش کن.";
        } else {
            obError.textContent = "ایمیل ارسال نشد. خطا: " + String(msg).slice(0, 150);
        }
    }
    
    startBtn.disabled = false;
    startBtn.textContent = "ارسال کد ورود 🚀";
};

verifyBtn.onclick = function () {
    var v = verifyCodeEl.value.trim();
    obCodeError.textContent = "";
    if (v !== pendingCode) {
        obCodeError.textContent = "کد درست نیست. دوباره چک کن.";
        return;
    }
    profile = { name: pendingName, email: pendingEmail, verified: true };
    try { localStorage.setItem("arzan_profile", JSON.stringify(profile)); } catch (e) { }
    history[0].content = "تو ارزون هوش هستی. کاربر " + pendingName + " نام دارد. فارسی و صمیمی جواب بده.";
    obWrap.classList.remove("show");
    statusEl.textContent = "خوش اومدی " + pendingName + " ✨";
    msgEl.innerHTML = "";
    addMsg(getGreeting(), "bot");
    inputEl.focus();
    if (awaitingAfterLogin) {
        awaitingAfterLogin = false;
        actualSend();
    }
};

resendBtn.onclick = async function () {
    obCodeError.textContent = "";
    pendingCode = makeCode();
    resendBtn.disabled = true;
    try {
        await sendLoginEmail(pendingName || userNameEl.value.trim(), pendingEmail || userEmailEl.value.trim(), pendingCode);
        obCodeError.style.color = "#6ee7b7";
        obCodeError.textContent = "کد جدید فرستاده شد ✨";
        setTimeout(function () { obCodeError.style.color = ""; obCodeError.textContent = ""; }, 3000);
    } catch (err) {
        obCodeError.textContent = "ارسال دوباره ناموفق بود. دوباره بزن.";
    }
    resendBtn.disabled = false;
};

document.getElementById("clear").onclick = function () {
    msgEl.innerHTML = "";
    history = history.slice(0, 1);
    pendingImages = []; pendingFiles = []; renderPreview();
    addMsg(getGreeting(), "bot");
};

function softRipple(btn, ev) {
    if (!btn || !ev || !ev.clientX) return;
    var r = btn.getBoundingClientRect();
    var s = document.createElement("span");
    s.className = "ripple";
    var size = Math.max(r.width, r.height);
    s.style.width = s.style.height = size + "px";
    s.style.left = (ev.clientX - r.left - size / 2) + "px";
    s.style.top = (ev.clientY - r.top - size / 2) + "px";
    btn.appendChild(s);
    setTimeout(function () { s.remove(); }, 700);
}

sendBtn.addEventListener("click", function (ev) { softRipple(sendBtn, ev); doSend(); });
document.getElementById("imgBtn").onclick = function () { document.getElementById("imgInput").click(); };
document.getElementById("fileBtn").onclick = function () { document.getElementById("fileInput").click(); };
document.getElementById("imgInput").onchange = function (e) {
    var f = e.target.files[0]; if (!f) return;
    if (f.size > 4 * 1024 * 1024) { alert("عکس حداکثر ۴ مگ باشد"); return; }
    var r = new FileReader();
    r.onload = function () { pendingImages.push({ name: f.name, dataUrl: r.result }); renderPreview(); };
    r.readAsDataURL(f); e.target.value = "";
};
document.getElementById("fileInput").onchange = function (e) {
    var f = e.target.files[0]; if (!f) return;
    var r = new FileReader();
    r.onload = function () {
        var t = String(r.result || "");
        if (t.length > 50000) t = t.slice(0, 50000) + "\n...[برش خورد]";
        pendingFiles.push({ name: f.name, text: t }); renderPreview();
    };
    r.readAsText(f); e.target.value = "";
};

function renderPreview() {
    previewEl.innerHTML = "";
    pendingImages.forEach(function (im, i) {
        var d = document.createElement("div"); d.className = "preview-item";
        var img = document.createElement("img"); img.src = im.dataUrl;
        var s = document.createElement("span"); s.textContent = im.name;
        var b = document.createElement("button"); b.textContent = "حذف";
        b.onclick = function () { pendingImages.splice(i, 1); renderPreview(); };
        d.appendChild(img); d.appendChild(s); d.appendChild(b); previewEl.appendChild(d);
    });
    pendingFiles.forEach(function (fl, i) {
        var d = document.createElement("div"); d.className = "preview-item";
        var s = document.createElement("span"); s.textContent = "فایل: " + fl.name;
        var b = document.createElement("button"); b.textContent = "حذف";
        b.onclick = function () { pendingFiles.splice(i, 1); renderPreview(); };
        d.appendChild(s); d.appendChild(b); previewEl.appendChild(d);
    });
}

function addMsg(text, cls, images) {
    var d = document.createElement("div");
    d.className = "msg " + cls; d.textContent = text;
    if (images && images.length) {
        images.forEach(function (src) {
            var im = document.createElement("img"); im.src = src; d.appendChild(im);
        });
    }
    msgEl.appendChild(d); msgEl.scrollTop = msgEl.scrollHeight;
    return d;
}

function buildUserContent(text) {
    var full = text || "";
    pendingFiles.forEach(function (fl) { full += "\n\n[محتوای فایل " + fl.name + "]:\n" + fl.text; });
    if (pendingImages.length === 0) return full || "سلام";
    var parts = [{ type: "text", text: full || "این عکس را توصیف کن" }];
    pendingImages.forEach(function (im) { parts.push({ type: "image_url", image_url: { url: im.dataUrl } }); });
    return parts;
}

function friendlyError(raw) {
    var t = (raw || "").toLowerCase();
    if (!raw) return "خطای نامشخص";
    if (t.includes("کلید تنظیم نشده")) return "کلید تنظیم نشده. بخش تنظیم کلید را باز کن.";
    if (t.includes("insufficient")) return "شارژ این کلید تمام شده.";
    if (t.includes("401") || t.includes("invalid") || t.includes("unauthorized")) return "کلید معتبر نیست (401).";
    if (t.includes("failed to fetch")) return "به شبکه وصل نشد. فیلترشکن را خاموش کن و دوباره بزن.";
    return String(raw).slice(0, 300);
}

async function postTo(urls, key, payload) {
    var last = "اتصال ناموفق بود";
    for (var i = 0; i < urls.length; i++) {
        try {
            var res = await fetch(urls[i], { method: "POST", headers: { "Content-Type": "application/json", "Authorization": "Bearer " + key }, body: JSON.stringify(payload) });
            var txt = await res.text();
            if (txt.trim().startsWith("<") || txt.includes("405 Not Allowed")) { last = "آدرس جواب نداد"; continue; }
            var data = null;
            try { data = JSON.parse(txt); } catch (err) { throw new Error(txt.slice(0, 300)); }
            if (!res.ok) {
                var m = (data && data.error && (data.error.message || data.error.code)) ? JSON.stringify(data.error) : txt;
                throw new Error(m.slice(0, 400));
            }
            if (data.choices && data.choices[0] && data.choices[0].message) return data.choices[0].message.content;
            if (typeof data.message === "string") return data.message;
            throw new Error("پاسخ نامعتبر بود");
        } catch (e) { last = e.message; if (last.toLowerCase().includes("insufficient") || last.includes("401")) throw new Error(last); }
    }
    throw new Error(last);
}

function doSend() {
    if (!isVerified()) {
        awaitingAfterLogin = true;
        if (profile && profile.name && !profile.verified) {
            try { userNameEl.value = profile.name || ""; userEmailEl.value = profile.email || ""; } catch (e) { }
        }
        showOnboarding();
        return;
    }
    actualSend();
}

async function actualSend() {
    var text = inputEl.value.trim();
    if (!text && pendingImages.length === 0 && pendingFiles.length === 0) return;
    var apiKey = getApiKey();
    if (!apiKey) {
        addMsg("خطا: کلید تنظیم نشده", "bot");
        statusEl.textContent = "اول از بخش تنظیم کلید کلید را ذخیره کن";
        return;
    }
    var content = buildUserContent(text);
    var showImgs = pendingImages.map(function (x) { return x.dataUrl; });
    addMsg((text || "ارسال عکس") + (pendingFiles.length ? " [" + pendingFiles.length + " فایل]" : ""), "user", showImgs);
    history.push({ role: "user", content: content });
    inputEl.value = ""; pendingImages = []; pendingFiles = []; renderPreview();
    var loading = addMsg("ChatGPT در حال فکر کردن... ✨", "bot");
    sendBtn.classList.add("sending");
    var temp = parseFloat(tempEl.value);
    try {
        var reply = await postTo(API_URLS, apiKey, { model: FIXED_MODEL, messages: history, temperature: temp });
        history.push({ role: "assistant", content: reply });
        loading.textContent = reply;
        statusEl.textContent = "وصل شد با ChatGPT ✨";
    } catch (e) {
        loading.textContent = "خطا: " + friendlyError(e.message || e);
        statusEl.textContent = "خطا در اتصال";
    }
    sendBtn.classList.remove("sending");
    msgEl.scrollTop = msgEl.scrollHeight;
}

inputEl.addEventListener("keydown", function (e) { if (e.key === "Enter") doSend(); });

renderPreview();
addMsg(getGreeting(), "bot");
if (!getApiKey()) {
    statusEl.textContent = "کلید تنظیم نشده";
        }
