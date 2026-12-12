const stays = [
  {id:1,name:"The Palm House",location:"CANGGU, BALI",destination:"Bali",category:"beach",type:"BEACH RETREAT",price:184,rating:4.9,description:"A quiet tropical hideaway with open-air living and a beautiful pool.",image:"https://images.unsplash.com/photo-1571896349842-33c89424de2d?auto=format&fit=crop&w=1000&q=85"},
  {id:2,name:"Casa del Mare",location:"POSITANO, ITALY",destination:"Amalfi Coast",category:"beach",type:"COASTAL ESCAPE",price:265,rating:4.8,description:"Sea-view terraces, slow mornings and the charm of the Amalfi coast.",image:"https://images.unsplash.com/photo-1499793983690-e29da59ef1c2?auto=format&fit=crop&w=1000&q=85"},
  {id:3,name:"The Kyoto House",location:"HIGASHIYAMA, JAPAN",destination:"Kyoto",category:"city",type:"CULTURAL STAY",price:142,rating:4.9,description:"A considered stay close to historic lanes, gardens and tea houses.",image:"https://images.unsplash.com/photo-1449158743715-0a90ebb6d2d8?auto=format&fit=crop&w=1000&q=85"},
  {id:4,name:"Alpine Stillness",location:"SWISS ALPS, SWITZERLAND",destination:"Swiss Alps",category:"nature",type:"MOUNTAIN LODGE",price:218,rating:5.0,description:"A warm mountain retreat with wide-open views and crisp alpine air.",image:"https://images.unsplash.com/photo-1510798831971-661eb04b3739?auto=format&fit=crop&w=1000&q=85"},
  {id:5,name:"The City Atelier",location:"LISBON, PORTUGAL",destination:"Lisbon",category:"city",type:"DESIGN HOTEL",price:126,rating:4.7,description:"A design-led base for exploring local cafés, galleries and old streets.",image:"https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=1000&q=85"},
  {id:6,name:"Forest & Fern",location:"UBUD, BALI",destination:"Bali",category:"nature",type:"NATURE RETREAT",price:156,rating:4.8,description:"Wake up to green rice terraces and the sound of the rainforest.",image:"https://images.unsplash.com/photo-1540541338287-41700207dee6?auto=format&fit=crop&w=1000&q=85"}
];

const $ = (selector) => document.querySelector(selector);
const stayGrid = $("#stayGrid");
let activeFilter = "all";
let selectedStay = null;
let toastTimer;

const readStorage = (key) => {
  try { return JSON.parse(localStorage.getItem(key)) || []; }
  catch { return []; }
};
const saveStorage = (key, value) => localStorage.setItem(key, JSON.stringify(value));
const money = (amount) => `$${amount.toLocaleString("en-US")}`;

function showToast(message) {
  const toast = $("#toast");
  toast.textContent = message;
  toast.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove("show"), 2600);
}

function renderStays() {
  const searchTerm = $("#destinationInput").value.trim().toLowerCase();
  let visible = stays.filter(stay => {
    const matchesCategory = activeFilter === "all" || stay.category === activeFilter;
    const matchesSearch = !searchTerm || `${stay.name} ${stay.location} ${stay.destination}`.toLowerCase().includes(searchTerm);
    return matchesCategory && matchesSearch;
  });
  const sort = $("#sortSelect").value;
  if (sort === "low") visible.sort((a,b) => a.price-b.price);
  if (sort === "high") visible.sort((a,b) => b.price-a.price);
  if (sort === "rating") visible.sort((a,b) => b.rating-a.rating);

  const favourites = readStorage("tripease-favourites");
  $("#resultsCount").textContent = `${visible.length} ${visible.length === 1 ? "stay" : "stays"}`;
  if (!visible.length) {
    stayGrid.innerHTML = `<div class="empty-state">No stays found. Try another destination or category.</div>`;
    return;
  }
  stayGrid.innerHTML = visible.map(stay => `
    <article class="stay-card">
      <div class="stay-image">
        <img src="${stay.image}" alt="${stay.name}" loading="lazy">
        <span class="stay-tag">${stay.type}</span>
        <button class="wish-button ${favourites.includes(stay.id) ? "saved" : ""}" data-wish="${stay.id}" aria-label="Save ${stay.name}" aria-pressed="${favourites.includes(stay.id)}">${favourites.includes(stay.id) ? "♥" : "♡"}</button>
      </div>
      <div class="stay-info">
        <div class="stay-location">${stay.location}</div>
        <div class="stay-title-row"><strong class="stay-title">${stay.name}</strong><span class="rating">★ ${stay.rating.toFixed(1)}</span></div>
        <p class="stay-description">${stay.description}</p>
        <div class="stay-bottom"><span class="price">${money(stay.price)} <small>/ night</small></span><button class="view-button" data-book="${stay.id}">View stay ↗</button></div>
      </div>
    </article>`).join("");
}

