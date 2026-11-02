const form = document.getElementById("searchForm");
const input = document.getElementById("searchInput");
const clearBtn = document.getElementById("clearBtn");
const resultsEl = document.getElementById("results");
let travelData = null;

// optional: local time for recommended cities
const timeZones = {
  "Sydney, Australia": "Australia/Sydney",
  "Melbourne, Australia": "Australia/Melbourne",
  "Tokyo, Japan": "Asia/Tokyo",
  "Kyoto, Japan": "Asia/Tokyo",
  "Rio de Janeiro, Brazil": "America/Sao_Paulo",
  "São Paulo, Brazil": "America/Sao_Paulo"
};

function localTime(zone) {
  const options = { timeZone: zone, hour12: true, hour: "numeric", minute: "numeric", second: "numeric" };
  return new Date().toLocaleTimeString("en-US", options);
}

async function loadData() {
  if (travelData) return travelData;
  const response = await fetch("travel_recommendation_api.json");
  if (!response.ok) throw new Error("Could not load travel data");
  travelData = await response.json();
  console.log(travelData);
  return travelData;
}

function findResults(data, query) {
  let found = [];

  // keyword categories: beach / beaches, temple / temples, country / countries
  if (query.includes("beach")) found = found.concat(data.beaches);
  if (query.includes("temple")) found = found.concat(data.temples);
  if (query.includes("countr")) {
    data.countries.forEach(c => { found = found.concat(c.cities); });
  }

  // name matches: a country, city, beach or temple
  data.countries.forEach(c => {
    const cName = c.name.toLowerCase();
    if (cName.includes(query) || query.includes(cName)) found = found.concat(c.cities);
    c.cities.forEach(city => {
      if (city.name.toLowerCase().includes(query)) found.push(city);
    });
  });
  [...data.beaches, ...data.temples].forEach(p => {
    if (p.name.toLowerCase().includes(query)) found.push(p);
  });

  // remove duplicates
  return found.filter((item, i, arr) => arr.findIndex(x => x.name === item.name) === i);
}

function showResults(items) {
  resultsEl.innerHTML = "";
  if (items.length === 0) {
    resultsEl.innerHTML = '<p class="msg">No matches found. Try "beach", "temple" or "country".</p>';
    return;
  }
  items.forEach(item => {
    const card = document.createElement("article");
    card.className = "card";
    card.innerHTML =
      '<img src="' + item.imageUrl + '" alt="' + item.name + '">' +
      "<div><h3>" + item.name + "</h3><p>" + item.description + "</p>" +
      (timeZones[item.name] ? "<p><strong>Local time:</strong> " + localTime(timeZones[item.name]) + "</p>" : "") +
      "</div>";
    resultsEl.appendChild(card);
  });
  resultsEl.scrollIntoView({ behavior: "smooth" });
}

async function runSearch(query) {
  const q = query.trim().toLowerCase();
  if (!q) return;
  try {
    const data = await loadData();
    showResults(findResults(data, q));
  } catch (err) {
    resultsEl.innerHTML = '<p class="msg">Something went wrong loading recommendations. Please try again.</p>';
    console.error(err);
  }
}

function clearResults() {
  input.value = "";
  resultsEl.innerHTML = "";
  input.focus();
}

// results appear only after the Search button is clicked
form.addEventListener("submit", e => {
  e.preventDefault();
  runSearch(input.value);
});
clearBtn.addEventListener("click", clearResults);