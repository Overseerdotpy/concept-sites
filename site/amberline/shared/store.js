/* Amberline demo store: one shared list of bills for every page.
   Saved in this browser only (localStorage), so a bill you send, remind or mark paid
   shows up on the dashboard, its own page, the tax pot, the forecast and the client's page.
   "Today" in this concept is Thursday 15 October 2026. */
(function () {
  var KEY = "amberline:demo:v1";
  var TODAY = new Date(2026, 9, 15);
  var EARLIER_POT = 2499.5;     // tax saved earlier this quarter (Jul to Sep)
  function iso(d) { return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0"); }
  function parse(s) { if (!s) return null; var p = s.split("-"); return new Date(+p[0], +p[1] - 1, +p[2]); }
  function seed() {
    return { v: 1, nextId: 149, feed: [
        ["in", "Oakmere Coffee opened INV-0145", "Yesterday, 16:20"],
        ["late", "Reminder sent to Haldane & Co", "5 days ago"],
        ["paid", "Brightside Studio paid $3,150", "8 Oct · $788 to your tax pot"]],
      bills: [
        { id: 145, client: "Oakmere Coffee", who: "Priya", email: "priya@oakmerecoffee.com", color: "#7A4E08", state: "in", due: "2026-10-15", note: "Opened yesterday", delay: 4,
          items: [["Menu design", 1400], ["Print-ready files", 450]], hist: [["sent", "Sent to Priya", "Thu, 1 Oct, 9:12"], ["open", "Priya opened it", "Wed, 14 Oct, 16:20"]] },
        { id: 139, client: "Haldane & Co", who: "Tom", email: "tom@haldane.co", color: "#883327", state: "late", due: "2026-10-03", note: "Reminder sent 5 days ago", delay: 37,
          items: [["Pitch deck design", 1500], ["Two rounds of changes", 300]], hist: [["sent", "Sent to Tom", "Sat, 19 Sep, 11:05"], ["open", "Tom opened it", "Sun, 20 Sep, 8:47"], ["late", "Due date passed", "Sat, 3 Oct"], ["remind", "Friendly reminder sent", "Sat, 10 Oct, 9:00"]] },
        { id: 148, client: "Kestrel Films", who: "Jonah", email: "jonah@kestrelfilms.com", color: "#3F483F", state: "draft", due: null, note: "Not sent yet", delay: 3,
          items: [["Title cards", 2600], ["Animated end credits", 1000]], hist: [["draft", "Draft saved", "Tue, 13 Oct, 18:30"]] },
        { id: 147, client: "Northvale Expeditions", who: "Erik", email: "erik@northvale.co", color: "#386B94", state: "in", due: "2026-10-24", note: "Opened 2 days ago", delay: 10,
          items: [["Trail guide layout", 2000], ["Map illustrations", 400]], hist: [["sent", "Sent to Erik", "Sat, 10 Oct, 10:15"], ["open", "Erik opened it", "Tue, 13 Oct, 7:58"]] },
        { id: 146, client: "Fernhill Bakery", who: "Rosa", email: "rosa@fernhillbakery.com", color: "#A46D1A", state: "in", due: "2026-10-29", note: "Not opened yet", delay: 6,
          items: [["Packaging labels", 980]], hist: [["sent", "Sent to Rosa", "Thu, 15 Oct, 8:30"]] },
        { id: 142, client: "Brightside Studio", who: "Maya", email: "maya@brightside.studio", color: "#286648", state: "paid", due: "2026-10-09", note: "Paid 8 Oct", paidOn: "8 Oct", tax: 787.5, delay: 0,
          items: [["Brand refresh", 2700], ["Social templates", 450]], hist: [["sent", "Sent to Maya", "Fri, 25 Sep, 14:02"], ["open", "Maya opened it", "Fri, 25 Sep, 15:40"], ["paid", "Maya paid by card", "Thu, 8 Oct, 12:11"]] },
        { id: 141, client: "Lumen Press", who: "Ines", email: "ines@lumenpress.com", color: "#215039", state: "paid", due: "2026-10-01", note: "Paid 30 Sep", paidOn: "30 Sep", tax: 525, delay: 0,
          items: [["Book cover", 2100]], hist: [["sent", "Sent to Ines", "Thu, 17 Sep, 10:20"], ["open", "Ines opened it", "Fri, 18 Sep, 9:03"], ["paid", "Ines paid by bank transfer", "Wed, 30 Sep, 16:45"]] }
      ] };
  }
  var mem = null;
  function load() {
    if (mem) return mem;
    try { var raw = localStorage.getItem(KEY); if (raw) { var s = JSON.parse(raw); if (s && s.v === 1 && Array.isArray(s.bills)) return (mem = s); } } catch (e) {}
    return (mem = seed());
  }
  function save() { try { localStorage.setItem(KEY, JSON.stringify(mem)); } catch (e) {} }
  function rate() { var r = 25; try { r = parseInt(localStorage.getItem("amberline:rate"), 10) || 25; } catch (e) {} return r / 100; }
  function amt(b) { return b.items.reduce(function (a, x) { return a + Number(x[1]); }, 0); }
  function get(id) { id = Number(id); return load().bills.filter(function (b) { return b.id === id; })[0] || null; }
  function usd(n) { return "$" + Math.round(n).toLocaleString("en-US"); }
  function feed(kind, text, sub) { var s = load(); s.feed.unshift([kind, text, sub]); s.feed = s.feed.slice(0, 12); }
  function change(id, fn) { var b = get(id); if (!b) return null; fn(b); save(); return b; }
  var AL = {
    TODAY: TODAY, iso: iso, parse: parse, amount: amt, rate: rate,
    bills: function () { return load().bills.slice(); },
    get: get,
    feed: function () { return load().feed.slice(); },
    pot: function () { return EARLIER_POT + load().bills.reduce(function (a, b) { return a + (b.state === "paid" ? (b.tax || 0) : 0); }, 0); },
    earlierPot: EARLIER_POT,
    // money that arrived in October: a bill paid on 30 Sep is paid, but not this month
    paidThisMonth: function (b) { return b.state === "paid" && (b.paidOn === "Today" || / Oct$/.test(b.paidOn || "")); },
    potItems: function () {
      var list = load().bills.filter(function (b) { return b.state === "paid" && b.tax; }).map(function (b) { return [b.client, b.paidOn || "Today", b.tax, b.id, amt(b)]; });
      return list.concat([["Earlier this quarter", "Jul to Sep", EARLIER_POT, 0, 9998]]);
    },
    add: function (o) {
      var s = load(), id = s.nextId++;
      var due = new Date(TODAY); due.setDate(due.getDate() + (o.dueDays || 14));
      var b = { id: id, client: o.client, who: o.who || o.client, email: o.email, color: o.color || "#173A2B", state: "in", due: iso(due), note: "Sent just now", delay: o.delay || 3,
        items: o.items, tone: o.tone || "friendly", remind: o.remind !== false, from: o.from || "Studio Ash", hist: [["sent", "Sent to " + (o.who || o.client), "Just now"]] };
      s.bills.unshift(b); feed("in", "Bill sent to " + b.client, "Just now · " + usd(amt(b))); save(); return b;
    },
    send: function (id) { return change(id, function (b) { var d = new Date(TODAY); d.setDate(d.getDate() + 14); b.state = "in"; b.due = iso(d); b.note = "Sent just now"; b.hist.push(["sent", "Sent to " + b.who, "Just now"]); feed("in", "Bill sent to " + b.client, "Just now · " + usd(amt(b))); }); },
    remind: function (id, tone) { return change(id, function (b) { var t = tone === "final" ? "Final notice" : tone === "direct" ? "Direct reminder" : "Friendly reminder"; b.note = "Reminder sent just now"; b.hist.push(["remind", t + " sent", "Just now"]); feed("late", "Reminder sent to " + b.client, "Just now · " + t.toLowerCase().replace(" reminder", " tone")); }); },
    open: function (id) { return change(id, function (b) { if (b.hist.some(function (h) { return h[0] === "open"; })) return; b.hist.push(["open", b.who + " opened it", "Just now"]); if (b.state === "in") b.note = "Opened just now"; feed("in", b.client + " opened INV-0" + b.id, "Just now"); }); },
    markPaid: function (id, how) {
      return change(id, function (b) {
        if (b.state === "paid") return;
        var a = amt(b); b.state = "paid"; b.note = "Paid today"; b.paidOn = "Today"; b.tax = Math.round(a * rate() * 100) / 100;
        b.hist.push(["paid", how || "Marked as paid", "Just now"]);
        feed("paid", b.client + " paid " + usd(a), "Just now · " + usd(b.tax) + " to your tax pot");
      });
    },
    reset: function () { try { localStorage.removeItem(KEY); localStorage.removeItem("amberline:last-bill"); } catch (e) {} mem = null; },
    clientLink: function (b, base) {
      return base + "?id=" + b.id + "&to=" + encodeURIComponent(b.client) + "&who=" + encodeURIComponent(b.who) + "&email=" + encodeURIComponent(b.email) +
        "&due=" + Math.max(1, Math.round(((parse(b.due) || TODAY) - TODAY) / 864e5) || 14) + "&from=" + encodeURIComponent(b.from || "Studio Ash") + "&items=" + encodeURIComponent(JSON.stringify(b.items));
    }
  };
  window.AL = AL;
})();
