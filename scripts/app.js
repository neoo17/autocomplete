const lookupInput = document.querySelector("#addressLookup");
const streetInput = document.querySelector("#address");
const countrySelect = document.querySelector("#country");
const address2Input = document.querySelector("#address2");
const cityInput = document.querySelector("#city");
const stateSelect = document.querySelector("#state");
const postalInput = document.querySelector("#postalCode");
const suggestionsList = document.querySelector("#addressSuggestions");
const addressPreviewEl = document.querySelector("#addressPreview");

let autocompleteService;
let placesService;
let sessionToken;
let debounceTimer;
let predictions = [];
let activeIndex = -1;
let componentRestrictions = {};
let suppressPredictionFetch = false;
const MAX_SUGGESTIONS = 20;
const placeDetailsCache = new Map();
const MAX_DETAILS_PREFETCH = 20;
let predictionRequestId = 0;

const REGION_DATA = {
  US: [
    { code: "AL", name: "Alabama" },
    { code: "AK", name: "Alaska" },
    { code: "AZ", name: "Arizona" },
    { code: "AR", name: "Arkansas" },
    { code: "CA", name: "California" },
    { code: "CO", name: "Colorado" },
    { code: "CT", name: "Connecticut" },
    { code: "DE", name: "Delaware" },
    { code: "DC", name: "District of Columbia" },
    { code: "FL", name: "Florida" },
    { code: "GA", name: "Georgia" },
    { code: "HI", name: "Hawaii" },
    { code: "ID", name: "Idaho" },
    { code: "IL", name: "Illinois" },
    { code: "IN", name: "Indiana" },
    { code: "IA", name: "Iowa" },
    { code: "KS", name: "Kansas" },
    { code: "KY", name: "Kentucky" },
    { code: "LA", name: "Louisiana" },
    { code: "ME", name: "Maine" },
    { code: "MD", name: "Maryland" },
    { code: "MA", name: "Massachusetts" },
    { code: "MI", name: "Michigan" },
    { code: "MN", name: "Minnesota" },
    { code: "MS", name: "Mississippi" },
    { code: "MO", name: "Missouri" },
    { code: "MT", name: "Montana" },
    { code: "NE", name: "Nebraska" },
    { code: "NV", name: "Nevada" },
    { code: "NH", name: "New Hampshire" },
    { code: "NJ", name: "New Jersey" },
    { code: "NM", name: "New Mexico" },
    { code: "NY", name: "New York" },
    { code: "NC", name: "North Carolina" },
    { code: "ND", name: "North Dakota" },
    { code: "OH", name: "Ohio" },
    { code: "OK", name: "Oklahoma" },
    { code: "OR", name: "Oregon" },
    { code: "PA", name: "Pennsylvania" },
    { code: "RI", name: "Rhode Island" },
    { code: "SC", name: "South Carolina" },
    { code: "SD", name: "South Dakota" },
    { code: "TN", name: "Tennessee" },
    { code: "TX", name: "Texas" },
    { code: "UT", name: "Utah" },
    { code: "VT", name: "Vermont" },
    { code: "VA", name: "Virginia" },
    { code: "WA", name: "Washington" },
    { code: "WV", name: "West Virginia" },
    { code: "WI", name: "Wisconsin" },
    { code: "WY", name: "Wyoming" },
    { code: "AS", name: "American Samoa" },
    { code: "GU", name: "Guam" },
    { code: "MP", name: "Northern Mariana Islands" },
    { code: "PR", name: "Puerto Rico" },
    { code: "VI", name: "U.S. Virgin Islands" },
  ],
  CA: [
    { code: "AB", name: "Alberta" },
    { code: "BC", name: "British Columbia" },
    { code: "MB", name: "Manitoba" },
    { code: "NB", name: "New Brunswick" },
    { code: "NL", name: "Newfoundland and Labrador" },
    { code: "NS", name: "Nova Scotia" },
    { code: "NT", name: "Northwest Territories" },
    { code: "NU", name: "Nunavut" },
    { code: "ON", name: "Ontario" },
    { code: "PE", name: "Prince Edward Island" },
    { code: "QC", name: "Quebec" },
    { code: "SK", name: "Saskatchewan" },
    { code: "YT", name: "Yukon" },
  ],
  PL: [
    { code: "DS", name: "Dolnośląskie" },
    { code: "KP", name: "Kujawsko-Pomorskie" },
    { code: "LU", name: "Lubelskie" },
    { code: "LB", name: "Lubuskie" },
    { code: "LD", name: "Łódzkie" },
    { code: "MA", name: "Małopolskie" },
    { code: "MZ", name: "Mazowieckie" },
    { code: "OP", name: "Opolskie" },
    { code: "PK", name: "Podkarpackie" },
    { code: "PD", name: "Podlaskie" },
    { code: "PM", name: "Pomorskie" },
    { code: "SL", name: "Śląskie" },
    { code: "SK", name: "Świętokrzyskie" },
    { code: "WN", name: "Warmińsko-Mazurskie" },
    { code: "WP", name: "Wielkopolskie" },
    { code: "ZP", name: "Zachodniopomorskie" },
  ],
  UA: [
    { code: "43", name: "Crimea" },
    { code: "71", name: "Cherkasy Oblast" },
    { code: "74", name: "Chernihiv Oblast" },
    { code: "77", name: "Chernivtsi Oblast" },
    { code: "12", name: "Dnipropetrovsk Oblast" },
    { code: "14", name: "Donetsk Oblast" },
    { code: "26", name: "Ivano-Frankivsk Oblast" },
    { code: "63", name: "Kharkiv Oblast" },
    { code: "65", name: "Kherson Oblast" },
    { code: "68", name: "Khmelnytskyi Oblast" },
    { code: "35", name: "Kirovohrad Oblast" },
    { code: "32", name: "Kyiv Oblast" },
    { code: "09", name: "Luhansk Oblast" },
    { code: "46", name: "Lviv Oblast" },
    { code: "48", name: "Mykolaiv Oblast" },
    { code: "51", name: "Odessa Oblast" },
    { code: "53", name: "Poltava Oblast" },
    { code: "56", name: "Rivne Oblast" },
    { code: "59", name: "Sumy Oblast" },
    { code: "61", name: "Ternopil Oblast" },
    { code: "05", name: "Vinnytsia Oblast" },
    { code: "07", name: "Volyn Oblast" },
    { code: "21", name: "Zakarpattia Oblast" },
    { code: "23", name: "Zaporizhzhia Oblast" },
    { code: "18", name: "Zhytomyr Oblast" },
    { code: "30", name: "Kyiv City" },
    { code: "40", name: "Sevastopol City" },
  ],
};

