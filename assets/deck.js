/* PC & Code Lab - Zero-dependency Offline Slide Engine (file:/// safe, Chinese-first) */
(function () {
  "use strict";

  var slides = Array.prototype.slice.call(document.querySelectorAll(".slide"));
  if (!slides.length) return;

  var currentIndex = 0;

  var counterEl = document.getElementById("slideCounter");
  var progressEl = document.getElementById("progressFill");
  var prevBtn = document.getElementById("prevBtn");
  var nextBtn = document.getElementById("nextBtn");
  var fsBtn = document.getElementById("fsBtn");
  var timerEl = document.getElementById("lessonTimer");
  var cueDrawer = document.getElementById("teacherCueDrawer");
  var cueText = document.getElementById("teacherCueText");

  function clampIndex(idx) {
    if (idx < 0) return 0;
    if (idx >= slides.length) return slides.length - 1;
    return idx;
  }

  function showSlide(idx) {
    currentIndex = clampIndex(idx);
    slides.forEach(function (slide, i) {
      slide.classList.toggle("active", i === currentIndex);
      if (i === currentIndex) slide.scrollTop = 0;
    });

    if (counterEl) {
      counterEl.textContent = (currentIndex + 1) + " / " + slides.length;
    }
    if (progressEl) {
      var pct = ((currentIndex + 1) / slides.length) * 100;
      progressEl.style.width = pct.toFixed(1) + "%";
    }
    if (prevBtn) prevBtn.disabled = currentIndex === 0;
    if (nextBtn) nextBtn.disabled = currentIndex === slides.length - 1;

    if (cueText) {
      var note = slides[currentIndex].getAttribute("data-note") || "本页无额外提示。";
      cueText.textContent = note;
    }

    try {
      window.location.hash = "s" + (currentIndex + 1);
    } catch (e) {}

    window.dispatchEvent(
      new CustomEvent("slidechange", { detail: { index: currentIndex, slide: slides[currentIndex] } })
    );
  }

  function nextSlide() {
    if (currentIndex < slides.length - 1) showSlide(currentIndex + 1);
  }

  function prevSlide() {
    if (currentIndex > 0) showSlide(currentIndex - 1);
  }

  if (prevBtn) prevBtn.addEventListener("click", prevSlide);
  if (nextBtn) nextBtn.addEventListener("click", nextSlide);

  function toggleFullscreen() {
    if (!document.fullscreenElement) {
      if (document.documentElement.requestFullscreen) {
        document.documentElement.requestFullscreen().catch(function () {});
      }
    } else {
      if (document.exitFullscreen) {
        document.exitFullscreen().catch(function () {});
      }
    }
  }

  if (fsBtn) {
    fsBtn.addEventListener("click", toggleFullscreen);
  }

  function toggleTeacherCue() {
    if (!cueDrawer) return;
    cueDrawer.classList.toggle("open");
  }

  document.addEventListener("keydown", function (e) {
    var tag = (e.target && e.target.tagName) ? e.target.tagName.toLowerCase() : "";
    if (tag === "input" || tag === "textarea") return;

    if (e.key === "ArrowRight" || e.key === "PageDown") {
      e.preventDefault();
      nextSlide();
    } else if (e.key === "ArrowLeft" || e.key === "PageUp") {
      e.preventDefault();
      prevSlide();
    } else if (e.key === "f" || e.key === "F") {
      e.preventDefault();
      toggleFullscreen();
    } else if (e.key === "t" || e.key === "T") {
      e.preventDefault();
      toggleTeacherCue();
    }
  });

  // Click-to-reveal cards
  var revealCards = document.querySelectorAll(".reveal-card");
  revealCards.forEach(function (card) {
    card.addEventListener("click", function () {
      card.classList.toggle("revealed");
    });
  });

  // 60-minute countdown timer
  var totalSeconds = 60 * 60;
  var remaining = totalSeconds;
  var timerId = null;

  function formatTime(sec) {
    var m = Math.floor(sec / 60);
    var s = sec % 60;
    return (m < 10 ? "0" : "") + m + ":" + (s < 10 ? "0" : "") + s;
  }

  function renderTimer() {
    if (!timerEl) return;
    var stateIcon = timerId ? "⏸" : "▶";
    timerEl.textContent = stateIcon + " " + formatTime(remaining);
    timerEl.classList.remove("warn", "done");
    if (remaining === 0) {
      timerEl.classList.add("done");
    } else if (remaining <= 10 * 60) {
      timerEl.classList.add("warn");
    }
  }

  if (timerEl) {
    timerEl.title = "单击开始/暂停 60 分钟计时，双击重置";
    renderTimer();

    timerEl.addEventListener("click", function () {
      if (timerId) {
        clearInterval(timerId);
        timerId = null;
        renderTimer();
      } else {
        if (remaining === 0) remaining = totalSeconds;
        timerId = setInterval(function () {
          if (remaining > 0) {
            remaining -= 1;
            renderTimer();
          } else {
            clearInterval(timerId);
            timerId = null;
            renderTimer();
          }
        }, 1000);
        renderTimer();
      }
    });

    timerEl.addEventListener("dblclick", function () {
      if (timerId) {
        clearInterval(timerId);
        timerId = null;
      }
      remaining = totalSeconds;
      renderTimer();
    });
  }

  // Interactive quiz helper (.quiz-group)
  var quizGroups = document.querySelectorAll(".quiz-group");
  quizGroups.forEach(function (group) {
    var options = group.querySelectorAll(".quiz-option");
    var feedback = group.querySelector(".quiz-feedback");
    options.forEach(function (btn) {
      btn.addEventListener("click", function () {
        var isCorrect = btn.getAttribute("data-correct") === "true";
        options.forEach(function (o) {
          o.classList.remove("correct", "wrong");
        });
        btn.classList.add(isCorrect ? "correct" : "wrong");
        if (feedback) {
          var msg = btn.getAttribute("data-msg") || (isCorrect ? "✅ 答对了！" : "❌ 再想想，提示在前面哦！");
          feedback.textContent = msg;
          feedback.style.color = isCorrect ? "#34d399" : "#fb7185";
        }
      });
    });
  });

  // Initial slide from hash (#s2)
  var initial = 0;
  if (window.location.hash && /^#s\d+$/.test(window.location.hash)) {
    initial = parseInt(window.location.hash.slice(2), 10) - 1;
  }
  showSlide(initial);
})();
