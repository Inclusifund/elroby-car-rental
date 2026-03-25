// ===== EL ROBY CAR RENTAL - Main Application =====

(function () {
    'use strict';

    // ===== STATE =====
    let currentLang = 'ar';

    // ===== LANGUAGE TOGGLE =====
    window.toggleLanguage = function () {
        currentLang = currentLang === 'ar' ? 'en' : 'ar';
        document.documentElement.lang = currentLang;
        document.documentElement.dir = currentLang === 'ar' ? 'rtl' : 'ltr';
        document.body.classList.toggle('lang-en', currentLang === 'en');

        // Update lang toggle label
        document.getElementById('langLabel').textContent = currentLang === 'ar' ? 'English' : 'العربية';

        // Update all translatable elements
        document.querySelectorAll('[data-ar][data-en]').forEach(function (el) {
            var text = el.getAttribute('data-' + currentLang);
            if (text) {
                if (el.tagName === 'INPUT' || el.tagName === 'TEXTAREA') {
                    el.placeholder = text;
                } else {
                    el.innerHTML = text;
                }
            }
        });

        // Update placeholder attributes
        document.querySelectorAll('[data-placeholder-ar][data-placeholder-en]').forEach(function (el) {
            el.placeholder = el.getAttribute('data-placeholder-' + currentLang);
        });

        // Update select options
        document.querySelectorAll('select option[data-ar][data-en]').forEach(function (opt) {
            opt.textContent = opt.getAttribute('data-' + currentLang);
        });

        // Update font family
        document.body.style.fontFamily = currentLang === 'ar'
            ? "'Cairo', 'Segoe UI', Tahoma, sans-serif"
            : "'Inter', 'Segoe UI', sans-serif";
    };

    // ===== HEADER SCROLL =====
    var header = document.getElementById('header');
    var lastScroll = 0;

    window.addEventListener('scroll', function () {
        var currentScroll = window.pageYOffset;
        header.classList.toggle('scrolled', currentScroll > 50);
        lastScroll = currentScroll;
    });

    // ===== MOBILE NAV =====
    var menuToggle = document.getElementById('menuToggle');
    var mobileNav = document.getElementById('mobileNav');

    if (menuToggle && mobileNav) {
        menuToggle.addEventListener('click', function () {
            mobileNav.classList.toggle('open');
            document.body.style.overflow = mobileNav.classList.contains('open') ? 'hidden' : '';
        });

        mobileNav.addEventListener('click', function (e) {
            if (e.target === mobileNav || e.target.classList.contains('mobile-nav-link')) {
                mobileNav.classList.remove('open');
                document.body.style.overflow = '';
            }
        });
    }

    // ===== SMOOTH SCROLL =====
    document.querySelectorAll('a[href^="#"]').forEach(function (link) {
        link.addEventListener('click', function (e) {
            var targetId = this.getAttribute('href');
            if (targetId === '#') return;
            var target = document.querySelector(targetId);
            if (target) {
                e.preventDefault();
                var offset = header.offsetHeight + 20;
                var targetPosition = target.getBoundingClientRect().top + window.pageYOffset - offset;
                window.scrollTo({ top: targetPosition, behavior: 'smooth' });
            }
        });
    });

    // ===== FLEET FILTER =====
    var filterBtns = document.querySelectorAll('.filter-btn');
    var carCards = document.querySelectorAll('.car-card');

    filterBtns.forEach(function (btn) {
        btn.addEventListener('click', function () {
            var filter = this.dataset.filter;

            filterBtns.forEach(function (b) { b.classList.remove('active'); });
            this.classList.add('active');

            carCards.forEach(function (card) {
                if (filter === 'all' || card.dataset.category === filter) {
                    card.classList.remove('hidden');
                    card.style.display = '';
                } else {
                    card.classList.add('hidden');
                    card.style.display = 'none';
                }
            });
        });
    });

    // ===== FAQ ACCORDION =====
    document.querySelectorAll('.faq-question').forEach(function (question) {
        question.addEventListener('click', function () {
            var item = this.parentElement;
            var isOpen = item.classList.contains('open');

            // Close all
            document.querySelectorAll('.faq-item').forEach(function (i) {
                i.classList.remove('open');
            });

            // Toggle clicked
            if (!isOpen) {
                item.classList.add('open');
            }
        });
    });

    // ===== BOOKING FORM =====
    var bookingForm = document.getElementById('bookingForm');
    var pickupLocationSelect = bookingForm ? bookingForm.querySelector('[name="pickup_location"]') : null;
    var deliveryGroup = document.getElementById('deliveryAddress');
    var differentReturn = document.getElementById('differentReturn');
    var returnLocationGroup = document.getElementById('returnLocationGroup');

    // Show/hide delivery address
    if (pickupLocationSelect && deliveryGroup) {
        pickupLocationSelect.addEventListener('change', function () {
            deliveryGroup.style.display = this.value === 'delivery' ? '' : 'none';
        });
    }

    // Show/hide return location
    if (differentReturn && returnLocationGroup) {
        differentReturn.addEventListener('change', function () {
            returnLocationGroup.style.display = this.checked ? '' : 'none';
        });
    }

    // Set min dates
    var today = new Date().toISOString().split('T')[0];
    var pickupDate = bookingForm ? bookingForm.querySelector('[name="pickup_date"]') : null;
    var returnDate = bookingForm ? bookingForm.querySelector('[name="return_date"]') : null;

    if (pickupDate) {
        pickupDate.setAttribute('min', today);
        pickupDate.value = today;
    }

    if (returnDate) {
        var tomorrow = new Date();
        tomorrow.setDate(tomorrow.getDate() + 1);
        returnDate.setAttribute('min', tomorrow.toISOString().split('T')[0]);
        returnDate.value = tomorrow.toISOString().split('T')[0];
    }

    // Update return min date when pickup changes
    if (pickupDate && returnDate) {
        pickupDate.addEventListener('change', function () {
            var nextDay = new Date(this.value);
            nextDay.setDate(nextDay.getDate() + 1);
            returnDate.setAttribute('min', nextDay.toISOString().split('T')[0]);
            if (new Date(returnDate.value) <= new Date(this.value)) {
                returnDate.value = nextDay.toISOString().split('T')[0];
            }
        });
    }

    // Form submission
    if (bookingForm) {
        bookingForm.addEventListener('submit', function (e) {
            e.preventDefault();

            var formData = new FormData(bookingForm);
            var data = {};
            formData.forEach(function (value, key) {
                data[key] = value;
            });

            // Calculate rental days
            var start = new Date(data.pickup_date);
            var end = new Date(data.return_date);
            var days = Math.ceil((end - start) / (1000 * 60 * 60 * 24));

            // Location labels
            var locationLabels = {
                'sheikh-zayed': currentLang === 'ar' ? 'الشيخ زايد - مول A بلازا' : 'Sheikh Zayed - Mall A Plaza',
                'haram': currentLang === 'ar' ? 'الهرم - الجيزة' : 'Al Haram - Giza',
                'delivery': currentLang === 'ar' ? 'توصيل لعنوانك' : 'Deliver to your address'
            };

            var carTypeLabels = {
                'any': currentLang === 'ar' ? 'أي نوع' : 'Any Type',
                'economy': currentLang === 'ar' ? 'اقتصادية' : 'Economy',
                'sedan': currentLang === 'ar' ? 'سيدان' : 'Sedan',
                'suv': 'SUV',
                'luxury': currentLang === 'ar' ? 'فاخرة' : 'Luxury',
                'van': currentLang === 'ar' ? 'فان' : 'Van'
            };

            // Build summary
            var summary = '';
            if (currentLang === 'ar') {
                summary += '📍 الاستلام: ' + (locationLabels[data.pickup_location] || '') + '<br>';
                summary += '📅 من: ' + data.pickup_date + ' الساعة ' + data.pickup_time + '<br>';
                summary += '📅 إلى: ' + data.return_date + ' الساعة ' + data.return_time + '<br>';
                summary += '⏱️ المدة: ' + days + ' يوم<br>';
                summary += '🚗 النوع: ' + (carTypeLabels[data.car_type] || '') + '<br>';
                if (data.with_driver) summary += '🧑‍✈️ مع سائق<br>';
                if (data.delivery_address) summary += '🏠 العنوان: ' + data.delivery_address + '<br>';
            } else {
                summary += '📍 Pickup: ' + (locationLabels[data.pickup_location] || '') + '<br>';
                summary += '📅 From: ' + data.pickup_date + ' at ' + data.pickup_time + '<br>';
                summary += '📅 To: ' + data.return_date + ' at ' + data.return_time + '<br>';
                summary += '⏱️ Duration: ' + days + ' day(s)<br>';
                summary += '🚗 Type: ' + (carTypeLabels[data.car_type] || '') + '<br>';
                if (data.with_driver) summary += '🧑‍✈️ With driver<br>';
                if (data.delivery_address) summary += '🏠 Address: ' + data.delivery_address + '<br>';
            }

            document.getElementById('bookingSummary').innerHTML = summary;

            // Build WhatsApp message
            var waMsg = 'أريد حجز سيارة\n';
            waMsg += 'الفرع: ' + (locationLabels[data.pickup_location] || '') + '\n';
            waMsg += 'من: ' + data.pickup_date + ' ' + data.pickup_time + '\n';
            waMsg += 'إلى: ' + data.return_date + ' ' + data.return_time + '\n';
            waMsg += 'المدة: ' + days + ' يوم\n';
            waMsg += 'النوع: ' + (carTypeLabels[data.car_type] || '') + '\n';
            if (data.with_driver) waMsg += 'مع سائق\n';
            if (data.delivery_address) waMsg += 'العنوان: ' + data.delivery_address + '\n';

            var waLink = 'https://wa.me/201000000000?text=' + encodeURIComponent(waMsg);
            document.getElementById('whatsappBookingLink').href = waLink;

            // Show modal
            openModal();
        });
    }

    // ===== MODAL =====
    window.openModal = function () {
        document.getElementById('bookingModal').classList.add('open');
        document.body.style.overflow = 'hidden';
    };

    window.closeModal = function () {
        document.getElementById('bookingModal').classList.remove('open');
        document.body.style.overflow = '';
    };

    // Close modal on backdrop click
    var modal = document.getElementById('bookingModal');
    if (modal) {
        modal.addEventListener('click', function (e) {
            if (e.target === modal) {
                closeModal();
            }
        });
    }

    // Close modal on Escape key
    document.addEventListener('keydown', function (e) {
        if (e.key === 'Escape') {
            closeModal();
            if (mobileNav) {
                mobileNav.classList.remove('open');
                document.body.style.overflow = '';
            }
        }
    });

    // ===== SCROLL ANIMATIONS =====
    var animateElements = document.querySelectorAll(
        '.car-card, .service-card, .tip-card, .pricing-card, .location-card, .review-card, .contact-card'
    );

    animateElements.forEach(function (el) {
        el.classList.add('animate-on-scroll');
    });

    var observer = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
            if (entry.isIntersecting) {
                entry.target.classList.add('visible');
                observer.unobserve(entry.target);
            }
        });
    }, {
        threshold: 0.1,
        rootMargin: '0px 0px -50px 0px'
    });

    animateElements.forEach(function (el) {
        observer.observe(el);
    });

    // ===== ACTIVE NAV HIGHLIGHT =====
    var sections = document.querySelectorAll('section[id]');
    var navLinks = document.querySelectorAll('.nav-link');

    window.addEventListener('scroll', function () {
        var scrollPos = window.pageYOffset + 100;

        sections.forEach(function (section) {
            var top = section.offsetTop;
            var height = section.offsetHeight;
            var id = section.getAttribute('id');

            if (scrollPos >= top && scrollPos < top + height) {
                navLinks.forEach(function (link) {
                    link.classList.remove('active');
                    if (link.getAttribute('href') === '#' + id) {
                        link.classList.add('active');
                    }
                });
            }
        });
    });

    // ===== PRELOAD WHATSAPP NUMBER =====
    // Replace all instances of the placeholder number when real number is known
    window.updateWhatsAppNumber = function (number) {
        document.querySelectorAll('a[href*="wa.me/201000000000"]').forEach(function (link) {
            link.href = link.href.replace('201000000000', number);
        });
    };

    // ===== BOOKING DATE VALIDATION =====
    // Prevent selecting past dates on mobile
    document.querySelectorAll('input[type="date"]').forEach(function (input) {
        input.addEventListener('focus', function () {
            if (!this.min) {
                this.min = today;
            }
        });
    });

})();
