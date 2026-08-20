const nav = document.querySelector(".site-nav");
const toggle = document.querySelector(".nav-toggle");
const navLinks = [...document.querySelectorAll(".nav-links a")];
const sections = [...document.querySelectorAll("main .section")];
const reveals = [...document.querySelectorAll(".reveal")];
const drawButton = document.querySelector(".draw-button");
const skillKicker = document.querySelector("#skill-kicker");
const skillTitle = document.querySelector("#skill-title");
const skillDesc = document.querySelector("#skill-desc");
const skillTags = document.querySelector("#skill-tags");
const storyVideo = document.querySelector(".story-video-stack video");
const videoFullscreenButton = document.querySelector(".video-fullscreen-button");
const featuredProjectSection = document.querySelector("#featured-project");
const cardsStackContainer = document.querySelector("#featured-project .cards-stack-container");
const featuredProjectCards = [...document.querySelectorAll("#featured-project .stack-card")];
const oemStatGroups = [...document.querySelectorAll(".oem-stats")];
const reducedMotionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");

const skillCards = [
  {
    kicker: "Drawn File",
    title: "用户洞察",
    desc: "能从评论区、平台搜索、活动反馈和业务目标里提炼用户需求，再转化为可执行的内容方向。",
    tags: ["需求提炼", "场景拆解", "内容定位"],
  },
  {
    kicker: "Campaign File",
    title: "活动策划",
    desc: "关注活动前的叙事设计、现场执行细节和活动后的传播承接，让线下场景变成线上内容资产。",
    tags: ["流程规划", "现场协同", "传播闭环"],
  },
  {
    kicker: "Content File",
    title: "内容运营",
    desc: "熟悉公众号、小红书、抖音等平台表达差异，能根据平台语境调整选题、标题、脚本和互动点。",
    tags: ["选题策划", "脚本撰写", "平台语感"],
  },
  {
    kicker: "Data File",
    title: "数据复盘",
    desc: "用阅读、互动、转化和执行反馈判断内容效果，把结果沉淀成下一次项目更清晰的优化方向。",
    tags: ["数据整理", "效果分析", "复盘沉淀"],
  },
  {
    kicker: "Life File",
    title: "审美与记录",
    desc: "喜欢观察生活里的细节、色彩和情绪，也愿意把这些感受转化为更有记忆点的表达形式。",
    tags: ["摄影", "视觉表达", "长期记录"],
  },
];

let currentSkill = 0;

if (storyVideo) {
  storyVideo.muted = false;
  storyVideo.volume = 1;

  storyVideo.addEventListener("play", () => {
    storyVideo.muted = false;
    storyVideo.volume = 1;
  });
}

const setScrolledState = () => {
  nav.classList.toggle("scrolled", window.scrollY > 20);
};

const setActiveLink = () => {
  const marker = window.scrollY + window.innerHeight * 0.32;
  let current = sections[0]?.id;

  sections.forEach((section) => {
    if (section.closest(".pd-hidden")) {
      return;
    }
    if (section.offsetTop <= marker) {
      current = section.dataset.navGroup || section.id;
    }
  });

  navLinks.forEach((link) => {
    link.classList.toggle("active", link.getAttribute("href") === `#${current}`);
  });
};

const initStackedProjectMotion = () => {
  if (!cardsStackContainer || featuredProjectCards.length === 0) {
    return false;
  }

  const desktopStackQuery = window.matchMedia("(min-width: 981px)");
  let ticking = false;

  featuredProjectSection.classList.add("stacked-card-ready");
  featuredProjectCards.forEach((card, index) => {
    card.classList.add("visible");
    card.style.setProperty("--stack-index", String(index + 1));
  });

  const clamp = (value) => Math.max(0, Math.min(1, value));
  const ease = (value) => {
    const t = clamp(value);
    return t * t * (3 - (2 * t));
  };
  const getScrollTop = () => window.scrollY || document.documentElement.scrollTop || document.body.scrollTop || 0;

  const resetStack = () => {
    featuredProjectCards.forEach((card) => {
      card.style.removeProperty("--card-x");
      card.style.removeProperty("--card-y");
      card.style.removeProperty("--card-z");
      card.style.removeProperty("--card-rx");
      card.style.removeProperty("--card-scale");
      card.style.removeProperty("--card-opacity");
      card.style.removeProperty("z-index");
      card.classList.remove("is-stack-active");
    });
  };

  const renderStack = () => {
    if (reducedMotionQuery.matches || !desktopStackQuery.matches) {
      resetStack();
      ticking = false;
      return;
    }

    const pageScroll = getScrollTop();
    const containerTop = cardsStackContainer.getBoundingClientRect().top + pageScroll;
    const stackStart = containerTop - window.innerHeight * 0.24;
    const stackEnd = containerTop + cardsStackContainer.offsetHeight - window.innerHeight * 1.08;
    const progress = clamp((getScrollTop() - stackStart) / Math.max(1, stackEnd - stackStart));
    const maxIndex = Math.max(1, featuredProjectCards.length - 1);
    const timeline = progress * maxIndex;
    const activeIndex = Math.min(featuredProjectCards.length - 1, Math.round(timeline));

    featuredProjectCards.forEach((card, index) => {
      const position = timeline - index;
      const entering = position < 0;
      const phase = entering ? ease(position + 1) : ease(position);
      const isActive = index === activeIndex;
      const y = entering ? 118 * (1 - phase) : -136 * phase;
      const z = entering ? -86 * (1 - phase) : -68 * phase;
      const rx = entering ? 6.5 * (1 - phase) : -5.5 * phase;
      const scale = entering ? 0.91 + (0.09 * phase) : 1 - (0.075 * phase);
      const opacity = entering ? (phase > 0.04 ? 1 : 0) : (phase < 0.96 ? 1 : 0);

      card.style.setProperty("--card-x", `${(entering ? 0 : -10 * phase).toFixed(1)}px`);
      card.style.setProperty("--card-y", `${y.toFixed(1)}px`);
      card.style.setProperty("--card-z", `${z.toFixed(1)}px`);
      card.style.setProperty("--card-rx", `${rx.toFixed(2)}deg`);
      card.style.setProperty("--card-scale", scale.toFixed(3));
      card.style.setProperty("--card-opacity", opacity.toFixed(3));
      card.style.zIndex = String(isActive ? 40 : 10 + (featuredProjectCards.length - index));
      card.classList.toggle("is-stack-active", isActive);
    });

    ticking = false;
  };

  const requestRenderStack = () => {
    if (ticking) {
      return;
    }

    ticking = true;
    window.requestAnimationFrame(renderStack);
  };

  renderStack();
  window.addEventListener("scroll", requestRenderStack, { passive: true });
  document.addEventListener("scroll", requestRenderStack, { passive: true });
  document.body.addEventListener("scroll", requestRenderStack, { passive: true });
  window.addEventListener("resize", requestRenderStack);
  desktopStackQuery.addEventListener("change", requestRenderStack);
  reducedMotionQuery.addEventListener("change", requestRenderStack);

  if ("IntersectionObserver" in window) {
    const stackObserver = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          requestRenderStack();
        }
      });
    }, { threshold: [0, 0.2, 0.5, 0.8, 1] });

    stackObserver.observe(cardsStackContainer);
  }

  return true;
};

