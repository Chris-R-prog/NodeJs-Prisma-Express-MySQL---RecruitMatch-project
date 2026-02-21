console.log("modal.js chargé");

const modal = document.getElementById("modal");
const closeBtn = document.getElementById("closeModal");
const modalEdit = document.getElementById("modalEdit");
const modalDeleteForm = document.getElementById("modalDeleteForm");
const modalAvatar = document.getElementById("modalAvatar");
const modalName = document.getElementById("modalName");
const modalEmail = document.getElementById("modalEmail");
const modalGender = document.getElementById("modalGender");
const modalAge = document.getElementById("modalAge");
const modalSkills = document.getElementById("modalSkills");
const modalCity = document.getElementById("modalCity");

closeBtn.addEventListener("click", () => {
  modal.classList.add("hidden");
});

const btn1 = document.querySelectorAll(".openCandidate");
console.log(btn1);
btn1.forEach((button) => {
  button.addEventListener("click", (e) => {
    e.preventDefault();
    console.log("click");
    const id = button.dataset.id;
    const firstname = button.dataset.firstname;
    const lastname = button.dataset.lastname;
    const email = button.dataset.email;
    const gender = button.dataset.gender;
    const age = button.dataset.age;
    const city = button.dataset.city;
    const skills = button.dataset.skills;
    const avatar = button.dataset.avatar;

    modalName.textContent = firstname + " " + lastname;
    modalEmail.textContent = "Email : " + email;
    modalGender.textContent = "Civilité : " + gender;
    modalAge.textContent = "Âge : " + age;
    modalSkills.textContent = "Compétences : " + skills;
    modalCity.textContent = "Ville : " + city;

    if (avatar) {
      modalAvatar.src = "static/" + avatar;
    } else {
      modalAvatar.src = "static/assets/logo/user-circle.svg";
    }

    modalEdit.href = "/candidate/" + id + "/update";
    modalDeleteForm.action = "/candidate/" + id + "/delete";
    modal.classList.remove("hidden");
  });
});

modal.addEventListener("click", (e) => {
  if (e.target === modal) {
    modal.classList.add("hidden");
  }
});
