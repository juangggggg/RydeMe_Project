/*
by: vuieee

Description:
Connects section slides, Iconify icons, Cebu place suggestions, map routing, and ride preview.

Notes:
Place coordinates are a small hardcoded demo set, not a production stop inventory.
The map uses OpenStreetMap; route previews use OSRM's public road-routing endpoint.
*/
const panels = [...document.querySelectorAll(".content-panel")];
const navButtons = [...document.querySelectorAll(".nav-icon")];
const panelStack = document.querySelector(".panel-stack");
const pickupInput = document.getElementById("pickup");
const destinationInput = document.getElementById("destination");
const modal = document.getElementById("bookingModal");
const toast = document.getElementById("toast");
const routeSummary = document.getElementById("routeSummary");
const routeState = document.getElementById("routeState");
const routeStats = document.getElementById("routeStats");
const routeEndpoints = document.getElementById("routeEndpoints");
const scrollbarOverlay = document.getElementById("scrollbarOverlay");
const scrollbarThumb = scrollbarOverlay.querySelector(".scrollbar-thumb");
const SLIDE_MS = 320;
const DEFAULT_PICKUP = {
    name: "Cebu City, Philippines",
    detail: "Cebu City centre",
    lat: 10.3157,
    lon: 123.8854
};

/*
by: vuieee

Description:
Provides local demo suggestions for both endpoints and their map coordinates.

Notes:
These popular Cebu City places are demo suggestions; a production stop inventory requires
backend integration.
*/
const CEBU_PLACES = [
    DEFAULT_PICKUP,
    { name: "Ayala Center Cebu", detail: "Cebu Business Park", lat: 10.3185, lon: 123.9059 },
    { name: "SM City Cebu", detail: "North Reclamation Area", lat: 10.3113, lon: 123.9184 },
    { name: "Cebu IT Park", detail: "Lahug", lat: 10.3302, lon: 123.9065 },
    { name: "Fuente Osmeña Circle", detail: "Capitol Site", lat: 10.3107, lon: 123.8915 },
    { name: "Colon Street", detail: "Downtown Cebu City", lat: 10.2967, lon: 123.8989 },
    { name: "Cebu City Hall", detail: "Osmeña Boulevard", lat: 10.2933, lon: 123.9014 },
    { name: "Cebu South Bus Terminal", detail: "N. Bacalso Avenue", lat: 10.2935, lon: 123.8985 },
    { name: "Basilica Minore del Santo Niño", detail: "Downtown Cebu City", lat: 10.2936, lon: 123.9022 }
];

const locationInputs = { pickup: pickupInput, destination: destinationInput };
const locationFields = {
    pickup: document.getElementById("pickupField"),
    destination: document.getElementById("destinationField")
};
const suggestions = {
    pickup: document.getElementById("pickupSuggestions"),
    destination: document.getElementById("destinationSuggestions")
};

const selectedLocations = {
    pickup: DEFAULT_PICKUP,
    destination: null
};

let activePanel = "ride";
let switching = false;
let suppressSuggestionFocus = false;
let pinTarget = null;
let map = null;
let pickupMarker = null;
let destinationMarker = null;
let routeLine = null;
let routeRequest = null;
let scrollTarget = null;
let scrollbarHideTimer = null;
let scrollbarDragOffset = 0;

function showToast(message) {
    toast.textContent = message;
    toast.classList.add("show");
    window.setTimeout(() => toast.classList.remove("show"), 2600);
}

/*
by: vuieee

Description:
Shows a draggable overlay scrollbar for the page or active content panel while it
scrolls, then fades it away.

Notes:
The overlay is fixed to the viewport and native scrollbar tracks are hidden in CSS,
so scrolling controls do not reserve or reduce webpage layout space.
*/
function updateOverlayScrollbar(target) {
    if (!target) return;
    const maxScroll = target.scrollHeight - target.clientHeight;
    if (maxScroll <= 1) {
        if (target === scrollTarget) scrollTarget = null;
        scrollbarOverlay.classList.remove("is-visible");
        return;
    }

    scrollTarget = target;
    let top;
    let height;
    let right;

    if (target === document.scrollingElement) {
        top = window.matchMedia("(max-width: 680px)").matches ? 70 : 78;
        height = window.innerHeight - top - 12;
        right = 3;
    } else {
        const bounds = target.getBoundingClientRect();
        top = Math.max(0, bounds.top);
        height = Math.min(window.innerHeight, bounds.bottom) - top;
        right = window.innerWidth - bounds.right + 3;
    }

    if (height <= 1) return;
    scrollbarOverlay.style.top = `${top}px`;
    scrollbarOverlay.style.height = `${height}px`;
    scrollbarOverlay.style.bottom = "auto";
    scrollbarOverlay.style.right = `${right}px`;

    const thumbHeight = Math.min(height, Math.max(26, height * target.clientHeight / target.scrollHeight));
    const thumbRange = height - thumbHeight;
    const ratio = target.scrollTop / maxScroll;
    scrollbarThumb.style.height = `${thumbHeight}px`;
    scrollbarThumb.style.transform = `translateY(${thumbRange * ratio}px)`;
    scrollbarOverlay.classList.add("is-visible");

    window.clearTimeout(scrollbarHideTimer);
    scrollbarHideTimer = window.setTimeout(() => {
        if (!scrollbarOverlay.classList.contains("is-dragging")) {
            scrollbarOverlay.classList.remove("is-visible");
        }
    }, 850);
}

