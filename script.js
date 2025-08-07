document.addEventListener('DOMContentLoaded', function() {
    // DOM Elements
    const loginForm = document.querySelector('.login-form');
    const registerForm = document.querySelector('.register-form');
    const showRegister = document.getElementById('show-register');
    const showLogin = document.getElementById('show-login');
    const loginBtn = document.getElementById('login-btn');
    const registerBtn = document.getElementById('register-btn');
    const logoutBtn = document.getElementById('logout-btn');
    const mainContent = document.querySelector('.main-content');
    const authForms = document.querySelector('.auth-forms');
    const usernameDisplay = document.getElementById('username-display');
    const tweetContent = document.getElementById('tweet-content');
    const postTweetBtn = document.getElementById('post-tweet');
    const charCount = document.getElementById('char-count');
    const tweetsFeed = document.getElementById('tweets-feed');
    const loginError = document.getElementById('login-error');
    const registerError = document.getElementById('register-error');

    // Current user
    let currentUser = null;

    // Initialize the app
    initApp();

    // Event Listeners
    showRegister.addEventListener('click', function(e) {
        e.preventDefault();
        loginForm.style.display = 'none';
        registerForm.style.display = 'block';
        clearErrors();
    });

    showLogin.addEventListener('click', function(e) {
        e.preventDefault();
        registerForm.style.display = 'none';
        loginForm.style.display = 'block';
        clearErrors();
    });

    loginBtn.addEventListener('click', handleLogin);
    registerBtn.addEventListener('click', handleRegister);
    logoutBtn.addEventListener('click', handleLogout);
    postTweetBtn.addEventListener('click', handlePostTweet);
    tweetContent.addEventListener('input', handleTweetInput);

    // Functions
    function initApp() {
        checkLoginStatus();
        updateCharCount();
    }

    function checkLoginStatus() {
        const user = localStorage.getItem('currentUser');
        if (user) {
            currentUser = user;
            usernameDisplay.textContent = user;
            authForms.style.display = 'none';
            mainContent.style.display = 'block';
            loadTweets();
        } else {
            loginForm.style.display = 'block';
            registerForm.style.display = 'none';
        }
    }

    function handleLogin() {
        const username = document.getElementById('login-username').value.trim();
        const password = document.getElementById('login-password').value.trim();

        if (!username || !password) {
            showError(loginError, 'Please enter both username and password');
            return;
        }

        const users = JSON.parse(localStorage.getItem('users')) || [];
        const user = users.find(u => u.username === username && u.password === password);

        if (user) {
            currentUser = username;
            localStorage.setItem('currentUser', username);
            usernameDisplay.textContent = username;
            authForms.style.display = 'none';
            mainContent.style.display = 'block';
            loadTweets();
            
            // Clear form
            document.getElementById('login-username').value = '';
            document.getElementById('login-password').value = '';
        } else {
            showError(loginError, 'Invalid username or password');
        }
    }

    function handleRegister() {
        const username = document.getElementById('register-username').value.trim();
        const password = document.getElementById('register-password').value.trim();
        const confirmPassword = document.getElementById('register-confirm').value.trim();

        if (!username || !password || !confirmPassword) {
            showError(registerError, 'Please fill all fields');
            return;
        }

        if (password !== confirmPassword) {
            showError(registerError, 'Passwords do not match');
            return;
        }

        if (password.length < 6) {
            showError(registerError, 'Password must be at least 6 characters');
            return;
        }

        const users = JSON.parse(localStorage.getItem('users')) || [];
        const userExists = users.some(u => u.username === username);

        if (userExists) {
            showError(registerError, 'Username already exists');
            return;
        }

        users.push({ username, password });
        localStorage.setItem('users', JSON.stringify(users));

        // Auto login after registration
        currentUser = username;
        localStorage.setItem('currentUser', username);
        usernameDisplay.textContent = username;
        authForms.style.display = 'none';
        mainContent.style.display = 'block';
        loadTweets();
        
        // Clear form
        document.getElementById('register-username').value = '';
        document.getElementById('register-password').value = '';
        document.getElementById('register-confirm').value = '';
    }

    function handleLogout() {
        currentUser = null;
        localStorage.removeItem('currentUser');
        usernameDisplay.textContent = 'Guest';
        mainContent.style.display = 'none';
        authForms.style.display = 'block';
        loginForm.style.display = 'block';
        registerForm.style.display = 'none';
        clearErrors();
    }

    function handlePostTweet() {
        const content = tweetContent.value.trim();
        if (!content) {
            alert('Please enter some text for your tweet');
            return;
        }

        const tweet = {
            id: Date.now(),
            username: currentUser,
            content,
            timestamp: new Date().toISOString(),
            likes: 0,
            likedBy: []
        };

        const tweets = JSON.parse(localStorage.getItem('tweets')) || [];
        tweets.unshift(tweet);
        localStorage.setItem('tweets', JSON.stringify(tweets));

        tweetContent.value = '';
        updateCharCount();
        loadTweets();
    }

    function loadTweets() {
        const tweets = JSON.parse(localStorage.getItem('tweets')) || [];
        tweetsFeed.innerHTML = '';

        if (tweets.length === 0) {
            tweetsFeed.innerHTML = '<div class="empty-feed">No tweets yet. Be the first to tweet!</div>';
            return;
        }

        tweets.forEach(tweet => {
            const tweetElement = document.createElement('div');
            tweetElement.className = 'tweet';
            
            const time = new Date(tweet.timestamp);
            const timeString = time.toLocaleString();

            const isLiked = tweet.likedBy && tweet.likedBy.includes(currentUser);
            const likeIconClass = isLiked ? 'fas fa-heart liked' : 'far fa-heart';
            const deleteDisabled = tweet.username !== currentUser ? 'disabled' : '';

            tweetElement.innerHTML = `
                <div class="tweet-header">
                    <span class="tweet-user">@${tweet.username}</span>
                    <span class="tweet-time">${timeString}</span>
                </div>
                <div class="tweet-content">${tweet.content}</div>
                <div class="tweet-actions">
                    <button class="like-btn" data-id="${tweet.id}">
                        <i class="${likeIconClass}"></i> ${tweet.likes || 0}
                    </button>
                    <button class="delete-btn" data-id="${tweet.id}" ${deleteDisabled}>
                        <i class="fas fa-trash"></i>
                    </button>
                </div>
            `;

            tweetsFeed.appendChild(tweetElement);
        });

        // Add event listeners for like and delete buttons
        document.querySelectorAll('.like-btn').forEach(btn => {
            btn.addEventListener('click', function() {
                const tweetId = parseInt(this.getAttribute('data-id'));
                handleLikeTweet(tweetId);
            });
        });

        document.querySelectorAll('.delete-btn').forEach(btn => {
            btn.addEventListener('click', function() {
                const tweetId = parseInt(this.getAttribute('data-id'));
                handleDeleteTweet(tweetId);
            });
        });
    }

    function handleLikeTweet(tweetId) {
        const tweets = JSON.parse(localStorage.getItem('tweets')) || [];
        const tweetIndex = tweets.findIndex(t => t.id === tweetId);
        
        if (tweetIndex === -1) return;

        const tweet = tweets[tweetIndex];
        
        // Initialize likedBy array if it doesn't exist
        if (!tweet.likedBy) {
            tweet.likedBy = [];
        }
        
        // Initialize likes count if it doesn't exist
        if (tweet.likes === undefined) {
            tweet.likes = 0;
        }

        const userIndex = tweet.likedBy.indexOf(currentUser);
        
        if (userIndex === -1) {
            // Like the tweet
            tweet.likedBy.push(currentUser);
            tweet.likes++;
        } else {
            // Unlike the tweet
            tweet.likedBy.splice(userIndex, 1);
            tweet.likes--;
        }
        
        localStorage.setItem('tweets', JSON.stringify(tweets));
        loadTweets();
    }

    function handleDeleteTweet(tweetId) {
        const tweets = JSON.parse(localStorage.getItem('tweets')) || [];
        const updatedTweets = tweets.filter(t => t.id !== tweetId);
        localStorage.setItem('tweets', JSON.stringify(updatedTweets));
        loadTweets();
    }

    function handleTweetInput() {
        updateCharCount();
    }

    function updateCharCount() {
        const remaining = 280 - tweetContent.value.length;
        charCount.textContent = remaining;
        
        // Update color based on remaining characters
        charCount.className = '';
        if (remaining < 0) {
            charCount.classList.add('error');
            postTweetBtn.disabled = true;
        } else if (remaining < 20) {
            charCount.classList.add('warning');
            postTweetBtn.disabled = false;
        } else {
            postTweetBtn.disabled = false;
        }
    }

    function showError(element, message) {
        element.textContent = message;
        element.style.display = 'block';
    }

    function clearErrors() {
        loginError.textContent = '';
        registerError.textContent = '';
    }
});