const COUNTRY_SEARCH_CONFIG = {
  US: {
    bounds: {
      north: 71.5388001,
      south: 18.7763,
      east: -66.885417,
      west: -170.5957,
    },
    center: { lat: 39.8283, lng: -98.5795 },
    radius: 2600000,
  },
  CA: {
    bounds: {
      north: 83.110626,
      south: 41.6751050889,
      east: -52.323198,
      west: -141.0,
    },
    center: { lat: 61.0666922, lng: -107.991707 },
    radius: 3200000,
  },
  UA: {
    bounds: {
      north: 52.37958,
      south: 44.386464,
      east: 40.228581,
      west: 22.128914,
    },
    center: { lat: 48.379433, lng: 31.16558 },
    radius: 650000,
  },
  PL: {
    bounds: {
      north: 54.835789,
      south: 49.002046,
      east: 24.145783,
      west: 14.12298,
    },
    center: { lat: 51.919438, lng: 19.145136 },
    radius: 450000,
  },
};

const REGION_ALIASES = {
  PL: {
    dolnoslaskie: "DS",
    "lower silesian voivodeship": "DS",
    kujawskopomorskie: "KP",
    "kujawsko pomorskie": "KP",
    "cuyavian pomeranian voivodeship": "KP",
    lubelskie: "LU",
    "lublin voivodeship": "LU",
    lubuskie: "LB",
    "lubusz voivodeship": "LB",
    lodzkie: "LD",
    "lodz voivodeship": "LD",
    malopolskie: "MA",
    "lesser poland voivodeship": "MA",
    mazowieckie: "MZ",
    "masovian voivodeship": "MZ",
    opolskie: "OP",
    "opole voivodeship": "OP",
    podkarpackie: "PK",
    "subcarpathian voivodeship": "PK",
    podlaskie: "PD",
    "podlasie voivodeship": "PD",
    pomorskie: "PM",
    "pomeranian voivodeship": "PM",
    slaskie: "SL",
    "silesian voivodeship": "SL",
    swietokrzyskie: "SK",
    "holy cross voivodeship": "SK",
    "warminsko mazurskie": "WN",
    "warmian masurian voivodeship": "WN",
    wielkopolskie: "WP",
    "greater poland voivodeship": "WP",
    zachodniopomorskie: "ZP",
    "west pomeranian voivodeship": "ZP",
  },
  UA: {
    "autonomous republic of crimea": "43",
    crimea: "43",
    "cherkasy oblast": "71",
    "cherkaska oblast": "71",
    "chernihiv oblast": "74",
    "chernihivska oblast": "74",
    "chernivtsi oblast": "77",
    "chernivetska oblast": "77",
    "dnipropetrovsk oblast": "12",
    "dnipropetrovska oblast": "12",
    "dnepropetrovsk oblast": "12",
    "donetsk oblast": "14",
    "donetska oblast": "14",
    "ivano frankivsk oblast": "26",
    "ivano-frankivsk oblast": "26",
    "ivano-frankivska oblast": "26",
    "kharkiv oblast": "63",
    "kharkivska oblast": "63",
    "kherson oblast": "65",
    "khersonska oblast": "65",
    "khmelnytskyi oblast": "68",
    "khmelnytska oblast": "68",
    "kirovohrad oblast": "35",
    "kirovohradska oblast": "35",
    "kyiv oblast": "32",
    "kyivska oblast": "32",
    "luhansk oblast": "09",
    "luhanska oblast": "09",
    "lviv oblast": "46",
    "lvivska oblast": "46",
    "mykolaiv oblast": "48",
    "mykolaivska oblast": "48",
    "odesa oblast": "51",
    "odeska oblast": "51",
    "odessa oblast": "51",
    "poltava oblast": "53",
    "poltavska oblast": "53",
    "rivne oblast": "56",
    "rivnenska oblast": "56",
    "sumy oblast": "59",
    "sumska oblast": "59",
    "ternopil oblast": "61",
    "ternopilska oblast": "61",
    "vinnytsia oblast": "05",
    "vinnytska oblast": "05",
    "volyn oblast": "07",
    "volynska oblast": "07",
    "zakarpattia oblast": "21",
    "zakarpatska oblast": "21",
    "transcarpathia oblast": "21",
    "zaporizhzhia oblast": "23",
    "zaporizka oblast": "23",
    "zaporozhye oblast": "23",
    "zhytomyr oblast": "18",
    "zhytomyrska oblast": "18",
    "kyiv city": "30",
    kyiv: "30",
    "kyiv municipality": "30",
    "sevastopol city": "40",
    sevastopol: "40",
  },
};