function scrollFromScrollbarPointer(pointerY) {
    if (!scrollTarget) return;
    const trackBounds = scrollbarOverlay.getBoundingClientRect();
    const thumbRange = trackBounds.height - scrollbarThumb.offsetHeight;
    if (thumbRange <= 0) return;

    const position = pointerY - trackBounds.top - scrollbarDragOffset;
    const ratio = Math.max(0, Math.min(1, position / thumbRange));
    const maxScroll = scrollTarget.scrollHeight - scrollTarget.clientHeight;
    scrollTarget.scrollTop = ratio * maxScroll;
    updateOverlayScrollbar(scrollTarget);
}

scrollbarOverlay.addEventListener("pointerdown", (event) => {
    if (!scrollTarget) return;
    const thumbBounds = scrollbarThumb.getBoundingClientRect();
    scrollbarDragOffset = event.target.closest(".scrollbar-thumb")
        ? event.clientY - thumbBounds.top
        : thumbBounds.height / 2;
    scrollbarOverlay.classList.add("is-visible", "is-dragging");
    scrollbarOverlay.setPointerCapture(event.pointerId);
    scrollFromScrollbarPointer(event.clientY);
    event.preventDefault();
});

scrollbarOverlay.addEventListener("pointermove", (event) => {
    if (scrollbarOverlay.hasPointerCapture(event.pointerId)) {
        scrollFromScrollbarPointer(event.clientY);
    }
});

function stopScrollbarDrag(event) {
    if (scrollbarOverlay.hasPointerCapture(event.pointerId)) {
        scrollbarOverlay.releasePointerCapture(event.pointerId);
    }
    scrollbarOverlay.classList.remove("is-dragging");
    if (scrollTarget) updateOverlayScrollbar(scrollTarget);
}

scrollbarOverlay.addEventListener("pointerup", stopScrollbarDrag);
scrollbarOverlay.addEventListener("pointercancel", stopScrollbarDrag);
window.addEventListener("scroll", () => updateOverlayScrollbar(document.scrollingElement), { passive: true });
window.addEventListener("resize", () => {
    if (scrollTarget) updateOverlayScrollbar(scrollTarget);
});
panels.forEach((panel) => {
    panel.addEventListener("scroll", () => updateOverlayScrollbar(panel), { passive: true });
});

function closeSuggestions() {
    Object.entries(suggestions).forEach(([field, list]) => {
        list.replaceChildren();
        list.classList.remove("open");
        locationFields[field].classList.remove("suggestions-open");
        locationInputs[field].setAttribute("aria-expanded", "false");
    });
}

function createSuggestion(iconName, title, detail, onSelect) {
    const option = document.createElement("button");
    option.type = "button";
    option.className = "location-suggestion";
    option.setAttribute("role", "option");

    const icon = document.createElement("iconify-icon");
    icon.setAttribute("icon", iconName);
    icon.setAttribute("aria-hidden", "true");

    const text = document.createElement("span");
    text.className = "suggestion-copy";
    const name = document.createElement("strong");
    name.textContent = title;
    const subtitle = document.createElement("small");
    subtitle.textContent = detail;
    text.append(name, subtitle);
    option.append(icon, text);
    option.addEventListener("pointerdown", (event) => event.preventDefault());
    option.addEventListener("click", onSelect);
    option.addEventListener("keydown", (event) => {
        if (event.key !== "ArrowDown" && event.key !== "ArrowUp") return;
        const options = [...option.closest(".location-suggestions").querySelectorAll(".location-suggestion")];
        const currentIndex = options.indexOf(option);
        const direction = event.key === "ArrowDown" ? 1 : -1;
        options[(currentIndex + direction + options.length) % options.length].focus();
        event.preventDefault();
    });
    return option;
}

