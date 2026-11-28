
/* =========================================
   13. PRICING SECTION
========================================= */

/* -----------------------------------------
   13.1 PRICING NAVIGATION
----------------------------------------- */

// Scroll to the pricing section
document.querySelectorAll("[data-scroll-pricing]").forEach((button) => {
  button.addEventListener("click", () => {
    closeMobileMenu();

    document.getElementById("pricing").scrollIntoView({
      behavior: "smooth",
      block: "start",
    });
  });
});


/* -----------------------------------------
   13.2 BILLING PERIOD & PRICE DISPLAY
----------------------------------------- */

// Handle monthly and yearly billing selection
document.querySelectorAll("[data-billing]").forEach((button) => {
  button.addEventListener("click", () => {
    const billingPeriod = button.dataset.billing;

    // Update selected billing button
    document.querySelectorAll("[data-billing]").forEach((item) => {
      const isSelected = item === button;

      item.classList.toggle("is-selected", isSelected);
      item.setAttribute("aria-pressed", String(isSelected));
    });

    // Update prices on all plan cards
    document.querySelectorAll(".price [data-monthly]").forEach((price) => {
      price.textContent = price.dataset[billingPeriod];
    });

    // Update billing period labels
    document.querySelectorAll("[data-price-suffix]").forEach((suffix) => {
      suffix.textContent =
        billingPeriod === "yearly"
          ? "/ month, billed yearly"
          : "/ month";
    });

    // Refresh checkout price if checkout is already open
    if (checkoutModal.classList.contains("is-open")) {
      setCheckoutPlan(selectedCheckoutPlan);
    }
  });
});
