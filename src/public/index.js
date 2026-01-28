// Attach click event handler for the buttons
const usernameSubmitBtn = document.getElementById('usernameSubmitBtn')
usernameSubmitBtn.addEventListener('click', handleUserJoin)

let newUser = {}

function handleUserJoin() {
    // Fetch elements
    const usernameInput = document.getElementById('username')
    const usernameValue = usernameInput.value

    // Create Websocket client for user
    // Use encodeURIComponent so spaces/emoji don’t break the URL.
    newUser = new WebSocket(`ws://localhost:5000?name=${encodeURIComponent(usernameValue)}`)


    // Attach on:message event handler to react when the server sends a message
    newUser.addEventListener('message', (event) => {
        console.log(JSON.parse(event.data));
    });

    // Reset elements
    usernameInput.value = ''

    // Update header
    const usernameHeader = document.getElementById('usernameHeading')
    usernameHeader.textContent = 'Welcome, ' + usernameValue
}