/*
by: vuieee

Description:
Shows filtered place suggestions for the focused pickup or destination field.

Notes:
Suggestions come from the local demo list because the reference's stop API and data
are not included. Choosing a map pin is available for either endpoint.
*/
function renderSuggestions(field) {
    const input = locationInputs[field];
    const list = suggestions[field];
    const query = input.value.trim().toLowerCase();
    const matches = CEBU_PLACES.filter((place) => {
        if (!query || query === DEFAULT_PICKUP.name.toLowerCase()) return true;
        return `${place.name} ${place.detail}`.toLowerCase().includes(query);
    });

    closeSuggestions();
    list.classList.add("open");
    locationFields[field].classList.add("suggestions-open");
    input.setAttribute("aria-expanded", "true");

    list.append(createSuggestion(
        "lucide:map-pin",
        `Pin ${field === "pickup" ? "pickup" : "destination"} on map`,
        "Choose a point in Cebu City",
        () => {
            pinTarget = field;
            closeSuggestions();
            map?.getContainer().classList.add("pin-mode");
            showToast(`Tap the map to pin your ${field}`);
        }
    ));

    matches.forEach((place) => {
        list.append(createSuggestion("lucide:map-pin", place.name, place.detail, () => {
            closeSuggestions();
            setLocation(field, place);
        }));
    });

    if (matches.length === 0) {
        const empty = document.createElement("p");
        empty.className = "suggestion-empty";
        empty.textContent = "No demo places match. Pin a location on the map.";
        list.append(empty);
    }
}

function clearRoutePreview() {
    if (routeRequest) {
        routeRequest.abort();
        routeRequest = null;
    }
    if (routeLine && map) map.removeLayer(routeLine);
    routeLine = null;
    routeSummary.hidden = true;
    routeSummary.classList.remove("loading");
    routeStats.textContent = "";
    routeEndpoints.textContent = "";
}

function updateLocationMarkers() {
    if (!map || !window.L) return;
    const pickup = selectedLocations.pickup;
    const destination = selectedLocations.destination;

    if (pickupMarker) map.removeLayer(pickupMarker);
    if (destinationMarker) map.removeLayer(destinationMarker);
    pickupMarker = destinationMarker = null;

    if (pickup) {
        const icon = window.L.divIcon({
            className: "",
            html: '<span class="map-motorcycle"><iconify-icon icon="lucide:bike" aria-hidden="true"></iconify-icon></span>',
            iconSize: [46, 46],
            iconAnchor: [23, 42]
        });
        pickupMarker = window.L.marker([pickup.lat, pickup.lon], { icon })
            .addTo(map)
            .bindPopup(`Pickup · ${pickup.name}`);
    }

    if (destination) {
        const icon = window.L.divIcon({
            className: "map-destination",
            html: '<iconify-icon icon="lucide:map-pin" aria-hidden="true"></iconify-icon>',
            iconSize: [36, 44],
            iconAnchor: [18, 43]
        });
        destinationMarker = window.L.marker([destination.lat, destination.lon], { icon })
            .addTo(map)
            .bindPopup(`Destination · ${destination.name}`);
    }
}

function setLocation(field, place) {
    selectedLocations[field] = place;
    locationInputs[field].value = place.name;
    locationInputs[field].setAttribute("aria-expanded", "false");
    pinTarget = null;
    map?.getContainer().classList.remove("pin-mode");
    clearRoutePreview();
    updateLocationMarkers();

    if (selectedLocations.pickup && selectedLocations.destination) {
        drawRoutePreview();
    } else if (map) {
        map.flyTo([place.lat, place.lon], 15, { duration: 0.55 });
    }
}