const ADDRESS_RESULT_TYPES = new Set([
  "street_address",
  "route",
  "premise",
  "subpremise",
  "intersection",
  "political",
  "neighborhood",
  "locality",
]);

const componentMap = {
  country: "country",
  city: ["locality", "postal_town", "sublocality_level_1"],
  state: ["administrative_area_level_1", "administrative_area_level_2"],
  postalCode: ["postal_code", "postal_code_suffix"],
};

function initAutocomplete() {
  const hasPlacesLib = Boolean(window.google?.maps?.places);
  if (!lookupInput || !hasPlacesLib) {
    return;
  }

  autocompleteService = new google.maps.places.AutocompleteService();
  placesService = new google.maps.places.PlacesService(document.createElement("div"));
  sessionToken = createSessionToken();

  lookupInput.addEventListener("input", handleLookupInput);
  lookupInput.addEventListener("keydown", handleLookupKeydown);
  lookupInput.addEventListener("focus", handleLookupFocus);
  lookupInput.addEventListener("blur", handleLookupBlur);

  populateStateOptions(countrySelect?.value ?? "");

  if (countrySelect) {
    updateComponentRestrictions(countrySelect.value);
    countrySelect.addEventListener("change", () => {
      const selectedCountry = countrySelect.value;
      updateComponentRestrictions(selectedCountry);
      populateStateOptions(selectedCountry);
      updatePreview();
      sessionToken = createSessionToken();
      if (lookupInput.value.trim().length >= 3) {
        fetchPredictions(lookupInput.value.trim());
      } else {
        hideSuggestions();
      }
    });
  }
}

function handleLookupInput(event) {
  if (suppressPredictionFetch) {
    suppressPredictionFetch = false;
    updatePreview();
    return;
  }

  const rawValue = event.target.value;
  clearTimeout(debounceTimer);

  if (!rawValue.trim()) {
    hideSuggestions();
    return;
  }

  if (!sessionToken) {
    sessionToken = createSessionToken();
  }

  debounceTimer = setTimeout(() => {
    fetchPredictions(rawValue.trim());
  }, 200);
}

function handleLookupKeydown(event) {
  if (suggestionsList.hidden || predictions.length === 0) {
    return;
  }

  switch (event.key) {
    case "ArrowDown":
      event.preventDefault();
      setActivePrediction((activeIndex + 1) % predictions.length);
      break;
    case "ArrowUp":
      event.preventDefault();
      setActivePrediction(
        (activeIndex - 1 + predictions.length) % predictions.length
      );
      break;
    case "Enter":
      if (activeIndex >= 0 && activeIndex < predictions.length) {
        event.preventDefault();
        selectPrediction(activeIndex);
      }
      break;
    case "Escape":
      event.preventDefault();
      hideSuggestions();
      break;
    default:
      break;
  }
}

function handleLookupFocus() {
  suggestionsList.innerHTML = "";
  suggestionsList.appendChild(createSuggestionsHint());
  showSuggestions();
}

function handleLookupBlur() {
  window.setTimeout(hideSuggestions, 150);
}

