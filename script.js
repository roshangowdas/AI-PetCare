document.addEventListener('DOMContentLoaded', () => {
    // --- Utility Functions ---

    /** Closes a modal by removing the 'show' class. */
    const closeModal = (modalElement) => {
        modalElement.classList.remove('show');
    };

    /** Opens a modal by adding the 'show' class. */
    const openModal = (modalElement) => {
        modalElement.classList.add('show');
    };

    // --- User State Management ---
    // Use Local Storage to maintain user data and login state
    let isLoggedIn = localStorage.getItem('isLoggedIn') === 'true';
    let currentUser = JSON.parse(localStorage.getItem('currentUser')) || null;

    // --- 1. Visual Symptom Analysis (Camera/Scanner) ---
    const scannerInterface = document.getElementById('scanner-interface');
    const cameraFeed = document.getElementById('camera-feed');
    let stream; // To store the camera stream for stopping

    /** Initializes and opens the scanner interface. */
    const openScanner = async () => {
        scannerInterface.classList.add('show');
        try {
            // Request camera access
            stream = await navigator.mediaDevices.getUserMedia({
                video: {
                    facingMode: "environment" // Use rear camera on mobile
                }
            });
            cameraFeed.srcObject = stream;
        } catch (err) {
            console.error("Could not access camera: ", err);
            alert("Camera access denied or device unsupported. The Visual Analysis feature requires a camera.");
            closeScanner();
        }
    };

    /** Stops the camera stream and closes the scanner interface. */
    window.closeScanner = () => {
        if (stream) {
            stream.getTracks().forEach(track => track.stop()); // Stop all tracks
        }
        scannerInterface.classList.remove('show');
    };


    // --- 2. Footer Camera Button (Options Modal) ---
    const camera2Button = document.getElementById('camera2-button');
    const cameraOptionsModal = document.getElementById('camera-options-modal');
    const modalCloseButtons = document.querySelectorAll('.modal-content .close-button');

    // Create a hidden file input element for gallery access
    const fileInput = document.createElement('input');
    fileInput.type = 'file';
    fileInput.accept = 'image/*'; // Accept only image files
    fileInput.style.display = 'none';
    document.body.appendChild(fileInput);

    // ***************************************************************
    // MODIFICATION 1: Link the 'Visual Symptom Analysis' feature block 
    // to open the Camera Options Modal instead of navigating to visual.html.
    // ***************************************************************
    const visualFeatureBlock = document.getElementById('visual-symptom-analysis');
    visualFeatureBlock.addEventListener('click', (e) => {
        // Prevent the default link behavior (the <a> tag)
        e.preventDefault(); 
        openModal(cameraOptionsModal);
    });

    // Open the Camera Options Modal via the Footer button
    camera2Button.addEventListener('click', () => {
        openModal(cameraOptionsModal);
    });

    // Handle close button clicks for all modals
    modalCloseButtons.forEach(btn => {
        btn.addEventListener('click', (e) => {
            closeModal(e.target.closest('.modal'));
        });
    });

    // Close modal on outside click
    window.addEventListener('click', (event) => {
        if (event.target.classList.contains('modal')) {
            closeModal(event.target);
        }
    });

    // Handle button actions inside the Camera Options Modal
    document.getElementById('open-camera-btn').addEventListener('click', () => {
        closeModal(cameraOptionsModal);
        openScanner();  // This is the function that opens the camera
    });

    // Select Image from Gallery logic (Triggers the file input click)
    document.getElementById('select-image-btn').addEventListener('click', () => {
        closeModal(cameraOptionsModal);
        fileInput.click(); // Programmatically open the file selector
    });

    // Handle the file selection once the user chooses a file
    fileInput.addEventListener('change', (event) => {
        if (event.target.files.length > 0) {
            const selectedFile = event.target.files[0];
            // Placeholder: Process the file here
            alert(`File selected: ${selectedFile.name}. Ready for analysis!`);
        }
        // Reset the file input to allow selecting the same file again if needed
        fileInput.value = ''; 
    });


    document.getElementById('cancel-action-btn').addEventListener('click', () => {
        closeModal(cameraOptionsModal);
    });


    // --- 3. Profile Section (Login/Signup Logic) ---
    const profileButton = document.getElementById('profile-button');
    const profileModal = document.getElementById('profile-modal');
    const profileDetails = document.getElementById('profile-details');

    // Sample data storage (simulating a database)
    let registeredUsers = JSON.parse(localStorage.getItem('registeredUsers')) || {};

    /** Renders the profile view (logged in details or auth form). */
    const renderProfile = () => {
        if (isLoggedIn && currentUser) {
            // Display User Details
            profileDetails.innerHTML = `
                <h3>Welcome Back, ${currentUser.name.split(' ')[0]}! 🐾</h3>
                <div class="user-info">
                    <p>Name: <span>${currentUser.name}</span></p>
                    <p>Email: <span>${currentUser.email}</span></p>
                    <p>Pet Name: <span>${currentUser.petName}</span></p>
                </div>
                <button id="logout-btn">Log Out</button>
            `;
            document.getElementById('logout-btn').addEventListener('click', handleLogout);

        } else {
            // Display Login/Signup Form
            profileDetails.innerHTML = `
                <h3>Account Access</h3>
                <p>Log in or Sign up to access personalized features.</p>

                <div id="auth-switcher">
                    <button id="show-login-btn" class="active">Log In</button>
                    <button id="show-signup-btn">Sign Up</button>
                </div>

                <form id="login-form">
                    <input type="email" id="login-email" placeholder="Email (your Gmail)" required>
                    <input type="password" id="login-password" placeholder="Password" required>
                    <button type="submit">Log In</button>
                </form>

                <form id="signup-form" style="display: none;">
                    <input type="email" id="signup-email" placeholder="Email (your Gmail)" required>
                    <input type="text" id="signup-name" placeholder="Your Name" required>
                    <input type="text" id="signup-petName" placeholder="Pet's Name" required>
                    <input type="password" id="signup-password" placeholder="Password" required>
                    <button type="submit">Sign Up</button>
                </form>
            `;
            
            // Add listeners for form switching and submission
            document.getElementById('show-login-btn').addEventListener('click', () => switchAuthForm('login'));
            document.getElementById('show-signup-btn').addEventListener('click', () => switchAuthForm('signup'));
            document.getElementById('login-form').addEventListener('submit', handleLogin);
            document.getElementById('signup-form').addEventListener('submit', handleSignup);
        }
    };

    /** Switches between the Login and Signup forms. */
    const switchAuthForm = (mode) => {
        const loginForm = document.getElementById('login-form');
        const signupForm = document.getElementById('signup-form');
        const loginBtn = document.getElementById('show-login-btn');
        const signupBtn = document.getElementById('show-signup-btn');

        if (mode === 'login') {
            loginForm.style.display = 'block';
            signupForm.style.display = 'none';
            loginBtn.classList.add('active');
            signupBtn.classList.remove('active');
        } else {
            loginForm.style.display = 'none';
            signupForm.style.display = 'block';
            loginBtn.classList.remove('active');
            signupBtn.classList.add('active');
        }
    };

    /** Handles the Sign Up process. */
    const handleSignup = (e) => {
        e.preventDefault();
        const email = document.getElementById('signup-email').value;
        const name = document.getElementById('signup-name').value;
        const petName = document.getElementById('signup-petName').value;
        const password = document.getElementById('signup-password').value;

        if (registeredUsers[email]) {
            alert("This email is already registered. Please log in.");
            return;
        }

        // Simulate registration success
        registeredUsers[email] = { name, petName, password }; 
        localStorage.setItem('registeredUsers', JSON.stringify(registeredUsers));

        // Automatically log in the new user
        currentUser = { email, name, petName };
        isLoggedIn = true;
        localStorage.setItem('currentUser', JSON.stringify(currentUser));
        localStorage.setItem('isLoggedIn', 'true');

        alert(`Signup successful! Welcome, ${name}.`);
        closeModal(profileModal);
    };

    /** Handles the Log In process. */
    const handleLogin = (e) => {
        e.preventDefault();
        const email = document.getElementById('login-email').value;
        const password = document.getElementById('login-password').value;
        const user = registeredUsers[email];

        if (user && user.password === password) {
            // Simulate successful login
            currentUser = { email, name: user.name, petName: user.petName };
            isLoggedIn = true;
            localStorage.setItem('currentUser', JSON.stringify(currentUser));
            localStorage.setItem('isLoggedIn', 'true');

            alert(`Welcome back, ${user.name}!`);
            closeModal(profileModal);
        } else {
            alert("Invalid email or password.");
        }
    };

    /** Handles the Log Out process. */
    const handleLogout = () => {
        isLoggedIn = false;
        currentUser = null;
        localStorage.setItem('isLoggedIn', 'false');
        localStorage.removeItem('currentUser');

        alert("You have been logged out.");
        closeModal(profileModal);
    };

    // Open the Profile Modal
    profileButton.addEventListener('click', () => {
        renderProfile(); // Always render before opening to get the correct state
        openModal(profileModal);
    });

    // Ensure the profile state is set on load
    renderProfile();
});