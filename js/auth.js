
/* =========================================
   14. AUTHENTICATION & DEMO ACCOUNTS
========================================= */

/* -----------------------------------------
   14.1 PASSWORD HASHING
----------------------------------------- */

// Convert password into a hash
async function hashPassword(value) {
  // Use a fallback if Web Crypto is unavailable
  if (!window.crypto?.subtle) {
    return btoa(unescape(encodeURIComponent(`demo:${value}`)));
  }

  const bytes = new TextEncoder().encode(value);

  const digest = await window.crypto.subtle.digest(
    "SHA-256",
    bytes
  );

  return [...new Uint8Array(digest)]
    .map((byte) => byte.toString(16).padStart(2, "0"))
    .join("");
}


/* -----------------------------------------
   14.2 FORM MESSAGES
----------------------------------------- */

// Display success or error messages
function showFormMessage(form, message, isError = true) {
  const output = form.querySelector(".form-message");

  output.textContent = message;

  output.style.color = isError ? "#bf3545" : "#16835a";
}


/* -----------------------------------------
   14.3 AUTH MODAL VIEWS
----------------------------------------- */

// Switch between login and registration views
function setAuthView(viewName) {
  document.querySelectorAll(".auth-view").forEach((view) => {
    view.hidden = view.dataset.view !== viewName;
  });

  // Focus the first input in the selected view
  setTimeout(() => {
    modal
      .querySelector(`.auth-view[data-view="${viewName}"] input`)
      ?.focus();
  }, 0);
}


/* -----------------------------------------
   14.4 OPEN & CLOSE AUTH MODAL
----------------------------------------- */

// Open authentication modal
function openAuthModal(viewName) {
  lastFocusedElement = document.activeElement;

  setAuthView(viewName);

  modal.classList.add("is-open");
  modal.setAttribute("aria-hidden", "false");

  body.classList.add("modal-open");
}

// Close authentication modal
function closeAuthModal() {
  modal.classList.remove("is-open");
  modal.setAttribute("aria-hidden", "true");

  body.classList.remove("modal-open");

  // Return focus to the previous element
  lastFocusedElement?.focus();
}


/* -----------------------------------------
   14.5 ACCOUNT BUTTON EVENTS
----------------------------------------- */

// Open login or registration from account button
authEntry.addEventListener("click", () => {
  const viewName = getDemoUsers().length ? "login" : "register";

  openAuthModal(viewName);
});

// Log out the current user
logoutButton.addEventListener("click", () => {
  localStorage.removeItem("novaAICurrentUser");

  updateAuthUI();

  showToast("Logged out successfully");
});

// Open authentication from other buttons
document.querySelectorAll("[data-open-auth]").forEach((button) => {
  button.addEventListener("click", () => {
    const viewName = getDemoUsers().length ? "login" : "register";

    openAuthModal(viewName);
  });
});

// Close authentication modal
document.querySelectorAll("[data-close-auth]").forEach((button) => {
  button.addEventListener("click", closeAuthModal);
});

// Switch between authentication views
document.querySelectorAll("[data-auth-view]").forEach((button) => {
  button.addEventListener("click", () => {
    setAuthView(button.dataset.authView);
  });
});


/* -----------------------------------------
   14.6 PASSWORD VISIBILITY
----------------------------------------- */

// Show or hide password fields
document.querySelectorAll(".password-toggle").forEach((button) => {
  button.addEventListener("click", () => {
    const input = button.parentElement.querySelector("input");

    const shouldShow = input.type === "password";

    input.type = shouldShow ? "text" : "password";

    button.textContent = shouldShow ? "Hide" : "Show";

    button.setAttribute(
      "aria-label",
      shouldShow ? "Hide password" : "Show password"
    );

    button.setAttribute("aria-pressed", String(shouldShow));
  });
});


/* -----------------------------------------
   14.7 USER REGISTRATION
----------------------------------------- */

// Handle new account registration
document.getElementById("registerForm").addEventListener(
  "submit",
  async (event) => {
    event.preventDefault();

    const form = event.currentTarget;

    // Validate required fields
    if (!form.checkValidity()) {
      form.reportValidity();
      return;
    }

    const name = document.getElementById("registerName").value.trim();

    const email = document
      .getElementById("registerEmail")
      .value.trim()
      .toLowerCase();

    const password = document.getElementById("registerPassword").value;

    const users = getDemoUsers();

    // Check whether the email is already registered
    const accountExists = users.some((user) => user.email === email);

    if (accountExists) {
      showFormMessage(
        form,
        "An account with this email already exists. Please sign in."
      );

      return;
    }

    // Create and save the new account
    const passwordHash = await hashPassword(password);

    users.push({
      name,
      email,
      passwordHash,
    });

    saveDemoUsers(users);

    localStorage.setItem("novaAICurrentUser", email);

    // Reset form and update account UI
    form.reset();

    closeAuthModal();

    updateAuthUI();

    showToast("Account created successfully");

    // Continue checkout if registration started from checkout
    if (checkoutAfterAuth) {
      checkoutAfterAuth = false;

      openCheckout();
    }
  }
);


/* -----------------------------------------
   14.8 USER LOGIN
----------------------------------------- */

// Handle existing account login
document.getElementById("loginForm").addEventListener(
  "submit",
  async (event) => {
    event.preventDefault();

    const form = event.currentTarget;

    // Validate required fields
    if (!form.checkValidity()) {
      form.reportValidity();
      return;
    }

    const email = document
      .getElementById("loginEmail")
      .value.trim()
      .toLowerCase();

    const password = document.getElementById("loginPassword").value;

    // Find account using email
    const account = getDemoUsers().find(
      (user) => user.email === email
    );

    // Verify account and password
    if (
      !account ||
      account.passwordHash !== await hashPassword(password)
    ) {
      showFormMessage(form, "Email or password is incorrect.");

      return;
    }

    // Save current login session
    localStorage.setItem("novaAICurrentUser", account.email);

    // Reset form and update account UI
    form.reset();

    closeAuthModal();

    updateAuthUI();

    showToast(`Welcome back, ${account.name}!`);

    // Continue checkout if login started from checkout
    if (checkoutAfterAuth) {
      checkoutAfterAuth = false;

      openCheckout();
    }
  }
);


/* -----------------------------------------
   14.9 INITIALIZE AUTHENTICATION
----------------------------------------- */

// Update account interface when the page loads
updateAuthUI();
