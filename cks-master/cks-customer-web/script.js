// Intersection Observer for scroll animations
const observerOptions = {
    threshold: 0.1,
    rootMargin: "0px 0px -50px 0px",
};

const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
        if (entry.isIntersecting) {
            const section = entry.target;

            // Remove any existing animation classes
            section.classList.remove(
                "slide-from-left",
                "slide-from-right",
                "slide-from-top"
            );

            // Determine animation direction based on section index
            const sections = document.querySelectorAll(".animated-section");
            const index = Array.from(sections).indexOf(section);

            // Alternate animation directions
            if (index % 3 === 0) {
                section.classList.add("slide-from-left");
            } else if (index % 3 === 1) {
                section.classList.add("slide-from-right");
            } else {
                section.classList.add("slide-from-top");
            }

            // Add visible class with delay for staggered animation
            setTimeout(() => {
                section.classList.add("visible");

                // Animate children elements if they exist
                const children = section.querySelectorAll(
                    ".section-header h2, .section-header p, .service, .service-card, .testimonial, .gallery-item, .social-btn, .social-cta p, .footer-column ul li, .about-text, .about-image, .comparison-container, .collage-grid, .gallery-nav"
                );

                children.forEach((child, childIndex) => {
                    setTimeout(() => {
                        child.style.opacity = "1";
                        child.style.transform = "translate(0, 0)";
                    }, childIndex * 100);
                });
            }, 300);

            // Unobserve after animation
            observer.unobserve(section);
        }
    });
}, observerOptions);

// Observe all animated sections
document.querySelectorAll(".animated-section").forEach((section) => {
    observer.observe(section);
});

// Animate elements in the footer when in view
const footerObserver = new IntersectionObserver(
    (entries) => {
        entries.forEach((entry) => {
            if (entry.isIntersecting) {
                const footerColumns = entry.target.querySelectorAll(
                    ".footer-column ul li"
                );
                footerColumns.forEach((li, index) => {
                    setTimeout(() => {
                        li.style.opacity = "1";
                        li.style.transform = "translateX(0)";
                    }, index * 100);
                });
            }
        });
    },
    { threshold: 0.2 }
);

// Observe the footer
const footer = document.querySelector("footer");
if (footer) {
    footerObserver.observe(footer);
}

// Mobile menu toggle
document.querySelector(".mobile-menu-btn").addEventListener("click", function () {
    document.getElementById("main-nav").classList.toggle("active");
    this.innerHTML = this.innerHTML.includes("bars")
        ? '<i class="fas fa-times"></i>'
        : '<i class="fas fa-bars"></i>';
});

// Smooth scrolling for anchor links
document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
    anchor.addEventListener("click", function (e) {
        e.preventDefault();

        const targetId = this.getAttribute("href");
        if (targetId === "#") return;

        const targetElement = document.querySelector(targetId);
        if (targetElement) {
            // Close mobile menu if open
            document.getElementById("main-nav").classList.remove("active");
            document.querySelector(".mobile-menu-btn").innerHTML =
                '<i class="fas fa-bars"></i>';

            window.scrollTo({
                top: targetElement.offsetTop - 80,
                behavior: "smooth",
            });
        }
    });
});

// Add scroll-based header effects
window.addEventListener("scroll", () => {
    const header = document.querySelector("header");
    const scrollPosition = window.scrollY;

    if (scrollPosition > 100) {
        header.classList.add("scrolled");
    } else {
        header.classList.remove("scrolled");
    }
});

