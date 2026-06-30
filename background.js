chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (message.action === "parsePDF") {
    parsePDF(message.file, sender.tab.url);
    sendResponse({ action: "resumeParsingStarted" });
    return true;
  } else if (message.action === "fillForm") {
    const resumeData = message.data;
    const fieldsToFill = message.fields;

    chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
      chrome.scripting.executeScript({
        target: { tabId: tabs[0].id },
        func: fillForm,
        args: [fieldsToFill, resumeData],
      });
    });

    sendResponse({ action: "fillingStarted" });
    return true;
  }
});

async function parsePDF(fileBuffer, url) {
  // Attempt to parse the file
  const reader = new FileReader();
  reader.onload = function () {
    // eslint-disable-next-line
    const text = new Uint8Array(reader.result).reduce((acc, byte) => acc + String.fromCharCode(byte), "");

    // Parse text
    const parsedData = extractInfoFromText(text);
    chrome.runtime.sendMessage({
      action: "resumeParsed",
      data: parsedData
    });
  };
  reader.readAsArrayBuffer(fileBuffer);
}

function extractInfoFromText(text) {
  const nameMatch = text.match(/Name:\s*([A-Za-z\s]+)/);
  const emailMatch = text.match(/\b[\w.-]+@[\w.-]+\.\w+/);
  const phoneMatch = text.match(/\+?\d[\d -]{8,12}\d/);
  const addressMatch = text.match(/(\d{1,5}\s[\w\s,-]+[\s\d]{2,5})/);
  const linkedinMatch = text.match(/linkedin\.com\/in\/([a-zA-Z0-9_]+)/);
  const githubMatch = text.match(/github\.com\/([a-zA-Z0-9_]+)/);

  return {
    name: nameMatch ? nameMatch[1].trim() : "",
    email: emailMatch ? emailMatch[0] : "",
    phone: phoneMatch ? phoneMatch[0] : "",
    address: addressMatch ? addressMatch[0] : "",
    linkedin: linkedinMatch ? `https://linkedin.com/in/${linkedinMatch[1]}` : "",
    github: githubMatch ? `https://github.com/${githubMatch[1]}` : "",
  };
}

function fillForm(fields, resumeData) {
  const inputs = {
    name: document.querySelector(`input[name="name"]`),
    email: document.querySelector(`input[name="email"]`),
    phone: document.querySelector(`input[name="phone"]`),
    address: document.querySelector(`input[name="address"]`),
    linkedin: document.querySelector(`input[name="linkedin"]`),
    github: document.querySelector(`input[name="github"]`),
  };

  fields.forEach(field => {
    if (inputs[field]) {
      inputs[field].value = resumeData[field];
    }
  });

  // Optionally focus the first field
  const firstInput = Object.values(inputs).find(i => i && i.type === "text");
  if (firstInput) {
    firstInput.focus();
  }
}