/*
by: vuieee

Description:
Requests a road route between the selected endpoints, draws it progressively, then
fits the map to both locations and reports distance and estimated travel time.

Notes:
OSRM's public driving profile is only a visual demo for Habal2. It is not motorcycle
navigation, live traffic, or a dispatched trip; no walking leg or adjustment is used.
*/
async function drawRoutePreview() {
    const pickup = selectedLocations.pickup;
    const destination = selectedLocations.destination;
    if (!map || !pickup || !destination) return;

    if (routeRequest) routeRequest.abort();
    routeRequest = new AbortController();
    routeSummary.hidden = false;
    routeSummary.classList.add("loading");
    routeState.textContent = "Drawing your road route";
    routeStats.textContent = "Finding a route…";
    routeEndpoints.textContent = `${pickup.name} → ${destination.name}`;

    const coordinates = `${pickup.lon},${pickup.lat};${destination.lon},${destination.lat}`;
    const url = `https://router.project-osrm.org/route/v1/driving/${coordinates}?overview=full&geometries=geojson&steps=false`;

    try {
        const response = await fetch(url, { signal: routeRequest.signal });
        if (!response.ok) throw new Error(`Route service returned ${response.status}`);
        const result = await response.json();
        if (result.code !== "Ok" || !result.routes?.length) throw new Error("No road route found for those places");

        const route = result.routes[0];
        routeLine = window.L.polyline(route.geometry.coordinates.map(([lon, lat]) => [lat, lon]), {
            className: "animated-road-route",
            color: "#df3038",
            weight: 5,
            opacity: 0.92
        }).addTo(map);

        const narrowScreen = window.matchMedia("(max-width: 680px)").matches;
        const panelBounds = panelStack.getBoundingClientRect();
        const sidebarWidth = parseFloat(
            getComputedStyle(document.documentElement).getPropertyValue("--sidebar-width")
        ) || 82;
        map.fitBounds(routeLine.getBounds(), {
            paddingTopLeft: [narrowScreen ? sidebarWidth + 16 : panelBounds.right + 32, 72],
            paddingBottomRight: [
                32,
                narrowScreen
                    ? Math.min(panelStack.clientHeight + 32, Math.max(0, window.innerHeight - 180))
                    : 52
            ],
            maxZoom: 15,
            animate: true,
            duration: 0.75
        });

        const path = routeLine.getElement();
        if (path) {
            const length = path.getTotalLength();
            path.style.strokeDasharray = `${length}`;
            path.style.strokeDashoffset = `${length}`;
            requestAnimationFrame(() => {
                path.style.transition = "stroke-dashoffset 850ms cubic-bezier(0.2, 0.7, 0.2, 1)";
                path.style.strokeDashoffset = "0";
                window.setTimeout(() => {
                    if (path.isConnected) {
                        path.style.transition = "";
                        path.style.strokeDasharray = "9 8";
                        path.classList.add("route-flow");
                    }
                }, 900);
            });
        }

        routeState.textContent = "Illustrative road route · not motorcycle navigation";
        routeStats.textContent =
            `${(route.distance / 1000).toFixed(1)} km · about ${Math.max(1, Math.round(route.duration / 60))} min`;
        routeSummary.classList.remove("loading");
        routeLine.bringToFront();
        updateLocationMarkers();
        routeRequest = null;
    } catch (error) {
        if (error.name === "AbortError") return;
        routeState.textContent = "Route preview unavailable";
        routeStats.textContent = "You can still review these locations.";
        routeSummary.classList.remove("loading");
        console.error("Could not calculate the road route preview:", error);
        routeRequest = null;
    }
}

function setPinnedLocation(event) {
    const field = pinTarget || "destination";
    const { lat, lng } = event.latlng;
    const place = {
        name: `Map pin (${lat.toFixed(4)}, ${lng.toFixed(4)})`,
        detail: "Pinned on the Cebu City map",
        lat,
        lon: lng
    };

    closeSuggestions();
    setLocation(field, place);
    map.getContainer().classList.remove("pin-mode");
    showToast(`${field === "pickup" ? "Pickup" : "Destination"} pinned on map`);
}

function initializeMap() {
    const mapElement = document.getElementById("map");
    if (!window.L) {
        mapElement.classList.add("map-unavailable");
        document.querySelector(".area-badge strong").textContent = "Map needs internet";
        console.error("Leaflet did not load. Check the connection to unpkg.com.");
        return;
    }

    map = window.L.map(mapElement, { zoomControl: false }).setView(
        [DEFAULT_PICKUP.lat, DEFAULT_PICKUP.lon],
        13
    );
    window.L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
        maxZoom: 19,
        attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
    }).addTo(map);
    window.L.control.zoom({ position: "bottomright" }).addTo(map);
    updateLocationMarkers();
    map.on("click", setPinnedLocation);
    window.setTimeout(() => map.invalidateSize(), 100);
}

initializeMap();

navButtons.forEach((button) => {
    button.addEventListener("click", () => switchSection(button.dataset.section));
});

