const collegeTier = document.getElementById("collegeTier");
const collegeName = document.getElementById("collegeName");
const eventForm = document.getElementById("eventFilterForm");
const eventsDisplay = document.getElementById("eventsDisplay");

// Karnataka colleges only
const collegesByTier = {
  "IIT": ["IIT Dharwad"],
  "IIIT": ["IIIT Dharwad"],
  "Tier 1": ["NITK Surathkal", "RVCE Bengaluru", "BMSCE Bengaluru"],
  "Tier 2": ["PES University", "MSRIT", "Dayananda Sagar College"],
  "Tier 3": ["Acharya Institute", "New Horizon College", "Jain College"]
};

// Populate college names dynamically
collegeTier.addEventListener("change", () => {
  const selectedTier = collegeTier.value;
  collegeName.innerHTML = `<option value="">Select College</option>`;
  if (collegesByTier[selectedTier]) {
    collegesByTier[selectedTier].forEach(college => {
      collegeName.innerHTML += `<option>${college}</option>`;
    });
  }
});

eventForm.addEventListener("submit", async (e) => {
  e.preventDefault();

  const fields = [...document.querySelectorAll('input[type="checkbox"]:checked')].map(cb => cb.value);

  const userInput = {
    collegeTier: collegeTier.value,
    collegeName: collegeName.value,
    branch: document.getElementById("branch").value,
    fields: fields,
    academicLevel: document.getElementById("academicLevel").value,
    mode: document.getElementById("mode").value,
    location: document.getElementById("location").value,
    email: document.getElementById("email").value,
  };

  console.log("Searching with preferences:", userInput);

  // Fetching from local or Firebase will be added later
  displayEvents([{
    title: "AI & ML Workshop",
    summary: "Hands-on workshop on AI models and machine learning tools.",
    tags: ["AI", "Workshop"],
    date: "2025-05-15",
    college: "RVCE Bengaluru",
    mode: "Offline",
    registrationLink: "https://example.com"
  }]);
});

function displayEvents(events) {
  if (events.length === 0) {
    eventsDisplay.innerHTML = "<p>No matching events found. We'll notify you when new ones match your interests.</p>";
    return;
  }

  eventsDisplay.innerHTML = events.map(event => `
    <div class="event-card">
      <h3>${event.title}</h3>
      <p><strong>College:</strong> ${event.college}</p>
      <p>${event.summary}</p>
      <p><strong>Tags:</strong> ${event.tags.join(", ")}</p>
      <p><strong>Date:</strong> ${event.date}</p>
      <p><strong>Mode:</strong> ${event.mode}</p>
      <a href="${event.registrationLink}" target="_blank">Register Now</a>
    </div>
  `).join("");
}
