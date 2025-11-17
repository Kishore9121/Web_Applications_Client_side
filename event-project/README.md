# Invitation Hub (Client-Side Demo)

This is a modern, attractive, and purely client-side web application for managing events and invitations. It's built with plain **HTML, CSS, and JavaScript (ES6+)** and uses the browser's `localStorage` to simulate a complete backend and database.

> ** Important Note:** This is a **client-side simulation** and not a real, multi-user application. All data (users, events, messages) is stored *only in your local browser*. You cannot share events or send invitations to another person's computer.



##  Features

* **User Authentication:** A beautiful login and registration flow. User data is saved in `localStorage`.
* **Persistent Session:** Uses `sessionStorage` to keep a user "logged in" until they close the browser tab.
* **Tabbed Dashboard:** A clean, three-part dashboard based on the sitemap:
    * **My Events:**
        * Create new events (name, date, time, location).
        * Update or Delete existing events you've created.
        * View guest RSVPs ("Attending", "Maybe", "Not Attending").
        * Read messages left by your guests.
    * **Invitations Received:**
        * View a list of all events created by *other* users.
        * Respond to invitations with an RSVP.
        * Send messages directly to the event host.
    * **Profile:**
        * View your account email.
        * A secure "Logout" button.
* **Dynamic Rendering:** All event lists are generated dynamically by JavaScript.
* **Attractive UI:** A modern, responsive, and icon-heavy interface.
* **Data Simulation:** Uses `localStorage` as a mock database, so your events and users will still be there even after you close and re-open the browser.



##  Tech Stack

* **HTML5:** For the core structure of the pages.
* **CSS3:** For all custom, responsive styling (using Flexbox and Grid).
* **JavaScript (ES6+):** For all application logic, including:
    * DOM manipulation
    * Event handling
    * Tabbed navigation
    * CRUD (Create, Read, Update, Delete) operations
* **Browser Storage API:**
    * `localStorage` (to store the "users" and "events" database permanently in the browser).
    * `sessionStorage` (to store the "currentUser" login state).
* **Font Awesome:** For all icons in the user interface.

##  How to Run

This project is fully static and requires **no build tools or server** to run.

### Method 1: Simple (Double-Click)

1.  Ensure all 5 files (`index.html`, `app.html`, `style.css`, `auth.js`, `app.js`) are in the same folder.
2.  Double-click the `index.html` file.
3.  It will open in your default web browser, and the application will be fully functional.

### Method 2: Recommended (Live Server)

For the best experience and to avoid any potential browser security issues with `file://` paths:

1.  Open the project folder in a code editor like **VS Code**.
2.  Install the "Live Server" extension from the VS Code marketplace.
3.  Right-click on `index.html` and select **"Open with Live Server"**.
4.  This will automatically open the project in your browser (e.g., at `http://127.0.0.1:5500`) and will auto-reload the page whenever you make changes to the code.