/*
by: vuieee

Description:
Slides the panel behind the taskbar, changes its content while hidden, then reveals
the new section from the rail. Icon controls and arrow keys use this transition.

Notes:
Keep SLIDE_MS aligned with the --slide-duration CSS value.
*/
function switchSection(section) {
    if (switching || section === activePanel || !panels.some((panel) => panel.dataset.panel === section)) return;
    switching = true;
    panelStack.classList.add("is-sliding-out");

    window.setTimeout(() => {
        panels.forEach((panel) => panel.classList.toggle("active", panel.dataset.panel === section));
        navButtons.forEach((button) => {
            const selected = button.dataset.section === section;
            button.classList.toggle("active", selected);
            button.setAttribute("aria-current", String(selected));
        });
        activePanel = section;
        document.getElementById("currentNumber").textContent =
            String(navButtons.findIndex((button) => button.dataset.section === section) + 1).padStart(2, "0");

        requestAnimationFrame(() => {
            panelStack.classList.remove("is-sliding-out");
            window.setTimeout(() => {
                switching = false;
            }, SLIDE_MS);
        });
    }, SLIDE_MS);
}

Object.entries(locationInputs).forEach(([field, input]) => {
    input.addEventListener("focus", () => {
        if (!suppressSuggestionFocus) renderSuggestions(field);
    });
    input.addEventListener("keydown", (event) => {
        if (event.key !== "ArrowDown") return;
        const firstOption = suggestions[field].querySelector(".location-suggestion");
        if (firstOption) {
            event.preventDefault();
            firstOption.focus();
        }
    });
    input.addEventListener("input", () => {
        selectedLocations[field] = null;
        clearRoutePreview();
        updateLocationMarkers();
        renderSuggestions(field);
    });
});

document.addEventListener("pointerdown", (event) => {
    if (!event.target.closest(".location-field")) closeSuggestions();
});

document.addEventListener("focusin", (event) => {
    if (!event.target.closest(".location-field")) closeSuggestions();
});

document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && document.querySelector(".location-suggestions.open")) {
        const input = event.target.closest(".location-field")?.querySelector("input");
        closeSuggestions();
        suppressSuggestionFocus = true;
        input?.focus();
        suppressSuggestionFocus = false;
        return;
    }
    if (event.altKey || event.ctrlKey || event.metaKey || modal.classList.contains("show")) return;
    if (event.target.matches("input, textarea, select, [contenteditable='true']")) return;
    if (!["ArrowRight", "ArrowDown", "ArrowLeft", "ArrowUp"].includes(event.key)) return;
    const index = navButtons.findIndex((button) => button.dataset.section === activePanel);
    const step = event.key === "ArrowRight" || event.key === "ArrowDown" ? 1 : -1;
    switchSection(navButtons[(index + step + navButtons.length) % navButtons.length].dataset.section);
});

document.getElementById("swapButton").addEventListener("click", () => {
    const previousPickup = pickupInput.value;
    pickupInput.value = destinationInput.value;
    destinationInput.value = previousPickup;
    [selectedLocations.pickup, selectedLocations.destination] =
        [selectedLocations.destination, selectedLocations.pickup];
    clearRoutePreview();
    updateLocationMarkers();
    if (selectedLocations.pickup && selectedLocations.destination) drawRoutePreview();
    showToast("Pickup and destination swapped");
});

/*
by: vuieee

Description:
Requires both endpoints to be selected from a suggestion or pinned on the map, then
opens a transparent local preview of the Habal2 request.

Notes:
The ₱49 fare is sample text only. No driver is contacted and no booking is created.
*/
document.getElementById("bookingForm").addEventListener("submit", (event) => {
    event.preventDefault();
    if (!selectedLocations.pickup || !selectedLocations.destination) {
        showToast("Choose a suggestion or pin both places on the map");
        const field = selectedLocations.pickup ? "destination" : "pickup";
        locationInputs[field].focus();
        renderSuggestions(field);
        return;
    }
    document.getElementById("modalRoute").textContent =
        `${selectedLocations.pickup.name} → ${selectedLocations.destination.name} · Habal2 · sample fare ₱49`;
    modal.classList.add("show");
    modal.setAttribute("aria-hidden", "false");
});

function closeModal() {
    modal.classList.remove("show");
    modal.setAttribute("aria-hidden", "true");
}

document.getElementById("modalClose").addEventListener("click", closeModal);
document.getElementById("modalButton").addEventListener("click", closeModal);
modal.addEventListener("click", (event) => {
    if (event.target === modal) closeModal();
});
document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && modal.classList.contains("show")) closeModal();
});

document.getElementById("helpButton").addEventListener("click", () => {
    showToast("Ride support details will be added soon");
});
document.getElementById("profileButton").addEventListener("click", () => {
    showToast("Rider profiles are planned for a future release");
});
