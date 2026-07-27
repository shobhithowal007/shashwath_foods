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

        /* ---------- Scroll parallax on hero / page-header media ---------- */
        if (hasGSAP && window.ScrollTrigger && !reduceMotion) {
            document.querySelectorAll(".hero-premium .hero-bg-img, .page-header-premium .hero-bg-img").forEach(function (el) {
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

        /* ---------- Contact form -> validated submit via EmailJS ---------- */
        var EMAILJS_SERVICE_ID = "service_gduuxll";
        var EMAILJS_TEMPLATE_ID = "template_ahvdt1u";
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

                // Honeypot: if this hidden field got filled in, it's a bot — pretend success, send nothing.
                var honeypotValue = (document.getElementById("website") || {}).value || "";
                if (honeypotValue.trim() !== "") {
                    ccShowStatus("Thanks! Your message has been sent.", false);
                    contactForm.reset();
                    return;
                }

                var name = ccFields.name.el.value.trim();
                var templateParams = {
                    name: name,
                    email: ccFields.email.el.value.trim(),
                    phone: ccFields.phone.el.value.trim() || "Not provided",
                    reason: (document.getElementById("reason") || {}).value || "General Enquiry",
                    message: ccFields.message.el.value.trim()
                };

                if (!window.emailjs) {
                    ccShowStatus("Sorry, the messaging service failed to load. Please try again later or email us directly.", true);
                    return;
                }

                if (ccSubmitBtn) {
                    ccSubmitBtn.disabled = true;
                    ccSubmitBtn.innerHTML = '<i class="fa fa-spinner fa-spin"></i> Sending…';
                }
                ccShowStatus("Sending your message…", false);

                emailjs.send(EMAILJS_SERVICE_ID, EMAILJS_TEMPLATE_ID, templateParams)
                    .then(function () {
                        ccShowStatus("Thanks, " + name + "! Your message has been sent — we'll get back to you soon.", false);
                        contactForm.reset();
                        Object.keys(ccFields).forEach(function (key) {
                            if (ccFields[key].el) ccFields[key].el.classList.remove("is-valid", "is-invalid");
                        });
                    })
                    .catch(function () {
                        ccShowStatus("Sorry, something went wrong while sending your message. Please try again later or email us directly.", true);
                    })
                    .finally(function () {
                        if (ccSubmitBtn) {
                            ccSubmitBtn.disabled = false;
                            ccSubmitBtn.innerHTML = ccSubmitBtnHTML;
                        }
                    });
            });
        }

    });
})();
