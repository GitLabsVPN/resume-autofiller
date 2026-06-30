document.getElementById("resumeInput").addEventListener("change", function (e) {
  const file = e.target.files[0];
  if (file) {
    const reader = new FileReader();
    reader.onload = function (event) {
      const fileBuffer = event.target.result;

      // Send the file contents to background script for parsing
      chrome.runtime.sendMessage({
        action: "parsePDF",
        file: fileBuffer
      });

      // Display status message
      document.getElementById("statusMessage").textContent = "Parsing your resume...";
    };
    reader.readAsArrayBuffer(file);
  }
});

document.getElementById("fillButton").addEventListener("click", function () {
  const selectedFields = [];
  if (document.getElementById("nameCheck").checked) selectedFields.push("name");
  if (document.getElementById("emailCheck").checked) selectedFields.push("email");
  if (document.getElementById("phoneCheck").checked) selectedFields.push("phone");
  if (document.getElementById("addressCheck").checked) selectedFields.push("address");
  if (document.getElementById("linkedinCheck").checked) selectedFields.push("linkedin");
  if (document.getElementById("githubCheck").checked) selectedFields.push("github");

  chrome.runtime.sendMessage({
    action: "fillForm",
    fields: selectedFields
  });

  document.getElementById("statusMessage").textContent = "Filling fields...";
});
