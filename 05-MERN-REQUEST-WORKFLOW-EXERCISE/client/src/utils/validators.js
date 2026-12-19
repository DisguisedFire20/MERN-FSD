const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const passwordPattern = /^(?=.*[a-z])(?=.*[A-Z])(?=.*[^A-Za-z0-9]).{8,}$/;

export function validateCredentials(values, includeName = false) {
  const errors = [];
  if (includeName && String(values.name || '').trim().length < 2) errors.push('Name must be at least 2 characters');
  if (!emailPattern.test(String(values.email || '').trim())) errors.push('Please provide a valid email');
  if (!passwordPattern.test(String(values.password || ''))) errors.push('Password must be 8+ characters with upper, lower and special characters');
  if (includeName && (!Number.isInteger(Number(values.age)) || Number(values.age) < 18)) errors.push('Age must be 18 or above');
  return errors;
}

export function validateRequest(values) {
  const errors = [];
  if (!['HOME', 'PERSONAL', 'EDUCATION', 'VEHICLE'].includes(values.loanType)) errors.push('Loan type must be HOME, PERSONAL, EDUCATION or VEHICLE');
  const amount = Number(values.amount);
  if (!Number.isInteger(amount) || amount < 10000 || amount > 10000000) errors.push('Amount must be a whole number between 10,000 and 10,000,000');
  const tenure = Number(values.tenureMonths);
  if (!Number.isInteger(tenure) || tenure < 6 || tenure > 360) errors.push('Tenure must be a whole number from 6 to 360');
  const purpose = String(values.purpose || '').trim();
  if (purpose.length < 10 || purpose.length > 200) errors.push('Purpose must be 10 to 200 characters');
  return errors;
}

export const requestPayload = (values) => ({ loanType: values.loanType, amount: Number(values.amount), tenureMonths: Number(values.tenureMonths), purpose: String(values.purpose).trim() });
