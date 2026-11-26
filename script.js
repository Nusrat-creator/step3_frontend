/* Step 3B: record each driving experience in localStorage.
   Step 3C: review the experiences and the total distance. */

const STORAGE_KEY = "drivingExperiences";
const form = document.getElementById("experienceForm");
const msg = document.getElementById("formMsg");
const alcoholFlag = document.getElementById("alcoholFlag");
const bac = document.getElementById("bac");

function getExperiences() {
  return JSON.parse(localStorage.getItem(STORAGE_KEY)) || [];
}

function setExperiences(list) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(list));
}

function showMessage(text, ok) {
  msg.textContent = text;
  msg.className = ok ? "msg ok" : "msg error";
  msg.hidden = false;
}

/* Read the form fields and build one JSON object (step 1A–1D structure). */
function buildExperience(id) {
  const flag = alcoholFlag.checked;
  const weatherId = Number(document.getElementById("weather").value);
  const trafficId = Number(document.getElementById("traffic").value);
  const surfaceId = Number(document.getElementById("surface").value);

  const weather = WEATHERS.find(function (w) { return w.weather_id === weatherId; });
  const traffic = TRAFFIC_LEVELS.find(function (t) { return t.traffic_density_id === trafficId; });
  const surface = ROAD_SURFACES.find(function (s) { return s.road_surface_id === surfaceId; });

  return {
    id: id,
    date: document.getElementById("date").value,
    starting_time: document.getElementById("startTime").value,
    arrival_time: document.getElementById("arrivalTime").value,
    kilometres_travelled: Number(document.getElementById("kilometres").value),
    driving_conditions: [
      { identifier: "weather", value: weather.weather, weather_id: weatherId },
      { identifier: "traffic_density", value: traffic.traffic_density, traffic_density_id: trafficId },
      { identifier: "road_surface", value: surface.road_surface, road_surface_id: surfaceId }
    ],
    alcohol_check: {
      does_driver_have_alcohol_in_their_system: flag,
      driver_blood_alcohol_concentration_g_dl: flag ? Number(bac.value) : 0,
      alcohol_test_result: flag ? document.getElementById("alcoholResult").value : "negative"
    },
    violations: {
      number_of_speed_tickets: Number(document.getElementById("tickets").value),
      current_penalty_points: Number(document.getElementById("points").value),
      speed_tickets_last_12_months: Number(document.getElementById("recentTickets").value)
    },
    driver_experience: {
      years_of_driving_experience: Number(document.getElementById("years").value),
      license_class: document.getElementById("license").value,
      night_driving_experience_hours: Number(document.getElementById("nightHours").value)
    }
  };
}

/* Update the count, the total distance and the list. Returns the total. */
function renderSummary() {
  const list = getExperiences();
  let total = 0;
  list.forEach(function (exp) { total += exp.kilometres_travelled; });

  document.getElementById("count").textContent = list.length;
  document.getElementById("totalKm").textContent = total;

  const ul = document.getElementById("experienceList");
  ul.innerHTML = "";

  if (list.length === 0) {
    ul.insertAdjacentHTML("beforeend", `<li class="empty">No experiences recorded yet.</li>`);
  } else {
    list.forEach(function (exp) {
      const weather = exp.driving_conditions.find(function (c) { return c.identifier === "weather"; });
      const itemHTML = `<li><span class="exp-id">#${exp.id}</span><span>${exp.date}</span><span>${exp.kilometres_travelled} km</span><span>${weather.value}</span></li>`;
      ul.insertAdjacentHTML("beforeend", itemHTML);
    });
  }
  return total;
}

/* Save button: id = last id + 1, or 1 for the first experience. */
form.addEventListener("submit", function (event) {
  event.preventDefault();

  const start = document.getElementById("startTime").value;
  const arrival = document.getElementById("arrivalTime").value;
  if (arrival <= start) {
    showMessage("Arrival time must be after the starting time.", false);
    return;
  }

  const list = getExperiences();
  const id = list.length === 0 ? 1 : list[list.length - 1].id + 1;

  list.push(buildExperience(id));
  setExperiences(list);

  form.reset();
  const total = renderSummary();
  showMessage(`Experience #${id} saved — total distance: ${total} km.`, true);
});

/* BAC field is only active when the checkbox is checked. */
alcoholFlag.addEventListener("change", function () {
  bac.disabled = !alcoholFlag.checked;
  bac.required = alcoholFlag.checked;
  if (!alcoholFlag.checked) {
    bac.value = 0;
    document.getElementById("alcoholResult").value = "negative";
  }
});

form.addEventListener("reset", function () {
  bac.disabled = true;
  bac.required = false;
  msg.hidden = true;
});

document.getElementById("clearBtn").addEventListener("click", function () {
  if (confirm("Delete all recorded experiences?")) {
    localStorage.removeItem(STORAGE_KEY);
    renderSummary();
    showMessage("All recorded experiences were deleted.", true);
  }
});

renderSummary();