const stackedProjectMotion = initStackedProjectMotion();

const animateOemStats = () => {
  if (!oemStatGroups.length) {
    return;
  }

  const formatNumber = (value, decimals) => {
    return decimals > 0 ? value.toFixed(decimals) : Math.round(value).toString();
  };

  const setFinalValues = (items) => {
    items.forEach((item) => {
      const target = item.dataset.countTo || "";
      const number = item.querySelector(".oem-stat-number");
      const value = formatNumber(Number(target), target.includes(".") ? 1 : 0);
      if (number) {
        number.textContent = value;
      } else {
        item.textContent = `${value}${item.dataset.suffix || ""}`;
      }
    });
  };

  // 预设最小宽度，避免计数过程中布局抖动
  const reserveMinWidth = (item) => {
    if (item.dataset.minWidthSet) return;
    const number = item.querySelector(".oem-stat-number");
    const unit = item.querySelector(".oem-stat-unit");
    const target = item.dataset.countTo || "";
    const decimals = target.includes(".") ? 1 : 0;
    const finalNumber = formatNumber(Number(target), decimals);
    const finalUnit = unit ? unit.textContent : "";

    const tmp = document.createElement("span");
    tmp.style.cssText =
      "position:absolute;visibility:hidden;white-space:nowrap;font:inherit;letter-spacing:inherit;";
    tmp.textContent = `${finalNumber}${finalUnit}`;
    document.body.appendChild(tmp);
    const width = tmp.offsetWidth;
    document.body.removeChild(tmp);

    item.style.minWidth = `${Math.ceil(width + 4)}px`;
    item.dataset.minWidthSet = "true";
  };

  const run = (items) => {
    items.forEach((item) => {
      reserveMinWidth(item);
      const target = Number(item.dataset.countTo || 0);
      const suffix = item.dataset.suffix || "";
      const decimals = item.dataset.countTo?.includes(".") ? 1 : 0;
      const number = item.querySelector(".oem-stat-number");
      const start = performance.now();
      const duration = 2600;

      const tick = (now) => {
        const progress = Math.min(1, (now - start) / duration);
        const eased = 1 - Math.pow(1 - progress, 3);
        const value = formatNumber(target * eased, decimals);
        if (number) {
          number.textContent = value;
        } else {
          item.textContent = `${value}${suffix}`;
        }

        if (progress < 1) {
          window.requestAnimationFrame(tick);
        }
      };

      window.requestAnimationFrame(tick);
    });
  };

  if (reducedMotionQuery.matches) {
    oemStatGroups.forEach((group) =>
      setFinalValues([...group.querySelectorAll(".oem-stat-value")])
    );
    return;
  }

  oemStatGroups.forEach((group) => {
    const values = [...group.querySelectorAll(".oem-stat-value")];
    if (!values.length) return;

    // hover 交互：鼠标悬停某一列时高亮当前、淡化其余
    const stats = [...group.querySelectorAll(".oem-stat")];
    stats.forEach((stat) => {
      stat.addEventListener("mouseenter", () => {
        group.classList.add("stats-hovered");
        stat.classList.add("stat-active");
      });
      stat.addEventListener("mouseleave", () => {
        group.classList.remove("stats-hovered");
        stat.classList.remove("stat-active");
      });
    });

    // 点击数字重新播放一次计数动画
    values.forEach((item) => {
      item.addEventListener("click", () => run([item]));
      item.setAttribute("role", "button");
      item.setAttribute("tabindex", "0");
      item.addEventListener("keydown", (e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          run([item]);
        }
      });
    });

    if ("IntersectionObserver" in window) {
      const statObserver = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              run(values);
              statObserver.disconnect();
            }
          });
        },
        { threshold: 0.35 }
      );

      statObserver.observe(group);
    } else {
      run(values);
    }
  });
};

