
export const validateName = (name) => {
  if (!name || !name.trim()) {
    return "Name is required";
  }
};

export const validateEmail = (email) => {
  if (!email || !email.trim()) {
    return "Email is required";
  }

  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  if (!emailRegex.test(email)) {
    return "Please enter a valid email address";
  }
};

export const validatePassword = (password) => {
  if (!password) {
    return "Password is required";
  }

  if (password.length < 8) {
    return "Password must be at least 8 characters";
  }

  if (!/[A-Z]/.test(password)) {
    return "Password must contain an uppercase letter";
  }

  if (!/[a-z]/.test(password)) {
    return "Password must contain a lowercase letter";
  }

  if (!/[^A-Za-z0-9]/.test(password)) {
    return "Password must contain a special character";
  }
};

export const validateAge = (age) => {
  if (age === "" || age === null || age === undefined) {
    return "Age is required";
  }

  const numericAge = Number(age);

  if (!Number.isInteger(numericAge)) {
    return "Age must be a whole number";
  }

  if (numericAge < 18) {
    return "Age must be 18 or above";
  }
};

export const validateRegistration = (formData) => {
  return {
    name: validateName(formData.name),
    email: validateEmail(formData.email),
    password: validatePassword(formData.password),
    age: validateAge(formData.age),
  };
};
