const form = document.getElementById('post_offer_form');
const departureDateInput = form.querySelector('input[name="depature_date"]');
const departureTimeInput = form.querySelector('input[name="depature_time"]');

// Dynamic helpers so date/time stay accurate even if the tab stays open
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

departureDateInput.min = getTodayStr();

const customMessages = {
  vehicle: 'Please select a vehicle.',
  destination_location: 'Please enter a destination location (City, State).',
  depature_date: 'Please select a departure date.',
  depature_time: 'Please select a departure time.',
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
  departureDateInput.min = todayStr;

  if (!departureDateInput.value) {
    showError(departureDateInput, customMessages.depature_date);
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
    showError(departureTimeInput, customMessages.depature_time);
    return false;
  }

  // Only restrict past times if the selected date is today
  if (departureDateInput.value === getTodayStr() && departureTimeInput.value < getCurrentTimeStr()) {
    showError(departureTimeInput, 'Departure time cannot be in the past for today.');
    return false;
  }

  return true;
}

form.addEventListener('change', (event) => {
  if (event.target.name === 'depature_date') {
    validateDepartureDate();
    // Re-check time if already filled (e.g., switching date from tomorrow to today clears/triggers time error)
    if (departureTimeInput.value) {
      validateDepartureTime();
    }
  }

  if (event.target.name === 'depature_time') {
    validateDepartureTime();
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

form.addEventListener('input', (event) => {
  if (event.target.name === 'depature_date') {
    validateDepartureDate();
    if (departureTimeInput.value) validateDepartureTime();
    return;
  }

  if (event.target.name === 'depature_time') {
    validateDepartureTime();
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
    if (field.name === 'depature_date') {
      if (!validateDepartureDate()) isValid = false;
      return;
    }

    if (field.name === 'depature_time') {
      if (!validateDepartureTime()) isValid = false;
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

  if (!isValid) {
    event.preventDefault();
    const firstError = form.querySelector('.error-msg');
    if (firstError) {
      firstError.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  }
});