animateOemStats();

const revealObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("visible");
        revealObserver.unobserve(entry.target);
      }
    });
  },
  { threshold: 0.14 }
);

reveals.forEach((item) => {
  if (stackedProjectMotion && featuredProjectCards.includes(item)) {
    return;
  }

  revealObserver.observe(item);
});

const renderSkill = (index) => {
  const card = skillCards[index];
  skillKicker.textContent = card.kicker;
  skillTitle.textContent = card.title;
  skillDesc.textContent = card.desc;
  skillTags.innerHTML = card.tags.map((tag) => `<span>${tag}</span>`).join("");
};

toggle?.addEventListener("click", () => {
  const isOpen = nav.classList.toggle("open");
  toggle.setAttribute("aria-expanded", String(isOpen));
});

navLinks.forEach((link) => {
  link.addEventListener("click", () => {
    nav.classList.remove("open");
    toggle?.setAttribute("aria-expanded", "false");
  });
});

drawButton?.addEventListener("click", () => {
  currentSkill = (currentSkill + 1) % skillCards.length;
  renderSkill(currentSkill);
});

videoFullscreenButton?.addEventListener("click", async () => {
  if (!storyVideo) {
    return;
  }

  try {
    if (storyVideo.requestFullscreen) {
      await storyVideo.requestFullscreen();
    } else if (storyVideo.webkitEnterFullscreen) {
      storyVideo.webkitEnterFullscreen();
    } else if (storyVideo.webkitRequestFullscreen) {
      storyVideo.webkitRequestFullscreen();
    }
  } catch {
    storyVideo.controls = true;
  }
});

window.addEventListener("scroll", () => {
  setScrolledState();
  setActiveLink();
});

window.addEventListener("resize", setActiveLink);

setScrolledState();
setActiveLink();

/* ========== 3D 透视卡片轮播 ========== */