// ===== UPDATED: Service Section Specific JavaScript (VERTICAL ANIMATION) =====
// Initialize all elements with proper initial styles
document.addEventListener("DOMContentLoaded", () => {
    // Set initial styles for service cards - CHANGED TO VERTICAL (translateY)
    document.querySelectorAll(".service-card").forEach((card) => {
        card.style.opacity = "0";
        card.style.transform = "translateY(50px)"; // Changed from translateX to translateY
        card.style.transition =
            "opacity 0.8s ease, transform 0.8s ease, box-shadow 0.3s ease";
    });

    document.querySelectorAll(".testimonial").forEach((testimonial) => {
        testimonial.style.opacity = "0";
        testimonial.style.transform = "translateY(50px)";
        testimonial.style.transition =
            "opacity 0.8s ease, transform 0.8s ease, box-shadow 0.3s ease";
    });

    document.querySelectorAll(".section-header h2, .section-header p").forEach((el) => {
        el.style.opacity = "0";
        el.style.transform = "translateY(30px)";
        el.style.transition = "opacity 0.8s ease, transform 0.8s ease";
    });

    document.querySelectorAll(".about-text, .about-image").forEach((el) => {
        el.style.opacity = "0";
        el.style.transform = el.classList.contains("about-text")
            ? "translateX(-50px)"
            : "translateX(50px)";
        el.style.transition = "opacity 0.8s ease, transform 0.8s ease";
    });

    // Ensure CTA section elements are visible
    document.querySelectorAll(".cta-section h2, .cta-section p, .cta-section .btn-primary").forEach((el) => {
        el.style.opacity = "1";
        el.style.transform = "translateY(0)";
    });

    document.querySelectorAll(".social-btn, .social-cta p").forEach((el) => {
        // Only apply to social buttons outside CTA section or handle differently
        if (!el.closest('.cta-section')) {
            el.style.opacity = "0";
            el.style.transform = "translateY(20px)";
            el.style.transition = "opacity 0.8s ease, transform 0.8s ease";
        } else {
            el.style.opacity = "1";
            el.style.transform = "translateY(0)";
        }
    });

    // Service Card Interactions (Hover & Click)
    document.querySelectorAll(".service-card").forEach((card) => {
        card.addEventListener("mouseenter", () => {
            if (card.classList.contains("visible")) {
                card.style.transform = "translateY(-10px)";
            }
        });

        card.addEventListener("mouseleave", () => {
            if (card.classList.contains("visible")) {
                card.style.transform = "translateY(0)";
            }
        });
        
        // Add click handler for service cards
        card.addEventListener("click", function(e) {
            const serviceName = this.querySelector('h3').textContent;
            console.log(`Service clicked: ${serviceName}`);
            
            // Visual feedback on click
            this.style.transform = 'scale(0.98)';
            setTimeout(() => {
                this.style.transform = '';
            }, 150);
        });
    });

    // Trigger initial animations for hero section
    setTimeout(() => {
        const hero = document.querySelector(".hero");
        if (hero) {
            hero.classList.add("visible");
        }
    }, 500);
    
    // Add placeholder images if needed (for demo)
    const serviceImages = document.querySelectorAll('.service-card img');
    serviceImages.forEach(img => {
        img.addEventListener('error', function() {
            // If image fails to load, set a background color
            this.style.backgroundColor = '#e2636a';
            this.style.opacity = '0.8';
        });
    });
    
    // ===== UPDATED: Service Section Intersection Observer (VERTICAL ANIMATION) =====
    // Create a specific observer for service cards to ensure they animate properly
    const serviceSection = document.getElementById('services');
    if (serviceSection) {
        const serviceCardsObserver = new IntersectionObserver(
            (entries) => {
                entries.forEach((entry) => {
                    if (entry.isIntersecting) {
                        const cards = entry.target.querySelectorAll('.service-card');
                        cards.forEach((card, index) => {
                            setTimeout(() => {
                                card.style.opacity = '1';
                                card.style.transform = 'translateY(0)'; // Changed to translateY(0)
                                card.classList.add('visible');
                            }, index * 100); // 100ms delay between each card (vertical staggered)
                        });
                        serviceCardsObserver.unobserve(entry.target); // Stop observing once animated
                    }
                });
            },
            {
                threshold: 0.1,
                rootMargin: '0px 0px -50px 0px'
            }
        );
        
        serviceCardsObserver.observe(serviceSection);
    }
});

