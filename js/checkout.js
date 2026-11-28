
/* =========================================
   10. PLAN CHECKOUT
========================================= */

// Get the selected plan card.
// If the requested plan is not found, use Professional.
function getPlanCard(plan) {
  return (
    document.querySelector(`[data-plan-card="${plan}"]`) ||
    document.querySelector('[data-plan-card="professional"]')
  );
}

// Get the currently selected billing period.
function getSelectedBillingPeriod() {
  const selectedBilling = document.querySelector(
    "[data-billing].is-selected"
  );

  return selectedBilling.dataset.billing;
}

// Update checkout details according to the selected plan.
function setCheckoutPlan(plan) {
  const card = getPlanCard(plan || "professional");

  selectedCheckoutPlan = card.dataset.planCard;

  const billingPeriod = getSelectedBillingPeriod();
  const planName = card.querySelector("h3").textContent.trim();

  const price = card.querySelector("[data-monthly]").dataset[
    billingPeriod
  ];

  // Get the first three features of the selected plan.
  const features = [...card.querySelectorAll("li")]
    .slice(0, 3)
    .map((item) => item.textContent.trim());

  // Update checkout headings.
  document.getElementById("checkoutTitle").textContent =
    `Start ${planName}`;

  document.getElementById("checkoutPlanName").textContent =
    `${planName} plan`;

  // Update checkout price and billing information.
  const priceElement = document.getElementById("checkoutPrice");
  const billingText = document.createElement("small");

  billingText.textContent =
    billingPeriod === "yearly"
      ? "/ month, billed yearly"
      : "/ month";

  priceElement.replaceChildren(
    document.createTextNode(`$${price} `),
    billingText
  );

  // Update the plan features list.
  const featuresList = document.getElementById("checkoutFeatures");

  featuresList.replaceChildren();

  features.forEach((feature) => {
    const item = document.createElement("li");

    item.textContent = feature;
    featuresList.appendChild(item);
  });
}


/* -----------------------------------------
   10.2 CARD FORMATTING
----------------------------------------- */

// Detect the card brand from its number.
function getCardBrand(number) {
  const digits = number.replace(/\D/g, "");

  if (/^4/.test(digits)) return "Visa debit";

  if (/^(5[1-5]|2[2-7])/.test(digits)) {
    return "Mastercard debit";
  }

  if (/^3[47]/.test(digits)) return "Amex debit";

  return "Debit card";
}

// Format the card number with spaces after every four digits.
function formatCardNumber(value) {
  return value
    .replace(/\D/g, "")
    .slice(0, 16)
    .replace(/(.{4})/g, "$1 ")
    .trim();
}

// Format the expiry date as MM/YY.
function formatExpiry(value) {
  const digits = value.replace(/\D/g, "").slice(0, 4);

  if (digits.length > 2) {
    return `${digits.slice(0, 2)}/${digits.slice(2)}`;
  }

  return digits;
}


/* -----------------------------------------
   10.3 CARD VALIDATION
----------------------------------------- */

// Validate the card number using the Luhn algorithm.
function passesLuhn(value) {
  const digits = value.replace(/\D/g, "");

  let sum = 0;
  let shouldDouble = false;

  // Process digits from right to left.
  for (let index = digits.length - 1; index >= 0; index--) {
    let digit = Number(digits[index]);

    if (shouldDouble) {
      digit *= 2;

      if (digit > 9) {
        digit -= 9;
      }
    }

    sum += digit;
    shouldDouble = !shouldDouble;
  }

  return digits.length >= 12 && sum % 10 === 0;
}

// Check whether the expiry date is valid and in the future.
function hasValidExpiry(value) {
  // Make sure the date follows MM/YY format.
  if (!/^(0[1-9]|1[0-2])\/\d{2}$/.test(value)) {
    return false;
  }

  const [monthText, yearText] = value.split("/");

  const month = Number(monthText);
  const year = Number(`20${yearText}`);

  // The card remains valid until the end of its expiry month.
  const expiryDate = new Date(year, month, 1);

  return expiryDate > new Date();
}


