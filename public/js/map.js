document.addEventListener("DOMContentLoaded", () => {
  const map = L.map("map").setView([46.8, 2.5], 6);

  L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
    attribution: "© OpenStreetMap",
  }).addTo(map);

  const allPoints = [];

  jobsData.forEach((j) => {
    if (j.latitude) allPoints.push([j.latitude, j.longitude]);
  });

  candidatesData.forEach((c) => {
    if (c.latitude) allPoints.push([c.latitude, c.longitude]);
  });

  if (allPoints.length > 0) {
    map.fitBounds(allPoints);
  }

  const markers = L.markerClusterGroup({
    iconCreateFunction: function (cluster) {
      const children = cluster.getAllChildMarkers();
      let worstColor = "green";

      children.forEach((marker) => {
        if (marker.options.matchColor === "red") {
          worstColor = "red";
        } else if (
          marker.options.matchColor === "orange" &&
          worstColor !== "red"
        ) {
          worstColor = "orange";
        }
      });

      return L.divIcon({
        html: `<div class="cluster ${worstColor}">${cluster.getChildCount()}</div>`,
        className: "custom-cluster",
        iconSize: L.point(40, 40),
      });
    },
  });

  jobsData.forEach((job) => {
    if (!job.latitude) return;

    const marker = L.marker([job.latitude, job.longitude], {
      matchColor: job.matchColor,
    }).bindPopup(`
      <div class="job-popup">
        <b>${job.title}</b><br>
        <small>${job.reference}</small><br>
        ${job.city}
      </div>
  `);

    markers.addLayer(marker);
  });

  map.addLayer(markers);

  candidatesData.forEach((c) => {
    if (!c.latitude) return;

    L.circleMarker([c.latitude, c.longitude], {
      radius: 6,
      color: "blue",
    })
      .addTo(map)
      .bindPopup(`${c.firstName} ${c.lastName}`);
  });
});