async function fetchPredictions(inputValue) {
  if (!autocompleteService || inputValue.length < 3) {
    hideSuggestions();
    return;
  }

  const requestId = ++predictionRequestId;

  const currentCountry = countrySelect?.value;

  const requests = [
    buildAutocompleteRequest(inputValue, "address"),
    buildAutocompleteRequest(inputValue, "geocode"),
    buildAutocompleteRequest(inputValue, null, { locationBias: true }),
  ];

  const aggregated = [];
  const seen = new Set();

  showSuggestionsLoading();

  try {
    const primaryGroups = await Promise.all(
      requests
        .filter(Boolean)
        .map((request) => getPlacePredictionsAsync(request))
    );

    primaryGroups.forEach((group) => addCandidates(group, aggregated, seen));

    if (aggregated.length < MAX_SUGGESTIONS) {
      const queryGroup = await fetchQueryPredictions(inputValue, currentCountry);
      addCandidates(queryGroup, aggregated, seen);
    }

    if (aggregated.length < MAX_SUGGESTIONS) {
      const textResults = await fetchTextSearchResults(
        inputValue,
        currentCountry,
        MAX_SUGGESTIONS * 2,
        requestId
      );
      addCandidates(textResults, aggregated, seen);
    }
  } catch (error) {
    console.error("Failed to fetch predictions", error);
  }

  if (requestId !== predictionRequestId) {
    return;
  }

  if (!aggregated.length) {
    hideSuggestions();
    return;
  }

  const trimmed = aggregated.slice(0, MAX_SUGGESTIONS);

  try {
    await ensureEnglishDescriptions(trimmed);
  } catch (error) {
    console.warn("Failed to normalize suggestions to English", error);
  }

  if (requestId !== predictionRequestId) {
    return;
  }

  predictions = trimmed;
  activeIndex = Math.min(activeIndex, predictions.length - 1);
  if (activeIndex < 0) {
    activeIndex = 0;
  }
  renderSuggestions();
}

function renderSuggestions() {
  suggestionsList.innerHTML = "";

  const fragment = document.createDocumentFragment();

  predictions.forEach((prediction, index) => {
    const item = document.createElement("li");
    const displayText = getSuggestionDisplayText(prediction);

    item.className = "suggestion-item";
    item.id = `addressSuggestion-${index}`;
    item.setAttribute("role", "option");
    item.setAttribute("aria-selected", index === activeIndex ? "true" : "false");
    item.dataset.index = String(index);
    if (prediction.place_id) {
      item.dataset.placeId = prediction.place_id;
    }

    item.textContent = displayText;

    item.addEventListener("mousedown", (event) => {
      event.preventDefault();
      selectPrediction(index);
    });

    item.addEventListener("mouseenter", () => {
      setActivePrediction(index, { scroll: false });
    });

    fragment.appendChild(item);
  });

  fragment.appendChild(createSuggestionsHint());
  suggestionsList.appendChild(fragment);
  setActivePrediction(activeIndex, { scroll: false });
  showSuggestions();
}

function selectPrediction(index) {
  const prediction = predictions[index];
  if (!prediction) {
    return;
  }

  streetInput.value = prediction.description;
  streetInput.dispatchEvent(new Event("input", { bubbles: true }));
  suppressPredictionFetch = true;
  if (lookupInput) {
    lookupInput.value = "";
    lookupInput.dispatchEvent(new Event("input", { bubbles: true }));
  }
  hideSuggestions();
  fetchPlaceDetails(prediction.place_id);
}

function fetchPlaceDetails(placeId) {
  if (!placesService) {
    return;
  }

  const request = {
    placeId,
    fields: ["address_components", "formatted_address", "geometry"],
    language: "en",
    sessionToken,
  };

  placesService.getDetails(request, (place, status) => {
    const okStatus = google.maps.places.PlacesServiceStatus.OK;

    if (status !== okStatus || !place) {
      return;
    }

    applyPlaceDetails(place);
    if (place.place_id) {
      const englishAddress = formatAddressFromComponents(place.address_components ?? []);
      if (englishAddress) {
        placeDetailsCache.set(place.place_id, englishAddress);
      }
    }
    sessionToken = createSessionToken();
  });
}

