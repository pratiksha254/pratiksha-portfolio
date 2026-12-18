(() => {
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  // Resume tab (path comes from js/config.js)
  const rt = $("#resumeTab"); rt.href = SITE.RESUME_URL;
  // Project screenshots (only requested when a file name is configured)
  $$("[data-shot]").forEach((el) => { const f = SITE.SHOTS[el.dataset.shot]; if (f) el.insertAdjacentHTML("beforeend", `<img src="assets/projects/${f}" alt="${el.dataset.shot} screenshot" loading="lazy">`); });
  // Tech stack
  
const dev = (n) =>
  `https://cdn.jsdelivr.net/gh/devicons/devicon/icons/${n}/${n}-original.svg`;

$("#stackGrid").innerHTML = Object.entries(SITE.STACK)
  .map(([cat, items]) => `
    <article class="card stack reveal">
      <h3>${cat}</h3>
      <ul>
        ${items.map(([n, i]) => {
          if (!i) {
            return `
              <li>
                <b class="ico">${n.charAt(0)}</b>
                <span>${n}</span>
              </li>
            `;
          }

          const url = i.startsWith("si:")
            ? `https://cdn.simpleicons.org/${i.slice(3)}/8e4ec6`
            : dev(i);

          return `
            <li>
              <img
                src="${url}"
                alt=""
                width="32"
                height="32"
                loading="lazy"
                class="${i === "github" ? "inv" : ""}"
                onerror="this.outerHTML='<b class=ico>${n.charAt(0)}</b>'"
              >
              <span>${n}</span>
            </li>
          `;
        }).join("")}
      </ul>
    </article>
  `)
  .join("");

  // Mobile menu
  const menu = $("#menu"), burger = $("#burger");
  burger.addEventListener("click", () => burger.setAttribute("aria-expanded", menu.classList.toggle("open")));
  $$("a", menu).forEach((a) => a.addEventListener("click", () => { menu.classList.remove("open"); burger.setAttribute("aria-expanded", false); }));
  // Reveal + scroll-spy
  const io = new IntersectionObserver((es) => es.forEach((e) => e.isIntersecting && (e.target.classList.add("in"), io.unobserve(e.target))), { threshold: .12 });
  $$(".reveal").forEach((el) => io.observe(el));
  const links = new Map($$("#menu a").map((a) => [a.getAttribute("href").slice(1), a]));
  const spy = new IntersectionObserver((es) => es.forEach((e) => e.isIntersecting && links.forEach((a, id) => a.classList.toggle("on", id === e.target.id))), { rootMargin: "-45% 0px -50% 0px" });
  $$("main section[id]").forEach((s) => spy.observe(s));
  // Contact form -> FormSubmit AJAX


/* CONTACT FORM - FORMSUBMIT AJAX */

const contactForm = document.getElementById("contactForm");
const sendButton = document.getElementById("sendButton");
const formStatus = document.getElementById("formStatus");

if (contactForm) {
  contactForm.addEventListener("submit", async (event) => {
    event.preventDefault();

    if (!contactForm.reportValidity()) return;

    sendButton.disabled = true;
    sendButton.textContent = "Sending...";
    formStatus.textContent = "Sending your message...";

    try {
      const formData = new FormData(contactForm);
      const payload = Object.fromEntries(formData.entries());

      const response = await fetch(
        "https://formsubmit.co/ajax/pratikshabhagat254@gmail.com",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "Accept": "application/json"
          },
          body: JSON.stringify(payload)
        }
      );

      const result = await response.json();

      console.log("FormSubmit response:", result);

      if (
        !response.ok ||
        String(result.success) !== "true"
      ) {
        throw new Error(
          result.message || "FormSubmit rejected the submission."
        );
      }

      formStatus.textContent =
        "Message sent successfully! Thank you ♡";

      contactForm.reset();

    } catch (error) {
      console.error("Contact form error:", error);

      formStatus.textContent =
        error.message || "Something went wrong. Please try again.";
    } finally {
      sendButton.disabled = false;
      sendButton.textContent = "Send Message →";
    }
  });
}


  // Back to top
  $("#toTop").addEventListener("click", () => scrollTo({ top: 0, behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" }));
})();