const initCarousel = () => {
  const stage = document.querySelector(".carousel-stage");
  const cards = [...document.querySelectorAll(".carousel-card")];
  const dots = [...document.querySelectorAll(".carousel-dot")];
  const prevBtn = document.querySelector(".carousel-prev");
  const nextBtn = document.querySelector(".carousel-next");

  if (!stage || cards.length === 0) {
    return;
  }

  const total = cards.length;
  let activeIndex = Math.min(2, total - 1);
  let autoTimer = null;
  let resumeTimer = null;
  let isPaused = false;
  let isDragging = false;
  let dragStartX = 0;
  let dragCurrentX = 0;
  let dragStartIndex = activeIndex;
  let dragDeltaIndex = 0;
  let dragStartTime = 0;

  const getViewportConfig = () => {
    const width = window.innerWidth;
    if (width >= 1024) {
      return {
        heights: [300, 390, 500, 390, 300],
        rotations: [-34, -20, 0, 20, 34],
        opacities: [0.55, 0.82, 1, 0.82, 0.55],
        scales: [0.72, 0.88, 1, 0.88, 0.72],
        spacing: [250, 130],
        zOffsets: [-140, -70, 50, -70, -140],
      };
    }
    if (width >= 768) {
      return {
        heights: [240, 320, 420, 320, 240],
        rotations: [-28, -16, 0, 16, 28],
        opacities: [0.5, 0.78, 1, 0.78, 0.5],
        scales: [0.7, 0.86, 1, 0.86, 0.7],
        spacing: [210, 100],
        zOffsets: [-110, -54, 36, -54, -110],
      };
    }
    return {
      heights: [200, 280, 380, 280, 200],
      rotations: [-32, -18, 0, 18, 32],
      opacities: [0.45, 0.72, 1, 0.72, 0.45],
      scales: [0.68, 0.84, 1, 0.84, 0.68],
        spacing: [150, 75],
        zOffsets: [-90, -40, 24, -40, -90],
    };
  };

  const getCardStyle = (cardIndex, config, extraOffsetIndex = 0) => {
    let effectiveIndex = cardIndex - activeIndex + extraOffsetIndex;
    effectiveIndex = Math.max(-2, Math.min(2, effectiveIndex));
    const absIndex = Math.abs(effectiveIndex);
    const sign = Math.sign(effectiveIndex);
    const configIndex = effectiveIndex + 2;

    let xOffset = 0;
    if (absIndex === 1) {
      xOffset = config.spacing[0] * sign;
    } else if (absIndex === 2) {
      xOffset = (config.spacing[0] + config.spacing[1]) * sign;
    }

    return {
      height: config.heights[configIndex],
      rotation: config.rotations[configIndex],
      opacity: config.opacities[configIndex],
      scale: config.scales[configIndex],
      xOffset,
      zOffset: config.zOffsets[configIndex],
    };
  };

  const render = (extraOffsetIndex = 0, immediate = false) => {
    const config = getViewportConfig();
    const stageRect = stage.getBoundingClientRect();
    const stageCenter = stageRect.width / 2;
    const stageMiddle = stageRect.height / 2;

    cards.forEach((card, index) => {
      const style = getCardStyle(index, config, extraOffsetIndex);
      const isActive = index === activeIndex && extraOffsetIndex === 0;

      card.classList.toggle("active", isActive);
      card.style.height = `${style.height}px`;
      card.style.width = "auto";
      card.style.opacity = style.opacity;
      card.style.zIndex = Math.round((1 - Math.abs(index - activeIndex + extraOffsetIndex)) * 10 + 10);
      card.style.transform = `
        translate(-50%, -50%)
        translateX(${style.xOffset}px)
        translateZ(${style.zOffset}px)
        rotateY(${style.rotation}deg)
        scale(${style.scale})
      `;

      if (immediate) {
        card.style.transition = "none";
        requestAnimationFrame(() => {
          card.style.transition = "";
        });
      }
    });

    dots.forEach((dot, index) => {
      dot.classList.toggle("active", index === activeIndex);
      dot.setAttribute("aria-selected", String(index === activeIndex));
    });
  };

  const goTo = (index, immediate = false) => {
    activeIndex = Math.max(0, Math.min(total - 1, index));
    render(0, immediate);
  };

  const next = () => goTo((activeIndex + 1) % total);
  const prev = () => goTo((activeIndex - 1 + total) % total);

  const startAutoPlay = () => {
    if (autoTimer) {
      clearInterval(autoTimer);
    }
    autoTimer = setInterval(() => {
      if (!isPaused && !isDragging) {
        next();
      }
    }, 2500);
  };

  const stopAutoPlay = () => {
    if (autoTimer) {
      clearInterval(autoTimer);
      autoTimer = null;
    }
  };

  const pause = () => {
    isPaused = true;
    if (resumeTimer) {
      clearTimeout(resumeTimer);
      resumeTimer = null;
    }
  };

  const resume = () => {
    if (resumeTimer) {
      clearTimeout(resumeTimer);
    }
    resumeTimer = setTimeout(() => {
      isPaused = false;
    }, 800);
  };

  const onPointerDown = (e) => {
    if (e.button !== undefined && e.button !== 0) {
      return;
    }
    isDragging = true;
    dragStartX = e.clientX || e.touches?.[0]?.clientX || 0;
    dragCurrentX = dragStartX;
    dragStartIndex = activeIndex;
    dragDeltaIndex = 0;
    dragStartTime = Date.now();
    stage.classList.add("is-dragging");
    pause();
  };

  const onPointerMove = (e) => {
    if (!isDragging) {
      return;
    }
    const clientX = e.clientX || e.touches?.[0]?.clientX || 0;
    dragCurrentX = clientX;
    const config = getViewportConfig();
    const stageWidth = stage.getBoundingClientRect().width;
    const deltaX = dragCurrentX - dragStartX;
    const cardSpan = stageWidth / (total - 1 || 1);
    const rawOffset = -deltaX / cardSpan;
    dragDeltaIndex = Math.max(-2, Math.min(2, rawOffset));

    cards.forEach((card, index) => {
      const style = getCardStyle(index, config, dragDeltaIndex);
      const stageCenter = stageWidth / 2;
      const stageMiddle = stage.getBoundingClientRect().height / 2;

      card.style.height = `${style.height}px`;
      card.style.width = "auto";
      card.style.opacity = style.opacity;
      card.style.zIndex = Math.round((1 - Math.abs(index - activeIndex + dragDeltaIndex)) * 10 + 10);
      card.style.transform = `
        translate(-50%, -50%)
        translateX(${style.xOffset}px)
        translateZ(${style.zOffset}px)
        rotateY(${style.rotation}deg)
        scale(${style.scale})
      `;
    });
  };

  const onPointerUp = () => {
    if (!isDragging) {
      return;
    }
    isDragging = false;
    stage.classList.remove("is-dragging");

    const deltaX = dragCurrentX - dragStartX;
    const deltaTime = Date.now() - dragStartTime;
    const velocity = deltaTime > 0 ? deltaX / deltaTime : 0;
    const flickThreshold = 0.4;

    let targetIndex = activeIndex;
    if (Math.abs(velocity) > flickThreshold) {
      targetIndex = velocity < 0 ? activeIndex + 1 : activeIndex - 1;
    } else {
      targetIndex = Math.round(activeIndex - dragDeltaIndex);
    }

    targetIndex = Math.max(0, Math.min(total - 1, targetIndex));
    goTo(targetIndex);
  };

  stage.addEventListener("mousedown", onPointerDown);
  stage.addEventListener("touchstart", onPointerDown, { passive: true });

  window.addEventListener("mousemove", onPointerMove);
  window.addEventListener("touchmove", onPointerMove, { passive: true });

  window.addEventListener("mouseup", onPointerUp);
  window.addEventListener("touchend", onPointerUp);

  stage.addEventListener("mouseenter", pause);
  stage.addEventListener("mouseleave", resume);

  prevBtn?.addEventListener("click", () => {
    prev();
    pause();
    resume();
  });

  nextBtn?.addEventListener("click", () => {
    next();
    pause();
    resume();
  });

  dots.forEach((dot) => {
    dot.addEventListener("click", () => {
      const index = Number(dot.dataset.index);
      if (!Number.isNaN(index)) {
        goTo(index);
        pause();
        resume();
      }
    });
  });

  cards.forEach((card) => {
    card.addEventListener("click", () => {
      if (isDragging) {
        return;
      }
      const index = Number(card.dataset.index);
      if (!Number.isNaN(index) && index !== activeIndex) {
        goTo(index);
        pause();
        resume();
      }
    });
  });

  document.addEventListener("keydown", (e) => {
    const isInsideCarousel = stage.contains(document.activeElement) || stage.matches(":hover");
    if (!isInsideCarousel) {
      return;
    }
    if (e.key === "ArrowLeft") {
      e.preventDefault();
      prev();
      pause();
      resume();
    } else if (e.key === "ArrowRight") {
      e.preventDefault();
      next();
      pause();
      resume();
    }
  });

  const onResize = () => {
    render(0, true);
  };

  window.addEventListener("resize", onResize);

  if ("IntersectionObserver" in window) {
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          startAutoPlay();
        } else {
          stopAutoPlay();
        }
      });
    }, { threshold: 0.2 });

    observer.observe(stage);
  } else {
    startAutoPlay();
  }

  render(0, true);
};

