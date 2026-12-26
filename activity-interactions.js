/* Interaction formats for selected activities. Matching is tap-to-select, not drag-and-drop. */
window.ACTIVITY_INTERACTIONS={
 "english|4-5|1":{type:"blend",sounds:["/c/","/a/","/t/"]},
 "english|5-6|0":{type:"blend",sounds:["/sh/","/i/","/p/"]},
 "english|4-5|2":{type:"matching",prompt:"Match each word to a word that rhymes.",choices:["pen","hat","fun"],pairs:[{left:"hen",right:"pen"},{left:"cat",right:"hat"},{left:"sun",right:"fun"}]},
 "maths|4-5|0":{type:"fill",label:"Type the missing number",placeholder:"Missing number",answers:["6"]},
 "maths|5-6|2":{type:"fill",label:"Type the missing number",placeholder:"Missing number",answers:["3"]}
};