// Before & After Gallery Functionality
document.addEventListener("DOMContentLoaded", function () {
    // Interactive Comparison Slider
    const slider = document.getElementById("comparisonSlider");

    if (slider) {
        const beforeImage = slider.querySelector(".before-image");
        const handle = slider.querySelector(".slider-handle");

        let isDragging = false;
        let sliderRect;

        const updateSlider = (clientX) => {
            if (!sliderRect) return;

            const x = clientX - sliderRect.left;
            const width = sliderRect.width;
            let percentage = (x / width) * 100;

            // Constrain between 0 and 100
            percentage = Math.max(0, Math.min(100, percentage));

            beforeImage.style.clipPath = `polygon(0 0, ${percentage}% 0, ${percentage}% 100%, 0 100%)`;
            handle.style.left = `${percentage}%`;
        };

        const startDragging = (e) => {
            e.preventDefault();
            isDragging = true;
            sliderRect = slider.getBoundingClientRect();
            
            if (e.type === 'mousedown') {
                updateSlider(e.clientX);
            } else if (e.type === 'touchstart') {
                updateSlider(e.touches[0].clientX);
            }
            
            slider.classList.add("active");
        };

        const stopDragging = () => {
            isDragging = false;
            slider.classList.remove("active");
        };

        const drag = (e) => {
            if (!isDragging) return;
            e.preventDefault();
            
            if (e.type === 'mousemove') {
                updateSlider(e.clientX);
            } else if (e.type === 'touchmove') {
                updateSlider(e.touches[0].clientX);
            }
        };

        // Desktop events
        handle.addEventListener("mousedown", startDragging);
        window.addEventListener("mousemove", drag);
        window.addEventListener("mouseup", stopDragging);

        // Mobile events
        handle.addEventListener("touchstart", startDragging, { passive: false });
        window.addEventListener("touchmove", drag, { passive: false });
        window.addEventListener("touchend", stopDragging);

        // Prevent image drag
        slider.querySelectorAll("img").forEach((img) => {
            img.addEventListener("dragstart", (e) => e.preventDefault());
        });
    }

    // Gallery Filtering
    const filterButtons = document.querySelectorAll(".nav-btn");
    const collageItems = document.querySelectorAll(".collage-item");
    const photoCount = document.getElementById("photoCount");

    if (filterButtons.length && collageItems.length) {
        filterButtons.forEach((button) => {
            button.addEventListener("click", function () {
                // Update active button
                filterButtons.forEach((btn) => btn.classList.remove("active"));
                this.classList.add("active");

                const category = this.getAttribute("data-category");
                let visibleCount = 0;

                // Filter items
                collageItems.forEach((item) => {
                    const overlayText = item.querySelector(".collage-overlay h4")?.textContent.toLowerCase() || "";

                    if (
                        category === "all" ||
                        (category === "hair" && overlayText.includes("hair")) ||
                        (category === "eyebrow" && overlayText.includes("eyebrow")) ||
                        (category === "facial" && overlayText.includes("facial"))
                    ) {
                        item.style.display = "block";
                        visibleCount++;

                        // Animate appearance
                        setTimeout(() => {
                            item.style.opacity = "1";
                            item.style.transform = "translateY(0)";
                        }, 100);
                    } else {
                        item.style.opacity = "0";
                        item.style.transform = "translateY(20px)";
                        setTimeout(() => {
                            item.style.display = "none";
                        }, 300);
                    }
                });

                // Update photo count
                if (photoCount) {
                    photoCount.textContent = visibleCount;
                }
            });
        });
    }

    // Add initial animation for collage items
    setTimeout(() => {
        const collageGrid = document.getElementById("collageGrid");
        const comparisonContainer = document.querySelector(".comparison-container");
        const galleryNav = document.querySelector(".gallery-nav");

        if (collageGrid) {
            collageGrid.style.opacity = "1";
            collageGrid.style.transform = "translateY(0)";
        }

        if (comparisonContainer) {
            comparisonContainer.style.opacity = "1";
            comparisonContainer.style.transform = "translateY(0)";
        }

        if (galleryNav) {
            galleryNav.style.opacity = "1";
            galleryNav.style.transform = "translateY(0)";
        }
    }, 800);
    
    // Scroll snap detection for mobile service cards (optional)
    const servicesContainer = document.querySelector('.services-container');
    if (servicesContainer && window.innerWidth <= 600) {
        servicesContainer.addEventListener('scroll', function() {
            // Optional: Add scroll detection logic here if needed
        });
        
        // Use scrollend event if supported
        if ('onscrollend' in window) {
            servicesContainer.addEventListener('scrollend', function() {
                const cards = document.querySelectorAll('.service-card');
                const containerRect = servicesContainer.getBoundingClientRect();
                
                cards.forEach(card => {
                    const cardRect = card.getBoundingClientRect();
                    const cardCenter = cardRect.left + cardRect.width / 2;
                    const containerCenter = containerRect.left + containerRect.width / 2;
                    const distance = Math.abs(cardCenter - containerCenter);
                    
                    if (distance < 50) {
                        console.log(`Currently viewing: ${card.querySelector('h3').textContent}`);
                    }
                });
            });
        }
    }
});
// ===== UPDATED: Service Section Specific JavaScript =====
// Initialize all elements with proper initial styles
document.addEventListener("DOMContentLoaded", () => {
    // Set initial styles for service cards
    document.querySelectorAll(".service-card").forEach((card) => {
        card.style.opacity = "0";
        card.style.transform = "translateY(50px)";
        card.style.transition =
            "opacity 0.8s ease, transform 0.8s ease, box-shadow 0.3s ease";
    });

    // ... (အခြား code တွေက အတိုင်းသား ရှိနေပါမယ်)

    // ===== REMOVED: Mobile scroll detection (no longer needed for vertical layout) =====
    // အောက်က code တွေကို ဖယ်ရှားလိုက်ပါတယ်
    /*
    const servicesContainer = document.querySelector('.services-container');
    if (servicesContainer && window.innerWidth <= 600) {
        servicesContainer.addEventListener('scroll', function() {
            // ...
        });
        
        if ('onscrollend' in window) {
            servicesContainer.addEventListener('scrollend', function() {
                // ...
            });
        }
    }
    */
});