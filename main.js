
(function ($) {
  'use strict';

  var STUDIO_WHATSAPP = '6285103799919';
  var STUDIO_EMAIL = 'liangatelierr@gmail.com';

  var $win = $(window);
  var $doc = $(document);
  var galleryWasDragged = false;   // true when the last mouse press was a drag, so it must not open a project
  var $nav = $('.nav-wrapper');
  var motionQuery = window.matchMedia ? window.matchMedia('(prefers-reduced-motion: reduce)') : null;

  function prefersReducedMotion() {
    return !!(motionQuery && motionQuery.matches);
  }

  function navHeight() {
    return $nav.outerHeight() || 0;
  }

  /* ------------------------------------------------------------------
   * 1. Smooth scrolling
   * ---------------------------------------------------------------- */
  function initSmoothScroll() {
    $('a[href^="#"]').on('click', function (e) {
      var hash = this.hash;
      if (!hash || hash === '#') { return; }

      var $target = $(hash);
      if (!$target.length) { return; }

      e.preventDefault();

      var top = Math.max(0, $target.offset().top - navHeight() + 1);
      var duration = prefersReducedMotion() ? 0 : 700;

      $('html, body').stop(true).animate({ scrollTop: top }, duration, 'swing')
        .promise().done(function () {
          if (window.history && history.pushState) {
            history.pushState(null, '', hash);
          }
          // Move keyboard focus to the section so screen readers follow the jump
          $target.attr('tabindex', '-1');
          $target[0].focus({ preventScroll: true });
        });
    });

    // Let the person take over: stop the animation on any manual scroll input
    $win.on('wheel touchstart keydown', function () {
      $('html, body').stop(true);
    });
  }

  /* ------------------------------------------------------------------
   * 2. Navigation: sticky background + current section highlight
   * ---------------------------------------------------------------- */
  function initNavigation() {
    var $links = $('.navbar a[href^="#"]');
    var $sections = $('main > section[id]');
    var lastId = $sections.last().attr('id');
    var ticking = false;

    function update() {
      ticking = false;

      var y = $win.scrollTop();
      $nav.toggleClass('scrolled', y > 40);

      var line = y + navHeight() + 80;
      var current = null;

      $sections.each(function () {
        if ($(this).offset().top <= line) { current = this.id; }
      });

      // At the very bottom of the page the last section counts as current
      if (y + $win.height() >= $doc.height() - 2) { current = lastId; }

      $links.each(function () {
        var isCurrent = this.hash === '#' + current;
        $(this).toggleClass('active', isCurrent);
        if (isCurrent) {
          this.setAttribute('aria-current', 'true');
        } else {
          this.removeAttribute('aria-current');
        }
      });
    }

    function requestUpdate() {
      if (!ticking) {
        ticking = true;
        window.requestAnimationFrame(update);
      }
    }

    $win.on('scroll resize load', requestUpdate);
    update();
  }

  /* ------------------------------------------------------------------
   * 3. Project gallery: drag to scroll
   * ---------------------------------------------------------------- */
  function initGallery() {
    var $track = $('#projectsTrack');
    if (!$track.length) { return; }

    var isDown = false;
    var startX = 0;
    var startScroll = 0;

    $track.on('mousedown', function (e) {
      if (e.which !== 1) { return; }   // left button only
      isDown = true;
      galleryWasDragged = false;
      $track.addClass('dragging');
      startX = e.pageX;
      startScroll = $track.scrollLeft();
    });

    // Listen on the document so releasing the mouse outside the gallery still ends the drag
    $doc.on('mouseup', function () {
      if (!isDown) { return; }
      isDown = false;
      $track.removeClass('dragging');
    });

    $doc.on('mousemove', function (e) {
      if (!isDown) { return; }
      e.preventDefault();
      if (Math.abs(e.pageX - startX) > 5) { galleryWasDragged = true; }
      var walk = (e.pageX - startX) * 2;
      $track.scrollLeft(startScroll - walk);
    });

    // Stop the browser's own image drag from fighting with ours
    $track.on('dragstart', function (e) { e.preventDefault(); });
  }

  /* ------------------------------------------------------------------
   * 4. Service rows: mouse and keyboard
   * ---------------------------------------------------------------- */
  function initServices() {
    var $rows = $('.service-item[role="button"]');

    function toggle($row) {
      var open = !$row.hasClass('active');
      var $panel = $('#' + $row.attr('aria-controls'));

      $row.toggleClass('active', open).attr('aria-expanded', open ? 'true' : 'false');
      $panel.toggleClass('active', open).attr('aria-hidden', open ? 'false' : 'true');
    }

    $rows.on('click', function () {
      toggle($(this));
    });

    $rows.on('keydown', function (e) {
      if (e.key === 'Enter' || e.key === ' ' || e.key === 'Spacebar') {
        e.preventDefault();   // stop Space from scrolling the page
        toggle($(this));
      }
    });
  }


  /* ------------------------------------------------------------------
   * 5. Project pop-up
   * ---------------------------------------------------------------- */

  var PROJECTS = {
    prana: {
      title: 'The Prana Space Clubhouse',
      type: 'Commercial',
      duration: '14 months',
      description: 'A community clubhouse built from curved, terracotta-toned volumes set among mature shade trees. A low, louvred wing sits beside the rounded halls, and a glazed lounge opens the building towards the road. Generous planting along the drives and paths softens the arrival.',
      images: [
        { src: 'images/prana-space-clubhouse.jpg', alt: 'The Prana Space clubhouse seen from the road, with curved terracotta buildings and trees' }
      ]
    },
    catalina: {
      title: 'Catalina',
      type: 'Residential',
      duration: '12 months',
      description: 'A row of seven two-storey townhouses with steep dark roofs, deep eaves and planter balconies on the upper floor. The open ground floor gives each home its own carport, and green planters soften the long, repeating front.',
      images: [
        { src: 'images/catalina.jpg', alt: 'Straight-on view of the Catalina townhouse row' }
      ]
    },
    alsut: {
      title: 'Alsut New Basanta',
      type: 'Residential',
      duration: '8 months',
      description: 'A two-storey family house shown in cutaway section. Bedrooms sit upstairs under a pitched roof, while the living room, dining area and kitchen share the open ground floor. The section also shows how the house fits among its neighbours.',
      images: [
        { src: 'images/alsut-new-basanta.jpg', alt: 'Cutaway section of the house with bedrooms upstairs and living areas below' }
      ]
    },
    residence: {
      title: 'Private Residence',
      type: 'Residential',
      duration: '10 months',
      description: 'A two-storey house with a floating timber-slat screen, textured concrete-look panels and a deep carport. A side walkway with a water channel and planter brings greenery into the plan. Inside, the bedroom and bathroom use soft light, pale timber and green tile.',
      images: [
        { src: 'images/residence-exterior.jpg', alt: 'Front of the house with a timber-slat screen, carport and planters' },
        { src: 'images/residence-walkway.jpg', alt: 'Timber walkway beside a water channel and a planter' },
        { src: 'images/residence-bedroom.jpg', alt: 'Bedroom with a built-in desk, pale timber panelling and a sheer blind' },
        { src: 'images/residence-bathroom.jpg', alt: 'Bathroom with green vertical tiles and a floating vanity' }
      ]
    },
    interior: {
      title: 'Residence Interior',
      type: 'Interior',
      duration: '6 months',
      description: 'A calm, warm interior of timber joinery, black steel shelving and soft stone-grey surfaces. The living, dining and kitchen areas are open to each other and arranged around a double-height void with a floating staircase.',
      images: [
        { src: 'images/interior-living.jpg', alt: 'Double-height living room with a cream sofa and a dark joinery wall' },
        { src: 'images/interior-kitchen.jpg', alt: 'Kitchen with a central island and a black extractor hood' },
        { src: 'images/interior-dining.jpg', alt: 'Dining area with a round table, a staircase and the kitchen behind' }
      ]
    }
  };

  function initProjects() {
    var $modal = $('#projectModal');
    if (!$modal.length) { return; }

    var $image = $('#modalImage');
    var $thumbs = $('#modalThumbs');
    var $close = $('#modalClose');
    var current = null;     // the project that is open
    var index = 0;          // which of its images is showing
    var $returnFocus = null;

    function showImage(i) {
      var img = current.images[i];
      index = i;
      $image.attr({ src: img.src, alt: img.alt });
      $thumbs.children().each(function (n) {
        var on = (n === i);
        $(this).toggleClass('active', on).attr('aria-current', on ? 'true' : 'false');
      });
    }

    function open(id, $card) {
      current = PROJECTS[id];
      if (!current) { return; }

      $returnFocus = $card;
      $('#modalType').text(current.type);
      $('#modalTitle').text(current.title);
      $('#modalDuration').text(current.duration);
      $('#modalDesc').text(current.description);

      // Thumbnails only when the project has more than one picture
      $thumbs.empty();
      if (current.images.length > 1) {
        $.each(current.images, function (n, img) {
          var $btn = $('<button>', {
            type: 'button',
            'class': 'modal-thumb',
            'aria-label': 'Show picture ' + (n + 1) + ' of ' + current.images.length
          }).append($('<img>', { src: img.src, alt: '' }));
          $btn.on('click', function () { showImage(n); });
          $thumbs.append($btn);
        });
        $thumbs.show();
      } else {
        $thumbs.hide();
      }

      showImage(0);
      $modal.prop('hidden', false);
      $('body').addClass('modal-open');
      $modal.find('.modal-dialog').scrollTop(0);
      $close.trigger('focus');
    }

    function close() {
      if ($modal.prop('hidden')) { return; }
      $modal.prop('hidden', true);
      $('body').removeClass('modal-open');
      if ($returnFocus && $returnFocus.length) { $returnFocus.trigger('focus'); }
    }

    // Open: click or keyboard on a card (a drag of the gallery must not open one)
    var $cards = $('.project-card[data-project]');

    $cards.on('click', function () {
      if (galleryWasDragged) { galleryWasDragged = false; return; }
      open($(this).data('project'), $(this));
    });

    $cards.on('keydown', function (e) {
      if (e.key === 'Enter' || e.key === ' ' || e.key === 'Spacebar') {
        e.preventDefault();
        open($(this).data('project'), $(this));
      }
    });

    // Close: X button, click outside the window, Escape
    $modal.on('click', '[data-close]', close);

    $doc.on('keydown', function (e) {
      if ($modal.prop('hidden')) { return; }

      if (e.key === 'Escape' || e.key === 'Esc') {
        e.preventDefault();
        close();
        return;
      }

      // Left / right arrows change the picture
      if (current && current.images.length > 1) {
        if (e.key === 'ArrowRight') { showImage((index + 1) % current.images.length); }
        if (e.key === 'ArrowLeft') { showImage((index - 1 + current.images.length) % current.images.length); }
      }

      // Keep Tab inside the window while it is open
      if (e.key === 'Tab') {
        var $focusable = $modal.find('button:visible');
        var first = $focusable.first()[0];
        var last = $focusable.last()[0];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    });
  }

  /* ------------------------------------------------------------------
   * 6. Booking form
   * ---------------------------------------------------------------- */
  function pad(n) { return (n < 10 ? '0' : '') + n; }

  function todayISO() {
    var d = new Date();
    return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
  }

  function parseISODate(value) {
    var p = value.split('-');
    return new Date(parseInt(p[0], 10), parseInt(p[1], 10) - 1, parseInt(p[2], 10));
  }

  function formatDate(value) {
    return parseISODate(value).toLocaleDateString('en-GB', {
      day: 'numeric', month: 'long', year: 'numeric'
    });
  }

  function buildMessage(data) {
    var lines = [
      'Hello Leung Atelier, I would like to book an appointment.',
      '',
      'Name: ' + data.name,
      'Phone: ' + data.phone,
      'Project type: ' + data.projectType,
      'Preferred date: ' + formatDate(data.date),
      'Preferred time: ' + data.time
    ];
    if (data.message) {
      lines.push('', 'About the project: ' + data.message);
    }
    return lines.join('\n');
  }

  function initBooking() {
    var $form = $('#bookingForm');
    if (!$form.length) { return; }

    var $status = $('#bookingStatus');
    var channel = 'whatsapp';   // Enter key submits with the first button (WhatsApp)

    // Dates in the past cannot be picked
    $('#bk-date').attr('min', todayISO());

    // Custom validation rules
    $.validator.addMethod('phoneNumber', function (value, element) {
      if (this.optional(element)) { return true; }
      var digits = value.replace(/[\s\-().]/g, '');
      return /^\+?[0-9]{9,15}$/.test(digits);
    }, 'Enter a valid number, for example +62 812 3456 7890.');

    $.validator.addMethod('notInPast', function (value, element) {
      if (this.optional(element)) { return true; }
      var today = new Date();
      today.setHours(0, 0, 0, 0);
      return parseISODate(value) >= today;
    }, 'Choose today or a later date.');

    // Remember which button was pressed
    $form.find('button[type="submit"]').on('click', function () {
      channel = $(this).data('channel');
    });

    $form.validate({
      errorElement: 'p',
      errorClass: 'field-error',
      validClass: 'is-valid',
      rules: {
        name: { required: true, minlength: 2 },
        phone: { required: true, phoneNumber: true },
        projectType: { required: true },
        date: { required: true, notInPast: true },
        message: { maxlength: 500 }
      },
      messages: {
        name: {
          required: 'Enter your name.',
          minlength: 'Enter at least 2 characters.'
        },
        phone: {
          required: 'Enter a phone or WhatsApp number so we can reply.'
        },
        projectType: {
          required: 'Choose a project type.'
        },
        date: {
          required: 'Choose a preferred date.',
          min: 'Choose today or a later date.',      // from the date input's min attribute
          notInPast: 'Choose today or a later date.'
        },
        message: {
          maxlength: 'Keep the message under 500 characters.'
        }
      },
      errorPlacement: function ($error, $element) {
        $error.appendTo($element.closest('.field'));
      },
      highlight: function (element) {
        $(element).addClass('invalid').attr('aria-invalid', 'true');
      },
      unhighlight: function (element) {
        $(element).removeClass('invalid').removeAttr('aria-invalid');
      },
      submitHandler: function (form) {
        var data = {
          name: $.trim($(form).find('[name="name"]').val()),
          phone: $.trim($(form).find('[name="phone"]').val()),
          projectType: $(form).find('[name="projectType"]').val(),
          date: $(form).find('[name="date"]').val(),
          time: $(form).find('[name="time"]').val(),
          message: $.trim($(form).find('[name="message"]').val())
        };
        var text = buildMessage(data);
        var url;
        var channelName;

        if (channel === 'email') {
          channelName = 'email app';
          url = 'mailto:' + STUDIO_EMAIL +
            '?subject=' + encodeURIComponent('Appointment request from ' + data.name) +
            '&body=' + encodeURIComponent(text.replace(/\n/g, '\r\n'));
          window.location.href = url;
        } else {
          channelName = 'WhatsApp';
          url = 'https://wa.me/' + STUDIO_WHATSAPP + '?text=' + encodeURIComponent(text);
          window.open(url, '_blank', 'noopener');
        }

        // Always show a fallback link in case the app or a pop-up blocker stopped it
        var $link = $('<a>', { href: url, target: '_blank', rel: 'noopener', text: 'open it here' });
        $status.empty()
          .append(document.createTextNode('Your message is ready in your ' + channelName + '. If it did not open, '))
          .append($link)
          .append(document.createTextNode('.'));
      }
    });
  }

  /* ------------------------------------------------------------------
   * Start
   * ---------------------------------------------------------------- */
  $(function () {
    initSmoothScroll();
    initNavigation();
    initGallery();
    initServices();
    initProjects();
    initBooking();
  });

})(jQuery);