
/* =========================================
   1. SHARED DOM ELEMENTS
========================================= */

// Common page elements
const body = document.body;
const toast = document.getElementById("toast");

// Navigation elements
const menuButton = document.querySelector(".menu-button");
const navMenu = document.querySelector(".nav-menu");

// Authentication elements
const modal = document.getElementById("authModal");
const dialog = modal.querySelector(".auth-dialog");

const authEntry = document.getElementById("authEntry");
const logoutButton = document.getElementById("logoutButton");
const accountStatus = document.getElementById("accountStatus");

// Checkout elements
const checkoutModal = document.getElementById("checkoutModal");
const checkoutDialog = checkoutModal.querySelector(".checkout-dialog");


/* =========================================
   2. SHARED PAGE STATE
========================================= */

// Stores the element that had focus before opening a modal
let lastFocusedElement = null;

// Checks whether checkout should open after authentication
let checkoutAfterAuth = false;

// Stores the currently selected checkout plan
let selectedCheckoutPlan = "professional";

// Stores the toast timeout
let toastTimeout;


/* =========================================
   3. TOAST NOTIFICATIONS
========================================= */

// Display a notification message
function showToast(message) {
  toast.textContent = message;

  toast.classList.add("is-visible");

  // Clear the previous timeout
  clearTimeout(toastTimeout);

  // Hide the toast after 4 seconds
  toastTimeout = setTimeout(() => {
    toast.classList.remove("is-visible");
  }, 4000);
}


/* =========================================
   4. DEMO ACCOUNT STORAGE
========================================= */

/* -----------------------------------------
   4.1 GET & SAVE USERS
----------------------------------------- */

// Get all registered demo users
function getDemoUsers() {
  try {
    const savedUsers = localStorage.getItem("novaAIUsers");

    return JSON.parse(savedUsers) || [];
  } catch (error) {
    return [];
  }
}


// Save demo users
function saveDemoUsers(users) {
  localStorage.setItem(
    "novaAIUsers",
    JSON.stringify(users)
  );
}


/* -----------------------------------------
   4.2 GET CURRENT USER
----------------------------------------- */

// Get the currently logged-in user
function getCurrentUser() {
  const currentEmail = localStorage.getItem("novaAICurrentUser");

  const users = getDemoUsers();

  return (
    users.find((user) => user.email === currentEmail) || null
  );
}


/* -----------------------------------------
   4.3 UPDATE AUTHENTICATION UI
----------------------------------------- */

// Update account buttons and user information
function updateAuthUI() {
  const currentUser = getCurrentUser();

  const hasAccount = getDemoUsers().length > 0;

  // Show or hide authentication buttons
  authEntry.hidden = Boolean(currentUser);

  logoutButton.hidden = !currentUser;

  accountStatus.hidden = !currentUser;

  // Display the user's first name
  accountStatus.textContent = currentUser
    ? `Hi, ${currentUser.name.split(" ")[0]}`
    : "";

  // Update authentication button text
  authEntry.textContent = hasAccount
    ? "Sign in"
    : "Create account";
}


/* =========================================
   5. SITE NAVIGATION
========================================= */

/* -----------------------------------------
   5.1 OPEN & CLOSE MOBILE MENU
----------------------------------------- */

// Open or close the mobile navigation menu
function toggleMobileMenu() {
  const isOpen =
    menuButton.getAttribute("aria-expanded") === "true";

  // Update menu accessibility attributes
  menuButton.setAttribute(
    "aria-expanded",
    String(!isOpen)
  );

  menuButton.setAttribute(
    "aria-label",
    isOpen
      ? "Open navigation menu"
      : "Close navigation menu"
  );

  // Toggle menu visibility
  navMenu.classList.toggle("is-open", !isOpen);
}


// Close the mobile navigation menu
function closeMobileMenu() {
  menuButton.setAttribute("aria-expanded", "false");

  menuButton.setAttribute(
    "aria-label",
    "Open navigation menu"
  );

  navMenu.classList.remove("is-open");
}