function applyPlaceDetails(place) {
  if (!place.address_components?.length) {
    return;
  }

  if (address2Input) {
    address2Input.value = "";
  }

  if (cityInput) {
    cityInput.value = "";
    cityInput.dispatchEvent(new Event("input", { bubbles: true }));
  }

  if (stateSelect) {
    stateSelect.selectedIndex = 0;
    stateSelect.dispatchEvent(new Event("change", { bubbles: true }));
  }

  if (postalInput) {
    postalInput.value = "";
    postalInput.dispatchEvent(new Event("input", { bubbles: true }));
  }

  const primaryAddress = buildStreetAddress(place.address_components);
  streetInput.value = primaryAddress || place.formatted_address || streetInput.value;
  streetInput.dispatchEvent(new Event("input", { bubbles: true }));

  if (lookupInput) {
    suppressPredictionFetch = true;
    lookupInput.value = "";
    lookupInput.dispatchEvent(new Event("input", { bubbles: true }));
  }

  const countryComponent = getComponent(place.address_components, componentMap.country);
  if (countryComponent?.short_name && countrySelect) {
    updateSelectValue(countrySelect, countryComponent.short_name);
    updateComponentRestrictions(countrySelect.value);
  }

  const cityComponent = getComponent(place.address_components, componentMap.city);
  if (cityComponent?.long_name && cityInput) {
    cityInput.value = cityComponent.long_name;
    cityInput.dispatchEvent(new Event("input", { bubbles: true }));
  }

  const stateComponent = getComponent(place.address_components, componentMap.state);
  if (stateSelect) {
    populateStateOptions(countrySelect?.value ?? "", {
      code: stateComponent?.short_name ?? "",
      name: stateComponent?.long_name ?? "",
    });
    stateSelect.dispatchEvent(new Event("change", { bubbles: true }));
  }

  const unitComponent = getComponent(place.address_components, "subpremise");
  if (unitComponent?.long_name && address2Input) {
    address2Input.value = unitComponent.long_name;
  }

  const postalComponent = getComponent(place.address_components, componentMap.postalCode);
  if (postalComponent && postalInput) {
    postalInput.value = buildPostalCode(place.address_components);
    postalInput.dispatchEvent(new Event("input", { bubbles: true }));
  }
}

function setActivePrediction(index, options = { scroll: true }) {
  if (!predictions.length) {
    return;
  }

  activeIndex = index;

  const items = suggestionsList.querySelectorAll(
    ".suggestion-item:not(.suggestion-item--hint)"
  );

  items.forEach((item, idx) => {
    const isActive = idx === activeIndex;
    item.setAttribute("aria-selected", isActive ? "true" : "false");
    if (isActive && options.scroll !== false) {
      item.scrollIntoView({ block: "nearest" });
    }
  });

  if (!lookupInput) {
    return;
  }

  if (activeIndex >= 0) {
    lookupInput.setAttribute("aria-activedescendant", `addressSuggestion-${activeIndex}`);
  } else {
    lookupInput.removeAttribute("aria-activedescendant");
  }
}

function showSuggestions() {
  suggestionsList.hidden = false;
  if (lookupInput) {
    lookupInput.setAttribute("aria-expanded", "true");
  }
}

function hideSuggestions() {
  suggestionsList.innerHTML = "";
  suggestionsList.hidden = true;
  if (lookupInput) {
    lookupInput.setAttribute("aria-expanded", "false");
    lookupInput.removeAttribute("aria-activedescendant");
  }
  predictions = [];
  activeIndex = -1;
  updatePreview();
}

function updateComponentRestrictions(countryCode) {
  if (countryCode) {
    componentRestrictions = { country: countryCode };
  } else {
    componentRestrictions = {};
  }
}

function buildAutocompleteRequest(inputValue, type, options = {}) {
  if (!sessionToken || !autocompleteService) {
    return null;
  }

  /** @type {google.maps.places.AutocompletionRequest} */
  const request = {
    input: inputValue,
    sessionToken,
  };

  if (type) {
    request.types = [type];
  }

  if (componentRestrictions.country) {
    request.componentRestrictions = componentRestrictions;
  }

  const selectedCountry = countrySelect?.value || "US";
  const config = getCountrySearchConfig(selectedCountry);

  if (config?.bounds) {
    request.locationBias = config.bounds;
  }

  if (options.locationBias && config?.bounds) {
    request.locationBias = config.bounds;
  }

  return request;
}

function normalizePredictions(results, status) {
  const okStatus = google.maps.places.PlacesServiceStatus.OK;
  if (status !== okStatus || !Array.isArray(results)) {
    return [];
  }
  return results;
}

function populateStateOptions(countryCode, selection) {
  if (!stateSelect) {
    return;
  }

  const regions = REGION_DATA[countryCode] ?? [];
  const placeholderText = getStatePlaceholder(countryCode);

  stateSelect.innerHTML = "";

  const placeholderOption = document.createElement("option");
  placeholderOption.value = "";
  placeholderOption.textContent = placeholderText;
  placeholderOption.disabled = true;
  stateSelect.appendChild(placeholderOption);

  const preferred = normalizeRegionSelection(selection, countryCode);
  let matchedCode = "";

  regions.forEach(({ code, name }) => {
    const optionEl = document.createElement("option");
    optionEl.value = code;
    optionEl.textContent = name;
    stateSelect.appendChild(optionEl);

    if (!matchedCode) {
      const optionLabelNormalized = normalizeRegionString(name);
      if (preferred.code && code.toUpperCase() === preferred.code) {
        matchedCode = code;
      } else if (
        preferred.name &&
        (optionLabelNormalized === preferred.name ||
          optionLabelNormalized.includes(preferred.name) ||
          preferred.name.includes(optionLabelNormalized))
      ) {
        matchedCode = code;
      }
    }
  });

  stateSelect.disabled = regions.length === 0;

  if (matchedCode) {
    stateSelect.value = matchedCode;
    placeholderOption.selected = false;
  } else {
    stateSelect.selectedIndex = 0;
    placeholderOption.selected = true;
  }
}

