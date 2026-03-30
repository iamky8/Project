(function () {
  const selectors = [".chip-btn", ".cta", ".bottom-nav button", ".circle-btn", ".coin-pill"];
  const controls = document.querySelectorAll(selectors.join(", "));

  if (!controls.length) {
    return;
  }

  function pressOn(event) {
    event.currentTarget.classList.add("is-pressed");
  }

  function pressOff(event) {
    event.currentTarget.classList.remove("is-pressed");
  }

  controls.forEach((control) => {
    control.addEventListener("pointerdown", pressOn);
    control.addEventListener("pointerup", pressOff);
    control.addEventListener("pointercancel", pressOff);
    control.addEventListener("pointerleave", pressOff);
  });
})();
