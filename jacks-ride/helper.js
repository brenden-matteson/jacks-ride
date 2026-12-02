export function toTitleCase(str) {
  return str
    .toLowerCase()
    .split(' ')
    .map(word => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ');
}

export function format24to12(time24) {
    // Split the string into hours and minutes
    let [hours, minutes] = time24.split(':');
    hours = parseInt(hours, 10);

    // Determine AM or PM
    const period = hours >= 12 ? 'PM' : 'AM';

    // Convert hour from 24h to 12h (0 becomes 12, 13 becomes 1, etc.)
    hours = hours % 12 || 12;

    return `${hours}:${minutes} ${period}`;
}