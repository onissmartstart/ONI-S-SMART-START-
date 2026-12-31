/* The website used to live at /ONI-S-SMART-START-/. Anyone with an old link is taken to the same page here. */
(()=>{const old=location.pathname.match(/^\/oni-s-smart-start-(?:\/(.*))?$/i);if(old)location.replace("/"+(old[1]||"")+location.search+location.hash);})();
