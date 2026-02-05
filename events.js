const events = [
{
    title: "AI Conference 2025",
    description: "A 2-day conference on advancements in Artificial Intelligence.",
    tags: ["AI", "Conference"],
    college: "IIT Dharwad",
    date: "2025-05-20",
    mode: "Online"
},
{
    title: "Web Dev Bootcamp",
    description: "Hands-on web dev training by industry experts.",
    tags: ["Web Dev", "Workshop"],
    college: "RVCE",
    date: "2025-06-15",
    mode: "Offline"
}
];

const eventContainer = document.getElementById("eventCards");
function renderEvents() {
  eventContainer.innerHTML = "";
  events.forEach((event, i) => {
    const card = document.createElement("div");
    card.className = "event-card";
    card.innerHTML = `
      <h3>${event.title}</h3>
      <p>${event.description}</p>
      <p><strong>${event.college}</strong> | ${event.date} | ${event.mode}</p>
      <p>${event.tags.map(t => `#${t}`).join(" ")}</p>
    `;
    card.addEventListener("click", () => showModal(event));
    eventContainer.appendChild(card);
  });
}
renderEvents();