/* -----------------------------------------
   10.4 CARD PREVIEW
----------------------------------------- */

// Update the card preview whenever the user types.
function updateCardPreview() {
  const cardNumber = document.getElementById("checkoutCard").value;
  const cardName = document.getElementById("checkoutName").value.trim();
  const expiry = document.getElementById("checkoutExpiry").value;

  // Update card brand.
  document.getElementById("cardBrand").textContent =
    getCardBrand(cardNumber);

  // Update card number.
  document.getElementById("previewCardNumber").textContent =
    cardNumber || "4242 4242 4242 4242";

  // Update cardholder name.
  document.getElementById("previewCardName").textContent =
    cardName ? cardName.toUpperCase() : "YOUR NAME";

  // Update expiry date.
  document.getElementById("previewCardExpiry").textContent =
    expiry || "MM/YY";
}


/* -----------------------------------------
   10.5 OPEN & CLOSE CHECKOUT
----------------------------------------- */

// Open the checkout modal.
function openCheckout(plan = selectedCheckoutPlan) {
  const currentUser = getCurrentUser();

  // Update checkout details for the selected plan.
  setCheckoutPlan(plan);

  // Require the user to sign in before checkout.
  if (!currentUser) {
    checkoutAfterAuth = true;

    openAuthModal(
      getDemoUsers().length ? "login" : "register"
    );

    return;
  }

  // Fill in the current user's account information.
  document.getElementById("checkoutName").value = currentUser.name;
  document.getElementById("checkoutEmail").value = currentUser.email;

  // Clear previous form messages.
  showFormMessage(checkoutForm, "", false);

  // Refresh the card preview.
  updateCardPreview();

  // Save the currently focused element.
  lastFocusedElement = document.activeElement;

  // Show the checkout modal.
  checkoutModal.classList.add("is-open");
  checkoutModal.setAttribute("aria-hidden", "false");

  body.classList.add("modal-open");

  // Focus the card number field.
  setTimeout(() => {
    document.getElementById("checkoutCard").focus();
  }, 0);
}

// Close the checkout modal.
function closeCheckout() {
  checkoutModal.classList.remove("is-open");
  checkoutModal.setAttribute("aria-hidden", "true");

  body.classList.remove("modal-open");

  // Return focus to the previously focused element.
  lastFocusedElement?.focus();
}


/* -----------------------------------------
   10.6 CHECKOUT BUTTON EVENTS
----------------------------------------- */

// Open checkout when a plan button is clicked.
document.querySelectorAll("[data-open-checkout]").forEach((button) => {
  button.addEventListener("click", (event) => {
    event.stopPropagation();

    openCheckout(button.dataset.plan);
  });
});

// Open checkout when a plan card is clicked.
document.querySelectorAll("[data-plan-card]").forEach((card) => {
  card.addEventListener("click", (event) => {
    // Ignore clicks on buttons and links inside the card.
    if (event.target.closest("button, a")) return;

    openCheckout(card.dataset.planCard);
  });
});

// Close checkout when a close button is clicked.
document.querySelectorAll("[data-close-checkout]").forEach((button) => {
  button.addEventListener("click", closeCheckout);
});


/* -----------------------------------------
   10.7 CARD INPUT EVENTS
----------------------------------------- */

// Format the card number while typing.
document.getElementById("checkoutCard").addEventListener(
  "input",
  (event) => {
    event.currentTarget.value = formatCardNumber(
      event.currentTarget.value
    );

    updateCardPreview();
  }
);

// Format the expiry date while typing.
document.getElementById("checkoutExpiry").addEventListener(
  "input",
  (event) => {
    event.currentTarget.value = formatExpiry(
      event.currentTarget.value
    );

    updateCardPreview();
  }
);

