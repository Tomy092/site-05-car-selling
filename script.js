// Smooth scroll to section
function scrollToSection(id) {
  const el = document.getElementById(id);
  if (el) el.scrollIntoView({ behavior: "smooth" });
}

// Burger menu (mobile)
const burger = document.getElementById("burger");
const navLinks = document.getElementById("navLinks");
const headerEl = document.querySelector("header");

burger.addEventListener("click", () => {
  navLinks.classList.toggle("show");
});

// Close mobile menu on link click
navLinks.querySelectorAll("a").forEach((link) => {
  link.addEventListener("click", () => {
    navLinks.classList.remove("show");
  });
});

// Gestione scroll: shrink header + chiudi menu mobile
function handleScroll() {
  // header più solido dopo scroll
  if (window.scrollY > 10) {
    headerEl.classList.add("header-scrolled");
  } else {
    headerEl.classList.remove("header-scrolled");
  }

  // chiudi menu mobile se stai scrollando
  if (window.innerWidth <= 768 && navLinks.classList.contains("show")) {
    navLinks.classList.remove("show");
  }
}

window.addEventListener("scroll", handleScroll);
handleScroll(); // stato iniziale on load

// Chiudi mobile menu quando clicchi fuori
document.addEventListener("click", (event) => {
  if (window.innerWidth > 768) return;
  const clickedInsideMenu = event.target.closest("#navLinks");
  const clickedBurger = event.target.closest("#burger");
  if (!clickedInsideMenu && !clickedBurger && navLinks.classList.contains("show")) {
    navLinks.classList.remove("show");
  }
});

// Set current year in footer
document.getElementById("year").textContent = new Date().getFullYear();

// INVENTORY FILTERS
const filterCondition = document.getElementById("filterCondition");
const filterYear = document.getElementById("filterYear");
const filterFuel = document.getElementById("filterFuel");
const filterSort = document.getElementById("filterSort");
const filterReset = document.getElementById("filterReset");
const carsGrid = document.getElementById("carsGrid");

const carCards = Array.from(carsGrid.querySelectorAll(".car-card"));

function applyFilters() {
  const cond = filterCondition.value;
  const yearMin = filterYear.value ? parseInt(filterYear.value, 10) : null;
  const fuel = filterFuel.value;

  // Filter
  carCards.forEach((card) => {
    const cardCond = card.dataset.condition;
    const cardYear = parseInt(card.dataset.year, 10);
    const cardFuel = card.dataset.fuel;

    let visible = true;

    if (cond !== "all" && cardCond !== cond) visible = false;
    if (yearMin && cardYear < yearMin) visible = false;
    if (fuel !== "all" && cardFuel !== fuel) visible = false;

    card.style.display = visible ? "" : "none";
  });

  // Sort
  const sort = filterSort.value;
  if (sort !== "none") {
    const visibleCards = carCards.filter((card) => card.style.display !== "none");
    visibleCards.sort((a, b) => {
      const priceA = parseInt(a.dataset.price, 10);
      const priceB = parseInt(b.dataset.price, 10);
      if (sort === "price-asc") return priceA - priceB;
      if (sort === "price-desc") return priceB - priceA;
      return 0;
    });

    // Remove and re-append in new order
    visibleCards.forEach((card) => carsGrid.appendChild(card));
  }
}

filterCondition.addEventListener("change", applyFilters);
filterYear.addEventListener("input", applyFilters);
filterFuel.addEventListener("change", applyFilters);
filterSort.addEventListener("change", applyFilters);

filterReset.addEventListener("click", () => {
  filterCondition.value = "all";
  filterYear.value = "";
  filterFuel.value = "all";
  filterSort.value = "none";
  carCards.forEach((card) => (card.style.display = ""));
  carCards.forEach((card) => carsGrid.appendChild(card)); // restore initial order
});

// PHONE CONSULTATION FORM – simple client-side handling
const consultForm = document.getElementById("consultForm");

consultForm.addEventListener("submit", (e) => {
  e.preventDefault();
  const name = document.getElementById("name").value.trim();
  const phone = document.getElementById("phone").value.trim();
  const topic = document.getElementById("topic").value;

  if (!name || !phone) {
    alert("Please enter at least your name and mobile number.");
    return;
  }

  alert(
    "Thanks " +
      name +
      "! Your request for a '" +
      topic +
      "' phone consultation has been sent. " +
      "We’ll contact you soon on " +
      phone +
      "."
  );

  consultForm.reset();
});

// ====== CAR IMAGE GALLERY MODAL ======
const carModal = document.getElementById("carModal");
const carModalOverlay = document.getElementById("carModalOverlay");
const carModalClose = document.getElementById("carModalClose");
const carModalMainImage = document.getElementById("carModalMainImage");
const carModalThumbs = document.getElementById("carModalThumbs");
const carModalTitle = document.getElementById("carModalTitle");
const carModalSubtitle = document.getElementById("carModalSubtitle");
const carModalPrev = document.getElementById("carModalPrev");
const carModalNext = document.getElementById("carModalNext");

let modalImages = [];
let modalIndex = 0;

function openCarModal(card) {
  const imagesRaw = card.dataset.images || "[]";
  let images;
  try {
    images = JSON.parse(imagesRaw);
  } catch {
    images = [];
  }

  if (!images || images.length === 0) return;

  modalImages = images;
  modalIndex = 0;

  // Set title & subtitle from card
  const title = card.querySelector(".car-title")?.textContent || "";
  const metaSpans = Array.from(card.querySelectorAll(".car-meta span")).map(
    (s) => s.textContent
  );
  const subtitle = metaSpans.join(" • ");

  carModalTitle.textContent = title;
  carModalSubtitle.textContent = subtitle;

  // Build thumbnails
  carModalThumbs.innerHTML = "";
  modalImages.forEach((src, index) => {
    const thumb = document.createElement("button");
    thumb.type = "button";
    thumb.className = "car-modal-thumb" + (index === 0 ? " active" : "");
    const img = document.createElement("img");
    img.src = src;
    img.alt = "Car photo thumbnail";
    thumb.appendChild(img);
    thumb.addEventListener("click", () => {
      setModalImage(index);
    });
    carModalThumbs.appendChild(thumb);
  });

  // Set main image
  setModalImage(0);

  // Show modal
  carModal.classList.add("show");
  document.body.style.overflow = "hidden";
}

function setModalImage(index) {
  modalIndex = index;
  carModalMainImage.src = modalImages[index];
  // Highlight thumb
  Array.from(carModalThumbs.children).forEach((thumb, i) => {
    thumb.classList.toggle("active", i === index);
  });
}

function closeCarModal() {
  carModal.classList.remove("show");
  document.body.style.overflow = "";
}

// Click on car cover image to open modal
carsGrid.addEventListener("click", (event) => {
  const imageDiv = event.target.closest(".car-image");
  if (!imageDiv) return;
  const card = imageDiv.closest(".car-card");
  if (!card) return;
  openCarModal(card);
});

// Modal navigation
carModalPrev.addEventListener("click", () => {
  if (!modalImages.length) return;
  const newIndex = (modalIndex - 1 + modalImages.length) % modalImages.length;
  setModalImage(newIndex);
});

carModalNext.addEventListener("click", () => {
  if (!modalImages.length) return;
  const newIndex = (modalIndex + 1) % modalImages.length;
  setModalImage(newIndex);
});

// Close modal
carModalClose.addEventListener("click", closeCarModal);
carModalOverlay.addEventListener("click", closeCarModal);

// Close modal on ESC
document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && carModal.classList.contains("show")) {
    closeCarModal();
  }
});