/* ========== Momenta 品牌日常营销卡片横向滚动 ========== */

const initMomentaDailyScroll = () => {
  const wrapper = document.querySelector(".momenta-cards-wrapper");
  const track = document.querySelector(".momenta-cards-track");
  const prevBtn = document.querySelector(".momenta-scroll-prev");
  const nextBtn = document.querySelector(".momenta-scroll-next");

  if (!track) {
    return;
  }

  const scrollStep = () => {
    const card = track.querySelector(".momenta-topic-card");
    if (!card) {
      return track.clientWidth * 0.82;
    }
    const gap = parseFloat(getComputedStyle(track).gap) || 22;
    return card.offsetWidth + gap;
  };

  prevBtn?.addEventListener("click", () => {
    track.scrollBy({ left: -scrollStep(), behavior: "smooth" });
  });

  nextBtn?.addEventListener("click", () => {
    track.scrollBy({ left: scrollStep(), behavior: "smooth" });
  });

  // 鼠标拖拽滚动
  let isDown = false;
  let startX = 0;
  let scrollLeft = 0;

  const onMouseDown = (e) => {
    isDown = true;
    track.style.scrollBehavior = "auto";
    startX = e.pageX - track.offsetLeft;
    scrollLeft = track.scrollLeft;
  };

  const onMouseLeave = () => {
    isDown = false;
    track.style.scrollBehavior = "smooth";
  };

  const onMouseUp = () => {
    isDown = false;
    track.style.scrollBehavior = "smooth";
  };

  const onMouseMove = (e) => {
    if (!isDown) {
      return;
    }
    e.preventDefault();
    const x = e.pageX - track.offsetLeft;
    const walk = (x - startX) * 1.2;
    track.scrollLeft = scrollLeft - walk;
  };

  track.addEventListener("mousedown", onMouseDown);
  track.addEventListener("mouseleave", onMouseLeave);
  track.addEventListener("mouseup", onMouseUp);
  track.addEventListener("mousemove", onMouseMove);
};

initCarousel();
initMomentaDailyScroll();

/* ========== 奇瑞风云 FAQ 手风琴 ========== */

const initCheryFaq = () => {
  const section = document.querySelector(".chery-faq-section");
  const items = [...document.querySelectorAll(".faq-item")];

  if (!section || items.length === 0) {
    return;
  }

  // 入场动画
  const loadObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          section.classList.add("is-loaded");
          loadObserver.disconnect();
        }
      });
    },
    { threshold: 0.12 }
  );

  loadObserver.observe(section);

  // 单选独占手风琴
  items.forEach((item) => {
    const trigger = item.querySelector(".faq-trigger");
    const panel = item.querySelector(".faq-panel");

    if (!trigger || !panel) {
      return;
    }

    trigger.addEventListener("click", () => {
      const isOpen = item.classList.contains("is-open");

      // 收起其他已展开项
      items.forEach((otherItem) => {
        if (otherItem !== item && otherItem.classList.contains("is-open")) {
          otherItem.classList.remove("is-open");
          const otherTrigger = otherItem.querySelector(".faq-trigger");
          const otherPanel = otherItem.querySelector(".faq-panel");
          if (otherTrigger) {
            otherTrigger.setAttribute("aria-expanded", "false");
          }
          if (otherPanel) {
            otherPanel.setAttribute("hidden", "");
          }
        }
      });

      // 切换当前项
      item.classList.toggle("is-open", !isOpen);
      trigger.setAttribute("aria-expanded", String(!isOpen));
    });
  });
};

initCheryFaq();

/* ========== 小红书生活记录 · 沉浸式悬停无限轮播 ========== */

const initXhsCarousel = () => {
  const viewport = document.querySelector(".xhs-viewport");
  const track = document.getElementById("xhs-track");

  if (!viewport || !track) {
    return;
  }

  // 仅在桌面端做无限克隆（移动端让 track 横向可滚动更自然）
  const isDesktop = window.matchMedia("(min-width: 900px)").matches;

  if (isDesktop) {
    const originalCards = [...track.children];
    originalCards.forEach((card) => {
      const clone = card.cloneNode(true);
      clone.setAttribute("aria-hidden", "true");
      clone.classList.add("xhs-card-clone");
      track.appendChild(clone);
    });
  } else {
    // 移动端：track 横向可滚动，隐藏滚动条；并允许原生触摸拖动
    track.style.overflowX = "auto";
    track.style.scrollSnapType = "x mandatory";
    track.style.WebkitOverflowScrolling = "touch";
    [...track.children].forEach((card) => {
      card.style.scrollSnapAlign = "start";
    });

    const styleSheet = document.createElement("style");
    styleSheet.textContent =
      ".xhs-track::-webkit-scrollbar { display: none; }" +
      ".xhs-track { scrollbar-width: none; }" +
      ".xhs-track { animation: none !important; }";
    document.head.appendChild(styleSheet);

    // 触摸时也暂停入场动画后可能出现的 transform 漂移（保持纯横滑）
    viewport.addEventListener("touchstart", () => {}, { passive: true });
  }

  // 入场动画由 IntersectionObserver（已在主脚本里）触发 .visible。
  // 这里额外保证：若浏览器一上来就处于视口内（例如刷新后停在锚点），
  // 立即给视口打上 .visible，避免 0 透明卡死在第一帧。
  const isInView = () => {
    const rect = viewport.getBoundingClientRect();
    return rect.top < window.innerHeight * 0.85 && rect.bottom > 0;
  };

  if (isInView() && !viewport.classList.contains("visible")) {
    viewport.classList.add("visible");
  }
};