function getComponent(components, types) {
  if (!Array.isArray(components)) {
    return undefined;
  }

  const targetTypes = Array.isArray(types) ? types : [types];

  for (const target of targetTypes) {
    const match = components.find((component) => component.types.includes(target));
    if (match) {
      return match;
    }
  }

  return undefined;
}

function buildPostalCode(components) {
  const primary = getComponent(components, "postal_code")?.long_name ?? "";
  const suffix = getComponent(components, "postal_code_suffix")?.long_name ?? "";
  return suffix ? `${primary}-${suffix}` : primary;
}

function updateSelectValue(selectEl, value) {
  const normalizedValue = value.toUpperCase();
  const matchingOption = Array.from(selectEl.options).find(
    (option) => option.value === normalizedValue
  );

  if (matchingOption) {
    selectEl.value = normalizedValue;
  }
}

function createSessionToken() {
  return new google.maps.places.AutocompleteSessionToken();
}

function getStatePlaceholder(countryCode) {
  if (countryCode === "US") {
    return "Select a state or territory";
  }
  if (countryCode === "CA") {
    return "Select a province or territory";
  }
  return "Select a state or province";
}

function createSuggestionsHint() {
  const hintItem = document.createElement("li");
  hintItem.className = "suggestion-item suggestion-item--hint";
  hintItem.setAttribute("role", "presentation");
  hintItem.setAttribute("aria-hidden", "true");
  hintItem.textContent = "Can't find your address? Enter address manually.";
  return hintItem;
}

function buildStreetAddress(components) {
  const streetNumber =
    getComponent(components, "street_number")?.short_name ??
    getComponent(components, "street_number")?.long_name ??
    "";
  const routeComponent = getComponent(components, "route");
  const route =
    routeComponent?.short_name ??
    routeComponent?.long_name ??
    "";
  const premiseComponent = getComponent(components, "premise");
  const premise =
    premiseComponent?.short_name ??
    premiseComponent?.long_name ??
    "";

  const coreLine = [streetNumber, route].filter(Boolean).join(" ").trim();

  if (coreLine) {
    return coreLine;
  }

  return premise;
}

function formatFullAddress() {
  const segments = [];

  const street = (streetInput?.value ?? "").trim();
  const unit = (address2Input?.value ?? "").trim();
  if (street) {
    segments.push(street);
  }

  if (unit) {
    segments.push(unit);
  }

  return segments.join(", ");
}

function updatePreview() {
  if (!addressPreviewEl) {
    return;
  }

  const composed = formatFullAddress();

  if (!composed) {
    addressPreviewEl.textContent = "Complete address will appear here once filled.";
    return;
  }

  addressPreviewEl.textContent = composed;
}

[
  lookupInput,
  streetInput,
  address2Input,
  cityInput,
  stateSelect,
  postalInput,
  countrySelect,
].forEach((field) => {
  if (!field) {
    return;
  }

  const eventName = field.tagName === "SELECT" ? "change" : "input";
  field.addEventListener(eventName, updatePreview);
});

window.initAutocomplete = initAutocomplete;

function ensureEnglishDescriptions(predictionList) {
  if (!predictionList.length) {
    return Promise.resolve();
  }

  const tasks = predictionList.map((prediction, index) => {
    if (index >= MAX_DETAILS_PREFETCH) {
      return Promise.resolve();
    }
    return getEnglishDescription(prediction);
  });

  return Promise.allSettled(tasks);
}

