
const fetchShortenedLinks = async()=>{
   try {
    const response = await fetch("/links");
    const links = await response.json();
    console.log(links);
   
    const list = document.getElementById("shortened-urls");
   list.innerHTML = "";
 
   //this is for of loop  goes through each key-value pair in the link object
   //object.entries(links):converts the link object into an array of [key,value]
   //where key = shortCode and value = url

   for(const [shortCode, url] of Object.entries(links)){
    const li = document.createElement("li");
    //{url.slice(0,30)}: takes teh first 30 character of the url and then ... adds an elipes to indicate the URL is long and has been trimmed  
    const truncatedURL = url.length >= 30 ? `${url.slice(0,30)}...`: url;
    li.innerHTML = `<a href="/${shortCode}" target="_blank">${window.location.origin}/${shortCode}</a> - ${truncatedURL}`
    list.appendChild(li);
   }
}catch(error){
    console.error("Error fetching shortened links:", error);
    alert("An error occurred while fetching the shortened links.");
}
}
document.getElementById("shortner-form")
.addEventListener('submit', async (event) =>{
    event.preventDefault();

    //formData is a variable where the data are store when link and shortCode enter and submit it .
    const formData = new FormData(event.target);
    const url = formData.get('url');
    const shortCode = formData.get('shortCode');

    console.log(url , shortCode);

    try {
        const response = await fetch("/shorten",{
            method:"POST",
            headers:{"Content-Type":"application/json"}, //application/json is a standard for sending data in JSON format.
            body: JSON.stringify({url, shortCode})
        });

    if (response.ok){
        fetchShortenedLinks(); // Refresh the list of shortened links
        alert("URL shortened successfully!");
        event.target.reset(); // Reset the form after successful submission
    }else{
        const errorMessage = await response.text();
        alert(errorMessage);        
    }
    }catch(error){
          console.error("Error:", error);
        alert("An error occurred while shortening the URL.");
    }
})
//fetchShortenedLinks();     // Fetch and display the shortened links on page load


// Change mode work when the body background will be none.

// let modebtn = document.querySelector("#button");
// let currMode = "dark";
// modebtn.addEventListener('click',() =>{
// if(currMode==="dark"){
//     currMode = "light";
//     document.querySelector("body").style.backgroundColor="white";
//     document.querySelector("body").remove="white";
// }else{
//     currMode = "dark";
//     document.querySelector("body").style.backgroundColor="black";
//     document.querySelector("body").remove="black";
// }
// });

document.getElementById("short-it")
.addEventListener("keypress",(event)=>{
    if(event.key === 'Enter'){
    event.preventDefault();  
    }
});

function updateDateTime() {
    const now = new Date();
    const options ={
        weekday:"long",
        year:"numeric",
        month:"long",
        day:"numeric",
        hour:"2-digit",
        minute:"2-digit",
        second:"2-digit"
    };
    document.getElementById("dateTime").textContent=now.toLocaleDateString("en-US",options);
};
updateDateTime();
setInterval(updateDateTime,1000);

