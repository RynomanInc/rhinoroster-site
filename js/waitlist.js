(function () {
  "use strict";

  /*
    The endpoint lives on the form's data-endpoint attribute (homepage
    #waitlist-form and /switch #switch-form). Leave it empty to keep the
    mailto fallback. See the comment above #waitlist-form for Formspree setup.

    Optional agency_name and current_software fields are added to the mailto
    note, and to the JSON body, only when they have a value. data-subject,
    data-mailto-lead, data-mailto-status, data-success-status, and
    data-error-status override the waitlist wording when a page sets them.
    The homepage sets none of these, so its note stays email-only.
  */

  var form = document.querySelector("#waitlist-form, #switch-form");
  if (!form) return;

  var endpoint = (form.getAttribute("data-endpoint") || "").trim();
  var emailInput = form.querySelector("input[type='email']");
  var agencyInput = form.querySelector("[name='agency_name']");
  var softwareInput = form.querySelector("[name='current_software']");
  var statusEl = form.querySelector(".status");
  var submitBtn = form.querySelector("button[type='submit']");
  var defaultLabel = submitBtn.textContent;
  var contact = "info@rhinoroster.com";

  function setStatus(message, isError) {
    statusEl.textContent = message;
    statusEl.classList.toggle("is-error", Boolean(isError));
    if (isError) {
      emailInput.setAttribute("aria-invalid", "true");
    } else {
      emailInput.removeAttribute("aria-invalid");
    }
  }

  function isEmail(value) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
  }

  function optionalValue(input) {
    if (!input) return "";
    return input.value.trim().replace(/[\r\n]+/g, " ");
  }

  emailInput.addEventListener("invalid", function (event) {
    event.preventDefault();
    setStatus("Enter a valid email address.", true);
  });

  form.addEventListener("submit", function (event) {
    var email = emailInput.value.trim().replace(/[\r\n]/g, "");
    var agency = optionalValue(agencyInput);
    var software = optionalValue(softwareInput);
    var honeypot = form.querySelector("[name='_gotcha']");

    if (honeypot && honeypot.value) {
      event.preventDefault();
      return;
    }

    if (!isEmail(email)) {
      event.preventDefault();
      setStatus("Enter a valid email address.", true);
      emailInput.focus();
      return;
    }

    if (!endpoint) {
      event.preventDefault();
      var subject = encodeURIComponent(
        form.getAttribute("data-subject") || "Rhino Roster waitlist"
      );
      var lead = form.getAttribute("data-mailto-lead");
      var bodyText;
      if (lead) {
        bodyText = lead + "\n\nEmail: " + email + "\n";
        if (agency) bodyText += "Agency name: " + agency + "\n";
        if (software) bodyText += "Current software: " + software + "\n";
      } else {
        bodyText =
          "Please add this email to the Rhino Roster waitlist:\n\n" + email + "\n";
      }
      setStatus(
        form.getAttribute("data-mailto-status") ||
          "Your email app should open with a note to " +
            contact +
            ". Send it to join the waitlist. If nothing opens, email that address directly.",
        false
      );
      window.location.href =
        "mailto:" +
        contact +
        "?subject=" +
        subject +
        "&body=" +
        encodeURIComponent(bodyText);
      return;
    }

    event.preventDefault();
    submitBtn.disabled = true;
    submitBtn.textContent = "Sending…";
    setStatus("Sending your email.", false);

    var payload = { email: email };
    if (agency) payload.agency_name = agency;
    if (software) payload.current_software = software;

    fetch(endpoint, {
      method: "POST",
      headers: {
        Accept: "application/json",
        "Content-Type": "application/json"
      },
      body: JSON.stringify(payload)
    })
      .then(function (response) {
        if (!response.ok) throw new Error("Request failed");
        emailInput.value = "";
        if (agencyInput) agencyInput.value = "";
        if (softwareInput) softwareInput.value = "";
        setStatus(
          form.getAttribute("data-success-status") ||
            "You're on the list. We'll email you when there's something to show.",
          false
        );
      })
      .catch(function () {
        setStatus(
          form.getAttribute("data-error-status") ||
            "That didn't send. Email " + contact + " and we'll add you by hand.",
          true
        );
      })
      .then(function () {
        submitBtn.disabled = false;
        submitBtn.textContent = defaultLabel;
      });
  });
})();
