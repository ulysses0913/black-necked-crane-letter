(function () {
  'use strict';

  // ====== DOM 引用 ======
  var envelopeOverlay = document.getElementById('envelope-overlay');
  var envelope = document.getElementById('envelope');
  var letterContainer = document.getElementById('letter-container');
  var chapters = document.querySelectorAll('.chapter');
  var navDots = document.querySelectorAll('.nav-dot');
  var body = document.body;

  // ====== 滚动到指定章节 ======
  function scrollToChapter(chapterId) {
    var el = document.getElementById(chapterId);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }

  // ====== 更新导航高亮 ======
  var currentChapter = 0;

  function updateNavHighlight(chapterNum) {
    if (chapterNum === currentChapter) return;
    currentChapter = chapterNum;

    navDots.forEach(function (dot) {
      var target = parseInt(dot.getAttribute('data-target'), 10);
      if (target === chapterNum) {
        dot.classList.add('active');
      } else {
        dot.classList.remove('active');
      }
    });

    updateBodyBackground(chapterNum);
  }

  // ====== 页面背景切换 ======
  function updateBodyBackground(chapterNum) {
    // 清除所有章节 class
    for (var i = 1; i <= 5; i++) {
      body.classList.remove('chapter-' + i);
    }
    // 设置当前章节 class，触发 CSS 背景图片切换
    body.classList.add('chapter-' + chapterNum);
  }

  // ====== Intersection Observer ======
  var observerOptions = {
    root: null,
    rootMargin: '-20% 0px -60% 0px',
    threshold: 0
  };

  var observer = new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
      if (entry.isIntersecting) {
        var chapterEl = entry.target;
        var chapterNum = parseInt(chapterEl.getAttribute('data-chapter'), 10);

        // 触发章节淡入
        chapterEl.classList.add('visible');

        // 更新导航
        updateNavHighlight(chapterNum);
      }
    });
  }, observerOptions);

  chapters.forEach(function (chapter) {
    observer.observe(chapter);
  });

  // ====== 导航点击事件 ======
  navDots.forEach(function (dot) {
    dot.addEventListener('click', function (e) {
      e.preventDefault();
      var targetId = 'chapter-' + this.getAttribute('data-target');
      scrollToChapter(targetId);
    });
  });

  // ====== 信封点击 → 展开 → 进入正文 ======
  var envelopeOpened = false;

  envelope.addEventListener('click', function () {
    if (envelopeOpened) return;
    envelopeOpened = true;

    // 阶段2: 展开信封
    envelope.classList.add('opening');

    // 等待展开动画完成后过渡到正文
    setTimeout(function () {
      envelopeOverlay.classList.add('fade-out');
      letterContainer.classList.add('visible');

      // 显示第一个章节
      var firstChapter = document.getElementById('chapter-1');
      if (firstChapter) {
        firstChapter.classList.add('visible');
      }
      updateNavHighlight(1);
    }, 1200);

    // 信封覆盖层动画结束后隐藏
    setTimeout(function () {
      envelopeOverlay.style.display = 'none';
    }, 2000);
  });

  // ====== 手机提示音 ======
  var audioChime = document.getElementById('audio-chime');

  function playChimeFile() {
    if (!audioChime) return;
    audioChime.volume = 0.5;
    audioChime.currentTime = 0;
    var p = audioChime.play();
    if (p && p.catch) {
      p.catch(function () {
        // 被阻止，等待首次交互
        var onInteract = function () {
          audioChime.currentTime = 0;
          audioChime.play().catch(function () {});
          document.removeEventListener('click', onInteract);
          document.removeEventListener('touchstart', onInteract);
          document.removeEventListener('keydown', onInteract);
        };
        document.addEventListener('click', onInteract);
        document.addEventListener('touchstart', onInteract);
        document.addEventListener('keydown', onInteract);
      });
    }
  }

  // ====== 初始化 ======
  function init() {
    // 立即播放提示音
    playChimeFile();

    // 弹窗滑入
    setTimeout(function () {
      var toast = document.getElementById('letter-toast');
      if (toast) {
        toast.classList.add('show');
        setTimeout(function () { toast.classList.remove('show'); }, 2500);
      }
    }, 300);

    // 信封淡入
    setTimeout(function () {
      envelope.classList.add('revealed');
    }, 600);
  }

  // 页面就绪后初始化
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
