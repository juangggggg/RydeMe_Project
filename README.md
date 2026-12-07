<div align="center">
  <img src="Screenshot%202026-11-23%20152523.png" width="850" alt="Ryde Me poster">

  # Ryde Me

  **Your ride. Your route. Your community.**

  A community-driven ride-hailing platform for convenient, accessible, and reliable everyday transportation.

  ![Status](https://img.shields.io/badge/status-work%20in%20progress-yellow)
  ![Contributions](https://img.shields.io/badge/contributions-welcome-brightgreen)
</div>

---

## About

Ryde Me is a ride-hailing platform inspired by services like Uber and Angkas. It connects passengers and drivers through a modern, user-friendly experience that makes getting from one place to another simpler.

The project is being built from the ground up, with a focus on convenience, usability, and a smooth ride-booking flow. This repository is the home for development, experimentation, and collaboration as the idea grows into a working platform.

## Goals

- Make booking rides simple and convenient
- Build an accessible and intuitive user experience
- Connect passengers and drivers through a single platform
- Explore features that improve the ride-hailing experience
- Grow the project through collaboration and open contributions

## Status

Ryde Me is a work in progress. Features, design, and architecture may change as development continues. See the [Issues](../../issues) and [Discussions](../../discussions) tabs for current tasks and updates.

## Getting Started

> Setup instructions will be added as the project takes shape.

<!-- Suggested: prerequisites, installation, and how to run locally -->

## Contributing

Developers, designers, students, and curious builders are welcome to help shape Ryde Me. You can contribute by:

- Building or improving features
- Suggesting UI/UX improvements
- Reporting bugs
- Proposing ideas and features
- Improving documentation

To get started:

1. Fork the repository
2. Create a branch (`git checkout -b feature/your-feature`)
3. Commit your changes (`git commit -m "Add your feature"`)
4. Push to your branch (`git push origin feature/your-feature`)
5. Open a pull request

Not ready to code? Open an issue or start a discussion.

## License

Not yet specified. See [choosealicense.com](https://choosealicense.com) to pick one, then add a `LICENSE` file.

---

<div align="center">
  <sub>Built with ideas, driven by people, and moving one ride at a time.</sub>
</div>

## Habal2 canary

Open `index.html` with VS Code Live Server. Cebu City is the documented service area; this canary does not claim neighborhood-level or wider Metro Cebu coverage.

The canary is Habal2-only. It uses Leaflet with OpenStreetMap tiles (internet required, no Mapbox token) and starts centered on Cebu City. Pickup and destination suggestions come from a small hardcoded set of Cebu City demo places; a production stop inventory requires backend integration. Either endpoint can also be pinned directly on the map; free-typed addresses are not geocoded.

The icon-only navigation sits in a rounded left dock that joins the section panel; panels slide horizontally from behind the dock over the map. Destination is the first location field; its suggestion list has a fixed maximum height and scrolls independently. The slim custom scrollbar overlays the viewport, fades when idle, and does not reserve page width.

When both endpoints are selected, the canary requests an illustrative road route from OSRM's public driving service and animates the route on the map. Only the chosen coordinates are sent to that service. The route is not motorcycle navigation, does not verify ride availability or service coverage, has no live traffic data, and can be unavailable if the public service is down. It adds no walking legs or walking adjustments.

Ride details, the ₱49 sample fare, and booking confirmation are demonstration-only; the form does not contact a driver. The page uses a system sans-serif font stack for readability, Iconify's Lucide set for interface icons, and a background-removed scooter image for the RydeMe brand mark and favicon. Other custom illustrations are inline SVG. Iconify, Leaflet, OpenStreetMap tiles, and OSRM require an internet connection.
