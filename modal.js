const modal = document.getElementById("modal");
const modalBody = document.getElementById("modalBody");
const closeModalBtn = document.getElementById("closeModal");

function showModal(event) {
  modalBody.innerHTML = `
    <h2>${event.title}</h2>
    <p>${event.description}</p>
    <p><strong>College:</strong> ${event.college}</p>
    <p><strong>Date:</strong> ${event.date}</p>
    <p><strong>Mode:</strong> ${event.mode}</p>
    <p><strong>Tags:</strong> ${event.tags.join(", ")}</p>
  `;
  modal.classList.remove("hidden");
}
closeModalBtn.addEventListener("click", () => {
  modal.classList.add("hidden");
});
