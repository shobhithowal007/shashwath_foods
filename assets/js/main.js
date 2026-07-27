(function () {
    "use strict";

    var spinner = document.getElementById("spinner");
    if (spinner) {
        spinner.innerHTML = [
            '<div class="spinner-brand-loader" role="status" aria-live="polite" aria-label="Loading Shashwath Dairy website">',
            '  <span class="spinner-orb spinner-orb-a" aria-hidden="true"></span>',
            '  <span class="spinner-orb spinner-orb-b" aria-hidden="true"></span>',
            '  <div class="spinner-logo-wrap">',
            '    <span class="spinner-ring spinner-ring-outer" aria-hidden="true"></span>',
            '    <span class="spinner-ring spinner-ring-inner" aria-hidden="true"></span>',
            '    <img src="assets/images/logo2.webp" alt="Shashwath Dairy logo" class="spinner-logo">',
            '  </div>',
            '  <div class="spinner-loader-copy">',
            '    <p class="spinner-kicker">Fresh &amp; Healthy</p>',
            '    <p class="spinner-brand">Shashwath Dairy</p>',
            '    <p class="spinner-tagline">Preparing a fresh and delightful experience for you.</p>',
            '  </div>',
            '  <div class="spinner-dots" aria-hidden="true"><span></span><span></span><span></span></div>',
            '</div>'
        ].join("");

        window.addEventListener("load", function () {
            window.setTimeout(function () {
                spinner.classList.remove("show");
            }, 650);
        });
    }

    if (window.emailjs) emailjs.init({ publicKey: "GNSbN8Na-AdVc1JWQ" });
})();