function getEnglishDescription(prediction) {
  if (!prediction) {
    return Promise.resolve("");
  }

  if (
    typeof prediction.localizedDescription === "string" &&
    prediction.localizedDescription.trim()
  ) {
    return Promise.resolve(prediction.localizedDescription);
  }

  const placeId = prediction.place_id;
  if (!placeId) {
    const fallback = getSuggestionDisplayText(prediction);
    prediction.localizedDescription = fallback;
    return Promise.resolve(fallback);
  }

  if (placeDetailsCache.size > 200) {
    placeDetailsCache.clear();
  }

  const cached = placeDetailsCache.get(placeId);
  if (typeof cached === "string" && cached.trim()) {
    prediction.localizedDescription = cached;
    return Promise.resolve(cached);
  }

  if (cached && typeof cached.then === "function") {
    return cached.then((result) => {
      if (typeof result === "string" && result.trim()) {
        prediction.localizedDescription = result;
        return result;
      }
      return getSuggestionDisplayText(prediction);
    });
  }

  const requestPromise = new Promise((resolve) => {
    if (!placesService) {
      resolve(getSuggestionDisplayText(prediction));
      return;
    }

    placesService.getDetails(
      {
        placeId,
        fields: ["address_components", "formatted_address"],
        language: "en",
      },
      (place, status) => {
        const okStatus = google.maps.places.PlacesServiceStatus.OK;
        let formatted = "";

        if (status === okStatus && place?.address_components?.length) {
          formatted = formatAddressFromComponents(place.address_components);
        } else if (place?.formatted_address) {
          formatted = place.formatted_address;
        }

        if (!formatted) {
          formatted = getSuggestionDisplayText(prediction);
        }

        prediction.localizedDescription = formatted;
        placeDetailsCache.set(placeId, formatted);
        resolve(formatted);
      }
    );
  });

  placeDetailsCache.set(placeId, requestPromise);

  return requestPromise;
}

function getSuggestionDisplayText(prediction) {
  const cached = prediction.place_id
    ? placeDetailsCache.get(prediction.place_id)
    : undefined;

  if (typeof prediction.localizedDescription === "string") {
    return stripCountryFromText(prediction.localizedDescription);
  }

  if (typeof cached === "string" && cached.trim()) {
    prediction.localizedDescription = cached;
    return stripCountryFromText(cached);
  }

  const description = prediction.description ?? "";
  const structuredMain = prediction.structured_formatting?.main_text ?? "";
  const structuredSecondary =
    prediction.structured_formatting?.secondary_text ?? "";
  const fallback = description || [structuredMain, structuredSecondary]
    .filter(Boolean)
    .join(" ");

  return stripCountryFromText(fallback);
}

function showSuggestionsLoading() {
  if (!suggestionsList) {
    return;
  }

  suggestionsList.innerHTML = "";
  suggestionsList.appendChild(createSuggestionsHint());
  suggestionsList.hidden = false;
  if (lookupInput) {
    lookupInput.setAttribute("aria-expanded", "true");
    lookupInput.removeAttribute("aria-activedescendant");
  }
}

function formatAddressFromComponents(components) {
  const streetLine = buildStreetAddress(components);
  const cityComponent = getComponent(components, componentMap.city);
  const stateComponent = getComponent(components, componentMap.state);
  const postalComponent = getComponent(components, componentMap.postalCode);
  const countryComponent = getComponent(components, componentMap.country);

  const city =
    cityComponent?.short_name ?? cityComponent?.long_name ?? "";
  const state = stateComponent?.short_name ?? stateComponent?.long_name ?? "";
  const postal =
    postalComponent?.short_name ?? postalComponent?.long_name ?? "";
  const countryShort = countryComponent?.short_name ?? "";

  const segments = [];
  if (streetLine) {
    segments.push(streetLine);
  }

  const cityStateParts = [];
  if (city) {
    cityStateParts.push(city);
  }
  if (state) {
    cityStateParts.push(state);
  }

  const cityState = cityStateParts.join(", ");
  const tailParts = [];
  if (cityState) {
    tailParts.push(cityState);
  }
  if (postal) {
    tailParts.push(postal);
  }

  if (tailParts.length) {
    segments.push(tailParts.join(" "));
  }

  return segments.join(", ");
}

function getPlacePredictionsAsync(request) {
  if (!request) {
    return Promise.resolve([]);
  }

  return new Promise((resolve) => {
    autocompleteService.getPlacePredictions(request, (results, status) => {
      resolve(normalizePredictions(results, status));
    });
  });
}

function fetchQueryPredictions(inputValue, countryCode) {
  if (!autocompleteService) {
    return Promise.resolve([]);
  }

  const request = {
    input: inputValue,
  };

  if (countryCode) {
    request.componentRestrictions = { country: countryCode };
  }

  const config = getCountrySearchConfig(countryCode || countrySelect?.value || "US");
  if (config?.bounds) {
    request.locationBias = config.bounds;
  }

  return new Promise((resolve) => {
    autocompleteService.getQueryPredictions(request, (results, status) => {
      resolve(normalizePredictions(results, status));
    });
  });
}

