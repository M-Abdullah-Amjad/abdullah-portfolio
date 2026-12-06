'use strict';

// Wait for the DOM to be fully loaded before running scripts
document.addEventListener("DOMContentLoaded", function () {

  // ----------------------------------------------------
  // ELEMENT TOGGLE FUNCTION
  // ----------------------------------------------------
  const elementToggleFunc = function (elem) { elem.classList.toggle("active"); }


  // ----------------------------------------------------
  // SIDEBAR TOGGLE
  // ----------------------------------------------------
  const sidebar = document.querySelector("[data-sidebar]");
  const sidebarBtn = document.querySelector("[data-sidebar-btn]");

  if (sidebar && sidebarBtn) {
    sidebarBtn.addEventListener("click", function () { elementToggleFunc(sidebar); });
  }


  // ----------------------------------------------------
  // TESTIMONIALS MODAL
  // ----------------------------------------------------
  const testimonialsItem = document.querySelectorAll("[data-testimonials-item]");
  const modalContainer = document.querySelector("[data-modal-container]");
  const modalCloseBtn = document.querySelector("[data-modal-close-btn]");
  const overlay = document.querySelector("[data-overlay]");

  const modalImg = document.querySelector("[data-modal-img]");
  const modalTitle = document.querySelector("[data-modal-title]");
  const modalText = document.querySelector("[data-modal-text]");

  // Only run if the modal actually exists on the page
  if (modalContainer && testimonialsItem.length > 0) {
    
    const testimonialsModalFunc = function () {
      modalContainer.classList.toggle("active");
      overlay.classList.toggle("active");
    }

    // Add click event to all testimonial items
    for (let i = 0; i < testimonialsItem.length; i++) {
      testimonialsItem[i].addEventListener("click", function () {
        // Retrieve data from the clicked card
        const targetAvatar = this.querySelector("[data-testimonials-avatar]");
        const targetTitle = this.querySelector("[data-testimonials-title]");
        const targetText = this.querySelector("[data-testimonials-text]");

        // Update Modal Content
        modalImg.src = targetAvatar.src;
        modalImg.alt = targetAvatar.alt;
        modalTitle.innerHTML = targetTitle.innerHTML;
        modalText.innerHTML = targetText.innerHTML;

        // Show Modal
        testimonialsModalFunc();
      });
    }

    // Close buttons
    if (modalCloseBtn) modalCloseBtn.addEventListener("click", testimonialsModalFunc);
    if (overlay) overlay.addEventListener("click", testimonialsModalFunc);
  }


  // ----------------------------------------------------
  // CUSTOM SELECT & FILTERING
  // ----------------------------------------------------
  const select = document.querySelector("[data-select]");
  const selectItems = document.querySelectorAll("[data-select-item]");
  const selectValue = document.querySelector("[data-selecct-value]");
  const filterBtn = document.querySelectorAll("[data-filter-btn]");
  const filterItems = document.querySelectorAll("[data-filter-item]");

  // Helper to normalize strings (remove spaces, lowercase)
  const normalizeCategory = function (text) {
    return text.toLowerCase().replace(/\s/g, "");
  }

  const filterFunc = function (selectedValue) {
    const normalizedSelectedValue = normalizeCategory(selectedValue);

    for (let i = 0; i < filterItems.length; i++) {
      const projectCategory = filterItems[i].dataset.category;
      const normalizedProjectCategory = normalizeCategory(projectCategory);

      if (normalizedSelectedValue === "all") {
        filterItems[i].classList.add("active");
      } else if (normalizedSelectedValue === normalizedProjectCategory) {
        filterItems[i].classList.add("active");
      } else {
        filterItems[i].classList.remove("active");
      }
    }
  }

  // Mobile Dropdown Select
  if (select) {
    select.addEventListener("click", function () { elementToggleFunc(this); });

    for (let i = 0; i < selectItems.length; i++) {
      selectItems[i].addEventListener("click", function () {
        let selectedValue = this.innerText;
        selectValue.innerText = selectedValue;
        elementToggleFunc(select);
        filterFunc(selectedValue);
      });
    }
  }

  // Desktop Filter Buttons
  let lastClickedBtn = filterBtn[0];

  for (let i = 0; i < filterBtn.length; i++) {
    filterBtn[i].addEventListener("click", function () {
      let selectedValue = this.innerText;
      selectValue.innerText = selectedValue;
      filterFunc(selectedValue);

      if (lastClickedBtn) {
        lastClickedBtn.classList.remove("active");
      }
      this.classList.add("active");
      lastClickedBtn = this;
    });
  }


  // ----------------------------------------------------
  // CONTACT FORM VALIDATION
  // ----------------------------------------------------
  const form = document.querySelector("[data-form]");
  const formInputs = document.querySelectorAll("[data-form-input]");
  const formBtn = document.querySelector("[data-form-btn]");

  if (form && formBtn) {
    for (let i = 0; i < formInputs.length; i++) {
      formInputs[i].addEventListener("input", function () {
        if (form.checkValidity()) {
          formBtn.removeAttribute("disabled");
        } else {
          formBtn.setAttribute("disabled", "");
        }
      });
    }
  }


  // ----------------------------------------------------
  // PAGE NAVIGATION
  // ----------------------------------------------------
  const navigationLinks = document.querySelectorAll("[data-nav-link]");
  const pages = document.querySelectorAll("[data-page]");

  for (let i = 0; i < navigationLinks.length; i++) {
    navigationLinks[i].addEventListener("click", function () {
      for (let i = 0; i < pages.length; i++) {
        if (this.innerHTML.toLowerCase() === pages[i].dataset.page) {
          pages[i].classList.add("active");
          navigationLinks[i].classList.add("active");
          window.scrollTo(0, 0);
        } else {
          pages[i].classList.remove("active");
          navigationLinks[i].classList.remove("active");
        }
      }
    });
  }


  // ----------------------------------------------------
  // SKILL BAR ANIMATION (Intersection Observer)
  // ----------------------------------------------------
  const skillProgressBars = document.querySelectorAll('.skill-progress-fill');

  if (skillProgressBars.length > 0) {
    const animateSkillBars = (entries, observer) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          const progressBar = entry.target;
          const targetWidth = progressBar.getAttribute('data-progress');
          progressBar.style.width = targetWidth;
          observer.unobserve(progressBar);
        }
      });
    };

    const observerOptions = {
      root: null,
      rootMargin: '0px',
      threshold: 0.5
    };

    const skillObserver = new IntersectionObserver(animateSkillBars, observerOptions);

    skillProgressBars.forEach(bar => {
      skillObserver.observe(bar);
    });
  }

});