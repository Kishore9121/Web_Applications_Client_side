document.addEventListener('DOMContentLoaded', () => {
    // --- User Authentication ---
    const currentUserEmail = sessionStorage.getItem('currentUser');
    if (!currentUserEmail) {
        window.location.href = 'index.html';
        return;
    }

    // --- Utility Functions ---
    const getEvents = () => JSON.parse(localStorage.getItem('events')) || [];
    const saveEvents = (events) => localStorage.setItem('events', JSON.stringify(events));
    const getUsers = () => JSON.parse(localStorage.getItem('users')) || [];

    // --- Get Current User & Event ID ---
    const users = getUsers();
    const currentUser = users.find(u => u.email === currentUserEmail);
    const urlParams = new URLSearchParams(window.location.search);
    const eventId = urlParams.get('id');

    // --- Page Elements ---
    const profileEmailHeader = document.getElementById('profileEmailHeader');
    const profilePicHeader = document.getElementById('profilePicHeader');
    
    // Hero
    const eventHero = document.getElementById('eventHero');
    const eventHeroTitle = document.getElementById('eventHeroTitle');
    
    // Details
    const eventHostName = document.getElementById('eventHostName');
    const eventDate = document.getElementById('eventDate');
    const eventTime = document.getElementById('eventTime');
    const eventLocation = document.getElementById('eventLocation');
    const eventDescription = document.getElementById('eventDescription');

    // RSVP & Message
    const rsvpButtonsContainer = document.getElementById('rsvpButtons');
    const messageForm = document.getElementById('messageForm');

    // Guest List
    const attendingList = document.getElementById('attendingList');
    
    // Comments
    const commentForm = document.getElementById('commentForm');
    const commentProfilePic = document.getElementById('commentProfilePic');
    const commentList = document.getElementById('commentList');

    // --- Load User Header ---
    if (profileEmailHeader) profileEmailHeader.textContent = currentUser.displayName || currentUser.email.split('@')[0];
    if (profilePicHeader) profilePicHeader.src = currentUser.profilePicUrl || 'data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" fill="%23b0b0b0"><circle cx="50" cy="50" r="50"/></svg>';

    // --- Helper to get user data ---
    const getUserData = (email) => {
        const user = users.find(u => u.email === email);
        if (!user) {
            return { displayName: 'Unknown User', profilePicUrl: '', email: email };
        }
        return {
            displayName: user.displayName || user.email.split('@')[0],
            profilePicUrl: user.profilePicUrl || '',
            email: user.email
        };
    };
    
    // --- Helper for Profile Pic Placeholders ---
    const getProfilePicHTML = (userData, cssClass) => {
        if (userData.profilePicUrl) {
            return `<img src="${userData.profilePicUrl}" alt="${userData.displayName}" class="${cssClass}">`;
        }
        const initial = (userData.displayName || 'U')[0].toUpperCase();
        return `<div class="${cssClass}-placeholder ${cssClass}">${initial}</div>`;
    };

    // --- Main Render Function ---
    const renderEvent = () => {
        const event = getEvents().find(e => e.id === eventId);
        if (!event) {
            document.body.innerHTML = "<h1>Event not found</h1>";
            return;
        }

        const hostData = getUserData(event.host);

        // 1. Render Hero & Details
        if (event.coverUrl) {
            eventHero.style.backgroundImage = `linear-gradient(rgba(0,0,0,0.6), rgba(0,0,0,0)), url('${event.coverUrl}')`;
        }
        eventHeroTitle.textContent = event.name;
        eventHostName.textContent = hostData.displayName;
        eventDate.textContent = event.date;
        eventTime.textContent = event.time;
        eventLocation.textContent = event.location;
        eventDescription.textContent = event.description || 'No description provided.';

        // 2. Render RSVP Buttons
        const myRsvp = event.rsvps.find(rsvp => rsvp.user === currentUserEmail)?.status;
        rsvpButtonsContainer.innerHTML = `
            <button class="rsvp-button ${myRsvp === 'attend' ? 'active' : ''}" data-status="attend">Attend</button>
            <button class="rsvp-button ${myRsvp === 'maybe' ? 'active' : ''}" data-status="maybe">Maybe</button>
            <button class="rsvp-button ${myRsvp === 'not_attend' ? 'active' : ''}" data-status="not_attend">Not Attend</button>
        `;

        // 3. Render "Who's Coming?" (Guest List)
        attendingList.innerHTML = '';
        const attendingGuests = event.rsvps.filter(r => r.status === 'attend');
        if (attendingGuests.length === 0) {
            attendingList.innerHTML = '<p>No one is attending yet.</p>';
        } else {
            attendingGuests.forEach(rsvp => {
                const guestData = getUserData(rsvp.user);
                attendingList.innerHTML += `
                    <div class="avatar-container">
                        ${getProfilePicHTML(guestData, 'guest-avatar')}
                        <span class="tooltip">${guestData.displayName}</span>
                    </div>
                `;
            });
        }

        // 4. Render Public Comments
        commentList.innerHTML = '';
        if (event.comments.length === 0) {
            commentList.innerHTML = '<p>No comments yet. Be the first!</p>';
        } else {
            event.comments.forEach(comment => {
                const commentUser = getUserData(comment.userEmail);
                commentList.innerHTML += `
                    <div class="comment">
                        ${getProfilePicHTML(commentUser, 'comment-avatar')}
                        <div class="comment-content">
                            <strong>${commentUser.displayName}</strong>
                            <p>${comment.text}</p>
                        </div>
                    </div>
                `;
            });
        }
        
        // 5. Set current user pic for new comment
        commentProfilePic.src = currentUser.profilePicUrl || 'data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" fill="%23b0b0b0"><circle cx="50" cy="50" r="50"/></svg>';

    };

    // --- Add Event Listeners ---

    // 1. RSVP Listeners
    rsvpButtonsContainer.addEventListener('click', (e) => {
        if (e.target.classList.contains('rsvp-button')) {
            const status = e.target.dataset.status;
            const events = getEvents();
            const eventIndex = events.findIndex(e => e.id === eventId);
            const rsvpIndex = events[eventIndex].rsvps.findIndex(r => r.user === currentUserEmail);

            if (rsvpIndex > -1) {
                if (events[eventIndex].rsvps[rsvpIndex].status === status) {
                    events[eventIndex].rsvps.splice(rsvpIndex, 1); // Toggle off
                } else {
                    events[eventIndex].rsvps[rsvpIndex].status = status; // Change status
                }
            } else {
                events[eventIndex].rsvps.push({ user: currentUserEmail, status }); // Add new
            }
            saveEvents(events);
            renderEvent(); // Re-render to show active button and guest list
        }
    });

    // 2. Private Message Listener
    if (messageForm) {
        messageForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const textarea = document.getElementById('messageText');
            const text = textarea.value.trim();
            if (!text) return;

            const events = getEvents();
            const eventIndex = events.findIndex(e => e.id === eventId);
            if (eventIndex > -1) {
                events[eventIndex].messages.push({ user: currentUserEmail, text });
                saveEvents(events);
                textarea.value = '';
                alert('Private message sent to host!');
            }
        });
    }

    // 3. Public Comment Listener
    if (commentForm) {
        commentForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const textarea = document.getElementById('commentText');
            const text = textarea.value.trim();
            if (!text) return;

            const events = getEvents();
            const eventIndex = events.findIndex(e => e.id === eventId);
            if (eventIndex > -1) {
                const newComment = {
                    userEmail: currentUserEmail,
                    text: text
                };
                events[eventIndex].comments.push(newComment);
                saveEvents(events);
                textarea.value = '';
                renderEvent(); // Re-render to show new comment
            }
        });
    }

    // --- Initial Load ---
    renderEvent();
});