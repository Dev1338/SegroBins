# SegroBin - Smart Waste Segregation Simulator

A fully interactive 3D web simulation of a Smart Waste Segregation Bin built for a startup pitch deck presentation.

## Features
- **3D Physics**: Fully interactive physics-based item dropping using `@react-three/rapier`.
- **Dynamic Materials**: Glassmorphism UI panels with dark theme aesthetic.
- **Sound Effects**: Procedurally generated auditory feedback via `Tone.js`.
- **Reactive State**: Managed globally using `zustand` for fluid UI/3D syncing.
- **Animations**: Driven by `framer-motion` for a premium feel.

## Getting Started

First, ensure you have Node.js installed. Then, run the following commands:

```bash
# Install dependencies
npm install

# Run development server
npm run dev
```

Open [http://localhost:5173](http://localhost:5173) with your browser to see the result.

## Tech Stack
- React (Vite)
- React Three Fiber (`@react-three/fiber`, `@react-three/drei`)
- React Three Rapier Physics (`@react-three/rapier`)
- Framer Motion
- Tailwind CSS v4
- Zustand
- Tone.js

## Deployment
This project is configured for seamless deployment on Vercel. A `vercel.json` file is included for SPA routing.
