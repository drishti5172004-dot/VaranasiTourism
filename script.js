// ================= DOM Elements =================
const navbar = document.getElementById('navbar');
const navToggle = document.querySelector('.nav-toggle');
const navMenu = document.querySelector('.nav-menu');
const navLinks = document.querySelectorAll('.nav-link');
const darkToggle = document.querySelector('.dark-mode-toggle');

const bookingBtns = document.querySelectorAll('.book-btn');
const bookingModal = document.getElementById('bookingModal');
const closeModal = document.querySelector('.close');

// ================= Mobile Navigation =================
if (navToggle && navMenu) {
    navToggle.addEventListener('click', () => {
        navMenu.classList.toggle('active');
        navToggle.classList.toggle('active');
    });
}

navLinks.forEach(link => {
    link.addEventListener('click', () => {
        navMenu.classList.remove('active');
        navToggle.classList.remove('active');
    });
});

// ================= Dark Mode =================
if (darkToggle) {

    darkToggle.addEventListener('click', () => {

        document.body.classList.toggle('dark-mode');

        const icon = darkToggle.querySelector('i');

        if (document.body.classList.contains('dark-mode')) {

            icon.classList.replace('fa-moon', 'fa-sun');
            localStorage.setItem('darkMode', 'enabled');

        } else {

            icon.classList.replace('fa-sun', 'fa-moon');
            localStorage.setItem('darkMode', 'disabled');

        }

    });

}

// ================= Load Dark Mode =================
window.addEventListener('load', () => {

    if (localStorage.getItem('darkMode') === 'enabled') {

        document.body.classList.add('dark-mode');

        if (darkToggle) {
            darkToggle.querySelector('i')
            .classList.replace('fa-moon', 'fa-sun');
        }

    }

});

// ================= Navbar Scroll =================
window.addEventListener('scroll', () => {

    if (!navbar) return;

    if (window.scrollY > 100) {

        navbar.style.background = 'rgba(255,255,255,0.98)';
        navbar.style.boxShadow = '0 5px 30px rgba(0,0,0,0.15)';

    } else {

        navbar.style.background = 'rgba(255,255,255,0.95)';
        navbar.style.boxShadow = '0 2px 20px rgba(0,0,0,0.1)';

    }

});

// ================= Smooth Scroll FIXED =================
document.querySelectorAll('a[href^="#"]').forEach(anchor => {

    anchor.addEventListener('click', function (e) {

        const target = this.getAttribute('href');

        if (target && target !== '#') {

            e.preventDefault();

            const section = document.querySelector(target);

            if (section) {

                section.scrollIntoView({
                    behavior: 'smooth'
                });

            }

        }

    });

});

// ================= Scroll Animation =================
const observer = new IntersectionObserver(entries => {

    entries.forEach(entry => {

        if (entry.isIntersecting) {
            entry.target.classList.add('animate');
        }

    });

});

document.querySelectorAll('.fade-in-up')
.forEach(el => observer.observe(el));

// ================= Booking Modal =================
bookingBtns.forEach(btn => {

    btn.addEventListener('click', () => {

        bookingModal.style.display = 'block';

        document.body.style.overflow = 'hidden';

        setTimeout(() => {
            bookingModal.classList.add('active');
        }, 10);

    });

});

// ================= Close Modal =================
function closeBookingModal() {

    bookingModal.classList.remove('active');

    setTimeout(() => {

        bookingModal.style.display = 'none';
        document.body.style.overflow = 'auto';

    }, 300);

}

if (closeModal) {

    closeModal.addEventListener('click', closeBookingModal);

}

window.addEventListener('click', (e) => {

    if (e.target === bookingModal) {
        closeBookingModal();
    }

});

// ================= Min Date =================
document.addEventListener('DOMContentLoaded', () => {

    const today = new Date().toISOString().split('T')[0];

    const dateInput = document.getElementById('date');

    if (dateInput) {
        dateInput.setAttribute('min', today);
    }

});

// ================= CONTACT FORM =================
const contactForm = document.getElementById('contactForm');

if (contactForm) {

    contactForm.addEventListener('submit', async (e) => {

        e.preventDefault();

        const data = {

            name: document.getElementById('contactName').value,
            email: document.getElementById('contactEmail').value,
            message: document.getElementById('contactMessage').value

        };

        try {

            const res = await fetch('http://localhost:5000/api/contact', {

                method: 'POST',

                headers: {
                    'Content-Type': 'application/json'
                },

                body: JSON.stringify(data)

            });

            await res.json();

            alert("✅ Message sent successfully!");

            contactForm.reset();

        } catch (err) {

            alert("❌ Error sending message");
            console.error(err);

        }

    });

}

// ================= rezopay system =================
async function payNow() {

    try {

        const name =
        document.getElementById('name').value;

        const email =
        document.getElementById('email').value;

        const phone =
        document.getElementById('phone').value;

        const packageName =
        document.getElementById('package').value;

        const date =
        document.getElementById('date').value;

        // Validation
        if (!name || !email || !packageName || !date) {

            alert("Please fill all fields");
            return;

        }

        // Dynamic Amount
        let amount = 0;

        if (packageName === "1-Day Spiritual Tour") {

            amount = 2999;

        }

        else if (
            packageName === "2-Day Heritage Tour"
        ) {

            amount = 4999;

        }

        else if (
            packageName ===
            "3-Day Complete Experience"
        ) {

            amount = 7499;

        }

        // Create Order
        const orderRes = await fetch(
            'http://localhost:5000/api/payment/create-order',
            {

                method: 'POST',

                headers: {
                    'Content-Type': 'application/json'
                },

                body: JSON.stringify({
                    amount
                })

            }
        );

        const orderData = await orderRes.json();

        // Razorpay
        const options = {

            key: "rzp_test_So7PUwjudmJgqf",

            amount: orderData.amount,

            currency: "INR",

            name: "Varanasi Tourism",

            description: "Tour Booking",

            order_id: orderData.id,

            prefill: {

                name,
                email,
                contact: phone

            },

            handler: async function(response) {

                // Save Booking
                await fetch(
                    'http://localhost:5000/api/bookings',
                    {

                        method: 'POST',

                        headers: {
                            'Content-Type': 'application/json'
                        },

                        body: JSON.stringify({

                            name,
                            email,
                            phone,

                            package: packageName,

                            date,

                            paymentId:
                            response.razorpay_payment_id,

                            paymentStatus: "Paid",

                            amount

                        })

                    }
                );

                alert(
                    "✅ Payment Successful & Booking Confirmed"
                );

                // Reset Form
                document
                .getElementById('bookingForm')
                .reset();

                // Close Modal
                closeBookingModal();

            }

        };

        const rzp = new Razorpay(options);

        rzp.open();

    }

    catch(error) {

        console.error(error);

        alert("❌ Payment Failed");

    }

}