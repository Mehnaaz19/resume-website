$(document).ready(function () {
  // 1. Set current year in the footer
  $("#currentYear").text(new Date().getFullYear());

  // 2. Smooth scrolling for same-page anchor links
  $('a[href^="#"]').on("click", function (event) {
    var targetId = $(this).attr("href");
    if (targetId.length > 1 && $(targetId).length) {
      event.preventDefault();
      $("html, body").animate(
        { scrollTop: $(targetId).offset().top - 75 },
        500
      );
    }
  });

  // 3. Show or hide Back-to-Top button on scroll
  $(window).on("scroll", function () {
    if ($(this).scrollTop() > 200) {
      $("#backToTopBtn").fadeIn(200);
    } else {
      $("#backToTopBtn").fadeOut(200);
    }
  });

  $("#backToTopBtn").on("click", function () {
    $("html, body").animate({ scrollTop: 0 }, 500);
  });

  // 4. Print button on Resume and Bio-Data pages
  $("#printPageBtn").on("click", function () {
    window.print();
  });

  // 5. Copy-to-clipboard button on Contact page
  $(".copy-btn").on("click", function () {
    var textToCopy = $(this).data("copy");
    var button = $(this);

    if (navigator.clipboard) {
      navigator.clipboard.writeText(textToCopy).then(function () {
        var originalText = button.html();
        button.html('<i class="bi bi-check2"></i> Copied');
        setTimeout(function () {
          button.html(originalText);
        }, 1500);
      });
    }
  });

  // 6. jQuery Contact Form Validation & EmailJS Delivery
  var EMAILJS_SERVICE_ID = "service_kd4e4z6";
  var EMAILJS_TEMPLATE_ID = "template_g6c7y54";
  var EMAILJS_PUBLIC_KEY = "lgT7dZ_jqlEl3TDmR";
  var isSubmitting = false;

  if (typeof emailjs !== "undefined") {
    emailjs.init({ publicKey: "lgT7dZ_jqlEl3TDmR" });
  }

  function validateField(inputSelector, errorSelector, checkFn, message) {
    var value = $.trim($(inputSelector).val());
    if (!checkFn(value)) {
      $(inputSelector).removeClass("is-valid-custom").addClass("is-invalid-custom");
      $(errorSelector).text(message);
      return false;
    }
    $(inputSelector).removeClass("is-invalid-custom").addClass("is-valid-custom");
    $(errorSelector).text("");
    return true;
  }

  $("#contactForm").on("submit", function (event) {
    event.preventDefault();

    if (isSubmitting) {
      return;
    }

    $("#formSuccessAlert").addClass("d-none");
    $("#formErrorAlert").addClass("d-none");

    var isNameValid = validateField(
      "#contactName",
      "#nameError",
      function (val) { return val.length >= 2; },
      "Please enter your full name (at least 2 characters)."
    );

    var isEmailValid = validateField(
      "#contactEmail",
      "#emailError",
      function (val) { return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val); },
      "Please enter a valid email address."
    );

    var isSubjectValid = validateField(
      "#contactSubject",
      "#subjectError",
      function (val) { return val.length >= 3; },
      "Please enter a subject (at least 3 characters)."
    );

    var isMessageValid = validateField(
      "#contactMessage",
      "#messageError",
      function (val) { return val.length >= 10; },
      "Please enter a message (at least 10 characters)."
    );

    if (isNameValid && isEmailValid && isSubjectValid && isMessageValid) {
      if (typeof emailjs === "undefined") {
        $("#formErrorText").text("EmailJS SDK failed to load. Please check your internet connection and reload the page.");
        $("#formErrorAlert").removeClass("d-none").hide().fadeIn(300);
        return;
      }

      var formElement = this;
      var senderName = $.trim($("#contactName").val());
      var senderEmail = $.trim($("#contactEmail").val());
      var senderSubject = $.trim($("#contactSubject").val());
      var senderMessage = $.trim($("#contactMessage").val());
      var $submitBtn = $("#submitBtn");

      var templateParams = {
        from_name: senderName,
        from_email: senderEmail,
        subject: senderSubject,
        message: senderMessage
      };

      isSubmitting = true;
      $submitBtn.prop("disabled", true).html('<i class="bi bi-hourglass-split me-1"></i>Sending...');

      emailjs.send(EMAILJS_SERVICE_ID, EMAILJS_TEMPLATE_ID, templateParams)
        .then(function (response) {
          if (response && response.status === 200) {
            $("#successUserName").text(senderName);
            $("#formSuccessAlert").removeClass("d-none").hide().fadeIn(300);

            formElement.reset();
            $("#contactForm .form-control").removeClass("is-valid-custom is-invalid-custom");
          } else {
            $("#formErrorText").text("EmailJS returned status " + (response ? response.status : "unknown") + ". Message could not be confirmed.");
            $("#formErrorAlert").removeClass("d-none").hide().fadeIn(300);
          }
        })
        .catch(function (error) {
          var detail = "";
          if (error) {
            detail = error.text || error.message || (typeof error === "string" ? error : "");
            if (error.status && detail) {
              detail = "Error " + error.status + ": " + detail;
            }
          }
          $("#formErrorText").text(detail || "Unable to send message right now. Please try again later.");
          $("#formErrorAlert").removeClass("d-none").hide().fadeIn(300);
        })
        .finally(function () {
          isSubmitting = false;
          $submitBtn.prop("disabled", false).html('<i class="bi bi-send me-1"></i>Send Message');
        });
    }
  });
});
