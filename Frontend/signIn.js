document.addEventListener('DOMContentLoaded', function () {
    const signInTabBtn = document.getElementById('signin-tab-btn');
    const signUpTabBtn = document.getElementById('signup-tab-btn');
    const signInForm = document.getElementById('signin-form');
    const signUpForm = document.getElementById('signup-form');
    const switcherLink = document.getElementById('form-switcher-link');
    const googleBtnText = document.getElementById('google-btn-text');
    const githubBtnText = document.getElementById('github-btn-text');

    function showSignIn() {
        signInTabBtn.classList.add('active');
        signUpTabBtn.classList.remove('active');
        signInForm.classList.remove('hidden');
        signUpForm.classList.add('hidden');
        switcherLink.innerHTML = 'Don\'t have an account? <span class="font-semibold">Sign Up</span>';
        googleBtnText.textContent = 'Continue with Google';
        githubBtnText.textContent = 'Continue with GitHub';
    }

    function showSignUp() {
        signUpTabBtn.classList.add('active');
        signInTabBtn.classList.remove('active');
        signUpForm.classList.remove('hidden');
        signInForm.classList.add('hidden');
        switcherLink.innerHTML = 'Already have an account? <span class="font-semibold">Sign In</span>';
        googleBtnText.textContent = 'Sign up with Google';
        githubBtnText.textContent = 'Sign up with GitHub';
    }

    signInTabBtn.addEventListener('click', showSignIn);
    signUpTabBtn.addEventListener('click', showSignUp);

    switcherLink.addEventListener('click', function (e) {
        e.preventDefault();
        if (signInForm.classList.contains('hidden')) {
            showSignIn();
        } else {
            showSignUp();
        }
    });

    // Form submissions
    signInForm.addEventListener('submit', function (e) {
        e.preventDefault();
        // Add your sign-in logic here
        console.log('Sign in submitted');
    });

    signUpForm.addEventListener('submit', function (e) {
        e.preventDefault();
        const password = document.getElementById('password-signup').value;
        const confirmPassword = document.getElementById('confirm-password-signup').value;

        if (password !== confirmPassword) {
            alert('Passwords do not match!');
            return;
        }
        // Add your sign-up logic here
        console.log('Sign up submitted');
    });

    // Social login handlers
    document.querySelector('button:has(svg[viewBox="0 0 24 24"])').addEventListener('click', function () {
        // Add Google OAuth logic here
        console.log('Google login clicked');
    });

    document.querySelector('button:has(svg[fill="currentColor"][viewBox="0 0 24 24"])').addEventListener('click', function () {
        // Add GitHub OAuth logic here
        console.log('GitHub login clicked');
    });

    // Initial state
    showSignIn();
});