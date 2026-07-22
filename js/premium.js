/* =========================================================
   SHASHWATH DAIRY — PREMIUM INTERACTIONS
   AOS reveals, GSAP motion, animated counters, nav glass,
   product/gallery filters, FAQ niceties.
========================================================= */
(function () {
    "use strict";

    document.addEventListener("DOMContentLoaded", function () {

        /* ---------- AOS ---------- */
        if (window.AOS) {
            AOS.init({
                duration: 800,
                easing: "ease-out-cubic",
                once: true,
                offset: 60
            });
            window.addEventListener("load", function () { AOS.refresh(); });
            if (document.fonts && document.fonts.ready) {
                document.fonts.ready.then(function () { AOS.refresh(); });
            }
        }

        /* ---------- GSAP ---------- */
        var hasGSAP = !!window.gsap;
        if (hasGSAP && window.ScrollTrigger) {
            gsap.registerPlugin(ScrollTrigger);
        }

        /* ---------- Navbar glass-on-scroll ---------- */
        var nav = document.querySelector(".navbar-premium");
        function toggleNav() {
            if (!nav) return;
            if (window.scrollY > 40) nav.classList.add("is-scrolled");
            else nav.classList.remove("is-scrolled");
        }
        toggleNav();
        window.addEventListener("scroll", toggleNav, { passive: true });

        /* ---------- Back to top ---------- */
        var backToTop = document.querySelector(".back-to-top-premium");
        if (backToTop) {
            window.addEventListener("scroll", function () {
                backToTop.style.display = window.scrollY > 400 ? "flex" : "none";
            }, { passive: true });
            backToTop.addEventListener("click", function (e) {
                e.preventDefault();
                window.scrollTo({ top: 0, behavior: "smooth" });
            });
        }

        /* ---------- Hero entrance + floating motion (GSAP) ---------- */
        if (hasGSAP) {
            var heroTl = gsap.timeline({ defaults: { ease: "power3.out" } });
            if (document.querySelector(".hero-kicker")) {
                heroTl
                    .from(".hero-kicker", { y: 20, opacity: 0, duration: .6 })
                    .from(".hero-title-line", { y: 30, opacity: 0, duration: .7, stagger: .12 }, "-=.3")
                    .from(".hero-lead", { y: 20, opacity: 0, duration: .6 }, "-=.3")
                    .from(".hero-cta-row", { y: 20, opacity: 0, duration: .6 }, "-=.3")
                    .from(".hero-floating-card", { y: 30, opacity: 0, duration: .7, stagger: .15 }, "-=.4");
            }

            gsap.utils.toArray(".hero-floating-card").forEach(function (el, i) {
                gsap.to(el, {
                    y: i % 2 === 0 ? -16 : 16,
                    duration: 2.6 + i * .3,
                    repeat: -1,
                    yoyo: true,
                    ease: "sine.inOut"
                });
            });
        }

        /* ---------- Animated counters ---------- */
        var counters = document.querySelectorAll("[data-counter]");
        function animateCounter(el) {
            var target = parseFloat(el.getAttribute("data-counter"));
            var decimals = (el.getAttribute("data-counter").split(".")[1] || "").length;
            if (hasGSAP) {
                var obj = { val: 0 };
                gsap.to(obj, {
                    val: target,
                    duration: 2,
                    ease: "power2.out",
                    onUpdate: function () {
                        el.textContent = obj.val.toFixed(decimals);
                    }
                });
            } else {
                var start = 0, steps = 40, increment = target / steps, count = 0;
                var timer = setInterval(function () {
                    count++;
                    start += increment;
                    el.textContent = start.toFixed(decimals);
                    if (count >= steps) { el.textContent = target.toFixed(decimals); clearInterval(timer); }
                }, 35);
            }
        }

        if ("IntersectionObserver" in window && counters.length) {
            var seen = new WeakSet();
            var io = new IntersectionObserver(function (entries) {
                entries.forEach(function (entry) {
                    if (entry.isIntersecting && !seen.has(entry.target)) {
                        seen.add(entry.target);
                        animateCounter(entry.target);
                    }
                });
            }, { threshold: 0.4 });
            counters.forEach(function (c) { io.observe(c); });
        } else {
            counters.forEach(animateCounter);
        }

        /* ---------- Quick View modal population + image gallery ---------- */
        var quickViewModal = document.getElementById("quickViewModal");
        if (quickViewModal) {
            var qvGallery = [];

            function renderQvThumbs(strip, gallery, img, titleText) {
                strip.innerHTML = "";
                if (!gallery || gallery.length <= 1) {
                    strip.style.display = "none";
                    return;
                }
                strip.style.display = "flex";
                gallery.forEach(function (item, i) {
                    var wrap = document.createElement("div");
                    wrap.className = "qv-thumb-item";

                    var btn = document.createElement("button");
                    btn.type = "button";
                    btn.className = "qv-thumb" + (i === 0 ? " is-active" : "");
                    btn.setAttribute("aria-label", "View " + (item.label || "image " + (i + 1)));

                    var tImg = document.createElement("img");
                    tImg.src = item.src;
                    tImg.alt = item.label || "";
                    tImg.loading = "lazy";
                    btn.appendChild(tImg);

                    var lbl = document.createElement("div");
                    lbl.className = "qv-thumb-label";
                    lbl.textContent = item.label || "";

                    btn.addEventListener("click", function () {
                        img.style.opacity = "0";
                        setTimeout(function () {
                            img.src = item.src;
                            img.alt = item.label || titleText;
                            img.style.opacity = "1";
                        }, 120);
                        strip.querySelectorAll(".qv-thumb").forEach(function (t, ti) {
                            t.classList.toggle("is-active", ti === i);
                        });
                    });

                    wrap.appendChild(btn);
                    wrap.appendChild(lbl);
                    strip.appendChild(wrap);
                });
            }

            quickViewModal.addEventListener("show.bs.modal", function (event) {
                var btn = event.relatedTarget;
                if (!btn) return;
                var media = document.getElementById("qvMedia");
                var img = document.getElementById("qvMediaImg");
                var catLabel = document.getElementById("qvCatLabel");
                var title = document.getElementById("qvTitle");
                var desc = document.getElementById("qvDesc");
                var packs = document.getElementById("qvPacks");
                var nutri = document.getElementById("qvNutrition");
                var strip = document.getElementById("qvThumbStrip");
                var catClass = btn.getAttribute("data-cat-class");
                var imgSrc = btn.getAttribute("data-img");
                var titleText = btn.getAttribute("data-title") || "";

                var galleryJson = btn.getAttribute("data-gallery");
                try {
                    qvGallery = galleryJson ? JSON.parse(galleryJson) : [];
                } catch (e) {
                    qvGallery = [];
                }
                if (!qvGallery.length) {
                    qvGallery = [{ src: imgSrc, label: "" }];
                }

                if (media && catClass) {
                    media.className = "media-placeholder " + catClass;
                }
                if (img) {
                    img.src = qvGallery[0].src;
                    img.alt = titleText;
                    img.style.opacity = "1";
                }
                if (catLabel) catLabel.innerHTML = btn.getAttribute("data-cat-label") || "";
                if (title) title.textContent = titleText;
                if (desc) desc.innerHTML = btn.getAttribute("data-desc") || "";
                if (packs) packs.innerHTML = btn.getAttribute("data-packs") || "";
                if (nutri) nutri.innerHTML = btn.getAttribute("data-nutrition") || "";
                if (strip) renderQvThumbs(strip, qvGallery, img, titleText);
            });

            quickViewModal.addEventListener("hidden.bs.modal", function () {
                var strip = document.getElementById("qvThumbStrip");
                if (strip) { strip.innerHTML = ""; strip.style.display = "none"; }
            });
        }

        /* ---------- Product / Gallery filter pills (+ optional live search) ---------- */
        var searchInput = document.getElementById("productSearch");
        var noResultsEl = document.querySelector(".product-no-results");

        function sdTextMatches(item, query) {
            if (!query) return true;
            var title = item.querySelector("h5");
            var haystack = (title ? title.textContent : item.textContent || "").toLowerCase();
            return haystack.indexOf(query) !== -1;
        }

        document.querySelectorAll("[data-filter-group]").forEach(function (group) {
            var targetSelector = group.getAttribute("data-filter-group");
            var items = document.querySelectorAll(targetSelector);

            function applyFilters() {
                var activeBtn = group.querySelector(".pill-btn.active");
                var cat = activeBtn ? activeBtn.getAttribute("data-cat") : "all";
                var query = searchInput ? searchInput.value.trim().toLowerCase() : "";
                var visibleCount = 0;
                items.forEach(function (item) {
                    var matchesCat = cat === "all" || item.getAttribute("data-cat") === cat;
                    var matchesText = sdTextMatches(item, query);
                    var show = matchesCat && matchesText;
                    item.style.display = show ? "" : "none";
                    if (show) {
                        visibleCount++;
                        if (hasGSAP) {
                            gsap.fromTo(item, { opacity: 0, y: 14 }, { opacity: 1, y: 0, duration: .45 });
                        }
                    }
                });
                if (noResultsEl) {
                    noResultsEl.classList.toggle("is-visible", visibleCount === 0);
                }
            }

            group.querySelectorAll(".pill-btn").forEach(function (btn) {
                btn.addEventListener("click", function () {
                    group.querySelectorAll(".pill-btn").forEach(function (b) { b.classList.remove("active"); });
                    btn.classList.add("active");
                    applyFilters();
                });
            });

            if (searchInput) {
                searchInput.addEventListener("input", applyFilters);
            }
        });

        /* ---------- Parallax-y mousemove on hero blobs ---------- */
        var hero = document.querySelector(".hero-premium");
        if (hero && hasGSAP && window.matchMedia("(min-width: 992px)").matches) {
            hero.addEventListener("mousemove", function (e) {
                var rect = hero.getBoundingClientRect();
                var x = (e.clientX - rect.left) / rect.width - 0.5;
                var y = (e.clientY - rect.top) / rect.height - 0.5;
                gsap.to(".hero-blob-1", { x: x * 40, y: y * 40, duration: 1.2, ease: "power2.out" });
                gsap.to(".hero-blob-2", { x: x * -30, y: y * -30, duration: 1.2, ease: "power2.out" });
            });
        }

        var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

        /* ---------- Hero video: sound toggle + pause when off-screen ---------- */
        var heroVideo = document.querySelector(".hero-bg-video");
        var soundToggle = document.querySelector(".hero-sound-toggle");
        if (heroVideo && soundToggle) {
            soundToggle.addEventListener("click", function () {
                heroVideo.muted = !heroVideo.muted;
                if (!heroVideo.muted) { heroVideo.play().catch(function () {}); }
                var icon = soundToggle.querySelector("i");
                if (icon) { icon.className = heroVideo.muted ? "bi bi-volume-mute" : "bi bi-volume-up"; }
                soundToggle.setAttribute("aria-label", heroVideo.muted ? "Unmute background video" : "Mute background video");
            });
        }
        if (heroVideo && "IntersectionObserver" in window) {
            new IntersectionObserver(function (entries) {
                entries.forEach(function (entry) {
                    if (entry.isIntersecting) { heroVideo.play().catch(function () {}); }
                    else { heroVideo.pause(); }
                });
            }, { threshold: 0.15 }).observe(heroVideo);
        }

        /* ---------- Scroll parallax on hero / page-header media ---------- */
        if (hasGSAP && window.ScrollTrigger && !reduceMotion) {
            document.querySelectorAll(".hero-bg-video, .hero-premium .hero-bg-img, .page-header-premium .hero-bg-img").forEach(function (el) {
                var trigger = el.closest("section, header");
                if (!trigger) return;
                gsap.to(el, {
                    yPercent: 8,
                    ease: "none",
                    scrollTrigger: { trigger: trigger, start: "top top", end: "bottom top", scrub: true }
                });
            });
        }

        /* ---------- Page-exit transition (reuses the load-in spinner) ---------- */
        var exitSpinner = document.getElementById("spinner");
        if (exitSpinner) {
            document.querySelectorAll("a[href]").forEach(function (link) {
                var href = link.getAttribute("href");
                if (!href || href.charAt(0) === "#" || href.indexOf("mailto:") === 0 || href.indexOf("tel:") === 0) return;
                if (href.indexOf("http://") === 0 || href.indexOf("https://") === 0) return;
                if (link.target === "_blank" || link.hasAttribute("data-bs-toggle")) return;
                link.addEventListener("click", function (e) {
                    if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
                    e.preventDefault();
                    exitSpinner.classList.add("show");
                    setTimeout(function () { window.location.href = href; }, 380);
                });
            });
        }

        /* ---------- Testimonials carousel ---------- */
        document.querySelectorAll(".testi-carousel").forEach(function (carousel) {
            var track = carousel.querySelector(".testi-track");
            var slides = track ? Array.prototype.slice.call(track.children) : [];
            var dotsWrap = carousel.querySelector(".testi-dots");
            var prevBtn = carousel.querySelector(".testi-arrow.prev");
            var nextBtn = carousel.querySelector(".testi-arrow.next");
            if (!track || !slides.length) return;

            var index = 0;
            var autoplayTimer = null;

            slides.forEach(function (_, i) {
                var dot = document.createElement("button");
                dot.type = "button";
                dot.setAttribute("aria-label", "Go to testimonial " + (i + 1));
                if (i === 0) dot.classList.add("active");
                dot.addEventListener("click", function () { goTo(i); restartAutoplay(); });
                if (dotsWrap) dotsWrap.appendChild(dot);
            });
            var dots = dotsWrap ? Array.prototype.slice.call(dotsWrap.children) : [];

            function goTo(i) {
                index = (i + slides.length) % slides.length;
                track.scrollTo({ left: slides[index].offsetLeft, behavior: "smooth" });
                dots.forEach(function (d, di) { d.classList.toggle("active", di === index); });
            }

            function stopAutoplay() {
                if (autoplayTimer) { clearInterval(autoplayTimer); autoplayTimer = null; }
            }
            function startAutoplay() {
                if (reduceMotion || slides.length < 2) return;
                stopAutoplay();
                autoplayTimer = setInterval(function () { goTo(index + 1); }, 5500);
            }
            function restartAutoplay() { stopAutoplay(); startAutoplay(); }

            if (prevBtn) prevBtn.addEventListener("click", function () { goTo(index - 1); restartAutoplay(); });
            if (nextBtn) nextBtn.addEventListener("click", function () { goTo(index + 1); restartAutoplay(); });

            carousel.addEventListener("mouseenter", stopAutoplay);
            carousel.addEventListener("mouseleave", startAutoplay);
            carousel.addEventListener("focusin", stopAutoplay);
            carousel.addEventListener("focusout", startAutoplay);

            var scrollTimer = null;
            track.addEventListener("scroll", function () {
                clearTimeout(scrollTimer);
                scrollTimer = setTimeout(function () {
                    var closest = 0, closestDist = Infinity;
                    slides.forEach(function (s, i) {
                        var dist = Math.abs(s.offsetLeft - track.scrollLeft);
                        if (dist < closestDist) { closestDist = dist; closest = i; }
                    });
                    index = closest;
                    dots.forEach(function (d, di) { d.classList.toggle("active", di === index); });
                }, 120);
            }, { passive: true });

            startAutoplay();
        });

        /* ---------- Gallery lightbox ---------- */
        var lightbox = document.getElementById("lightboxPremium");
        if (lightbox) {
            var lbImg = document.getElementById("lightboxImg");
            var lbCaption = document.getElementById("lightboxCaption");
            var lbClose = lightbox.querySelector(".lightbox-close");
            var lbPrev = lightbox.querySelector(".lightbox-nav.prev");
            var lbNext = lightbox.querySelector(".lightbox-nav.next");
            var lbAllItems = Array.prototype.slice.call(document.querySelectorAll(".gallery-premium-item"));
            var lbList = [];
            var lbIndex = 0;
            var lbLastFocused = null;

            function lbVisible() {
                return lbAllItems.filter(function (el) { return el.style.display !== "none"; });
            }

            function lbData(el) {
                var img = el.querySelector("img");
                var label = el.querySelector(".overlay span");
                return {
                    src: img ? img.getAttribute("src") : "",
                    caption: label ? label.textContent : (img ? img.getAttribute("alt") : "")
                };
            }

            function showLightbox(list, i) {
                if (!list.length) return;
                lbList = list;
                lbIndex = (i + list.length) % list.length;
                var data = lbData(lbList[lbIndex]);
                lbImg.setAttribute("src", data.src);
                lbImg.setAttribute("alt", data.caption || "");
                lbCaption.textContent = data.caption || "";
            }

            function openLightboxFor(item) {
                var list = lbVisible();
                var i = list.indexOf(item);
                if (i === -1) i = 0;
                lbLastFocused = document.activeElement;
                showLightbox(list, i);
                lightbox.classList.add("is-open");
                lightbox.setAttribute("aria-hidden", "false");
                if (lbClose) lbClose.focus();
                document.body.style.overflow = "hidden";
            }

            function navLightbox(delta) {
                showLightbox(lbList.length ? lbList : lbVisible(), lbIndex + delta);
            }

            function closeLightbox() {
                lightbox.classList.remove("is-open");
                lightbox.setAttribute("aria-hidden", "true");
                document.body.style.overflow = "";
                if (lbLastFocused && lbLastFocused.focus) lbLastFocused.focus();
            }

            lbAllItems.forEach(function (item) {
                item.setAttribute("tabindex", "0");
                item.setAttribute("role", "button");
                item.setAttribute("aria-label", "View larger image: " + lbData(item).caption);
                item.addEventListener("click", function () { openLightboxFor(item); });
                item.addEventListener("keydown", function (e) {
                    if (e.key === "Enter" || e.key === " ") { e.preventDefault(); openLightboxFor(item); }
                });
            });

            if (lbClose) lbClose.addEventListener("click", closeLightbox);
            if (lbPrev) lbPrev.addEventListener("click", function () { navLightbox(-1); });
            if (lbNext) lbNext.addEventListener("click", function () { navLightbox(1); });

            lightbox.addEventListener("click", function (e) {
                if (e.target === lightbox) closeLightbox();
            });

            document.addEventListener("keydown", function (e) {
                if (!lightbox.classList.contains("is-open")) return;
                if (e.key === "Escape") closeLightbox();
                if (e.key === "ArrowRight") navLightbox(1);
                if (e.key === "ArrowLeft") navLightbox(-1);
            });
        }

        /* ---------- Contact form -> validated AJAX submit to contact-handler.php ---------- */
        var contactForm = document.getElementById("contactForm");
        if (contactForm) {
            var ccFields = {
                name: { el: document.getElementById("name"), error: document.getElementById("nameError") },
                email: { el: document.getElementById("email"), error: document.getElementById("emailError") },
                phone: { el: document.getElementById("phone"), error: document.getElementById("phoneError") },
                message: { el: document.getElementById("message"), error: document.getElementById("messageError") }
            };
            var ccStatus = document.getElementById("formStatus");
            var ccSubmitBtn = document.getElementById("contactSubmitBtn");
            var ccSubmitBtnHTML = ccSubmitBtn ? ccSubmitBtn.innerHTML : "";

            var ccValidators = {
                name: function (v) { return v.trim().length >= 2 && v.trim().length <= 100; },
                email: function (v) { return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.trim()); },
                phone: function (v) {
                    if (v.trim() === "") return true;
                    var digits = v.replace(/[^0-9]/g, "");
                    return /^[0-9+\s()-]{7,20}$/.test(v.trim()) && digits.length >= 7 && digits.length <= 15;
                },
                message: function (v) { return v.trim().length >= 10 && v.trim().length <= 2000; }
            };

            function ccSetFieldState(key, isValid) {
                var field = ccFields[key];
                if (!field || !field.el) return;
                field.el.classList.toggle("is-invalid", !isValid);
                field.el.classList.toggle("is-valid", isValid && field.el.value.trim() !== "");
            }

            function ccValidateField(key) {
                var field = ccFields[key];
                if (!field || !field.el) return true;
                var isValid = ccValidators[key](field.el.value);
                ccSetFieldState(key, isValid);
                return isValid;
            }

            Object.keys(ccFields).forEach(function (key) {
                var field = ccFields[key];
                if (!field.el) return;
                field.el.addEventListener("input", function () { ccValidateField(key); });
                field.el.addEventListener("blur", function () { ccValidateField(key); });
            });

            function ccShowStatus(message, isError) {
                if (!ccStatus) return;
                ccStatus.classList.add("is-visible");
                ccStatus.classList.toggle("is-error", !!isError);
                ccStatus.innerHTML = '<i class="fa ' + (isError ? "fa-triangle-exclamation" : "fa-paper-plane") + '"></i> ' + message;
            }

            function ccApplyServerErrors(errors) {
                Object.keys(errors).forEach(function (key) {
                    var field = ccFields[key];
                    if (!field || !field.el) return;
                    field.el.classList.add("is-invalid");
                    field.el.classList.remove("is-valid");
                    if (field.error) field.error.textContent = errors[key];
                });
            }

            contactForm.addEventListener("submit", function (e) {
                e.preventDefault();

                var validFlags = Object.keys(ccFields).map(function (key) { return ccValidateField(key); });
                var allValid = validFlags.every(Boolean);

                if (!allValid) {
                    ccShowStatus("Please fix the highlighted fields and try again.", true);
                    var firstInvalid = contactForm.querySelector(".is-invalid");
                    if (firstInvalid) firstInvalid.focus();
                    return;
                }

                var payload = {
                    name: ccFields.name.el.value.trim(),
                    email: ccFields.email.el.value.trim(),
                    phone: ccFields.phone.el.value.trim(),
                    reason: (document.getElementById("reason") || {}).value || "General Enquiry",
                    message: ccFields.message.el.value.trim(),
                    website: (document.getElementById("website") || {}).value || ""
                };

                if (ccSubmitBtn) {
                    ccSubmitBtn.disabled = true;
                    ccSubmitBtn.innerHTML = '<i class="fa fa-spinner fa-spin"></i> Sending…';
                }
                ccShowStatus("Sending your message…", false);

                fetch("contact-handler.php", {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify(payload)
                })
                    .then(function (res) { return res.json().then(function (data) { return { ok: res.ok, data: data }; }); })
                    .then(function (result) {
                        if (result.ok && result.data.success) {
                            ccShowStatus(result.data.message || "Thanks! Your message has been sent.", false);
                            contactForm.reset();
                            Object.keys(ccFields).forEach(function (key) {
                                if (ccFields[key].el) ccFields[key].el.classList.remove("is-valid", "is-invalid");
                            });
                        } else if (result.data && result.data.errors) {
                            ccApplyServerErrors(result.data.errors);
                            ccShowStatus("Please fix the highlighted fields and try again.", true);
                        } else {
                            ccShowStatus((result.data && result.data.message) || "Something went wrong. Please try again later.", true);
                        }
                    })
                    .catch(function () {
                        ccShowStatus("Network error — please check your connection and try again.", true);
                    })
                    .finally(function () {
                        if (ccSubmitBtn) {
                            ccSubmitBtn.disabled = false;
                            ccSubmitBtn.innerHTML = ccSubmitBtnHTML;
                        }
                    });
            });
        }

        /* ---------- Our Process v3: scroll-drawn connector + glow + card stagger ---------- */
        var psvSvg = document.querySelector(".psv-path");
        if (psvSvg && reduceMotion && typeof psvSvg.pauseAnimations === "function") {
            psvSvg.pauseAnimations();
        }

        var psvPath = document.getElementById("psvPathLine");
        if (psvPath && hasGSAP) {
            var psvLen = psvPath.getTotalLength();
            gsap.set(psvPath, { strokeDasharray: psvLen, strokeDashoffset: reduceMotion ? 0 : psvLen });
            if (window.ScrollTrigger && !reduceMotion) {
                gsap.to(psvPath, {
                    strokeDashoffset: 0,
                    ease: "none",
                    scrollTrigger: {
                        trigger: ".process-track-v3",
                        start: "top 78%",
                        end: "bottom 55%",
                        scrub: true
                    }
                });
            }
        }

        var psvCards = document.querySelectorAll(".process-track-v3 .psv-card");
        if (psvCards.length && hasGSAP) {
            if (reduceMotion) {
                gsap.set(psvCards, { opacity: 1, y: 0 });
            } else {
                gsap.set(psvCards, { opacity: 0, y: 50 });
                var psvTween = {
                    opacity: 1, y: 0,
                    duration: .7,
                    ease: "power3.out",
                    stagger: 0.12
                };
                if (window.ScrollTrigger) {
                    psvTween.scrollTrigger = { trigger: ".process-track-v3", start: "top 82%" };
                }
                gsap.to(psvCards, psvTween);
            }
        }

    });
})();
