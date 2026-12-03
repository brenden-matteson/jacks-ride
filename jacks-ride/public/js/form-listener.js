const form = document.getElementById('post_offer_form');
const departureDateInput = form.querySelector('input[name="departure_date"]');
const departureTimeInput = form.querySelector('input[name="departure_time"]');
const returnDateInput = form.querySelector('input[name="return_departure_date"]');
const returnTimeInput = form.querySelector('input[name="return_departure_time"]');
const twoWayRadio = document.getElementById('two-way');
const returnTripSection = document.getElementById('return_trip_section');

function getTodayStr() {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function getCurrentTimeStr() {
  const now = new Date();
  const hours = String(now.getHours()).padStart(2, '0');
  const minutes = String(now.getMinutes()).padStart(2, '0');
  return `${hours}:${minutes}`;
}

function isCompleteDate(dateStr) {
  return /^[1-9]\d{3}-\d{2}-\d{2}$/.test(dateStr);
}

// Set initial .min once on load (never inside validation while typing)
departureDateInput.min = getTodayStr();
returnDateInput.min = getTodayStr();

const customMessages = {
  vehicle: 'Please select a vehicle.',
  destination_location: 'Please enter a destination location (City, State).',
  departure_date: 'Please select a departure date.',
  departure_time: 'Please select a departure time.',
  return_departure_date: 'Please select a return departure date.',
  return_departure_time: 'Please select a return departure time.',
  post_title: 'Please enter a post title.',
  trip_details: 'Please tell others details about your trip.',
  seats_available: 'Please enter the number of open seats.',
  payment_checker: 'Please select at least one payment method.'
};

function showError(field, message) {
  const container = field.closest('.form-group');
  if (container.querySelector('.error-msg')) return;

  const errorSpan = document.createElement('span');
  errorSpan.className = 'error-msg';
  errorSpan.textContent = message;
  container.appendChild(errorSpan);

  if (field.type !== 'checkbox' && field.type !== 'radio') {
    field.classList.add('input-error');
  }
}

function clearError(field) {
  const container = field.closest('.form-group');
  if (!container) return;
  const existingError = container.querySelector('.error-msg');
  if (existingError) existingError.remove();
  field.classList.remove('input-error');
}

function validateDepartureDate() {
  clearError(departureDateInput);
  const todayStr = getTodayStr();

  if (!departureDateInput.value) {
    showError(departureDateInput, customMessages.departure_date);
    return false;
  }

  if (!isCompleteDate(departureDateInput.value)) {
    showError(departureDateInput, 'Please enter a valid 4-digit year.');
    return false;
  }

  if (departureDateInput.value < todayStr) {
    showError(departureDateInput, 'Departure date cannot be in the past.');
    return false;
  }

  return true;
}

function validateDepartureTime() {
  clearError(departureTimeInput);

  if (!departureTimeInput.value) {
    showError(departureTimeInput, customMessages.departure_time);
    return false;
  }

  if (departureDateInput.value === getTodayStr() && departureTimeInput.value < getCurrentTimeStr()) {
    showError(departureTimeInput, 'Departure time cannot be in the past for today.');
    return false;
  }

  return true;
}

function validateReturnDepartureDate() {
  clearError(returnDateInput);
  if (!twoWayRadio.checked) return true;

  if (!returnDateInput.value) {
    showError(returnDateInput, customMessages.return_departure_date);
    return false;
  }

  if (!isCompleteDate(returnDateInput.value)) {
    showError(returnDateInput, 'Please enter a valid 4-digit year.');
    return false;
  }

  if (isCompleteDate(departureDateInput.value) && returnDateInput.value < departureDateInput.value) {
    showError(returnDateInput, 'Return date cannot be before the initial departure date.');
    return false;
  }

  if (returnDateInput.value < getTodayStr()) {
    showError(returnDateInput, 'Return date cannot be in the past.');
    return false;
  }

  return true;
}

function validateReturnDepartureTime() {
  clearError(returnTimeInput);
  if (!twoWayRadio.checked) return true;

  if (!returnTimeInput.value) {
    showError(returnTimeInput, customMessages.return_departure_time);
    return false;
  }

  if (
    departureDateInput.value &&
    returnDateInput.value === departureDateInput.value &&
    departureTimeInput.value &&
    returnTimeInput.value <= departureTimeInput.value
  ) {
    showError(returnTimeInput, 'Return time must be after the initial departure time.');
    return false;
  }

  if (returnDateInput.value === getTodayStr() && returnTimeInput.value < getCurrentTimeStr()) {
    showError(returnTimeInput, 'Return time cannot be in the past for today.');
    return false;
  }

  return true;
}

function syncTripTypeState() {
  if (twoWayRadio.checked) {
    if (returnTripSection) returnTripSection.style.display = 'block';
    returnDateInput.required = true;
    returnTimeInput.required = true;
    returnDateInput.min = isCompleteDate(departureDateInput.value)
      ? departureDateInput.value
      : getTodayStr();
  } else {
    if (returnTripSection) returnTripSection.style.display = 'none';
    returnDateInput.required = false;
    returnTimeInput.required = false;
    returnDateInput.value = '';
    returnTimeInput.value = '';
    returnDateInput.type = 'text';
    returnTimeInput.type = 'text';
    clearError(returnDateInput);
    clearError(returnTimeInput);
  }
}

syncTripTypeState();

form.addEventListener('change', (event) => {
  if (event.target.name === 'departure_date') {
    if (validateDepartureDate() && isCompleteDate(departureDateInput.value)) {
      returnDateInput.min = departureDateInput.value;
    }
    if (departureTimeInput.value) {
      validateDepartureTime();
    }
    if (twoWayRadio.checked) {
      if (returnDateInput.value) validateReturnDepartureDate();
      if (returnTimeInput.value) validateReturnDepartureTime();
    }
  }

  if (event.target.name === 'departure_time') {
    validateDepartureTime();
    if (twoWayRadio.checked && returnTimeInput.value) {
      validateReturnDepartureTime();
    }
  }

  if (event.target.name === 'return_departure_date') {
    validateReturnDepartureDate();
    if (returnTimeInput.value) {
      validateReturnDepartureTime();
    }
  }

  if (event.target.name === 'return_departure_time') {
    validateReturnDepartureTime();
  }

  if (event.target.matches('input[type="radio"][name="trip_type"]')) {
    syncTripTypeState();
  }

  if (event.target.matches('input[type="radio"][name="ride_type"]')) {
    const vehicle_section = document.getElementById("select_vehicle");
    const vehicle = document.getElementById("vehicle");
    const payment_method = document.getElementById("payment_method");
    const amount_requested = document.getElementById("amount_requested");
    const seats_available_section = document.getElementById("seats_available_section");
    const seats_available = document.getElementById("seats_available");
    const yes_pet_button = document.getElementById("pets-ok");

    if (event.target.value == "request") {
      vehicle_section.style.display = "none";
      vehicle.required = false;
      vehicle.checked = false;
      payment_method.textContent = "Choose available payment method(s)";
      amount_requested.placeholder = "Enter the amount you are willing to contribute ($)";
      seats_available_section.style.display = "none";
      seats_available.required = false;
      seats_available.value = null;
      yes_pet_button.labels[0].textContent = "Bringing a pet";
    } else {
      vehicle_section.style.display = "block";
      vehicle.required = true;
      vehicle.checked = true;
      payment_method.textContent = "Choose requested payment method(s)";
      amount_requested.placeholder = "Enter requested amount ($)";
      seats_available_section.style.display = "block";
      seats_available.required = true;
      seats_available.value = null;
      yes_pet_button.labels[0].textContent = "Pets OK";
    }

    form.querySelectorAll('.error-msg').forEach(el => el.remove());
    form.querySelectorAll('.input-error').forEach(el => el.classList.remove('input-error'));
  }

  if (event.target.matches('input[type="checkbox"]')) {
    const zelle = document.getElementById("payment1");
    const venmo = document.getElementById("payment2");
    const paypal = document.getElementById("payment3");
    const cashapp = document.getElementById("payment4");
    const cash = document.getElementById("payment5");
    const other = document.getElementById("payment6");
    const paymentChecker = document.getElementById("payment_checker");

    if (zelle.checked || venmo.checked || paypal.checked || cashapp.checked || cash.checked || other.checked) {
      paymentChecker.checked = true;
      clearError(paymentChecker);
    } else {
      paymentChecker.checked = false;
    }
  }
});

form.addEventListener('focusout', (event) => {
  if (event.target.name === 'departure_date') {
    validateDepartureDate();
  } else if (event.target.name === 'departure_time') {
    validateDepartureTime();
  } else if (event.target.name === 'return_departure_date') {
    validateReturnDepartureDate();
  } else if (event.target.name === 'return_departure_time') {
    validateReturnDepartureTime();
  }
});

form.addEventListener('input', (event) => {
  if (event.target.name === 'departure_date') {
    if (isCompleteDate(departureDateInput.value) && departureDateInput.value >= getTodayStr()) {
      clearError(departureDateInput);
      if (departureTimeInput.value) validateDepartureTime();
    }
    return;
  }

  if (event.target.name === 'return_departure_date') {
    const minDate = isCompleteDate(departureDateInput.value) ? departureDateInput.value : getTodayStr();
    if (isCompleteDate(returnDateInput.value) && returnDateInput.value >= minDate) {
      clearError(returnDateInput);
      if (returnTimeInput.value) validateReturnDepartureTime();
    }
    return;
  }

  if (event.target.name === 'departure_time') {
    validateDepartureTime();
    if (twoWayRadio.checked && returnTimeInput.value) {
      validateReturnDepartureTime();
    }
    return;
  }

  if (event.target.name === 'return_departure_time') {
    validateReturnDepartureTime();
    return;
  }

  if (event.target.checkValidity()) {
    clearError(event.target);
  }
});

form.addEventListener('submit', (event) => {
  let isValid = true;

  form.querySelectorAll('.error-msg').forEach(el => el.remove());
  form.querySelectorAll('.input-error').forEach(el => el.classList.remove('input-error'));

  const isRequest = document.getElementById('request').checked;

  form.querySelectorAll('[required]').forEach((field) => {
    if (
      field.name === 'departure_date' ||
      field.name === 'departure_time' ||
      field.name === 'return_departure_date' ||
      field.name === 'return_departure_time'
    ) {
      return;
    }

    if (!field.checkValidity()) {
      isValid = false;

      let message = customMessages[field.name] || customMessages[field.id] || 'This field is required.';
      if (field.name === 'amount_requested') {
        if (field.validity.rangeUnderflow) {
          message = 'Amount cannot be negative.';
        } else if (field.validity.stepMismatch) {
          message = 'Please enter a valid dollar amount (up to 2 decimal places).';
        } else {
          message = isRequest
            ? 'Please enter the amount you are willing to contribute.'
            : 'Please enter the requested amount.';
        }
      } else if (field.name === 'seats_available' && field.validity.rangeUnderflow) {
        message = 'You must offer at least 1 open seat.';
      }

      showError(field, message);
    }
  });

  if (!validateDepartureDate()) isValid = false;
  if (!validateDepartureTime()) isValid = false;

  if (twoWayRadio.checked) {
    if (!validateReturnDepartureDate()) isValid = false;
    if (!validateReturnDepartureTime()) isValid = false;
  }

  if (!isValid) {
    event.preventDefault();
    const firstError = form.querySelector('.error-msg');
    if (firstError) {
      firstError.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  }
});