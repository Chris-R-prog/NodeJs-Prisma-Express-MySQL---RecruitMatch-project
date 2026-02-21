console.log("dashboard.js chargé");
let selectedCandidate = null;

function openAssign(candidateId) {
  selectedCandidate = candidateId;
  alert("Choisis un poste au centre");
}

async function confirmAssign() {
  const jobId = document.getElementById("jobSelect").value;

  if (!selectedCandidate || !jobId) {
    alert("sélection manquante");
    return;
  }

  await fetch("/assign", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      candidateId: selectedCandidate,
      jobId,
    }),
  });

  location.reload();
}

async function unassign(candidateId) {
  await fetch("/unassign", {
    method: "POST",
    headers: {
      "content-Type": "application/json",
    },
    body: JSON.stringify({ candidateId }),
  });

  location.reload();
}

let draggedCandidateId = null;

document.querySelectorAll(".candidate-card").forEach((card) => {
  card.addEventListener("dragstart", (e) => {
    draggedCandidateId = card.dataset.id;
    console.log("drag start", draggedCandidateId);
  });
});

function allowDrop(e) {
  e.preventDefault();
}

async function dropCandidate(e) {
  e.preventDefault();

  const jobId = e.currentTarget.dataset.id;

  if (!draggedCandidateId) return;

  await fetch("/assign", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      candidateId: draggedCandidateId,
      jobId,
    }),
  });

  location.reload();
}
console.log(document.querySelectorAll(".job-card"));
document.querySelectorAll(".job-card").forEach((job) => {
  job.addEventListener("dragover", (e) => {
    e.preventDefault();
    job.classList.add("hover");
  });

  job.addEventListener("dragleave", () => {
    job.classList.remove("hover");
  });

  job.addEventListener("drop", async (e) => {
    e.preventDefault();
    job.classList.remove("hover");

    const jobId = job.dataset.id;

    if (!draggedCandidateId) return;

    await fetch("/assign", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        candidateId: draggedCandidateId,
        jobId,
      }),
    });

    location.reload();
  });
});