function updateBookingCount() {
  const bookings = readStorage("tripease-bookings");
  $("#bookingCount").textContent = bookings.length;
}

function openBooking(stayId) {
  selectedStay = stays.find(stay => stay.id === Number(stayId));
  if (!selectedStay) return;
  const start = $("#checkIn").value;
  const end = $("#checkOut").value;
  $("#modalDetails").innerHTML = `<strong>${selectedStay.name}</strong><br>${selectedStay.location}<br>${start && end ? `${start} → ${end}` : "Choose your travel dates in the booking form above."}<br>From ${money(selectedStay.price)} per night`;
  $("#bookingGuests").value = $("#guests").value;
  $("#bookingModal").classList.add("open");
  $("#bookingModal").setAttribute("aria-hidden","false");
  $("#guestName").focus();
}

function closeModal(id) {
  const modal = document.getElementById(id);
  modal.classList.remove("open");
  modal.setAttribute("aria-hidden","true");
}

function renderBookings() {
  const bookings = readStorage("tripease-bookings");
  const list = $("#bookingsList");
  if (!bookings.length) {
    list.innerHTML = `<div class="no-bookings">You haven't made any demo bookings yet. Explore the stays to get started.</div>`;
    return;
  }
  list.innerHTML = bookings.map(item => `<div class="booking-item"><strong>${item.stayName}</strong><br>${item.name} · ${item.email}<br>${item.checkIn || "Dates not selected"}${item.checkOut ? ` → ${item.checkOut}` : ""} · ${item.guests} guest(s)<br><b>${money(item.price)} / night</b><button data-cancel="${item.id}">Remove demo booking</button></div>`).join("");
}

$("#searchForm").addEventListener("submit", event => {
  event.preventDefault();
  const start = $("#checkIn").value;
  const end = $("#checkOut").value;
  if (start && end && new Date(end) <= new Date(start)) {
    showToast("Check-out must be after check-in.");
    $("#checkOut").focus();
    return;
  }
  activeFilter = "all";
  document.querySelectorAll(".filter-chip").forEach(chip => chip.classList.toggle("selected", chip.dataset.filter === "all"));
  renderStays();
  $("#searchMessage").textContent = `Showing stays${$("#destinationInput").value.trim() ? ` for ${$("#destinationInput").value.trim()}` : ""}. Select a stay to continue.`;
  $("#stays").scrollIntoView({behavior:"smooth"});
});

$("#destinationInput").addEventListener("input", renderStays);
$("#sortSelect").addEventListener("change", renderStays);

document.querySelectorAll(".filter-chip").forEach(chip => chip.addEventListener("click", () => {
  activeFilter = chip.dataset.filter;
  document.querySelectorAll(".filter-chip").forEach(item => item.classList.toggle("selected", item === chip));
  renderStays();
}));

document.querySelectorAll(".destination-card").forEach(card => card.addEventListener("click", () => {
  $("#destinationInput").value = card.dataset.destination;
  activeFilter = "all";
  document.querySelectorAll(".filter-chip").forEach(item => item.classList.toggle("selected", item.dataset.filter === "all"));
  renderStays();
  $("#stays").scrollIntoView({behavior:"smooth"});
}));

