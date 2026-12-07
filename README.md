# RydeMe_Project
<div align="center">
  <img src="Screenshot 2026-11-23 152523.png" width="850" alt="Ryde Me Poster">
</div>

🛵 Ryde Me
Your ride. Your route. Your community.
Ryde Me is a community-driven ride-hailing platform inspired by services like Uber and Angkas, with the goal of making everyday transportation more convenient, accessible, and reliable.
</div>📌 About the Project
Ryde Me aims to connect passengers and drivers through a modern, user-friendly platform designed to simplify getting from one place to another. The project is being built from the ground up, with a focus on convenience, usability, and a smoother ride-booking experience.

This repository is a space for development, experimentation, collaboration, and future improvements as the idea grows into a working platform.
🎯 Project Goals
- 🚗 Make booking rides simple and convenient.
- 📱 Build an accessible and intuitive user experience.
- 🤝 Connect passengers and drivers through one platform.
- 🧩 Explore and develop features that improve the ride-hailing experience.
- 🌱 Grow the project through collaboration and open contributions.
🛠️ Contributing
Ryde Me welcomes developers, designers, students, and curious builders who want to help shape the project.

You can contribute by:
- 💻 Improving or building features
- 🎨 Suggesting UI/UX improvements
- 🐛 Reporting bugs and issues
- 💡 Sharing ideas and feature proposals
- 📖 Improving documentation
Whether you're contributing a small fix or proposing a new idea, your help is appreciated.
🚧 Project Status
Ryde Me is currently a work in progress. Features, design, architecture, and plans may evolve as development continues. Please check the repository issues and project discussions for current tasks and updates.
💬 Join the Journey
Have an idea, want to contribute, or interested in building with us? Feel free to open an issue, start a discussion, or submit a pull request.
<div align="center">
Built with ideas, driven by people, and moving one ride at a time.
</div>

## Habal2 canary

Open `index.html` with VS Code Live Server. Cebu City is the documented service area; this canary does not claim neighborhood-level or wider Metro Cebu coverage.

The canary is Habal2-only. It uses Leaflet with OpenStreetMap tiles (internet required, no Mapbox token) and starts centered on Cebu City. Pickup and destination suggestions come from a small hardcoded set of Cebu City demo places; a production stop inventory requires backend integration. Either endpoint can also be pinned directly on the map; free-typed addresses are not geocoded.

The icon-only navigation sits in a rounded left dock that joins the section panel; panels slide horizontally from behind the dock over the map. Destination is the first location field; its suggestion list has a fixed maximum height and scrolls independently. The slim custom scrollbar overlays the viewport, fades when idle, and does not reserve page width.

When both endpoints are selected, the canary requests an illustrative road route from OSRM's public driving service and animates the route on the map. Only the chosen coordinates are sent to that service. The route is not motorcycle navigation, does not verify ride availability or service coverage, has no live traffic data, and can be unavailable if the public service is down. It adds no walking legs or walking adjustments.

Ride details, the ₱49 sample fare, and booking confirmation are demonstration-only; the form does not contact a driver. The page uses a system sans-serif font stack for readability, Iconify's Lucide set for interface icons, and a background-removed scooter image for the RydeMe brand mark and favicon. Other custom illustrations are inline SVG. Iconify, Leaflet, OpenStreetMap tiles, and OSRM require an internet connection.