function fetchTextSearchResults(inputValue, countryCode, limit = MAX_SUGGESTIONS, requestIdRef) {
  if (!placesService) {
    return Promise.resolve([]);
  }

  const config = getCountrySearchConfig(countryCode || countrySelect?.value || "US");

  /** @type {google.maps.places.TextSearchRequest} */
  const request = {
    query: inputValue,
    language: "en",
  };

  if (config?.center) {
    request.location = config.center;
  }

  if (config?.radius) {
    request.radius = config.radius;
  }

  const collected = [];
  const localSeen = new Set();

  return new Promise((resolve) => {
    const handleResults = (results, status, pagination) => {
      if (typeof requestIdRef === "number" && requestIdRef !== predictionRequestId) {
        resolve(collected);
        return;
      }

      const normalized = normalizeTextSearchResults(results, status);

      normalized.forEach((candidate) => {
        const key = candidate.place_id || candidate.description;
        if (!key || localSeen.has(key) || collected.length >= limit) {
          return;
        }
        localSeen.add(key);
        collected.push(candidate);
      });

      const shouldFetchMore =
        pagination &&
        pagination.hasNextPage &&
        collected.length < limit;

      if (shouldFetchMore) {
        setTimeout(() => {
          if (typeof requestIdRef === "number" && requestIdRef !== predictionRequestId) {
            resolve(collected.slice(0, limit));
            return;
          }
          pagination.nextPage();
        }, 300);
      } else {
        resolve(collected.slice(0, limit));
      }
    };

    placesService.textSearch(request, handleResults);
  });
}

function normalizeTextSearchResults(results, status) {
  const okStatus = google.maps.places.PlacesServiceStatus.OK;
  if (status !== okStatus || !Array.isArray(results)) {
    return [];
  }

  return results
    .filter((result) => {
      if (!result?.place_id) {
        return false;
      }

      const types = Array.isArray(result.types) ? result.types : [];
      if (!types.length) {
        return true;
      }

      return types.some((type) => ADDRESS_RESULT_TYPES.has(type));
    })
    .map((result) => {
      const formattedAddress = result.formatted_address ?? "";
      const name = result.name ?? "";
      const description = formattedAddress || name;

      return {
        description,
        place_id: result.place_id,
        structured_formatting: {
          main_text: name || formattedAddress,
          secondary_text:
            name && formattedAddress ? formattedAddress : "",
        },
      };
    });
}

function addCandidates(candidates, target, seen) {
  if (!Array.isArray(candidates) || !candidates.length) {
    return;
  }

  const registry = seen ?? new Set();

  candidates.forEach((candidate) => {
    const key = candidate.place_id || candidate.description;
    if (!key || registry.has(key)) {
      return;
    }
    registry.add(key);
    target.push(candidate);
  });
}

function getCountrySearchConfig(countryCode) {
  if (!countryCode) {
    return null;
  }

  return COUNTRY_SEARCH_CONFIG[countryCode] ?? null;
}

function normalizeRegionSelection(selection, countryCode) {
  if (!selection) {
    return { code: "", name: "" };
  }

  if (typeof selection === "string") {
    const normalizedString = normalizeRegionString(selection);
    const aliasCode = lookupRegionAlias(countryCode, normalizedString);
    return {
      code: aliasCode || selection.toUpperCase(),
      name: aliasCode ? "" : normalizedString,
    };
  }

  let codeCandidate = (selection.code ?? "").toString();
  let nameNormalized = normalizeRegionString(selection.name ?? "");

  if (codeCandidate && !/^[A-Z0-9]{1,4}$/.test(codeCandidate)) {
    nameNormalized = nameNormalized || normalizeRegionString(codeCandidate);
    codeCandidate = "";
  }

  const aliasCode = nameNormalized
    ? lookupRegionAlias(countryCode, nameNormalized)
    : lookupRegionAlias(countryCode, normalizeRegionString(codeCandidate));

  const code = (aliasCode || codeCandidate).toUpperCase();
  const name = aliasCode ? "" : nameNormalized;

  return { code, name };
}

function normalizeRegionString(value) {
  if (!value) {
    return "";
  }

  let normalized = value.toString();

  if (normalized.normalize) {
    normalized = normalized.normalize("NFD");
    try {
      normalized = normalized.replace(/\p{Diacritic}/gu, "");
    } catch (error) {
      normalized = normalized.replace(/[\u0300-\u036f]/g, "");
    }
  }

  return normalized
    .replace(/[’'`]/g, "")
    .toLowerCase()
    .replace(/[\s,-]+/g, " ")
    .trim();
}

function lookupRegionAlias(countryCode, normalizedName) {
  if (!normalizedName) {
    return "";
  }

  const aliases = REGION_ALIASES[countryCode] ?? {};
  for (const [alias, code] of Object.entries(aliases)) {
    if (normalizeRegionString(alias) === normalizedName) {
      return code;
    }
  }

  return "";
}

function stripCountryFromText(value) {
  if (!value) {
    return "";
  }

  const text = value.trim();
  if (!text) {
    return "";
  }

  const countryNames = [
    "united states",
    "usa",
    "canada",
    "poland",
    "ukraine",
  ];

  const parts = text.split(",");
  while (parts.length > 1) {
    const tail = parts[parts.length - 1].trim().toLowerCase();
    if (countryNames.includes(tail)) {
      parts.pop();
    } else {
      break;
    }
  }

  return parts.join(", ");
}
