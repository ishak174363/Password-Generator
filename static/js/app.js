// API Configuration
const API_URL = 'http://localhost:8000/api/password/generate/';

// DOM Elements
const lengthSlider = document.getElementById('lengthSlider');
const lengthValue = document.getElementById('lengthValue');
const useUpper = document.getElementById('useUpper');
const useLower = document.getElementById('useLower');
const useDigits = document.getElementById('useDigits');
const useSymbols = document.getElementById('useSymbols');
const generateBtn = document.getElementById('generateBtn');
const generateIcon = document.getElementById('generateIcon');
const passwordDisplay = document.getElementById('passwordDisplay');
const copyBtn = document.getElementById('copyBtn');
const strengthIndicator = document.getElementById('strengthIndicator');
const strengthBar = document.getElementById('strengthBar');
const strengthText = document.getElementById('strengthText');
const toast = document.getElementById('toast');

// Update length value display
lengthSlider.addEventListener('input', (e) => {
    lengthValue.textContent = e.target.value;
});

// Generate Password
generateBtn.addEventListener('click', async () => {
    // Validate at least one option is selected
    if (!useUpper.checked && !useLower.checked && !useDigits.checked && !useSymbols.checked) {
        showToast('Please select at least one character type!', true);
        return;
    }

    // Show loading state
    generateBtn.disabled = true;
    generateIcon.classList.add('animate-spin');

    try {
        const response = await fetch(API_URL, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                length: parseInt(lengthSlider.value),
                use_upper: useUpper.checked,
                use_lower: useLower.checked,
                use_digits: useDigits.checked,
                use_symbols: useSymbols.checked,
            }),
        });

        const data = await response.json();

        if (response.ok) {
            // Display password
            passwordDisplay.innerHTML = `<span class="text-white">${data.password}</span>`;
            copyBtn.disabled = false;

            // Calculate and show strength
            const strength = calculateStrength(data.password, data.settings);
            updateStrengthIndicator(strength);
        } else {
            showToast(data.error || 'Failed to generate password', true);
        }
    } catch (error) {
        showToast('Error connecting to server. Make sure the Django server is running.', true);
        console.error('Error:', error);
    } finally {
        generateBtn.disabled = false;
        generateIcon.classList.remove('animate-spin');
    }
});

// Copy to Clipboard
copyBtn.addEventListener('click', async () => {
    const password = passwordDisplay.textContent;

    try {
        await navigator.clipboard.writeText(password);

        // Visual feedback
        copyBtn.classList.add('bg-green-500');
        copyBtn.innerHTML = `
            <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <polyline points="20 6 9 17 4 12" stroke-width="2"></polyline>
            </svg>
            Copied!
        `;

        showToast('Password copied to clipboard!');

        // Reset button after 2 seconds
        setTimeout(() => {
            copyBtn.classList.remove('bg-green-500');
            copyBtn.innerHTML = `
                <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <rect x="9" y="9" width="13" height="13" rx="2" ry="2" stroke-width="2"></rect>
                    <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" stroke-width="2"></path>
                </svg>
                Copy
            `;
        }, 2000);
    } catch (error) {
        showToast('Failed to copy password', true);
    }
});

// Calculate Password Strength
function calculateStrength(password, settings) {
    let score = 0;

    // Length score
    if (password.length >= 16) score += 3;
    else if (password.length >= 12) score += 2;
    else if (password.length >= 8) score += 1;

    // Variety score
    let variety = 0;
    if (settings.use_upper) variety++;
    if (settings.use_lower) variety++;
    if (settings.use_digits) variety++;
    if (settings.use_symbols) variety++;

    score += variety;

    // Determine strength level
    if (score <= 3) return 'weak';
    if (score <= 5) return 'medium';
    return 'strong';
}