stayGrid.addEventListener("click", event => {
  const wishButton = event.target.closest("[data-wish]");
  const bookButton = event.target.closest("[data-book]");
  if (wishButton) {
    const id = Number(wishButton.dataset.wish);
    let favourites = readStorage("tripease-favourites");
    favourites = favourites.includes(id) ? favourites.filter(item => item !== id) : [...favourites,id];
    saveStorage("tripease-favourites", favourites);
    renderStays();
    showToast(favourites.includes(id) ? "Added to your wishlist." : "Removed from your wishlist.");
  }
  if (bookButton) openBooking(bookButton.dataset.book);
});

$("#bookingForm").addEventListener("submit", event => {
  event.preventDefault();
  if (!selectedStay) return;
  const start = $("#checkIn").value;
  const end = $("#checkOut").value;
  if (start && end && new Date(end) <= new Date(start)) {
    showToast("Please check your travel dates.");
    return;
  }
  const bookings = readStorage("tripease-bookings");
  bookings.unshift({
    id: Date.now(), stayId:selectedStay.id, stayName:selectedStay.name,
    name:$("#guestName").value.trim(), email:$("#guestEmail").value.trim(),
    guests:$("#bookingGuests").value, checkIn:start, checkOut:end, price:selectedStay.price
  });
  saveStorage("tripease-bookings", bookings);
  updateBookingCount();
  closeModal("bookingModal");
  event.target.reset();
  showToast("Demo booking saved successfully!");
});

$("#myBookingsBtn").addEventListener("click", () => {
  renderBookings();
  $("#bookingsModal").classList.add("open");
  $("#bookingsModal").setAttribute("aria-hidden","false");
});
$("#bookingsList").addEventListener("click", event => {
  const button = event.target.closest("[data-cancel]");
  if (!button) return;
  const remaining = readStorage("tripease-bookings").filter(item => item.id !== Number(button.dataset.cancel));
  saveStorage("tripease-bookings", remaining);
  renderBookings();
  updateBookingCount();
  showToast("Demo booking removed.");
});

$("#closeModal").addEventListener("click", () => closeModal("bookingModal"));
$("#closeBookings").addEventListener("click", () => closeModal("bookingsModal"));
document.querySelectorAll(".modal-backdrop").forEach(backdrop => backdrop.addEventListener("click", event => {
  if (event.target === backdrop) closeModal(backdrop.id);
}));
document.addEventListener("keydown", event => {
  if (event.key === "Escape") document.querySelectorAll(".modal-backdrop.open").forEach(modal => closeModal(modal.id));
});

$("#newsletterForm").addEventListener("submit", event => {
  event.preventDefault();
  const email = $("#emailInput").value.trim();
  if (!email) return;
  $("#newsletterMessage").textContent = "Thanks! This demo has recorded your interest locally.";
  event.target.reset();
});

$("#menuToggle").addEventListener("click", () => {
  const nav = $("#mainNav");
  const isOpen = nav.classList.toggle("open");
  $("#menuToggle").setAttribute("aria-expanded", String(isOpen));
});
document.querySelectorAll(".main-nav a").forEach(link => link.addEventListener("click", () => {
  $("#mainNav").classList.remove("open");
  $("#menuToggle").setAttribute("aria-expanded","false");
}));

const today = new Date();
const tomorrow = new Date(today); tomorrow.setDate(today.getDate()+1);
const afterTomorrow = new Date(today); afterTomorrow.setDate(today.getDate()+2);
const dateValue = date => date.toISOString().slice(0,10);
$("#checkIn").min = dateValue(today);
$("#checkOut").min = dateValue(tomorrow);
$("#checkIn").value = dateValue(tomorrow);
$("#checkOut").value = dateValue(afterTomorrow);
$("#checkIn").addEventListener("change", () => {
  const next = new Date(`${$("#checkIn").value}T00:00:00`);
  next.setDate(next.getDate()+1);
  $("#checkOut").min = dateValue(next);
  if ($("#checkOut").value && new Date(`${$("#checkOut").value}T00:00:00`) <= new Date(`${$("#checkIn").value}T00:00:00`)) {
    $("#checkOut").value = dateValue(next);
  }
});

$("#year").textContent = new Date().getFullYear();
renderStays();
updateBookingCount();