/* -----------------------------------------
   5.2 NAVIGATION EVENTS
----------------------------------------- */

// Handle mobile menu button click
menuButton.addEventListener("click", toggleMobileMenu);


// Close menu after clicking a navigation link
document.querySelectorAll(".nav-menu a").forEach((link) => {
  link.addEventListener("click", closeMobileMenu);
});


/* =========================================
   6. THEME SWITCHING
========================================= */

/* -----------------------------------------
   6.1 THEME ICONS
----------------------------------------- */

// Store icons for both themes
const themeIcons = {
  dark: `
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M20.5 15.2A8.5 8.5 0 0 1 8.8 3.5 8.5 8.5 0 1 0 20.5 15.2Z"/>
    </svg>
  `,

  light: `
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M12 3v2m0 14v2M3 12h2m14 0h2m-3.6-5.4 1.4-1.4M5.2 18.8l1.4-1.4m0-10.8-1.4-1.4m12.2 13.6-1.4-1.4M16 12a4 4 0 1 1-8 0 4 4 0 0 1 8 0Z"/>
    </svg>
  `
};


/* -----------------------------------------
   6.2 APPLY THEME
----------------------------------------- */

// Apply dark or light theme
function applyTheme(isDark) {
  body.classList.toggle("dark-theme", isDark);

  // Update button accessibility
  themeToggle.setAttribute(
    "aria-pressed",
    String(isDark)
  );

  themeToggle.setAttribute(
    "aria-label",
    isDark
      ? "Enable light mode"
      : "Enable dark mode"
  );

  // Update theme icon
  themeToggle.innerHTML = isDark
    ? themeIcons.dark
    : themeIcons.light;
}


/* -----------------------------------------
   6.3 THEME EVENTS
----------------------------------------- */

// Load the saved theme
const themeToggle = document.getElementById("themeToggle");

const savedTheme = localStorage.getItem("novaAITheme");

applyTheme(savedTheme === "dark");


// Change theme when button is clicked
themeToggle.addEventListener("click", () => {
  const isDark = !body.classList.contains("dark-theme");

  applyTheme(isDark);

  // Save the selected theme
  localStorage.setItem(
    "novaAITheme",
    isDark ? "dark" : "light"
  );

  showToast("Theme changed");
});


/* =========================================
   7. ACTIVE NAVIGATION ON SCROLL
========================================= */

/* -----------------------------------------
   7.1 GET NAVIGATION SECTIONS
----------------------------------------- */

// Get navigation links that point to page sections
const navLinks = [
  ...document.querySelectorAll('.nav-menu a[href^="#"]')
];


// Find the matching sections
const trackedSections = navLinks
  .map((link) => {
    const sectionId = link.getAttribute("href");

    return document.querySelector(sectionId);
  })
  .filter(Boolean);


/* -----------------------------------------
   7.2 OBSERVE PAGE SECTIONS
----------------------------------------- */

// Update active navigation link while scrolling
if (trackedSections.length > 0) {
  const sectionObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;

        // Update the active navigation link
        navLinks.forEach((link) => {
          const isActive =
            link.getAttribute("href") === `#${entry.target.id}`;

          link.classList.toggle("is-active", isActive);
        });
      });
    },
    {
      rootMargin: "-30% 0px -60% 0px",
      threshold: 0
    }
  );


  // Start observing each section
  trackedSections.forEach((section) => {
    sectionObserver.observe(section);
  });
}


/* =========================================
   8. FAQ ACCORDION
========================================= */

// Get all FAQ items
const faqItems = document.querySelectorAll(
  ".faq-list details"
);


// Allow only one FAQ item to stay open
faqItems.forEach((item) => {
  item.addEventListener("toggle", () => {
    if (!item.open) return;

    faqItems.forEach((otherItem) => {
      if (otherItem !== item) {
        otherItem.open = false;
      }
    });
  });
});


/* =========================================
   9. INITIAL PAGE SETUP
========================================= */

// Update authentication UI on page load
updateAuthUI();


// Display the current year in the footer
document.getElementById("year").textContent =
  new Date().getFullYear();
