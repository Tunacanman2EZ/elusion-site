/* clips.js - the game's clips play themselves (3 Dec, the owner: "videos
   auto play when scrolled onto").

   Every <video data-autoplay> plays, muted and looping, while at least half
   of it is on screen, and pauses when it leaves, so only what is being looked
   at plays. Each loads when it comes within 400px of the screen, not before.

   Its controls stay: a clip someone pauses stays paused until they play it
   again, scrolling or not. Nothing plays by itself for anyone who asks for
   less motion or to save data - they press play, as before. */
(function () {
  var clips = document.querySelectorAll("video[data-autoplay]");
  if (!clips.length || !("IntersectionObserver" in window)) return;
  var still = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var saving = navigator.connection && navigator.connection.saveData;
  if (still || saving) return;

  var ours = new WeakSet();   // pauses made here, not by the visitor
  clips.forEach(function (v) {
    v.muted = true;
    v.loop = true;
    v.addEventListener("pause", function () {
      if (ours.has(v)) { ours.delete(v); return; }
      v.setAttribute("data-held", "");
    });
    v.addEventListener("play", function () { v.removeAttribute("data-held"); });
  });

  var near = new IntersectionObserver(function (entries) {
    entries.forEach(function (e) {
      if (!e.isIntersecting) return;
      e.target.preload = "auto";
      near.unobserve(e.target);
    });
  }, { rootMargin: "400px 0px" });

  var seen = new IntersectionObserver(function (entries) {
    entries.forEach(function (e) {
      var v = e.target;
      if (e.isIntersecting) {
        if (v.hasAttribute("data-held")) return;
        var p = v.play();
        if (p && p.catch) p.catch(function () {});
      } else if (!v.paused) {
        ours.add(v);
        v.pause();
      }
    });
  }, { threshold: 0.5 });

  clips.forEach(function (v) { near.observe(v); seen.observe(v); });
})();
