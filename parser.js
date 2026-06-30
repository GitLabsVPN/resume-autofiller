// Inspired by PDF.js
const pdfjsLib = require("pdfjs-dist/build/pdf.min.js");
pdfjsLib.GlobalWorkerOptions.workerSrc = "https://cdn.jsdelivr.net/npm/pdfjs-dist@3.4.120/build/pdf.worker.min.js";

async function parsePDF(fileBuffer, url) {
  const reader = new FileReader();
  reader.onload = function () {
    const pdfData = reader.result;
    const loadingTask = pdfjsLib.getDocument({ data: pdfData });
    loadingTask.promise.then(pdf => {
      let text = "";
      for (let page = 1; page <= pdf.numPages; page++) {
        pdf.getPage(page).then(page => {
          return page.getTextContent();
        }).then(textContent => {
          text += textContent.items.map(item => item.str).join(" ");
        });
      }

      // Extract useful information
      const result = extractInfoFromText(text);

      // Optional: Send extra info to background script if needed (can be expanded)
      chrome.runtime.sendMessage({
        action: "resumeParsed",
        data: result
      });
    }).catch(err => {
      console.error("PDF parsing error:", err);
      chrome.runtime.sendMessage({
        action: "parseError"
      });
    });
  };
  reader.readAsArrayBuffer(fileBuffer);
}

function extractInfoFromText(text) {
  const nameMatch = text.match(/Name:\s*([A-Za-z\s]+)/); // Simple name matching
  const emailMatch = text.match(/\b[\w.-]+@[\w.-]+\.\w+/); // Extract email
  const phoneMatch = text.match(/\+?\d[\d -]{8,12}\d/); // Basic phone regex
  const addressMatch = text.match(/(\d{1,5}\s[\w\s,-]+[\s\d]{2,5})/); // Basic address regex
  const linkedinMatch = text.match(/linkedin\.com\/in\/([a-zA-Z0-9_]+)/); // Extract LinkedIn profile
  const githubMatch = text.match(/github\.com\/([a-zA-Z0-9_]+)/); // Extract GitHub profile

  return {
    name: nameMatch ? nameMatch[1].trim() : "",
    email: emailMatch ? emailMatch[0] : "",
    phone: phoneMatch ? phoneMatch[0] : "",
    address: addressMatch ? addressMatch[0] : "",
    linkedin: linkedinMatch ? `https://linkedin.com/in/${linkedinMatch[1]}` : "",
    github: githubMatch ? `https://github.com/${githubMatch[1]}` : "",
  };
}

chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (message.action === "parsePDF") {
    parsePDF(message.file, sender.tab.url);
    sendResponse({ action: "resumeParsingStarted" });
    return true;
  }
});
