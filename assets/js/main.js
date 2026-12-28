// iPortfolio navigation, adapted for this single-page portfolio.
const header = document.querySelector("#header");
const toggle = document.querySelector(".header-toggle");
const overlay = document.querySelector(".nav-overlay");
const menuLinks = [...document.querySelectorAll("#navmenu a")];
const sections = menuLinks.map(link => document.querySelector(link.hash));

function setMenu(open) {
  header.classList.toggle("header-show", open);
  toggle.setAttribute("aria-expanded", String(open));
  toggle.setAttribute("aria-label", open ? "Close navigation" : "Open navigation");
  toggle.querySelector("i").className = open ? "bi bi-x" : "bi bi-list";
  overlay.hidden = !open;
}
toggle.addEventListener("click", () => setMenu(!header.classList.contains("header-show")));
overlay.addEventListener("click", () => { setMenu(false); toggle.focus(); });
header.querySelectorAll('a[href^="#"]').forEach(link => link.addEventListener("click", () => setMenu(false)));
document.addEventListener("keydown", event => {
  if (event.key === "Escape" && header.classList.contains("header-show")) { setMenu(false); toggle.focus(); }
});
window.matchMedia("(min-width: 1200px)").addEventListener("change", () => setMenu(false));

// Highlight the section currently in view.
function updateNavigation() {
  const threshold = Math.min(window.innerHeight * .35, 220);
  let active = sections[0];
  for (const section of sections) {
    if (section.getBoundingClientRect().top <= threshold) active = section;
  }
  if (window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 4) {
    active = sections[sections.length - 1];
  }
  menuLinks.forEach(link => {
    const selected = link.hash === "#" + active.id;
    link.classList.toggle("active", selected);
    if (selected) link.setAttribute("aria-current", "location");
    else link.removeAttribute("aria-current");
  });
  document.querySelector("#scroll-top").classList.toggle("active", window.scrollY > 200);
}
window.addEventListener("scroll", updateNavigation, { passive: true });
window.addEventListener("resize", updateNavigation);
window.addEventListener("load", updateNavigation);
updateNavigation();

document.querySelector("#print-resume").addEventListener("click", () => window.print());

// Load only the user's own project pictures. Keep the neutral placeholders
// when a file has not been added. Full-page screenshots open at their original size.
const details = window.portfolioDetails ?? {};
function loadImage(path, onLoad) {
  if (!path) return;
  const image = new Image();
  image.onload = () => onLoad(image);
  image.onerror = () => {}; // Optional images may not be added yet.
  image.src = path;
}
loadImage(details.profilePhoto, image => {
  document.querySelectorAll("[data-profile-photo]").forEach(portrait => {
    portrait.src = image.src;
  });
});
document.querySelectorAll("[data-project-image]").forEach(preview => {
  const project = details.projects?.[preview.dataset.projectImage];
  const name = preview.querySelector(".preview-placeholder span").textContent;
  loadImage(project?.image, image => {
    image.alt = "Screenshot of " + name;
    const link = document.createElement("a");
    link.className = "screenshot-link";
    link.href = image.src;
    link.target = "_blank";
    link.rel = "noopener noreferrer";
    link.setAttribute("aria-label", "View full screenshot of " + name);
    link.append(image);
    preview.replaceChildren(link);
  });
});
function publicUrl(value) {
  if (!value) return "";
  try {
    const url = new URL(value);
    return ["https:", "http:"].includes(url.protocol) ? url.href : "";
  } catch {
    return "";
  }
}
document.querySelectorAll("[data-project-links]").forEach(container => {
  const project = details.projects?.[container.dataset.projectLinks] ?? {};
  const links = [
    [project.liveDemo, "Live Demo", "bi-box-arrow-up-right"],
    [project.github, "GitHub", "bi-github"],
  ];
  links.forEach(([url, label, iconName]) => {
    const href = publicUrl(url);
    if (!href || Array.from(container.querySelectorAll("a")).some(a => a.href === href)) return;
    const a = document.createElement("a");
    a.className = "project-link";
    a.href = href;
    a.target = "_blank";
    a.rel = "noopener noreferrer";
    const i = document.createElement("i");
    i.className = "bi " + iconName;
    i.setAttribute("aria-hidden", "true");
    a.append(i, document.createTextNode(label));
    container.append(a);
  });
});
if (publicUrl(details.linkedinUrl)) {
  document.querySelectorAll("[data-linkedin]").forEach(a => {
    a.href = publicUrl(details.linkedinUrl);
    a.hidden = false;
  });
}
if (typeof details.email === "string" && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(details.email)) {
  const a = document.querySelector("[data-email]");
  a.href = "mailto:" + details.email;
  a.querySelector("[data-email-text]").textContent = details.email;
  a.hidden = false;
}
if (details.cvPath) {
  const cv = document.querySelector("[data-cv]");
  cv.href = details.cvPath;
  cv.hidden = false;
  document.querySelector("#print-resume").classList.add("button-secondary");
}

// Contact form - Formspree
const contactForm = document.querySelector(".contact-form");
const formStatus = document.querySelector("#form-status");

contactForm.addEventListener("submit", async (event) => {
  event.preventDefault();

  const button = contactForm.querySelector('button[type="submit"]');
  const originalButton = button.innerHTML;

  button.disabled = true;
  button.textContent = "Sending...";
  formStatus.hidden = false;
  formStatus.textContent = "Sending your message...";

  try {
    const response = await fetch(contactForm.action, {
      method: "POST",
      body: new FormData(contactForm),
      headers: { Accept: "application/json" }
    });

    if (response.ok) {
      formStatus.textContent =
        "Thank you for reaching out! Your message has been sent successfully.";
      contactForm.reset();
    } else {
      formStatus.textContent =
        "Unable to send your message. Please try again or contact me by email.";
    }
  } catch (error) {
    formStatus.textContent =
      "Could not confirm delivery. Please contact me by email.";
  } finally {
    button.disabled = false;
    button.innerHTML = originalButton;
  }
});