// Update Strength Indicator
function updateStrengthIndicator(strength) {
    strengthIndicator.classList.remove('hidden');

    // Remove all strength classes
    strengthBar.className = 'h-full transition-all duration-500 rounded-full';
    strengthText.className = 'text-sm font-semibold uppercase tracking-wide';

    if (strength === 'weak') {
        strengthBar.classList.add('bg-gradient-to-r', 'from-red-500', 'to-pink-500');
        strengthBar.style.width = '33%';
        strengthText.classList.add('text-red-400');
        strengthText.textContent = 'Weak';
    } else if (strength === 'medium') {
        strengthBar.classList.add('bg-gradient-to-r', 'from-yellow-500', 'to-orange-500');
        strengthBar.style.width = '66%';
        strengthText.classList.add('text-yellow-400');
        strengthText.textContent = 'Medium';
    } else {
        strengthBar.classList.add('bg-gradient-to-r', 'from-green-500', 'to-emerald-500');
        strengthBar.style.width = '100%';
        strengthText.classList.add('text-green-400');
        strengthText.textContent = 'Strong';
    }
}

// Show Toast Notification
function showToast(message, isError = false) {
    toast.textContent = message;
    if (isError) {
        toast.classList.add('bg-red-500');
    } else {
        toast.classList.remove('bg-red-500');
    }

    toast.style.transform = 'translateX(-50%) translateY(0)';

    setTimeout(() => {
        toast.style.transform = 'translateX(-50%) translateY(8rem)';
    }, 3000);
}

// Auto-generate on page load
window.addEventListener('load', () => {
    generateBtn.click();
});

// Tip Details Data
const tipData = {
    unique: {
        icon: '🔒',
        title: 'Use Unique Passwords',
        description: 'Never reuse passwords across different accounts',
        details: [
            '• Reusing passwords puts multiple accounts at risk',
            '• If one service is compromised, all your accounts become vulnerable',
            '• Use a unique password for each important account',
            '• For less critical sites, you can reuse less sensitive passwords',
            '• A password manager makes managing unique passwords easier'
        ]
    },
    length: {
        icon: '📏',
        title: 'Length Matters',
        description: 'Longer passwords are exponentially harder to crack',
        details: [
            '• Every additional character increases complexity exponentially',
            '• A 16-character password is ~281 trillion times harder to crack than an 8-character one',
            '• Aim for at least 12 characters for regular accounts',
            '• Use 16+ characters for critical accounts (email, banking)',
            '• Length is more important than complexity alone'
        ]
    },
    updates: {
        icon: '🔄',
        title: 'Regular Updates',
        description: 'Change passwords periodically, especially for sensitive accounts',
        details: [
            '• Change passwords for sensitive accounts every 3-6 months',
            '• Update immediately if you suspect a compromise',
            '• Prioritize updating passwords for email and banking accounts',
            '• Less critical accounts can be updated less frequently',
            '• Keep a record of when you last updated each password'
        ]
    },
    manager: {
        icon: '💾',
        title: 'Use a Password Manager',
        description: 'Store passwords securely with a trusted password manager',
        details: [
            '• Popular options: Bitwarden, 1Password, LastPass, KeePass',
            '• Encrypts all your passwords with a master password',
            '• Allows you to use truly unique, random passwords everywhere',
            '• Syncs across devices for convenient access',
            '• Never shares passwords with anyone, including the service provider'
        ]
    }
};

// Modal Elements
const tipModal = document.getElementById('tipModal');
const closeModal = document.getElementById('closeModal');
const tipIcon = document.getElementById('tipIcon');
const tipTitle = document.getElementById('tipTitle');
const tipDescription = document.getElementById('tipDescription');
const tipDetails = document.getElementById('tipDetails');

// Tip Card Event Listeners
document.querySelectorAll('.tip-card').forEach(card => {
    card.addEventListener('click', () => {
        const tipType = card.getAttribute('data-tip');
        const tip = tipData[tipType];
        
        tipIcon.textContent = tip.icon;
        tipTitle.textContent = tip.title;
        tipDescription.textContent = tip.description;
        tipDetails.innerHTML = tip.details.map(detail => `<p>${detail}</p>`).join('');
        
        tipModal.classList.remove('hidden');
    });
});

// Close Modal
closeModal.addEventListener('click', () => {
    tipModal.classList.add('hidden');
});

tipModal.addEventListener('click', (e) => {
    if (e.target === tipModal) {
        tipModal.classList.add('hidden');
    }
});

// Close modal with Escape key
document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && !tipModal.classList.contains('hidden')) {
        tipModal.classList.add('hidden');
    }
});
