const plans = window.planOptions;
const money = new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" });
const planList = document.querySelector("#plan-list");
const planDialog = document.querySelector("#plan-dialog");
let selectedPlanId = plans[0].id;

function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, (character) => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;"
  })[character]);
}

function registrationUrl(plan) {
  return `cadastro.html?plano=${encodeURIComponent(plan.id)}`;
}

function renderPlans() {
  planList.innerHTML = plans.map((plan) => `
    <article class="plan-card${plan.id === selectedPlanId ? " is-selected" : ""}" data-plan-card="${escapeHtml(plan.id)}">
      <div class="plan-card-top">
        <div>
          <h2 class="plan-name">${escapeHtml(plan.name)}</h2>
          <p class="plan-description">${escapeHtml(plan.description)}</p>
        </div>
        <span class="plan-badge">ILUSTRATIVO</span>
      </div>
      <div class="plan-metrics">
        <div class="plan-metric"><small>CONTRIBUIÇÃO MENSAL</small><strong>${money.format(plan.monthly)}</strong></div>
        <div class="plan-metric"><small>VALOR DE REFERÊNCIA</small><strong>${money.format(plan.reference)}</strong></div>
      </div>
      <div class="plan-actions">
        <button class="select-plan" type="button" data-select-plan="${escapeHtml(plan.id)}" aria-pressed="${plan.id === selectedPlanId}">
          <span class="select-dot" aria-hidden="true">✓</span><span class="select-label">${plan.id === selectedPlanId ? "Plano selecionado" : "Selecionar plano"}</span>
        </button>
        <button class="details-button" type="button" data-show-details="${escapeHtml(plan.id)}">Ver detalhes <span aria-hidden="true">→</span></button>
        <a class="button button-dark plan-contract" href="${escapeHtml(registrationUrl(plan))}">Quero contratar <span aria-hidden="true">→</span></a>
      </div>
    </article>
  `).join("");
  updateSelectedPlan();
}

function updateSelectedPlan() {
  const plan = plans.find((item) => item.id === selectedPlanId);
  if (!plan) return;
  document.querySelector("#selected-plan-name").textContent = plan.name;
  document.querySelector("#contract-button").href = registrationUrl(plan);
  document.querySelectorAll("[data-plan-card]").forEach((card) => {
    const active = card.dataset.planCard === selectedPlanId;
    card.classList.toggle("is-selected", active);
    const button = card.querySelector("[data-select-plan]");
    button.setAttribute("aria-pressed", String(active));
    button.querySelector(".select-label").textContent = active ? "Plano selecionado" : "Selecionar plano";
  });
}

function choosePlan(id) {
  if (!plans.some((plan) => plan.id === id)) return;
  selectedPlanId = id;
  updateSelectedPlan();
}

function openDetails(id) {
  const plan = plans.find((item) => item.id === id);
  if (!plan) return;
  choosePlan(id);
  document.querySelector("#dialog-title").textContent = plan.name;
  document.querySelector("#dialog-description").textContent = plan.description;
  document.querySelector("#dialog-value").textContent = money.format(plan.reference);
  document.querySelector("#dialog-monthly").textContent = money.format(plan.monthly);
  document.querySelector("#dialog-term").textContent = plan.term;
  document.querySelector("#dialog-fees").textContent = plan.fees;
  document.querySelector("#dialog-conditions").textContent = plan.conditions;
  document.querySelector("#dialog-contract").href = registrationUrl(plan);
  planDialog.showModal();
}

planList.addEventListener("click", (event) => {
  const selectButton = event.target.closest("[data-select-plan]");
  const detailsButton = event.target.closest("[data-show-details]");
  if (selectButton) choosePlan(selectButton.dataset.selectPlan);
  if (detailsButton) openDetails(detailsButton.dataset.showDetails);
});

document.querySelector("[data-close-dialog]").addEventListener("click", () => planDialog.close());

renderPlans();
document.querySelector("#current-year").textContent = new Date().getFullYear();
