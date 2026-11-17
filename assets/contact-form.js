(function () {
  "use strict";

  // Shared contact form handler for /de/kontakt/, /tr/iletisim/, /en/contact/.
  // The visible messages come from data-msg-* attributes on the <form>, so
  // each language page keeps its own wording.
  var form = document.getElementById("contact-form");
  if (!form) return;
  var status = document.getElementById("cf-status");
  var msg = {
    sending: form.getAttribute("data-msg-sending"),
    success: form.getAttribute("data-msg-success"),
    error: form.getAttribute("data-msg-error")
  };

  form.addEventListener("submit", async function (e) {
    e.preventDefault();

    if (form.botcheck.checked) return; // honeypot tripped, silently drop

    var submitBtn = form.querySelector("button[type=submit]");
    submitBtn.disabled = true;
    status.textContent = msg.sending;
    status.className = "cf-status";

    try {
      var res = await fetch("https://api.web3forms.com/submit", {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify(Object.fromEntries(new FormData(form)))
      });
      var data = await res.json();
      if (!data.success) throw new Error(data.message || "Unknown error");
      status.textContent = msg.success;
      status.className = "cf-status cf-success";
      status.scrollIntoView({ behavior: "smooth", block: "center" });
      form.reset();
      if (window.dataLayer) {
        window.dataLayer.push({
          event: "form_submit",
          form_id: "contact-form",
          form_language: document.documentElement.lang
        });
      }
    } catch (err) {
      status.textContent = msg.error;
      status.className = "cf-status cf-error";
    } finally {
      submitBtn.disabled = false;
    }
  });
})();
