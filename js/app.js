document.addEventListener('DOMContentLoaded', () => {
    // DOM Elements
    const navbar = document.getElementById('navbar');
    const loginBtn = document.getElementById('loginBtn');
    const registerBtn = document.getElementById('registerBtn');
    const authModal = document.getElementById('authModal');
    const closeModal = document.querySelector('.close-modal');
    const modalHeader = document.querySelector('.modal-header h2');

    const loginForm = document.getElementById('loginForm');
    const registerForm = document.getElementById('registerForm');

    // Sticky Navbar
    window.addEventListener('scroll', () => {
        if (window.scrollY > 50) {
            navbar.style.boxShadow = '0 2px 10px rgba(0,0,0,0.1)';
        } else {
            navbar.style.boxShadow = '0 1px 3px rgba(0,0,0,0.05)';
        }
    });

    // Global Toggle for inline onclicks
    window.toggleAuth = (e) => {
        if (e) e.preventDefault();
        if (loginForm.style.display === 'none') {
            showLogin();
        } else {
            showRegister();
        }
    };

    function showLogin() {
        loginForm.style.display = 'block';
        registerForm.style.display = 'none';
        modalHeader.textContent = 'Welcome Back';
    }

    function showRegister() {
        loginForm.style.display = 'none';
        registerForm.style.display = 'block';
        modalHeader.textContent = 'Create Profile';
    }

    // Modal Logic
    const paymentModal = document.getElementById('paymentModal');

    window.openModal = (mode = 'login') => {
        if (mode === 'payment') {
            paymentModal.style.display = 'flex';
        } else {
            authModal.style.display = 'flex';
            if (mode === 'login') showLogin();
            else showRegister();
        }
    }

    function closeModalFunc() {
        if (authModal) authModal.style.display = 'none';
        if (paymentModal) paymentModal.style.display = 'none';
    }

    if (loginBtn) loginBtn.addEventListener('click', () => window.openModal('login'));
    if (registerBtn) registerBtn.addEventListener('click', () => window.openModal('register'));

    // Bind all close buttons
    document.querySelectorAll('.close-modal').forEach(btn => {
        btn.addEventListener('click', closeModalFunc);
    });

    // Close modal on outside click
    window.addEventListener('click', (e) => {
        if (e.target === authModal || e.target === paymentModal) {
            closeModalFunc();
        }
    });

    // Mock Login
    if (loginForm) {
        loginForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            const emailInput = loginForm.querySelector('input[type="text"]');
            const passwordInput = loginForm.querySelector('input[type="password"]');
            const email = emailInput ? emailInput.value : '';
            const password = passwordInput ? passwordInput.value : '';

            const btn = loginForm.querySelector('button');
            const originalText = btn.textContent;
            btn.textContent = 'Processing...';

            try {
                const response = await fetch('http://localhost:5000/login', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ email, password })
                });
                const data = await response.json();

                if (response.ok) {
                    alert(data.message);
                    if (data.role === 'admin') {
                        localStorage.setItem('jpnd_admin_session', 'true');
                        window.location.href = 'admin_dashboard.html';
                    } else {
                        localStorage.setItem('jpnd_user', JSON.stringify(data.user));
                        closeModalFunc();
                        checkSession();
                    }
                } else {
                    alert('Login Failed: ' + data.error);
                }
            } catch (error) {
                console.error('Error:', error);
                alert('Login failed. Please check backend connection.');
            } finally {
                btn.textContent = originalText;
            }
        });
    }

    // Mock Register
    if (registerForm) {
        registerForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            const btn = registerForm.querySelector('button');
            const originalText = btn.textContent;
            btn.textContent = 'Creating Profile...';

            // Gather Data
            const formData = {
                profile_for: registerForm.querySelector('#regProfileFor').value,
                name: registerForm.querySelector('input[name="fullName"]').value,
                email: registerForm.querySelector('input[name="email"]').value,
                password: registerForm.querySelector('input[name="password"]').value,
                mobile: registerForm.querySelector('input[name="mobile"]').value,
                gender: registerForm.querySelector('.form-group:nth-child(6) select').value,
                dob: registerForm.querySelector('input[type="date"]').value,
                father_name: registerForm.querySelector('.form-group:nth-child(8) input').value,
                mother_name: registerForm.querySelector('.form-group:nth-child(9) input').value,
                religion: registerForm.querySelector('.form-group:nth-child(10) select').value,
                caste: registerForm.querySelector('.form-group:nth-child(11) input').value,
                marital_status: registerForm.querySelector('.form-group:nth-child(12) select').value,
                education: registerForm.querySelector('.form-group:nth-child(13) select').value,
                occupation: registerForm.querySelector('.form-group:nth-child(14) input').value,
                location: registerForm.querySelector('.form-group:nth-child(15) input').value,
                membership: registerForm.querySelector('.form-group:nth-child(16) select').value
            };

            try {
                const response = await fetch('http://localhost:5000/register', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify(formData)
                });
                const data = await response.json();

                if (response.ok) {
                    alert(`Registration Successful! Your User ID is: ${data.user_id}\n\nPlease login to continue.`);
                    closeModalFunc();
                    window.location.href = 'index.html';
                } else {
                    alert('Registration Failed: ' + data.error);
                }
            } catch (error) {
                console.error('Error:', error);
                alert('Registration failed. Please check backend connection.');
            } finally {
                btn.textContent = originalText;
            }
        });
    }

    // Session Management
    function checkSession() {
        // User requested NOT to show the username in header, so keeping default buttons.
        // Logic reserved for future requirements.
        /*
        const user = localStorage.getItem('jpnd_user') || localStorage.getItem('varam_user');
        if (user) {
            const userData = JSON.parse(user);
            const authContainer = document.querySelector('.nav-auth');
            if (authContainer) {
                // authContainer.innerHTML = ... (Disabled)
            }
        }
        */
    }

    // Run check on load
    checkSession();

    // Mobile Menu
    const mobileBtn = document.querySelector('.mobile-menu-btn');
    if (mobileBtn) {
        mobileBtn.addEventListener('click', () => {
            const navLinks = document.querySelector('.nav-links');
            if (navLinks.style.display === 'flex') {
                navLinks.style.display = 'none';
            } else {
                navLinks.style.display = 'flex';
                navLinks.style.flexDirection = 'column';
                navLinks.style.position = 'absolute';
                navLinks.style.top = '70px';
                navLinks.style.right = '20px';
                navLinks.style.background = 'white';
                navLinks.style.padding = '1rem';
                navLinks.style.boxShadow = '0 4px 6px rgba(0,0,0,0.1)';
                navLinks.style.borderRadius = '8px';
            }
        });
    }
    // Language Logic
    const translations = {
        'en': {
            'home': 'Home',
            'sample_profiles': 'Sample Profiles',
            'horoscope': 'Horoscope',
            'faq': 'FAQ',
            'testimonials': 'Testimonials',
            'payment': 'Payment',
            'login': 'Login',
            'register': 'Register Free',
            'hero_title': 'Your Forever <span class="cursive-text">Starts Here</span>',
            'hero_subtitle': 'The most trusted platform to find your perfect partner tailored to your preferences, culture, and values.',
            'hero_stats_profiles': 'Profiles',
            'hero_stats_weddings': 'Weddings',
            'widget_title': 'Find your Soulmate',
            'looking_for': "I'm looking for a",
            'age': 'Age',
            'religion': 'Religion',
            'mother_tongue': 'Mother Tongue',
            'btn_begin': "Let's Begin",
            'happy_stories': 'Happy Stories',
            'happy_stories_sub': 'Real couples, real love. Be the next success story.',
            'sample_profiles_title': 'Sample Profiles',
            'sample_profiles_sub': 'Browse through our verified members looking for a life partner.',
            'horoscope_title': 'Horoscope Matching',
            'horoscope_sub': 'Ensure a star-studded union with our premium horoscope matching service.',
            'check_compatibility': 'Check Compatibility',
            'check_compatibility_sub': 'Enter details to get a free compatibility report.',
            'check_now': 'Check Now',
            'faq_title': 'Frequently Asked Questions',
            'how_it_works': 'How It Works',
            'step_register': 'Register',
            'step_connect': 'Connect',
            'step_interact': 'Interact',
            'step_success': 'Success',
            // Login Modal
            'welcome_back': 'Welcome Back',
            'email_mobile': 'Email / Mobile',
            'enter_email_ph': 'Enter email',
            'password': 'Password',
            'enter_pass_ph': 'Enter password',
            'new_here': 'New here?',
            'admin_login': 'Admin Login',
            // Register Modal
            'create_profile': 'Create Profile',
            'profile_for': 'Profile Created For',
            'full_name': 'Full Name',
            'full_name_ph': 'Full Name',
            'email_addr': 'Email Address',
            'create_pass_ph': 'Create Password',
            'mobile_no': 'Mobile Number',
            'mobile_ph': 'Mobile Number',
            'gender': 'Gender',
            'dob': 'Date of Birth',
            'father_name': "Father's Name",
            'father_name_ph': "Father's Name",
            'mother_name': "Mother's Name",
            'mother_name_ph': "Mother's Name",
            'caste': 'Caste',
            'caste_ph': 'Caste',
            'marital_status': 'Marital Status',
            'education': 'Education',
            'occupation': 'Occupation',
            'occupation_ph': 'Occupation',
            'location': 'Location',
            'location_ph': 'City, Country',
            'membership_type': 'Membership Type',
            'create_account_btn': 'Create Account',
            'already_user': 'Already user?',
            // FAQ
            'faq_q1': 'Is registration free?',
            'faq_a1': 'Yes, registration is completely free. You can create a profile and browse matches.',
            'faq_q2': 'How do I contact other members?',
            'faq_a2': 'You can express interest for free. To view contact numbers, you need a premium membership.',
            'faq_q3': 'Is my data safe?',
            'faq_a3': 'Absolutely. We use advanced encryption and strict privacy controls to keep your data safe.',
            'faq_q4': 'Can I edit my profile later?',
            'faq_a4': 'Yes, you can update your profile details and preferences at any time from your dashboard.',
            'faq_q5': 'How does horoscope matching work?',
            'faq_a5': 'Our system uses traditional Vedic astrology principles to check compatibility based on birth details.',
            'faq_q6': 'What payment methods are accepted?',
            'faq_a6': 'We accept all major credit/debit cards, Net Banking, and UPI payments.'
        },
        'ta': {
            'home': 'முகப்பு',
            'sample_profiles': 'மாதிரி சுயவிவரங்கள்',
            'horoscope': 'ஜாதகம்',
            'faq': 'கேள்விகள்',
            'testimonials': 'சான்றுகள்',
            'payment': 'கட்டணம்',
            'login': 'உள்நுழைய',
            'register': 'இலவச பதிவு',
            'hero_title': 'உங்கள் வாழ்க்கை <span class="cursive-text">இங்கே தொடங்குகிறது</span>',
            'hero_subtitle': 'உங்கள் விருப்பங்கள், கலாச்சாரம் மற்றும் மதிப்புகளுக்கு ஏற்ப உங்கள் சரியான துணையைத் தேட மிகவும் நம்பிக்கையான தளம்.',
            'hero_stats_profiles': 'சுயவிவரங்கள்',
            'hero_stats_weddings': 'திருமணங்கள்',
            'widget_title': 'உங்கள் துணையை தேடுங்கள்',
            'looking_for': 'நான் தேடுவது',
            'age': 'வயது',
            'religion': 'மதம்',
            'mother_tongue': 'தாய்மொழி',
            'btn_begin': 'தொடங்கலாம்',
            'happy_stories': 'மகிழ்ச்சியான கதைகள்',
            'happy_stories_sub': 'உண்மையான ஜோடிகள், உண்மையான அன்பு. அடுத்த வெற்றிக் கதையாக இருங்கள்.',
            'sample_profiles_title': 'மாதிரி சுயவிவரங்கள்',
            'sample_profiles_sub': 'வாழ்க்கைத் துணையைத் தேடும் எங்கள் சரிபார்க்கப்பட்ட உறுப்பினர்களை உலாவுக.',
            'horoscope_title': 'ஜாதகப் பொருத்தம்',
            'horoscope_sub': 'எங்கள் பிரீமியம் ஜாதகப் பொருத்தம் சேவையுடன் நட்சத்திரங்களின் சேர்க்கையை உறுதிசெய்யவும்.',
            'check_compatibility': 'பொருத்தம் பார்க்க',
            'check_compatibility_sub': 'இலவச பொருத்தம் அறிக்கை பெற விவரங்களை உள்ளிடவும்.',
            'check_now': 'இப்போது சரிபார்க்கவும்',
            'faq_title': 'அடிக்கடி கேட்கப்படும் கேள்விகள்',
            'how_it_works': 'எப்படி இது செயல்படுகிறது',
            'step_register': 'பதிவு',
            'step_connect': 'இணைக்க',
            'step_interact': 'பேச',
            'step_success': 'வெற்றி',
            // Login Modal
            'welcome_back': 'மீண்டும் வருக',
            'email_mobile': 'மின்னஞ்சல் / அலைபேசி',
            'enter_email_ph': 'மின்னஞ்சலை உள்ளிடவும்',
            'password': 'கடவுச்சொல்',
            'enter_pass_ph': 'கடவுச்சொல்லை உள்ளிடவும்',
            'new_here': 'புதியவரா?',
            'admin_login': 'நிர்வாகி உள்நுழைவு',
            // Register Modal
            'create_profile': 'சுயவிவரத்தை உருவாக்கவும்',
            'profile_for': 'யாருக்காக உருவாக்கப்படுகிறது',
            'full_name': 'முழு பெயர்',
            'full_name_ph': 'முழு பெயர்',
            'email_addr': 'மின்னஞ்சல் முகவரி',
            'create_pass_ph': 'கடவுச்சொல்லை உருவாக்கவும்',
            'mobile_no': 'அலைபேசி எண்',
            'mobile_ph': 'அலைபேசி எண்',
            'gender': 'பாலினம்',
            'dob': 'பிறந்த தேதி',
            'father_name': 'தந்தையின் பெயர்',
            'father_name_ph': 'தந்தையின் பெயர்',
            'mother_name': 'தாயின் பெயர்',
            'mother_name_ph': 'தாயின் பெயர்',
            'caste': 'ஜாதி',
            'caste_ph': 'ஜாதி',
            'marital_status': 'திருமண நிலை',
            'education': 'கல்வி',
            'occupation': 'தொழில்',
            'occupation_ph': 'தொழில்',
            'location': 'இடம்',
            'location_ph': 'நகரம், நாடு',
            'membership_type': 'உறுப்பினர் வகை',
            'create_account_btn': 'கணக்கை உருவாக்கவும்',
            'already_user': 'ஏற்கனவே உறுப்பினரா?',
            // FAQ
            'faq_q1': 'பதிவு இலவசமா?',
            'faq_a1': 'ஆம், பதிவு முற்றிலும் இலவசம். நீங்கள் சுயவிவரத்தை உருவாக்கி பொருத்தங்களை தேடலாம்.',
            'faq_q2': 'மற்ற உறுப்பினர்களை எவ்வாறு தொடர்பு கொள்வது?',
            'faq_a2': 'நீங்கள் இலவசமாக விருப்பத்தை தெரிவிக்கலாம். தொடர்பு எண்களைப் பார்க்க, உங்களுக்கு பிரீமியம் உறுப்பினர் தேவை.',
            'faq_q3': 'என் தரவு பாதுகாப்பானதா?',
            'faq_a3': 'நிச்சயமாக. உங்கள் தரவைப் பாதுகாப்பாக வைத்திருக்க நாங்கள் மேம்பட்ட குறியாக்கம் மற்றும் கடுமையான தனியுரிமை கட்டுப்பாடுகளைப் பயன்படுத்துகிறோம்.',
            'faq_q4': 'எனது சுயவிவரத்தை பின்னர் திருத்த முடியுமா?',
            'faq_a4': 'ஆம், உங்கள் சுயவிவர விவரங்கள் மற்றும் விருப்பங்களை எந்த நேரத்திலும் உங்கள் டாஷ்போர்டிலிருந்து புதுப்பிக்கலாம்.',
            'faq_q5': 'ஜாதகப் பொருத்தம் எப்படி வேலை செய்கிறது?',
            'faq_a5': 'பிறப்பு விவரங்களின் அடிப்படையில் பொருத்தத்தை சரிபார்க்க எங்கள் அமைப்பு பாரம்பரிய வேத ஜோதிட கொள்கைகளைப் பயன்படுத்துகிறது.',
            'faq_q6': 'எந்த கட்டண முறைகள் ஏற்றுக்கொள்ளப்படுகின்றன?',
            'faq_a6': 'நாங்கள் அனைத்து முக்கிய கிரெடிட்/டெபிட் கார்டுகள், நெட் பேங்கிங் மற்றும் UPI கட்டணங்களையும் ஏற்றுக்கொள்கிறோம்.'
        }
    };

    window.changeLanguage = () => {
        const lang = document.getElementById('langSelect').value;
        const t = translations[lang];

        // Nav
        document.querySelector('.nav-links li:nth-child(1) a').textContent = t.home;
        document.querySelector('.nav-links li:nth-child(2) a').textContent = t.sample_profiles;
        document.querySelector('.nav-links li:nth-child(3) a').textContent = t.horoscope;
        document.querySelector('.nav-links li:nth-child(4) a').textContent = t.faq;
        document.querySelector('.nav-links li:nth-child(5) a').textContent = t.testimonials;
        document.querySelector('.nav-links li:nth-child(6) a').textContent = t.payment;
        document.getElementById('loginBtn').textContent = t.login;
        document.getElementById('registerBtn').textContent = t.register;

        // Hero
        document.querySelector('.hero-text h1').innerHTML = t.hero_title;
        document.querySelector('.hero-text p').textContent = t.hero_subtitle;
        document.querySelectorAll('.stat-label')[0].textContent = t.hero_stats_profiles;
        document.querySelectorAll('.stat-label')[1].textContent = t.hero_stats_weddings;

        // Widget
        document.querySelector('.widget-header h3').textContent = t.widget_title;
        document.querySelector('.widget-form .form-group:nth-child(1) label').textContent = t.looking_for;
        document.querySelector('.widget-form .form-group:nth-child(2) label').textContent = t.age;
        document.querySelector('.widget-form .form-group:nth-child(3) label').textContent = t.religion;
        document.querySelector('.widget-form .form-group:nth-child(4) label').textContent = t.mother_tongue;
        document.querySelector('.widget-form button').textContent = t.btn_begin;

        // Sections
        document.querySelector('#success-stories h2').textContent = t.happy_stories;
        document.querySelector('#success-stories p').textContent = t.happy_stories_sub;

        document.querySelector('#sample-profiles h2').textContent = t.sample_profiles_title;
        document.querySelector('#sample-profiles .section-header p').textContent = t.sample_profiles_sub;

        document.querySelector('#horoscope h2').textContent = t.horoscope_title;
        document.querySelector('#horoscope .section-header p').textContent = t.horoscope_sub;
        document.querySelector('#horoscope h3').textContent = t.check_compatibility;
        document.querySelector('#horoscope div p').textContent = t.check_compatibility_sub;
        document.querySelector('#horoscope button').textContent = t.check_now;

        document.querySelector('#faq h2').textContent = t.faq_title;

        document.querySelector('.bg-light h2').textContent = t.how_it_works;
        document.querySelectorAll('.step-item h3')[0].textContent = t.step_register;
        document.querySelectorAll('.step-item h3')[1].textContent = t.step_connect;
        document.querySelectorAll('.step-item h3')[2].textContent = t.step_interact;
        document.querySelectorAll('.step-item h3')[3].textContent = t.step_success;

        // Login Modal
        document.getElementById('loginForm').querySelector('.form-group:nth-child(1) label').textContent = t.email_mobile;
        document.getElementById('loginForm').querySelector('.form-group:nth-child(1) input').placeholder = t.enter_email_ph;
        document.getElementById('loginForm').querySelector('.form-group:nth-child(2) label').textContent = t.password;
        document.getElementById('loginForm').querySelector('.form-group:nth-child(2) input').placeholder = t.enter_pass_ph;
        document.getElementById('loginForm').querySelector('button').textContent = t.login;
        document.getElementById('loginForm').querySelector('div p').childNodes[0].nodeValue = t.new_here + ' ';
        document.getElementById('loginForm').querySelector('div p a').textContent = t.register;
        document.getElementById('loginForm').querySelector('div a').textContent = t.admin_login;

        // Register Modal
        if (document.querySelector('.modal-header h2').textContent === 'Create Profile' || document.querySelector('.modal-header h2').textContent === 'சுயவிவரத்தை உருவாக்கவும்') {
            document.querySelector('.modal-header h2').textContent = t.create_profile;
        }

        const rf = document.getElementById('registerForm');
        rf.querySelector('.form-group:nth-child(1) label').textContent = t.profile_for;
        rf.querySelector('.form-group:nth-child(2) label').textContent = t.full_name;
        rf.querySelector('.form-group:nth-child(2) input').placeholder = t.full_name_ph;
        rf.querySelector('.form-group:nth-child(3) label').textContent = t.email_addr;
        rf.querySelector('.form-group:nth-child(3) input').placeholder = t.enter_email_ph; // Reusing email ph
        rf.querySelector('.form-group:nth-child(4) label').textContent = t.password; // Reusing password label
        rf.querySelector('.form-group:nth-child(4) input').placeholder = t.create_pass_ph;
        rf.querySelector('.form-group:nth-child(5) label').textContent = t.mobile_no;
        rf.querySelector('.form-group:nth-child(5) input').placeholder = t.mobile_ph;
        rf.querySelector('.form-group:nth-child(6) label').textContent = t.gender;
        rf.querySelector('.form-group:nth-child(7) label').textContent = t.dob;
        rf.querySelector('.form-group:nth-child(8) label').textContent = t.father_name;
        rf.querySelector('.form-group:nth-child(8) input').placeholder = t.father_name_ph;
        rf.querySelector('.form-group:nth-child(9) label').textContent = t.mother_name;
        rf.querySelector('.form-group:nth-child(9) input').placeholder = t.mother_name_ph;
        rf.querySelector('.form-group:nth-child(10) label').textContent = t.religion; // Reusing religion label
        rf.querySelector('.form-group:nth-child(11) label').textContent = t.caste;
        rf.querySelector('.form-group:nth-child(11) input').placeholder = t.caste_ph;
        rf.querySelector('.form-group:nth-child(12) label').textContent = t.marital_status;
        rf.querySelector('.form-group:nth-child(13) label').textContent = t.education;
        rf.querySelector('.form-group:nth-child(14) label').textContent = t.occupation;
        rf.querySelector('.form-group:nth-child(14) input').placeholder = t.occupation_ph;
        rf.querySelector('.form-group:nth-child(15) label').textContent = t.location;
        rf.querySelector('.form-group:nth-child(15) input').placeholder = t.location_ph;
        rf.querySelector('.form-group:nth-child(16) label').textContent = t.membership_type;
        rf.querySelector('button').textContent = t.create_account_btn;
        rf.querySelector('p').childNodes[0].nodeValue = t.already_user + ' ';
        rf.querySelector('p a').textContent = t.login;

        // Register Modal Dropdowns
        if (lang === 'ta') {
            const opts1 = rf.querySelector('#regProfileFor').options;
            opts1[0].text = 'சுய'; opts1[1].text = 'மகன்'; opts1[2].text = 'மகள்';
            opts1[3].text = 'சகோதரன்'; opts1[4].text = 'சகோதரி'; opts1[5].text = 'நண்பர்'; opts1[6].text = 'உறவினர்';

            const opts2 = rf.querySelector('.form-group:nth-child(6) select').options;
            opts2[0].text = 'ஆண்'; opts2[1].text = 'பெண்';

            const opts3 = rf.querySelector('.form-group:nth-child(10) select').options;
            opts3[0].text = 'இந்து'; opts3[1].text = 'கிறிஸ்துவர்'; opts3[2].text = 'முஸ்லிம்';
            opts3[3].text = 'சீக்கியர்'; opts3[4].text = 'மற்றவை';

            const opts4 = rf.querySelector('.form-group:nth-child(12) select').options;
            opts4[0].text = 'திருமணமாகாதவர்'; opts4[1].text = 'விவாகரத்து பெற்றவர்'; opts4[2].text = 'விதவை';

            const opts5 = rf.querySelector('.form-group:nth-child(13) select').options;
            opts5[0].text = 'பி.டெக் / பி.இ'; opts5[1].text = 'எம்.டெக் / எம்.இ'; opts5[2].text = 'டிகிரி';
            opts5[3].text = 'எம்.பி.ஏ'; opts5[4].text = 'பிஎச்.டி'; opts5[5].text = 'உயர்நிலை பள்ளி';

            const opts6 = rf.querySelector('.form-group:nth-child(16) select').options;
            opts6[0].text = 'இலவசம்'; opts6[1].text = 'வெள்ளி'; opts6[2].text = 'தங்கம்'; opts6[3].text = 'பிளாட்டினம்';

        } else {
            const opts1 = rf.querySelector('#regProfileFor').options;
            opts1[0].text = 'Self'; opts1[1].text = 'Son'; opts1[2].text = 'Daughter';
            opts1[3].text = 'Brother'; opts1[4].text = 'Sister'; opts1[5].text = 'Friend'; opts1[6].text = 'Relative';

            const opts2 = rf.querySelector('.form-group:nth-child(6) select').options;
            opts2[0].text = 'Male'; opts2[1].text = 'Female';

            const opts3 = rf.querySelector('.form-group:nth-child(10) select').options;
            opts3[0].text = 'Hindu'; opts3[1].text = 'Christian'; opts3[2].text = 'Muslim';
            opts3[3].text = 'Sikh'; opts3[4].text = 'Other';

            const opts4 = rf.querySelector('.form-group:nth-child(12) select').options;
            opts4[0].text = 'Never Married'; opts4[1].text = 'Divorced'; opts4[2].text = 'Widowed';

            const opts5 = rf.querySelector('.form-group:nth-child(13) select').options;
            opts5[0].text = 'B.Tech / B.E'; opts5[1].text = 'M.Tech / M.E'; opts5[2].text = 'Degree';
            opts5[3].text = 'MBA'; opts5[4].text = 'PhD'; opts5[5].text = 'High School';

            const opts6 = rf.querySelector('.form-group:nth-child(16) select').options;
            opts6[0].text = 'Free'; opts6[1].text = 'Silver'; opts6[2].text = 'Gold'; opts6[3].text = 'Platinum';
        }


        // FAQ
        document.querySelectorAll('.faq-item h4')[0].textContent = t.faq_q1;
        document.querySelectorAll('.faq-item p')[0].textContent = t.faq_a1;
        document.querySelectorAll('.faq-item h4')[1].textContent = t.faq_q2;
        document.querySelectorAll('.faq-item p')[1].textContent = t.faq_a2;
        document.querySelectorAll('.faq-item h4')[2].textContent = t.faq_q3;
        document.querySelectorAll('.faq-item p')[2].textContent = t.faq_a3;
        document.querySelectorAll('.faq-item h4')[3].textContent = t.faq_q4;
        document.querySelectorAll('.faq-item p')[3].textContent = t.faq_a4;
        document.querySelectorAll('.faq-item h4')[4].textContent = t.faq_q5;
        document.querySelectorAll('.faq-item p')[4].textContent = t.faq_a5;
        document.querySelectorAll('.faq-item h4')[5].textContent = t.faq_q6;
        document.querySelectorAll('.faq-item p')[5].textContent = t.faq_a6;

    };
});
