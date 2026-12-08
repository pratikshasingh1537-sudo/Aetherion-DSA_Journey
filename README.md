# Aetherion

**Aetherion** is an in-progress, fantasy-inspired environment for exploring Data Structures and Algorithms (DSA). It presents learning topics as a world of connected kingdoms, with an adventurer profile, quests, and companion characters.

> **Project status:** Work in progress. This repository currently contains an interactive prototype with sample data. Learning activities, persistence, and other planned systems are not yet complete.

## Current Prototype

- Explore a top-down prototype map and interact with nearby objects.
- Browse DSA learning areas through the Kingdom Atlas.
- Open in-game panels for the journal, quests, companions, profile, and item catalogue.
- View sample progress, checkpoints, and quest information.
- Navigate using keyboard controls and the in-game HUD.

Most displayed player information and learning progress currently come from mock data. The item catalogue and settings are previews; purchases, account preferences, and persistent progress are not implemented yet.

## Tech Stack

- **Next.js** — application framework
- **React** — UI
- **TypeScript** — typed application code
- **Phaser** — game rendering and interaction
- **Tailwind CSS** — styling
- **Lucide React** — icons

## Getting Started

### Prerequisites

- Node.js and npm

### Run locally

```bash
git clone https://github.com/pratikshasingh1537-sudo/Aetherion-DSA_Journey.git
cd Aetherion-DSA_Journey
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

### Available scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Start the development server |
| `npm run build` | Create a production build |
| `npm run start` | Start the production server |
| `npm run lint` | Run ESLint |

## Controls

| Input | Action |
| --- | --- |
| `W` `A` `S` `D` or Arrow Keys | Move |
| `E` | Interact with a nearby object |
| Mouse wheel | Zoom the camera |
| `Esc` | Close an open panel |

## Project Structure

```text
Aetherion-DSA_Journey/
├── app/          # Next.js routes and application entry
├── components/   # Game canvas, HUD, and interface views
├── docs/         # Project documentation
├── lib/          # Types, mock data, and game logic
├── public/       # Static assets
└── README.md
```

## Development Notes

Aetherion is being developed iteratively. Features and content may change as the prototype evolves. The current implementation should be treated as a development build rather than a finished learning platform.

## License

No license has been specified yet.