initXhsCarousel();

/* ========== 海报设计展示 — 移动端点击展开 ========== */

const initPosterGallery = () => {
  const gallery = document.querySelector(".poster-gallery");
  const cards = [...document.querySelectorAll(".poster-card")];

  if (!gallery || cards.length === 0) {
    return;
  }

  cards.forEach((card) => {
    card.addEventListener("click", () => {
      // 桌面端交给 CSS hover，不拦截点击
      if (window.innerWidth > 760) {
        return;
      }

      const isActive = card.classList.contains("is-active");
      cards.forEach((c) => c.classList.remove("is-active"));

      if (!isActive) {
        card.classList.add("is-active");
      }
    });
  });

  // 点击卡片外部收起
  document.addEventListener("click", (e) => {
    if (window.innerWidth > 760) {
      return;
    }

    if (!gallery.contains(e.target)) {
      cards.forEach((c) => c.classList.remove("is-active"));
    }
  });
};

initPosterGallery();

/* ===== 作品集画廊：卡片点击切换详情区块 =====
 * 四个详情区块默认隐藏；点击卡片时只显示对应区块并平滑滚动过去；
 * 点击其他卡片时隐藏上一个区块、显示新的对应区块。
 */
const portfolioDetailSwitcher = (() => {
  const DETAIL_IDS = ["featured-project", "oem-announcement", "momenta-daily", "xianyu-campaign"];
  const details = DETAIL_IDS.map((id) => document.getElementById(id)).filter(Boolean);
  const cardLinks = [...document.querySelectorAll(".scrap-card-link")];

  if (details.length === 0 || cardLinks.length === 0) {
    return null;
  }

  const ensureRevealed = (section) => {
    section.querySelectorAll(".reveal").forEach((el) => {
      if (!el.classList.contains("visible")) {
        el.classList.add("visible");
      }
    });
  };

  const showDetail = (id, shouldScroll = true) => {
    let target = null;
    details.forEach((section) => {
      const isTarget = section.id === id;
      section.classList.toggle("pd-hidden", !isTarget);
      if (isTarget) {
        target = section;
      }
    });

    if (!target) {
      return;
    }

    cardLinks.forEach((link) => {
      const isActive = link.getAttribute("href") === `#${id}`;
      if (isActive) {
        link.setAttribute("aria-current", "true");
      } else {
        link.removeAttribute("aria-current");
      }
    });

    if (shouldScroll) {
      requestAnimationFrame(() => {
        target.scrollIntoView({ behavior: "smooth", block: "start" });
      });
      // 平滑滚动结束后兜底确保进场元素可见
      setTimeout(() => ensureRevealed(target), 900);
    } else {
      ensureRevealed(target);
    }
  };

  cardLinks.forEach((link) => {
    link.addEventListener("click", (event) => {
      const id = (link.getAttribute("href") || "").replace("#", "");
      if (!DETAIL_IDS.includes(id)) {
        return;
      }
      event.preventDefault();
      showDetail(id);
      history.replaceState(null, "", `#${id}`);
    });
  });

  // 支持直接通过 URL hash 打开对应详情（如分享链接）
  const hashId = window.location.hash.replace("#", "");
  if (DETAIL_IDS.includes(hashId)) {
    showDetail(hashId, false);
  }

  return { showDetail };
})();

/* ========== Y2K 复古个人频道欢迎页交互 ========== */

const initY2KWelcome = () => {
  const section = document.getElementById("welcome");
  const avatarGroup = section?.querySelector(".y2k-avatar-group");
  const cta = section?.querySelector(".y2k-cta");

  if (!section) {
    return;
  }

  // 头像悬停：轻微放大
  if (avatarGroup) {
    avatarGroup.addEventListener("mouseenter", () => {
      avatarGroup.style.transform = "scale(1.04)";
      avatarGroup.style.transition = "transform 220ms cubic-bezier(0.34, 1.56, 0.64, 1)";
    });
    avatarGroup.addEventListener("mouseleave", () => {
      avatarGroup.style.transform = "scale(1)";
    });
  }

  // CTA 点击：箭头弹跳反馈
  if (cta) {
    cta.addEventListener("click", (e) => {
      const svg = cta.querySelector("svg");
      if (!svg) return;
      svg.style.transform = "translateY(-6px)";
      setTimeout(() => {
        svg.style.transform = "";
      }, 220);
    });
  }

  // 鼠标移动时，背景装饰轻微视差漂浮
  const decos = section.querySelectorAll(".y2k-bg-decos > *");
  if (decos.length && !window.matchMedia("(pointer: coarse)").matches) {
    let moveReqId = null;
    section.addEventListener("mousemove", (e) => {
      if (moveReqId) return;
      moveReqId = requestAnimationFrame(() => {
        const x = (e.clientX / window.innerWidth - 0.5) * 2;
        const y = (e.clientY / window.innerHeight - 0.5) * 2;
        decos.forEach((el, i) => {
          const depth = (i % 3 + 1) * 4;
          el.style.transform = `translate(${x * depth}px, ${y * depth}px)`;
        });
        moveReqId = null;
      });
    });
  }

  // 确保入场时内容可见
  const revealObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          section.querySelectorAll(".reveal").forEach((el) => el.classList.add("visible"));
        }
      });
    },
    { threshold: 0.1 }
  );
  revealObserver.observe(section);
};

