(function () {
  'use strict';

  var envelopeOverlay = document.getElementById('envelope-overlay');
  var envelope = document.getElementById('envelope');
  var letterContainer = document.getElementById('letter-container');
  var chapters = document.querySelectorAll('.chapter');
  var navDots = document.querySelectorAll('.nav-dot');
  var body = document.body;

  function scrollToChapter(chapterId) {
    var el = document.getElementById(chapterId);
    if (el) { el.scrollIntoView({ behavior: 'smooth', block: 'start' }); }
  }

  function scrollToChapterInstant(chapterId) {
    var el = document.getElementById(chapterId);
    if (el) { el.scrollIntoView({ behavior: 'instant', block: 'start' }); }
  }

  var currentChapter = 0;
  function updateNavHighlight(chapterNum) {
    if (chapterNum === currentChapter) return;
    currentChapter = chapterNum;
    navDots.forEach(function (dot) {
      var target = parseInt(dot.getAttribute('data-target'), 10);
      if (target === chapterNum) { dot.classList.add('active'); }
      else { dot.classList.remove('active'); }
    });
    updateBodyBackground(chapterNum);
  }

  function updateBodyBackground(chapterNum) {
    for (var i = 1; i <= 5; i++) { body.classList.remove('chapter-' + i); }
    body.classList.add('chapter-' + chapterNum);
  }

  var observer = new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
      if (entry.isIntersecting) {
        var chapterEl = entry.target;
        var chapterNum = parseInt(chapterEl.getAttribute('data-chapter'), 10);
        chapterEl.classList.add('visible');
        updateNavHighlight(chapterNum);
      }
    });
  }, { root: null, rootMargin: '-20% 0px -60% 0px', threshold: 0 });

  chapters.forEach(function (chapter) { observer.observe(chapter); });

  navDots.forEach(function (dot) {
    dot.addEventListener('click', function (e) {
      e.preventDefault();
      var targetId = 'chapter-' + this.getAttribute('data-target');
      scrollToChapter(targetId);
    });
  });

  /* ---- 新流程：展示信 → 10s后弹窗 → 点击"是"进入信封 / "否"则10s后再弹 ---- */
  var sendDialog = document.getElementById('send-dialog');
  var btnYes = document.getElementById('btn-send-yes');
  var btnNo = document.getElementById('btn-send-no');
  var dialogTimer = null;
  var audioCtx = null;
  var craneBuffer = null;

  /* 阶段1：页面加载时，信封隐藏，展示信的末尾（第五章底部） */
  envelopeOverlay.style.display = 'none';
  letterContainer.classList.add('visible');
  var chapter5 = document.getElementById('chapter-5');
  if (chapter5) { chapter5.classList.add('visible'); }
  updateBodyBackground(5);
  updateNavHighlight(5);
  /* 滚动到页面最底端 */
  setTimeout(function () {
    window.scrollTo({ top: document.body.scrollHeight, behavior: 'instant' });
  }, 100);

  function showDialog() {
    if (sendDialog) { sendDialog.classList.add('show'); }
  }

  function scheduleDialog() {
    dialogTimer = setTimeout(showDialog, 7000);
  }

  function goToEnvelope() {
    if (dialogTimer) { clearTimeout(dialogTimer); dialogTimer = null; }
    setTimeout(function () {
      envelopeOverlay.style.display = '';
      envelopeOverlay.style.transform = 'translateY(-100%)';
      envelopeOverlay.style.transition = 'transform 0.9s cubic-bezier(0.4, 0, 0.2, 1)';
      envelopeOverlay.offsetHeight;
      envelopeOverlay.style.transform = 'translateY(0)';
    }, 400);
    setTimeout(function () {
      envelopeOverlay.style.transform = '';
      envelopeOverlay.style.transition = '';
      envelope.classList.add('revealed');
    }, 1400);
    /* 信封停留片刻后从中心缩小消失 */
    setTimeout(function () {
      envelope.classList.add('shrinking');
    }, 3500);
    setTimeout(function () {
      envelope.style.display = 'none';
      letterContainer.style.display = 'none';
      /* 播放鹤鸣 */
      playCraneCall();
    }, 5000);
  }

  /* 首次10s后弹出 */
  scheduleDialog();

  /* 点击"是"：跳转到信封界面，播放提示音 */
  btnYes.addEventListener('click', function () {
    if (sendDialog) { sendDialog.classList.remove('show'); }
    /* 利用用户手势解锁音频播放 */
    var audioCrane = document.getElementById('audio-crane');
    if (audioCrane) {
      audioCrane.volume = 0; audioCrane.currentTime = 0;
      audioCrane.play().then(function () {
        /* 播放成功即解锁，暂停等待后续播放 */
        audioCrane.pause(); audioCrane.currentTime = 0;
      }).catch(function () {});
    }
    playChimeFile();
    goToEnvelope();
  });

  /* 点击"否"：关闭弹窗，10s后再次弹出 */
  btnNo.addEventListener('click', function () {
    if (sendDialog) { sendDialog.classList.remove('show'); }
    scheduleDialog();
  });

  var audioChime = document.getElementById('audio-chime');
  function playChimeFile() {
    /* 优先用 Audio 元素播放 */
    if (audioChime) {
      audioChime.volume = 0.5; audioChime.currentTime = 0;
      var p = audioChime.play();
      if (p && p.then) {
        p.then(function () {}).catch(function () {
          /* 文件播放失败，用 Web Audio 生成提示音 */
          playBeep();
        });
      }
    } else {
      playBeep();
    }
  }

  function playBeep() {
    try {
      var ctx = new (window.AudioContext || window.webkitAudioContext)();
      if (ctx.state === 'suspended') { ctx.resume(); }
      var osc = ctx.createOscillator();
      var gain = ctx.createGain();
      osc.connect(gain); gain.connect(ctx.destination);
      osc.type = 'sine';
      osc.frequency.setValueAtTime(800, ctx.currentTime);
      osc.frequency.setValueAtTime(1000, ctx.currentTime + 0.1);
      gain.gain.setValueAtTime(0.3, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.4);
      osc.start(ctx.currentTime); osc.stop(ctx.currentTime + 0.4);
    } catch (e) { /* 静默失败 */ }
  }

  function playCraneCall() {
    var audioCrane = document.getElementById('audio-crane');
    if (audioCrane) {
      audioCrane.volume = 0.9;
      audioCrane.currentTime = 0;
      audioCrane.play().catch(function () {});
    }
  }

  function init() {
    setTimeout(function () {
      var toast = document.getElementById('letter-toast');
      if (toast) {
        toast.classList.add('show');
        setTimeout(function () { toast.classList.remove('show'); }, 5000);
      }
    }, 300);
  }

  if (document.readyState === 'loading') { document.addEventListener('DOMContentLoaded', init); }
  else { init(); }
})();
