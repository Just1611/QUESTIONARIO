// Função para normalizar texto
function normalizeText(text) {
  return text
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9\s]/g, "")
    .trim();
}

// Função para extrair palavras-chave
function extractKeywords(text) {
  const normalized = normalizeText(text);
  const words = normalized.split(/\s+/).filter((word) => word.length > 2);
  return words;
}

const defaultConfig = {
  form_title: "Questionário de Escolha Educativa",
  form_description: "Escolha o seu percurso educativo",
  submit_button_text: "Submeter Questionário",
  primary_color: "#2563eb",
  secondary_color: "#667eea",
  text_color: "#1f2937",
  font_family: "system-ui",
  font_size: 16,
};

let recordCount = 0;
let existingResponses = [];

const dataHandler = {
  onDataChanged(data) {
    recordCount = data.length;
    existingResponses = data;
  },
};

async function onConfigChange(config) {
  const formTitle = document.getElementById("form-title");
  const formDescription = document.getElementById("form-description");
  const submitText = document.getElementById("submit-text");
  const submitBtn = document.getElementById("submit-btn");
  const newResponseBtn = document.getElementById("new-response-btn");

  const customFont = config.font_family || defaultConfig.font_family;
  const baseFontStack = "system-ui, -apple-system, sans-serif";
  const baseSize = config.font_size || defaultConfig.font_size;
  const primaryColor = config.primary_color || defaultConfig.primary_color;
  const textColor = config.text_color || defaultConfig.text_color;

  formTitle.textContent = config.form_title || defaultConfig.form_title;
  formTitle.style.fontFamily = `${customFont}, ${baseFontStack}`;
  formTitle.style.fontSize = `${baseSize * 1.875}px`;
  formTitle.style.color = textColor;

  formDescription.textContent =
    config.form_description || defaultConfig.form_description;
  formDescription.style.fontFamily = `${customFont}, ${baseFontStack}`;
  formDescription.style.fontSize = `${baseSize}px`;

  submitText.textContent =
    config.submit_button_text || defaultConfig.submit_button_text;
  submitBtn.style.backgroundColor = primaryColor;
  submitBtn.style.fontFamily = `${customFont}, ${baseFontStack}`;
  submitBtn.style.fontSize = `${baseSize}px`;

  newResponseBtn.style.backgroundColor = primaryColor;
  newResponseBtn.style.fontFamily = `${customFont}, ${baseFontStack}`;
  newResponseBtn.style.fontSize = `${baseSize}px`;

  document.querySelectorAll("label").forEach((label) => {
    label.style.fontFamily = `${customFont}, ${baseFontStack}`;
    label.style.fontSize = `${baseSize * 0.875}px`;
  });

  document.querySelectorAll("input, select").forEach((input) => {
    input.style.fontFamily = `${customFont}, ${baseFontStack}`;
    input.style.fontSize = `${baseSize}px`;
  });
}

if (window.dataSdk) window.dataSdk.init(dataHandler);

if (window.elementSdk) {
  window.elementSdk.init({
    defaultConfig,
    onConfigChange,
    mapToCapabilities: (config) => ({
      recolorables: [
        {
          get: () => config.primary_color || defaultConfig.primary_color,
          set: (value) => {
            config.primary_color = value;
            window.elementSdk.setConfig({ primary_color: value });
          },
        },
        {
          get: () => config.secondary_color || defaultConfig.secondary_color,
          set: (value) => {
            config.secondary_color = value;
            window.elementSdk.setConfig({ secondary_color: value });
          },
        },
        {
          get: () => config.text_color || defaultConfig.text_color,
          set: (value) => {
            config.text_color = value;
            window.elementSdk.setConfig({ text_color: value });
          },
        },
      ],
      fontEditable: {
        get: () => config.font_family || defaultConfig.font_family,
        set: (value) => {
          config.font_family = value;
          window.elementSdk.setConfig({ font_family: value });
        },
      },
      fontSizeable: {
        get: () => config.font_size || defaultConfig.font_size,
        set: (value) => {
          config.font_size = value;
          window.elementSdk.setConfig({ font_size: value });
        },
      },
    }),
  });
}

const tipoEnsinoRadios = document.querySelectorAll('input[name="tipo_ensino"]');
const cursoContainer = document.getElementById("curso-container");
const form = document.getElementById("education-form");
const formContainer = document.getElementById("form-container");
const successContainer = document.getElementById("success-container");
const submitBtn = document.getElementById("submit-btn");
const newResponseBtn = document.getElementById("new-response-btn");

tipoEnsinoRadios.forEach((radio) => {
  radio.addEventListener("change", function () {
    cursoContainer.classList.remove("hidden");
    document.getElementById("curso").focus();
  });
});

form.addEventListener("submit", async function (e) {
  e.preventDefault();

  if (recordCount >= 999) {
    const messageDiv = document.createElement("div");
    messageDiv.className =
      "mt-4 p-4 bg-red-100 border border-red-400 text-red-700 rounded-lg";
    messageDiv.textContent =
      "Limite máximo de 999 respostas atingido. Por favor, contacte o administrador.";
    form.appendChild(messageDiv);
    setTimeout(() => messageDiv.remove(), 5000);
    return;
  }

  const nomeInput = document.getElementById("nome").value.trim();
  const nomeNormalizado = normalizeText(nomeInput);

  const jaRespondeu = existingResponses.some((response) => {
    const nomeExistente = normalizeText(response.nome);
    return nomeExistente === nomeNormalizado;
  });

  if (jaRespondeu) {
    const messageDiv = document.createElement("div");
    messageDiv.className =
      "mt-4 p-4 bg-yellow-100 border border-yellow-400 text-yellow-700 rounded-lg";
    messageDiv.innerHTML =
      "<strong>Atenção:</strong> Já existe uma resposta registada com este nome. Cada pessoa só pode responder uma vez.";
    form.appendChild(messageDiv);
    setTimeout(() => messageDiv.remove(), 5000);
    return;
  }

  submitBtn.disabled = true;
  submitBtn.innerHTML = "<span>A guardar...</span>";

  const cursoOriginal = document.getElementById("curso").value;
  const cursoNormalizado = normalizeText(cursoOriginal);
  const palavrasChave = extractKeywords(cursoOriginal).join(" ");

  const formData = {
    id: Date.now().toString(),
    nome: nomeInput,
    tipo_ensino: document.querySelector(
      'input[name="tipo_ensino"]:checked'
    ).value,
    curso_escolhido: cursoOriginal,
    curso_normalizado: cursoNormalizado,
    palavras_chave: palavrasChave,
    data_submissao: new Date().toISOString(),
  };

  if (window.dataSdk) {
    const result = await window.dataSdk.create(formData);
    if (result.isOk) {
      formContainer.classList.add("hidden");
      successContainer.classList.remove("hidden");
    } else {
      const errorDiv = document.createElement("div");
      errorDiv.className =
        "mt-4 p-4 bg-red-100 border border-red-400 text-red-700 rounded-lg";
      errorDiv.textContent =
        "Erro ao guardar as respostas. Por favor, tente novamente.";
      form.appendChild(errorDiv);
      setTimeout(() => errorDiv.remove(), 5000);
    }
  }

  submitBtn.disabled = false;
  submitBtn.innerHTML =
    '<span id="submit-text">Submeter Questionário</span>';
});

newResponseBtn.addEventListener("click", function () {
  form.reset();
  cursoContainer.classList.add("hidden");
  successContainer.classList.add("hidden");
  formContainer.classList.remove("hidden");
});
