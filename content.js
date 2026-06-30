function findInputs() {
  return [
    { name: "name", label: "Name" },
    { name: "email", label: "Email" },
    { name: "phone", label: "Phone" },
    { name: "address", label: "Address" },
    { name: "linkedin", label: "LinkedIn URL" },
    { name: "github", label: "GitHub URL" },
  ];
}

const formFields = findInputs();

formFields.forEach(field => {
  const el = document.querySelector(`input[name="${field.name}"]`);
  if (el) {
    el.setAttribute("placeholder", field.label);
  }
});
