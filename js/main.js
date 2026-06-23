(function () {
    "use strict";

    var spinner = document.getElementById("spinner");
    if (spinner) {
        setTimeout(function () {
            spinner.classList.remove("show");
        }, 1);
    }

})();