initY2KWelcome();

/* ========== 打字机动画组件 ========== */

const initTypewriter = () => {
  const keywordEl = document.getElementById("typewriterKeyword");
  if (!keywordEl) {
    return;
  }

  const keywords = ["ENFJ", "野生新传人", "生活策展人", "信息漫游者", "能量链接者"];
  let index = 0;
  let charIndex = 0;
  let isDeleting = false;
  let isFirstRun = true;

  const random = (min, max) => Math.floor(Math.random() * (max - min + 1)) + min;
  const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

  const tick = async () => {
    const word = keywords[index];

    if (isFirstRun) {
      await wait(500);
      isFirstRun = false;
    }

    if (!isDeleting) {
      keywordEl.textContent = word.slice(0, charIndex + 1);
      charIndex += 1;

      if (charIndex === word.length) {
        await wait(random(1500, 2000));
        isDeleting = true;
      } else {
        await wait(random(100, 200));
      }
    } else {
      keywordEl.textContent = word.slice(0, charIndex - 1);
      charIndex -= 1;

      if (charIndex === 0) {
        isDeleting = false;
        index = (index + 1) % keywords.length;
        await wait(500);
      } else {
        await wait(random(60, 120));
      }
    }

    tick();
  };

  tick();
};

initTypewriter();

/* ============================================================
   对角线散落·照片瀑布循环 · Photo Cascade
   - 10 张卡片沿对角线方向层叠散落
   - 每 ~500ms 推进一格焦点，CSS transition 平滑过渡
   - 鼠标视差 ±18px；hover 任一卡立即为焦点
   - 移动端退化横向静态滑动列表（CSS 媒体查询控制 DOM 路径）
   - prefers-reduced-motion → 焦点锁定 0，单次布局后停 RAF
   ============================================================ */

const initPhotoCascade = () => {
  const section = document.getElementById("photo-cascade");
  if (!section) return;

  const isMobile = window.matchMedia("(max-width: 767px)").matches;
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const supportsHO = window.matchMedia("(hover: hover)").matches;

  const sources = Array.from({ length: 10 }, (_, i) => ({
    src: "assets/photo-cascade/" + String(i + 1).padStart(2, "0") + ".jpg",
    alt: "frame " + String(i + 1).padStart(2, "0"),
  }));

  // ---- 移动端：构建横向滑动静态列表 ----
  if (isMobile) {
    const track = document.createElement("div");
    track.className = "pc-mobile";
    sources.forEach((s) => {
      const wrap = document.createElement("figure");
      wrap.className = "pc-mobile-item";
      const img = document.createElement("img");
      img.src = s.src;
      img.alt = s.alt;
      img.loading = "lazy";
      img.decoding = "async";
      wrap.appendChild(img);
      track.appendChild(wrap);
    });
    section.appendChild(track);
    return;
  }

  // ---- 桌面 / 平板：构建 3D 阶段 ----
  const stage = document.getElementById("pcStage");
  if (!stage) return;

  const cards = sources.map((s, idx) => {
    const card = document.createElement("figure");
    card.className = "pc-card";
    card.dataset.index = String(idx);
    const img = document.createElement("img");
    img.src = s.src;
    img.alt = s.alt;
    img.loading = "lazy";
    img.decoding = "async";
    card.appendChild(img);
    stage.appendChild(card);
    return card;
  });

  const N = cards.length;

  // 几何（与 styles.css 的卡片尺寸配套；步长按对角线方向）
  const STRIDE_X = 56;
  const STRIDE_Y = 44;

  let focusIdx = 0;
  let dwellAccum = 0;
  let lastTickAt = performance.now();
  const DWELL_MS = 1500; // 15s 一周期（10 张 × 1500ms），从容地逐张轮换

  // 鼠标视差
  let parallaxX = 0;
  let parallaxY = 0;

  function renderLayout() {
    cards.forEach((card, i) => {
      // 环状相对距离（焦点 = 0，最远 ±Math.floor(N/2)）
      let rel = i - focusIdx;
      if (rel > N / 2) rel -= N;
      if (rel < -N / 2) rel += N;

      const absR = Math.abs(rel);

      // 对角线方向：rel=+1 → 右下；(rel)=-1 → 左上
      const tx = rel * STRIDE_X + parallaxX;
      const ty = rel * STRIDE_Y + parallaxY;

      // 透明度梯度（prompt：95 / 80 / 65 / 50 / 40 / ...）
      const opacity = absR === 0 ? 1.0 : Math.max(0.4, 1.0 - absR * 0.12);

      // 模糊梯度（0 / 0 / 2 / 5 / 8 ...）
      const blur = absR === 0 ? 0 : absR * 1.8;

      // 缩放梯度（焦点 1.18 明显拉开，其余递减）
      const scale = absR === 0 ? 1.18 : Math.max(0.88, 1.0 - absR * 0.03);

      // z-index：焦点最大（拉到队尾保证不被任何前邻接卡遮住）
      const zIndex = absR === 0 ? 1000 : 100 - absR;

      card.style.transform =
        "translate(-50%, -50%) translate3d(" +
        tx.toFixed(2) + "px, " +
        ty.toFixed(2) + "px, 0) scale(" +
        scale.toFixed(3) + ")";
      card.style.opacity = opacity.toFixed(3);
      card.style.filter = "blur(" + blur.toFixed(2) + "px)";
      card.style.zIndex = String(zIndex);
    });
  }

  function tick(now) {
    const dt = now - lastTickAt;
    lastTickAt = now;

    // 焦点推进（reduce-motion 时跳过，避免无意义循环）
    if (!reduceMotion) {
      dwellAccum += dt;
      while (dwellAccum >= DWELL_MS) {
        focusIdx = (focusIdx + 1) % N;
        dwellAccum -= DWELL_MS;
      }
      renderLayout();
    }

    requestAnimationFrame(tick);
  }

  // 首次布局（避免 CSS transition 在第一帧看起来"等待"）
  renderLayout();

  if (!reduceMotion) {
    requestAnimationFrame(tick);
  }

  // ---- 鼠标视差 ----
  if (supportsHO) {
    stage.addEventListener("pointermove", (e) => {
      const rect = stage.getBoundingClientRect();
      const nx = (e.clientX - rect.left) / rect.width;
      const ny = (e.clientY - rect.top) / rect.height;
      parallaxX = (nx - 0.5) * 36; // ±18
      parallaxY = (ny - 0.5) * 36;
      renderLayout();
    });
    stage.addEventListener("pointerleave", () => {
      parallaxX = 0;
      parallaxY = 0;
      renderLayout();
    });
  }

  // ---- hover 任一卡立即切换焦点 ----
  cards.forEach((card, i) => {
    card.addEventListener("pointerenter", () => {
      focusIdx = i;
      dwellAccum = 0;
      renderLayout();
    });
  });
};

