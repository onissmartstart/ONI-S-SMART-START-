/* Old links still work. The website used to live at /ONI-S-SMART-START-/, and some pages had longer names. */
(()=>{
 const NAMES={"premium-pack-2-3":"collection","play-studio":"play","printables":"print","premium-activity-2-3":"learn","smart-start-plus":"plus",index:""};
 const file=location.pathname.replace(/^\/oni-s-smart-start-(?=\/|$)/i,"").replace(/^\//,""),name=file.replace(/\.html$/,""),now=name in NAMES?NAMES[name]:name;
 if("/"+now!==location.pathname&&"/"+now+".html"!==location.pathname)location.replace("/"+now+location.search+location.hash);
})();
