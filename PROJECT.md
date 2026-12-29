# Spectrum

## Overview

Spectrum is an interactive music quiz web application designed for parties, game nights and social gatherings. It combines musical knowledge, song recognition and reaction speed across different genres and generations.

The application is operated by a host who controls music playback, questions and game progression. Participants can play individually or in teams, with optional smartphone-based buzzers.

Scorekeeping is intentionally handled outside the application.

## Features

### Game Modes

- **Artist & Title** — Identify the artist and title of a song.
- **Instrumentals** — Recognize songs without vocals.
- **Release Year** — Guess when a song was released.
- **Intro Challenge** — Recognize songs from their opening seconds.
- **Soundtracks** — Identify movies, television series or video games.
- **Finish the Lyrics** — Continue the lyrics after playback stops.
- **Cover Versions** — Recognize songs from alternative interpretations.
- **Music Timeline** — Arrange songs chronologically.
- **Reversed Audio** — Recognize songs played backwards.

### Game Configuration

- Selectable game modes
- Musical genres
- Decades and release-year ranges
- Difficulty levels
- Number of questions and rounds
- Playback duration
- Custom music collections

### Shared Sessions

The host can optionally create a shared session that participants join using a short session code or QR code.

Participants use their smartphones as wireless buzzers. When a participant presses the buzzer, the host receives the event and pauses music playback.

Communication is implemented using **PeerJS and its free public signaling server (PeerJS Cloud)** to establish WebRTC peer-to-peer connections between devices.

No dedicated backend, database or user authentication is required.

### Music Library

Spectrum uses curated music collections containing audio sources and associated metadata, such as artist, title, release year and genre.

Questions are dynamically generated from the available music library.

The application supports local audio files and is designed to accommodate additional compatible music providers in the future.

## User Interface & Design

Spectrum follows a **mobile-first design approach** with a modern, neutral and professional visual identity.

The interface is responsive and optimized for:

- Smartphones
- Tablets
- Desktop computers
- Televisions and projectors

A dedicated fullscreen presentation mode provides large typography, clear question displays, audio visualizations and animated answer reveals suitable for viewing from across a room.

## Technology Stack

| Technology | Purpose |
|---|---|
| Angular | Web application framework |
| TypeScript | Application development |
| SCSS | Responsive styling |
| Angular Signals & RxJS | State and event management |
| Web Audio API | Audio playback, processing and visualization |
| PeerJS | Peer-to-peer communication via WebRTC |
| PeerJS Cloud | Public signaling server for connection establishment |
| IndexedDB | Local music and application storage |
| GitHub Actions | Automated build and deployment |
| GitHub Pages | Free static web hosting |

## Architecture

Spectrum is implemented as a fully client-side Angular web application.

Game logic, music playback and question generation are executed locally on the host device. Optional participant devices communicate with the host through PeerJS.

The application is hosted on GitHub Pages and requires no dedicated backend or centralized database. Shared sessions depend on the availability of the public PeerJS signaling server and compatible network connectivity.

## Project Goals

- Free to use and host
- No installation or registration
- Mobile-first and fully responsive
- Optimized for shared television and projector experiences
- Extensible game modes and music providers
- Optional smartphone participation
- Minimal infrastructure and maintenance
- No integrated scorekeeping or player management