/* ============================================================
   视觉片场 · 三栏文件夹 ↔ 详情面板切换
   - 点击 Video / Poster / Photo 卡片，平滑滚动到对应详情面板
   - 其他面板同步隐藏，只显示该面板
   - 同一卡片再次点击 → 收起，滚回文件夹卡片预览
   ============================================================ */
const initFolderDetailToggle = () => {
  const links = Array.from(
    document.querySelectorAll(".folder-link[data-detail-target]")
  );
  if (!links.length) return;

  const panes = Array.from(document.querySelectorAll("[data-detail-pane]"));
  const cards = Array.from(
    document.querySelectorAll("[data-folder-card]")
  );
  const foldersGrid = document.querySelector(".visual-folders-grid");

  // 头部导航占位（site-header 是 fixed/sticky 的话，预留 80px 顶部偏移）
  const SCROLL_OFFSET = 80;

  let activeTarget = null;

  const findPane = (target) =>
    panes.find((p) => p.dataset.detailPane === target);

  const closeAll = () => {
    panes.forEach((p) => p.setAttribute("hidden", ""));
    cards.forEach((c) => c.classList.remove("is-active"));
    links.forEach((l) => l.setAttribute("aria-expanded", "false"));
  };

  const smoothScrollTo = (el) => {
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const top = window.pageYOffset + rect.top - SCROLL_OFFSET;
    window.scrollTo({ top, behavior: "smooth" });
  };

  const openDetail = (target) => {
    const pane = findPane(target);
    if (!pane) return;

    closeAll();
    pane.removeAttribute("hidden");

    const activeCard = document.querySelector(
      '[data-folder-card="' + target + '"]'
    );
    if (activeCard) activeCard.classList.add("is-active");

    const activeLink = document.querySelector(
      '.folder-link[data-detail-target="' + target + '"]'
    );
    if (activeLink) activeLink.setAttribute("aria-expanded", "true");

    // 等浏览器把 hidden 移除后再读布局，避免读到 0
    requestAnimationFrame(() => {
      requestAnimationFrame(smoothScrollTo.bind(null, pane));
    });
  };

  const backToFolders = () => {
    closeAll();
    // 同卡片再次点击 / 收起：滚回文件夹卡片预览
    requestAnimationFrame(() => {
      requestAnimationFrame(smoothScrollTo.bind(null, foldersGrid));
    });
  };

  links.forEach((link) => {
    link.addEventListener("click", (e) => {
      e.preventDefault();
      const target = link.dataset.detailTarget;
      if (!target) return;

      if (activeTarget === target) {
        // 再次点击同一个 → 收起
        activeTarget = null;
        backToFolders();
      } else {
        activeTarget = target;
        openDetail(target);
      }
    });

    // 键盘可达性：Enter / Space 直接触发 click
    link.addEventListener("keydown", (e) => {
      if (e.key === " " || e.key === "Spacebar") {
        e.preventDefault();
        link.click();
      }
    });
  });

  // 把 API 暴露给测试脚本（如 puppeteer）
  window.__folderDetailAPI = {
    open: openDetail,
    close: backToFolders,
    getActive: () => activeTarget,
  };
};

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", () =>
    requestAnimationFrame(initFolderDetailToggle)
  );
} else {
  requestAnimationFrame(initFolderDetailToggle);
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", () =>
    requestAnimationFrame(initPhotoCascade)
  );
} else {
  requestAnimationFrame(initPhotoCascade);
}

/* ========== 联系邮箱显示 ========== */

const initEmailReveal = () => {
  const btn = document.getElementById("emailRevealBtn");
  const link = document.getElementById("emailRevealLink");
  if (!btn || !link) {
    return;
  }

  btn.addEventListener("click", () => {
    btn.hidden = true;
    link.hidden = false;
  });
};

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", () =>
    requestAnimationFrame(initEmailReveal)
  );
} else {
  requestAnimationFrame(initEmailReveal);
}