// Allow only numbers in the CVC field.
document.getElementById("checkoutCvc").addEventListener(
  "input",
  (event) => {
    event.currentTarget.value = event.currentTarget.value
      .replace(/\D/g, "")
      .slice(0, 4);
  }
);

// Update the cardholder name in the preview.
document.getElementById("checkoutName").addEventListener(
  "input",
  updateCardPreview
);


/* -----------------------------------------
   10.8 CHECKOUT FORM SUBMISSION
----------------------------------------- */

// Handle checkout form submission.
checkoutForm.addEventListener("submit", (event) => {
  event.preventDefault();

  // Check whether all required fields are valid.
  if (!checkoutForm.checkValidity()) {
    checkoutForm.reportValidity();
    return;
  }

  const cardNumber = document.getElementById("checkoutCard").value;
  const expiry = document.getElementById("checkoutExpiry").value;

  // Validate the card number.
  if (!passesLuhn(cardNumber)) {
    showFormMessage(
      checkoutForm,
      "Enter a valid demo debit card number. Try 4242 4242 4242 4242."
    );

    return;
  }

  // Validate the expiry date.
  if (!hasValidExpiry(expiry)) {
    showFormMessage(
      checkoutForm,
      "Enter a valid future expiry date."
    );

    return;
  }

  // Reset the checkout form.
  checkoutForm.reset();

  // Close the checkout modal.
  closeCheckout();

  // Show a successful demo message.
  const planName = getPlanCard(selectedCheckoutPlan)
    .querySelector("h3")
    .textContent
    .trim();

  showToast(`${planName} trial activated`);
});


/* =========================================
   11. MODAL KEYBOARD ACCESSIBILITY
========================================= */

/* -----------------------------------------
   11.1 GET FOCUSABLE ELEMENTS
----------------------------------------- */

// Get all usable focusable elements inside a modal.
function getFocusableElements(container) {
  return [
    ...container.querySelectorAll(
      'button, input, select, textarea, a[href], [tabindex]:not([tabindex="-1"])'
    )
  ].filter((item) => {
    return (
      !item.disabled &&
      !item.closest("[hidden]") &&
      !item.closest('[aria-hidden="true"]')
    );
  });
}


/* -----------------------------------------
   11.2 KEEP FOCUS INSIDE MODAL
----------------------------------------- */

// Handle keyboard navigation inside an open modal.
function handleModalKeyboard(event, modalElement, dialogElement) {
  if (!modalElement.classList.contains("is-open")) {
    return;
  }

  // Close the modal when Escape is pressed.
  if (event.key === "Escape") {
    event.preventDefault();

    if (modalElement === checkoutModal) {
      closeCheckout();
    } else {
      closeAuthModal();
    }

    return;
  }

  // Handle Tab navigation only.
  if (event.key !== "Tab") {
    return;
  }

  const focusableElements = getFocusableElements(dialogElement);

  if (focusableElements.length === 0) {
    return;
  }

  const firstElement = focusableElements[0];
  const lastElement = focusableElements[focusableElements.length - 1];

  // Move focus to the last element when Shift + Tab is pressed.
  if (
    event.shiftKey &&
    document.activeElement === firstElement
  ) {
    event.preventDefault();
    lastElement.focus();
  }

  // Move focus to the first element when Tab is pressed.
  if (
    !event.shiftKey &&
    document.activeElement === lastElement
  ) {
    event.preventDefault();
    firstElement.focus();
  }
}


/* -----------------------------------------
   11.3 MODAL KEYBOARD EVENTS
----------------------------------------- */

// Handle keyboard events for both authentication and checkout modals.
document.addEventListener("keydown", (event) => {
  if (modal.classList.contains("is-open")) {
    handleModalKeyboard(event, modal, dialog);
  }

  if (checkoutModal.classList.contains("is-open")) {
    handleModalKeyboard(event, checkoutModal, checkoutDialog);
  }
});
