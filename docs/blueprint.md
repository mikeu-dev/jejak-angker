# **App Name**: Ghostmapper

## Core Features:

- Interactive Map: Display haunted locations on an interactive map using OpenLayers, featuring a dark mode.
- Location Markers: Show individual haunted locations as clickable markers. Popups should include name, short story, and photo (if available).
- Location Submission Form: Allow logged-in users to submit new haunted locations with details such as name, coordinates, story, and photo upload.
- User Authentication: Implement user authentication using Firebase Auth (Google login) to allow only logged-in users to submit locations.
- Pending Location Queue: New locations will automatically have pending status, waiting for the moderator to review
- Scary Story Generation: Leverage generative AI as a tool to help new users generate spooky descriptions of the locations that they add. Only generate if there isn't user input already.

## Style Guidelines:

- Primary color: Deep purple (#6A428C), evocative of mystery and the supernatural.
- Background color: Dark gray (#28292D) to create a dark, horror-themed atmosphere.
- Accent color: Crimson (#DC143C) for interactive elements and highlights, suggesting danger and intensity.
- Body and headline font: 'Space Grotesk' sans-serif, with 'Inter' for longer text passages; conveys a modern yet slightly unsettling feel.
- Use custom-designed, spooky icons to represent location categories (e.g., ghost, haunted house, etc.).
- Full-screen map layout to maximize immersion, with minimal UI elements that do not distract from the map itself.
- Subtle animations for map marker появления и раскрытия popup, creating an eerie user experience.