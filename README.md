# MoveEase — Smart Mobility Kiosk System (Frontend Prototype)

A touchscreen-friendly React + Vite + Tailwind CSS self-service kiosk web application for **Bus Booking**, **Train Journey Booking (Demo)**, **Smart Parking Slot & Pass Management**, and an **Admin Dashboard** with **Recharts** analytics — persisted locally in browser **LocalStorage**.

> **Prototype Disclaimer:** All schedules, seats, fares, demo codes, and simulated payments are sample data for educational/demo purposes only. Do not treat them as real travel reservations or valid tickets.

## Features

- **Bus Booking Flow:** Search routes & dates → filter/sort sample buses → interactive visual seat grid → passenger details with validation → simulated payment (success/failure) → printable & downloadable demo ticket.
- **Train Booking Flow (Demo):** Station search → sample trains with class selection (`2S`, `SL`, `3A`, `2A`, `1A`, `CC`, `EC`) → passenger details → simulated payment → demo confirmation.
- **Smart Parking Flow:** Location selection → vehicle type (`Two-Wheeler`, `Car`, `SUV`, `EV`) → date/time window/duration → interactive slot grid → vehicle details → simulated payment → demo parking pass.
- **Kiosk UX Features:**
  - Large touch-friendly controls & responsive layout for kiosks, tablets, and desktops.
  - **English / தமிழ் (Tamil)** language switcher in the header.
  - **My Bookings** modal to search, filter, view/print, cancel, or delete saved LocalStorage bookings.
  - **Help Modal** with quick instructions.
  - **Inactivity Timeout** (auto resets to Home after 2 minutes of idle time on active flows, with a 20-second warning prompt).
- **Admin Dashboard (`/admin`):**
  - Demo login gate: **`admin`** / **`moveease123`** (frontend demo only).
  - KPI cards computed with `reduce()` and `filter()`.
  - **Recharts** reports: Bookings by Service (Bar Chart), Status Breakdown (Pie/Donut Chart), and Monthly Activity Trend (Line Chart).
  - Full LocalStorage CRUD for bookings, bus schedules, train schedules, and parking slots, plus **Reset Demo Data**.

## Tech Stack

- React 18 + Vite
- Tailwind CSS v4 (`@tailwindcss/vite`)
- React Router DOM
- Lucide React icons
- Recharts
- Browser LocalStorage + Context API

## Getting Started

```bash
npm install
npm run dev
```

*(On Windows PowerShell if script execution policy blocks `npm`, use `npm.cmd install` and `npm.cmd run dev`.)*

To build for production:

```bash
npm run build
npm run preview
```
