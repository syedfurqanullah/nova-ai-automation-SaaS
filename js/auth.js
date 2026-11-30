
/* =========================================
   14. AUTHENTICATION & DEMO ACCOUNTS
========================================= */


/* -----------------------------------------
   14.1 FORM MESSAGES
----------------------------------------- */

// Display success or error messages
function showFormMessage(form, message, isError = true) {
  const output = form.querySelector(".form-message");

  output.textContent = message;

  output.style.color = isError ? "#bf3545" : "#16835a";
}


/* -----------------------------------------
   14.2 AUTH MODAL VIEWS
----------------------------------------- */

// Switch between login and registration views
function setAuthView(viewName) {
  document.querySelectorAll(".auth-view").forEach((view) => {
    view.hidden = view.dataset.view !== viewName;
  });

  // Focus the first input
  setTimeout(() => {
    modal
      .querySelector(
        `.auth-view[data-view="${viewName}"] input`
      )
      ?.focus();
  }, 0);
}


/* -----------------------------------------
   14.3 OPEN & CLOSE AUTH MODAL
----------------------------------------- */

// Open authentication modal
function openAuthModal(viewName) {
  lastFocusedElement = document.activeElement;

  modal.classList.add("is-open");
  modal.setAttribute("aria-hidden", "false");

  body.classList.add("modal-open");

  setAuthView(viewName);
}

// Close authentication modal
function closeAuthModal() {
  modal.classList.remove("is-open");
  modal.setAttribute("aria-hidden", "true");

  body.classList.remove("modal-open");

  // Return focus to previous element
  lastFocusedElement?.focus();
}


/* -----------------------------------------
   14.4 ACCOUNT BUTTON EVENTS
----------------------------------------- */

// Open login or registration
authEntry.addEventListener("click", () => {
  const users = getDemoUsers();

  const viewName = users.length ? "login" : "register";

  openAuthModal(viewName);
});


// Log out current user
logoutButton.addEventListener("click", () => {
  localStorage.removeItem("novaAICurrentUser");

  updateAuthUI();

  showToast("Logged out successfully");
});


// Open authentication from other buttons
document.querySelectorAll("[data-open-auth]").forEach((button) => {
  button.addEventListener("click", () => {
    const users = getDemoUsers();

    const viewName = users.length ? "login" : "register";

    openAuthModal(viewName);
  });
});


// Close authentication modal
document.querySelectorAll("[data-close-auth]").forEach((button) => {
  button.addEventListener("click", closeAuthModal);
});


// Switch between login and registration
document.querySelectorAll("[data-auth-view]").forEach((button) => {
  button.addEventListener("click", () => {
    setAuthView(button.dataset.authView);
  });
});


/* -----------------------------------------
   14.5 PASSWORD VISIBILITY
----------------------------------------- */

// Show or hide password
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

    button.setAttribute(
      "aria-pressed",
      shouldShow
    );
  });
});


/* -----------------------------------------
   14.6 USER REGISTRATION
----------------------------------------- */

// Handle new account registration
document.getElementById("registerForm").addEventListener(
  "submit",
  (event) => {
    event.preventDefault();

    const form = event.currentTarget;

    // Validate form
    if (!form.checkValidity()) {
      form.reportValidity();
      return;
    }

    const name = document
      .getElementById("registerName")
      .value.trim();

    const email = document
      .getElementById("registerEmail")
      .value.trim()
      .toLowerCase();

    const password = document
      .getElementById("registerPassword")
      .value;

    const users = getDemoUsers();

    // Check if email already exists
    const accountExists = users.some(
      (user) => user.email === email
    );

    if (accountExists) {
      showFormMessage(
        form,
        "An account with this email already exists. Please sign in."
      );

      return;
    }

    // Create new account
    const newUser = {
      name: name,
      email: email,
      password: password
    };

    users.push(newUser);

    saveDemoUsers(users);

    // Save current user
    localStorage.setItem(
      "novaAICurrentUser",
      email
    );

    // Reset form
    form.reset();

    closeAuthModal();

    updateAuthUI();

    showToast("Account created successfully");

    // Continue checkout
    if (checkoutAfterAuth) {
      checkoutAfterAuth = false;

      openCheckout();
    }
  }
);


/* -----------------------------------------
   14.7 USER LOGIN
----------------------------------------- */

// Handle existing account login
document.getElementById("loginForm").addEventListener(
  "submit",
  (event) => {
    event.preventDefault();

    const form = event.currentTarget;

    // Validate form
    if (!form.checkValidity()) {
      form.reportValidity();
      return;
    }

    const email = document
      .getElementById("loginEmail")
      .value.trim()
      .toLowerCase();

    const password = document
      .getElementById("loginPassword")
      .value;

    // Find account
    const account = getDemoUsers().find(
      (user) => user.email === email
    );

    // Check email and password
    if (
      !account ||
      account.password !== password
    ) {
      showFormMessage(
        form,
        "Email or password is incorrect."
      );

      return;
    }

    // Save current login
    localStorage.setItem(
      "novaAICurrentUser",
      account.email
    );

    // Reset form
    form.reset();

    closeAuthModal();

    updateAuthUI();

    showToast(`Welcome back, ${account.name}!`);

    // Continue checkout
    if (checkoutAfterAuth) {
      checkoutAfterAuth = false;

      openCheckout();
    }
  }
);


/* -----------------------------------------
   14.8 INITIALIZE AUTHENTICATION
----------------------------------------- */

// Update account interface on page load
updateAuthUI();
