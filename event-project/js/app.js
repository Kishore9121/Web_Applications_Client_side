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
    const saveUsers = (users) => localStorage.setItem('users', JSON.stringify(users));

    // Get current user object
    let currentUser = getUsers().find(u => u.email === currentUserEmail);

    // --- Page Elements ---
    const eventForm = document.getElementById('eventForm');
    const profileForm = document.getElementById('profileForm');
    const myEventList = document.getElementById('myEventList');
    const invitationsList = document.getElementById('invitationsList');
    const noMyEventsMessage = document.getElementById('noMyEventsMessage');
    const noInvitationsMessage = document.getElementById('noInvitationsMessage');
    const sortOptions = document.getElementById('sortOptions');
    
    // Header
    const profileEmailHeader = document.getElementById('profileEmailHeader');
    const profilePicHeader = document.getElementById('profilePicHeader');

    // --- Load User Data ---
    const loadUserData = () => {
        currentUser = getUsers().find(u => u.email === currentUserEmail); // Re-fetch
        profileEmailHeader.textContent = currentUser.displayName || currentUser.email.split('@')[0];
        profilePicHeader.src = currentUser.profilePicUrl || 'data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" fill="%23b0b0b0"><circle cx="50" cy="50" r="50"/></svg>';
    };

    // --- Tab/Page Navigation ---
    const navLinks = document.querySelectorAll('.nav-link');
    const pages = document.querySelectorAll('.page-section');

    const switchPage = (pageId) => {
        pages.forEach(page => {
            page.classList.toggle('active-page', page.id === pageId);
        });
        navLinks.forEach(nav => {
            nav.classList.toggle('active', nav.dataset.page === pageId);});

        if (pageId === 'myEventsPage') {
            loadGuestChecklist();
        }
        if (pageId === 'profilePage') {
            loadProfileForm();
        }
    };
    
    navLinks.forEach(link => {
        link.addEventListener('click', () => switchPage(link.dataset.page));
    });

    // Check for URL query to open specific page
    const urlParams = new URLSearchParams(window.location.search);
    const pageFromUrl = urlParams.get('page');
    if (pageFromUrl) {
        switchPage(pageFromUrl);
    }

    // --- Logout ---
    document.getElementById('logoutButton').addEventListener('click', () => {
        sessionStorage.removeItem('currentUser');
        window.location.href = 'index.html';
    });

    // --- Profile Page Logic ---
    const loadProfileForm = () => {
        document.getElementById('profileEmail').value = currentUser.email;
        document.getElementById('profileDisplayName').value = currentUser.displayName || '';
        document.getElementById('profilePicUrl').value = currentUser.profilePicUrl || '';
    };

    if (profileForm) {
        profileForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const users = getUsers();
            const userIndex = users.findIndex(u => u.email === currentUserEmail);
            
            if (userIndex > -1) {
                users[userIndex].displayName = document.getElementById('profileDisplayName').value;
                users[userIndex].profilePicUrl = document.getElementById('profilePicUrl').value;
                saveUsers(users);
                loadUserData(); // Refresh header
                alert('Profile saved!');
            }
        });
    }

    // --- "My Events" Page Logic ---

    // 1. Load Guest Checklist for "Create Event" Form
    const loadGuestChecklist = () => {
        const checklistContainer = document.getElementById('inviteGuestListCheckbox');
        if (!checklistContainer) return;
        const otherUsers = getUsers().filter(u => u.email !== currentUserEmail);
        
        checklistContainer.innerHTML = '';
        if (otherUsers.length === 0) {
           const otherUsers = getUsers().filter(u => u && u.email && u.email !== currentUserEmail);
            return;
        }

        otherUsers.forEach(user => {
            const displayName = user.displayName || user.email.split('@')[0];
            const checkboxId = `invite-${user.email}`;
            checklistContainer.innerHTML += `
                <label for="${checkboxId}">
                    <input type="checkbox" id="${checkboxId}" value="${user.email}" class="guest-invite-checkbox">
                    ${displayName} (${user.email})
                </label>
            `;
        });
    };

    // 2. Form Handling (Create & Update)
    if (eventForm) {
        eventForm.addEventListener('submit', (e) => {
            e.preventDefault();
            
            const events = getEvents();
            const eventId = document.getElementById('eventId').value;

            // Get invited guests
            const invited = [];
            document.querySelectorAll('.guest-invite-checkbox:checked').forEach(checkbox => {
                invited.push(checkbox.value);
            });

            const eventData = {
                name: document.getElementById('eventName').value,
                description: document.getElementById('eventDescription').value,
                coverUrl: document.getElementById('eventCoverUrl').value,
                date: document.getElementById('eventDate').value,
                time: document.getElementById('eventTime').value,
                location: document.getElementById('eventLocation').value,
                host: currentUserEmail,
                invited: invited,
                rsvps: [],
                messages: [],
                comments: [] // New field for comments
            };

            if (eventId) { // Update (Simpler update, doesn't re-save invites)
                const eventIndex = events.findIndex(e => e.id === eventId);
                if (eventIndex > -1) {
                    const oldEvent = events[eventIndex];
                    events[eventIndex] = {
                        ...oldEvent, // Keep old RSVPs, messages, etc.
                        name: eventData.name,
                        description: eventData.description,
                        coverUrl: eventData.coverUrl,
                        date: eventData.date,
                        time: eventData.time,
                        location: eventData.location,
                    };
                    alert('Event updated!');
                }
            } else { // Create
                events.push({
                    ...eventData,
                    id: Date.now().toString(),
                });
                alert('Event created!');
            }

            saveEvents(events);
            resetForm();
            renderAll();
        });
    }
    
    // 3. Cancel Update
    document.getElementById('cancelUpdateButton').addEventListener('click', resetForm);

    function resetForm() {
        eventForm.reset();
        document.getElementById('eventId').value = '';
        document.getElementById('formTitle').innerHTML = 'Create New Event <i class="fas fa-plus-circle"></i>';
        document.getElementById('formSubmitButton').textContent = 'Create Event';
        document.getElementById('cancelUpdateButton').style.display = 'none';
        
        // Uncheck all boxes
        document.querySelectorAll('.guest-invite-checkbox:checked').forEach(checkbox => {
            checkbox.checked = false;
        });
    }

    // --- Main Render Function ---
    const renderAll = () => {
        const events = getEvents();
        const sortBy = sortOptions.value;

        // Sort events
       // --- THIS IS THE NEW, FIXED CODE ---
        events.sort((a, b) => {
            const dateA = new Date(a.date + 'T' + a.time);
            const dateB = new Date(b.date + 'T' + b.time);

            // Handle invalid dates by pushing them to the bottom
            if (isNaN(dateA)) return 1;
            if (isNaN(dateB)) return -1;

            if (sortBy === 'date_asc') {
                return dateA - dateB;
            } else if (sortBy === 'date_desc') {
                return dateB - dateA;
            } else if (sortBy === 'name_asc') {
                return a.name.localeCompare(b.name);
            }
            return 0;
        });

        // ** THIS IS THE NEW LOGIC **
        const myHostedEvents = events.filter(e => e.host === currentUserEmail);
        const myInvitations = events.filter(e => e.host !== currentUserEmail);

        renderMyEvents(myHostedEvents);
        renderInvitations(myInvitations);
    };

    // --- Render "My Events" (Host Dashboard) ---
    const renderMyEvents = (myEvents) => {
        if (!myEventList) return;
        
        myEventList.innerHTML = '';
        noMyEventsMessage.style.display = myEvents.length === 0 ? 'block' : 'none';

        myEvents.forEach(event => {
            const attending = event.rsvps.filter(r => r.status === 'attend').length;
            const maybe = event.rsvps.filter(r => r.status === 'maybe').length;
            const unreadMessages = event.messages.length; // Simple count

            const coverStyle = event.coverUrl ? `background-image: url('${event.coverUrl}')` : '';

            const eventCard = document.createElement('div');
            eventCard.className = 'event-card';
            eventCard.innerHTML = `
                <div class="event-card-cover" style="${coverStyle}"></div>
                <div class="event-card-content">
                    <h3>${event.name}</h3>
                    <div class="event-details">
                        <p><i class="fas fa-calendar-alt"></i> ${event.date} at ${event.time}</p>
                        <p><i class="fas fa-map-marker-alt"></i> ${event.location}</p>
                    </div>
                </div>
                <div class="rsvp-section">
                    <strong>Stats:</strong> ${attending} Attending, ${maybe} Maybe, ${unreadMessages} Private Messages
                </div>
                <div class="event-actions">
                    <button class="secondary-button update-btn" data-id="${event.id}"><i class="fas fa-edit"></i> Update</button>
                    <button class="danger-button delete-btn" data-id="${event.id}"><i class="fas fa-trash-alt"></i> Delete</button>
                </div>
            `;
            myEventList.appendChild(eventCard);
        });
    };

    // --- Render "Invitations Received" (Guest View) ---
    const renderInvitations = (invitations) => {
        if (!invitationsList) return;

        invitationsList.innerHTML = '';
        noInvitationsMessage.style.display = invitations.length === 0 ? 'block' : 'none';

        invitations.forEach(event => {
            const host = getUsers().find(u => u.email === event.host);
            const hostName = host ? (host.displayName || host.email.split('@')[0]) : 'Unknown Host';
            const coverStyle = event.coverUrl ? `background-image: url('${event.coverUrl}')` : '';

            const eventLink = document.createElement('a');
            eventLink.className = 'event-card event-card-link';
            eventLink.href = `event.html?id=${event.id}`;
            
            eventLink.innerHTML = `
                <div class="event-card-cover" style="${coverStyle}"></div>
                <div class="event-card-content">
                    <h3>${event.name}</h3>
                    <div class="event-details">
                        <p><i class="fas fa-user-tie"></i> Host: ${hostName}</p>
                        <p><i class="fas fa-calendar-alt"></i> ${event.date} at ${event.time}</p>
                    </div>
                </div>
                <div class="card-link-footer rsvp-section">
                    <span>View Details & RSVP</span>
                    <i class="fas fa-arrow-right"></i>
                </div>
            `;
            invitationsList.appendChild(eventLink);
        });
    };

    // --- Event Listeners for "My Events" ---
    if (myEventList) {
        myEventList.addEventListener('click', (e) => {
            const button = e.target.closest('button');
            if (!button) return;
            
            const id = button.dataset.id;
            if (!id) return;

            // Delete
            if (button.classList.contains('delete-btn')) {
                if (confirm('Are you sure you want to delete this event? This is permanent.')) {
                    const newEvents = getEvents().filter(event => event.id !== id);
                    saveEvents(newEvents);
                    renderAll();
                }
            }

            // Update
            if (button.classList.contains('update-btn')) {
                const event = getEvents().find(e => e.id === id);
                if (event) {
                    document.getElementById('formTitle').innerHTML = 'Update Event <i class="fas fa-edit"></i>';
                    document.getElementById('formSubmitButton').textContent = 'Save Changes';
                    document.getElementById('cancelUpdateButton').style.display = 'block';
                    
                    document.getElementById('eventId').value = event.id;
                    document.getElementById('eventName').value = event.name;
                    document.getElementById('eventDescription').value = event.description || '';
                    document.getElementById('eventCoverUrl').value = event.coverUrl || '';
                    document.getElementById('eventDate').value = event.date;
                    document.getElementById('eventTime').value = event.time;
                    document.getElementById('eventLocation').value = event.location;
                    
                    // Hide guest list on update form for simplicity
                    document.getElementById('inviteGuestListCheckbox').style.display = 'none';

                    window.scrollTo(0, 0);
                }
            }
        });
    }
    
    // --- Sort Change ---
    if (sortOptions) {
        sortOptions.addEventListener('change', renderAll);
    }

    // --- Initial Load ---
    loadUserData();
    renderAll();
    loadGuestChecklist(); // Load guests for the form
});