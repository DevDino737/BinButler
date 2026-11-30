export function initForms() {
  const signupForm = document.getElementById("signupForm");
  const pickupRequestForm = document.getElementById("pickupRequestForm");

  const selectedPlan = document.getElementById("selected_plan");
  const serviceDateContainer = document.getElementById("service-date-container");
  const serviceDateInput = document.getElementById("service_date");

  const binSelect = document.getElementById("bin_location");
  const otherContainer = document.getElementById("other-container");
  const otherLocationInput = document.getElementById("other_location");

  const contactMethod = document.getElementById("contact_method");
  const emailContainer = document.getElementById("email-input-container");
  const phoneContainer = document.getElementById("phone-input-container");

  const emailInput = document.getElementById("contact_email");
  const phoneInput = document.getElementById("contact_phone");

  const reviewForm = document.getElementById("reviewForm");
  const signupStatus = document.getElementById("signupFormStatus");
  const reviewStatus = document.getElementById("reviewFormStatus");

  const popup = document.getElementById("successPopup");
  const pickupSuccessPopup = document.getElementById("pickupSuccessPopup");
  const reviewSuccessPopup = document.getElementById("reviewSuccessPopup");

  const submitButton =
    signupForm?.querySelector('input[type="submit"]');

  const pickupSubmitButton =
    pickupRequestForm?.querySelector('input[type="submit"]');

  const reviewSubmitButton =
    reviewForm?.querySelector('input[type="submit"]');

  const defaultSubmitText =
    submitButton?.value || "Submit Request";

  const defaultPickupSubmitText =
    pickupSubmitButton?.value || "Send Pickup Request";

  const defaultReviewSubmitText =
    reviewSubmitButton?.value || "Submit Review";

  const formatLocalDate = (date) => {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");
    return `${year}-${month}-${day}`;
  };

  const syncServiceDateField = () => {
    const showServiceDate =
      selectedPlan?.value === "on_demand";

    serviceDateContainer?.classList.toggle(
      "hidden",
      !showServiceDate
    );

    if (serviceDateInput) {
      serviceDateInput.required = showServiceDate;
      serviceDateInput.min = formatLocalDate(new Date());

      if (!showServiceDate) {
        serviceDateInput.value = "";
      }
    }
  };

  const syncBinLocationField = () => {
    const showOtherLocation = binSelect?.value === "other";
    otherContainer?.classList.toggle("hidden", !showOtherLocation);
    if (otherLocationInput) otherLocationInput.required = Boolean(showOtherLocation);
  };

  const syncContactFields = () => {
    const wantsEmail = contactMethod?.value === "email";
    const wantsText = contactMethod?.value === "text";

    emailContainer?.classList.toggle("hidden", !wantsEmail);
    phoneContainer?.classList.toggle("hidden", !wantsText);
    if (emailInput) emailInput.required = Boolean(wantsEmail);
    if (phoneInput) phoneInput.required = Boolean(wantsText);
  };

  const resetFormStatus = (status) => {
    if (!status) return;
    status.textContent = "";
    status.hidden = true;
  };

  const closeModal = (modal) => {
    modal?.classList.add("hidden");
    modal?.setAttribute("aria-hidden", "true");
  };

  const encodeForm = (form) => {
    const params = new URLSearchParams();
    for (const [name, value] of new FormData(form).entries()) {
      if (typeof value === "string") params.append(name, value);
    }
    return params;
  };

  selectedPlan?.addEventListener("change", syncServiceDateField);
  syncServiceDateField();

  binSelect?.addEventListener("change", syncBinLocationField);
  syncBinLocationField();

  contactMethod?.addEventListener("change", syncContactFields);
  syncContactFields();

  signupForm?.addEventListener("submit", async (e) => {
    e.preventDefault();
    resetFormStatus(signupStatus);

    if (popup && !popup.classList.contains("hidden")) return;

    // Silently discard likely bot submissions without contacting the form endpoint.
    const honeypot = document.getElementById("signup_website");
    if (honeypot?.value) {
      popup?.classList.remove("hidden");
      signupForm.reset();
      syncServiceDateField();
      syncBinLocationField();
      syncContactFields();
      closeModal(document.getElementById("signupModal"));
      document.body.style.overflow = "";
      document.getElementById("closePopup")?.focus();
      return;
    }

    if (submitButton) {
      submitButton.disabled = true;
      submitButton.value = "Submitting...";
      submitButton.classList.add("is-loading");
    }

    try {
      await fetch(signupForm.action, {
        method: "POST",
        headers: { "Content-Type": "application/x-www-form-urlencoded;charset=UTF-8" },
        body: encodeForm(signupForm),
      }).then((response) => {
        if (!response.ok) throw new Error(`Request failed with status ${response.status}`);
      });

      popup?.classList.remove("hidden");

      signupForm.reset();
      syncServiceDateField();
      syncBinLocationField();
      syncContactFields();

      closeModal(document.getElementById("signupModal"));

      document.body.style.overflow = "";
      document.getElementById("closePopup")?.focus();
    } catch {
      if (signupStatus) {
        signupStatus.textContent = "We couldn't confirm that your request was received. Please call (636) 231-5667 before submitting again.";
        signupStatus.hidden = false;
      }
    } finally {
      if (submitButton) {
        submitButton.disabled = false;
        submitButton.value = defaultSubmitText;
        submitButton.classList.remove("is-loading");
      }
    }
  });

  pickupRequestForm?.addEventListener("submit", async (event) => {
    event.preventDefault();

    // Honeypot check: real visitors never fill this hidden field, bots usually do.
    const honeypot = document.getElementById("pickup_website");
    if (honeypot && honeypot.value) {
      // Pretend it worked so the bot doesn't learn it was caught, but send nothing.
      pickupSuccessPopup?.classList.remove("hidden");
      pickupRequestForm.reset();
      document.getElementById("pickupRequestModal")?.classList.add("hidden");
      document.body.style.overflow = "";
      return;
    }

    if (pickupSubmitButton) {
      pickupSubmitButton.disabled = true;
      pickupSubmitButton.value = "Sending...";
      pickupSubmitButton.classList.add("is-loading");
    }

    try {
      await fetch(pickupRequestForm.action, {
        method: "POST",
        headers: { "Content-Type": "application/x-www-form-urlencoded;charset=UTF-8" },
        body: encodeForm(pickupRequestForm),
      }).then((response) => {
        if (!response.ok) throw new Error(`Request failed with status ${response.status}`);
      });

      pickupSuccessPopup?.classList.remove("hidden");

      pickupRequestForm.reset();

      document
        .getElementById("pickupRequestModal")
        ?.classList.add("hidden");

      document.body.style.overflow = "";
    } catch {
      alert("Something went wrong. Please try again.");
    } finally {
      if (pickupSubmitButton) {
        pickupSubmitButton.disabled = false;
        pickupSubmitButton.value =
          defaultPickupSubmitText;
        pickupSubmitButton.classList.remove("is-loading");
      }
    }
  });

  reviewForm?.addEventListener("submit", async (event) => {
    event.preventDefault();
    resetFormStatus(reviewStatus);

    // Honeypot check: real visitors never fill this hidden field, bots usually do.
    const honeypot = document.getElementById("review_website");
    if (honeypot && honeypot.value) {
      // Pretend it worked so the bot doesn't learn it was caught, but send nothing.
      reviewSuccessPopup?.classList.remove("hidden");
      reviewForm.reset();
      closeModal(document.getElementById("reviewModal"));
      document.body.style.overflow = "";
      document.getElementById("closeReviewPopup")?.focus();
      return;
    }

    if (reviewSubmitButton) {
      reviewSubmitButton.disabled = true;
      reviewSubmitButton.value = "Submitting...";
      reviewSubmitButton.classList.add("is-loading");
    }

    try {
      await fetch(reviewForm.action, {
        method: "POST",
        headers: { "Content-Type": "application/x-www-form-urlencoded;charset=UTF-8" },
        body: encodeForm(reviewForm),
      }).then((response) => {
        if (!response.ok) throw new Error(`Request failed with status ${response.status}`);
      });

      reviewSuccessPopup?.classList.remove("hidden");

      reviewForm.reset();

      closeModal(document.getElementById("reviewModal"));

      document.body.style.overflow = "";
      document.getElementById("closeReviewPopup")?.focus();
    } catch {
      if (reviewStatus) {
        reviewStatus.textContent = "We couldn't confirm that your review was received. Please try again later.";
        reviewStatus.hidden = false;
      }
    } finally {
      if (reviewSubmitButton) {
        reviewSubmitButton.disabled = false;
        reviewSubmitButton.value = defaultReviewSubmitText;
        reviewSubmitButton.classList.remove("is-loading");
      }
    }
  });
}
