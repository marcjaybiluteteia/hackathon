const plans = window.planOptions;
const selectedPlan = plans.find((plan) => plan.id === new URLSearchParams(window.location.search).get("plano")) || plans[0];
const registerPanel = document.querySelector("#register-panel");
const loginPanel = document.querySelector("#login-panel");
const accountTitle = document.querySelector("#account-title");
const accountSubtitle = document.querySelector("#account-subtitle");
const planSummary = document.querySelector("#plan-summary");

document.querySelector("#summary-plan-name").textContent = selectedPlan.name;
document.querySelector("#current-year").textContent = new Date().getFullYear();

function setAccountTab(tab) {
  const isRegister = tab === "register";
  registerPanel.hidden = !isRegister;
  loginPanel.hidden = isRegister;
  planSummary.hidden = !isRegister;
  accountTitle.textContent = isRegister ? "Crie sua conta" : "Bem-vindo de volta";
  accountSubtitle.textContent = isRegister
    ? "Preencha seus dados para continuar com sua solicitação."
    : "Acesse sua conta para continuar.";
}

function showMessage(element, message, kind) {
  element.textContent = message;
  element.className = `form-message is-visible is-${kind}`;
}

function maskCpf(value) {
  return value.replace(/\D/g, "").slice(0, 11)
    .replace(/(\d{3})(\d)/, "$1.$2")
    .replace(/(\d{3})(\d)/, "$1.$2")
    .replace(/(\d{3})(\d{1,2})$/, "$1-$2");
}

function maskPhone(value) {
  const digits = value.replace(/\D/g, "").slice(0, 11);
  if (digits.length <= 2) return digits ? `(${digits}` : "";
  if (digits.length <= 6) return `(${digits.slice(0, 2)}) ${digits.slice(2)}`;
  if (digits.length <= 10) return `(${digits.slice(0, 2)}) ${digits.slice(2, 6)}-${digits.slice(6)}`;
  return `(${digits.slice(0, 2)}) ${digits.slice(2, 7)}-${digits.slice(7)}`;
}

function isValidCpf(value) {
  const digits = value.replace(/\D/g, "");
  if (digits.length !== 11 || /^(\d)\1{10}$/.test(digits)) return false;
  const calculateDigit = (slice, factor) => {
    const sum = slice.split("").reduce((total, digit) => total + Number(digit) * factor--, 0);
    const remainder = (sum * 10) % 11;
    return remainder === 10 ? 0 : remainder;
  };
  return calculateDigit(digits.slice(0, 9), 10) === Number(digits[9])
    && calculateDigit(digits.slice(0, 10), 11) === Number(digits[10]);
}

function markInvalid(input, invalid) {
  if (invalid) input.setAttribute("aria-invalid", "true");
  else input.removeAttribute("aria-invalid");
}

document.querySelectorAll("[data-account-tab]").forEach((button) => {
  button.addEventListener("click", () => setAccountTab(button.dataset.accountTab));
});

document.querySelectorAll("[data-toggle-password]").forEach((button) => {
  button.addEventListener("click", () => {
    const form = button.closest("form");
    const inputName = button.dataset.togglePassword;
    const input = inputName === "login-password"
      ? form.querySelector('input[name="password"]')
      : form.querySelector(`input[name="${inputName}"]`);
    const show = input.type === "password";
    input.type = show ? "text" : "password";
    button.textContent = show ? "Ocultar" : "Mostrar";
    button.setAttribute("aria-label", `${show ? "Ocultar" : "Mostrar"} ${inputName === "confirmPassword" ? "confirmação de senha" : "senha"}`);
  });
});

document.querySelector("#register-form input[name='cpf']").addEventListener("input", (event) => {
  event.target.value = maskCpf(event.target.value);
  markInvalid(event.target, false);
});
document.querySelector("#register-form input[name='phone']").addEventListener("input", (event) => {
  event.target.value = maskPhone(event.target.value);
  markInvalid(event.target, false);
});
document.querySelectorAll("#register-form input").forEach((input) => {
  input.addEventListener("input", () => markInvalid(input, false));
});

document.querySelector("#register-form").addEventListener("submit", (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const fields = Object.fromEntries(new FormData(form).entries());
  const inputs = [...form.querySelectorAll("input")];
  inputs.forEach((input) => markInvalid(input, !input.checkValidity()));
  const cpfInput = form.elements.cpf;
  const phoneInput = form.elements.phone;
  const birthInput = form.elements.birthDate;
  const passwordInput = form.elements.password;
  const confirmInput = form.elements.confirmPassword;
  let valid = inputs.every((input) => input.checkValidity());
  let error = "";

  if (!valid) error = "Confira os campos obrigatórios e o formato do e-mail e do nome de usuário.";
  if (!error && !isValidCpf(fields.cpf)) {
    valid = false;
    error = "Informe um CPF fictício com formato válido para esta demonstração.";
    markInvalid(cpfInput, true);
  }
  const phoneDigits = fields.phone.replace(/\D/g, "");
  if (!error && phoneDigits.length !== 10 && phoneDigits.length !== 11) {
    valid = false;
    error = "Confira o número de telefone informado.";
    markInvalid(phoneInput, true);
  }
  const birthDate = new Date(`${fields.birthDate}T00:00:00`);
  if (!error && (!fields.birthDate || Number.isNaN(birthDate.getTime()) || birthDate >= new Date(new Date().toDateString()))) {
    valid = false;
    error = "Informe uma data de nascimento válida, anterior a hoje.";
    markInvalid(birthInput, true);
  }
  const passwordStrong = fields.password.length >= 10
    && /[a-z]/.test(fields.password)
    && /[A-Z]/.test(fields.password)
    && /\d/.test(fields.password)
    && /[^A-Za-z0-9]/.test(fields.password);
  if (!error && !passwordStrong) {
    valid = false;
    error = "A senha deve ter ao menos 10 caracteres, com maiúscula, minúscula, número e símbolo.";
    markInvalid(passwordInput, true);
  }
  if (!error && fields.password !== fields.confirmPassword) {
    valid = false;
    error = "As senhas não coincidem.";
    markInvalid(confirmInput, true);
  }

  const message = document.querySelector("#register-message");
  if (!valid) {
    showMessage(message, error, "error");
    return;
  }

  form.reset();
  inputs.forEach((input) => markInvalid(input, false));
  showMessage(message, "Validação demonstrativa concluída. Nenhuma conta foi criada e seus dados não foram enviados nem armazenados.", "success");
});

document.querySelector("#login-form").addEventListener("submit", (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const inputs = [...form.querySelectorAll("input")];
  inputs.forEach((input) => markInvalid(input, !input.value.trim()));
  const message = document.querySelector("#login-message");
  if (inputs.some((input) => !input.value.trim())) {
    showMessage(message, "Preencha o e-mail ou usuário e a senha.", "error");
    return;
  }
  form.reset();
  inputs.forEach((input) => markInvalid(input, false));
  showMessage(message, "O login está em modo demonstrativo e ainda não possui autenticação conectada. Nenhum dado foi enviado.", "info");
});

document.querySelector("#forgot-password").addEventListener("click", () => {
  showMessage(document.querySelector("#login-message"), "A recuperação de senha ficará disponível quando a autenticação segura estiver integrada.", "info");
});

setAccountTab("register");
