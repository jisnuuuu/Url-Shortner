import { writeFile } from "fs/promises";
import { readFile } from "fs/promises";
import { createServer } from "http";
import path from "path";
import crypto from "crypto";




const PORT = 3001;
// path to the data file , const Data is a variable that stores the path to the data file.
const Data = path.join("data","links.json"); 


const serveFile = async(res , filepath , contentType)=>{ // async funtion to serve files
      try{
        const data = await readFile(filepath);  //filepath is where we store data  
        res.writeHead(200,{"Content-Type": contentType});
        res.end(data);
      }catch(err){  
        res.writeHead(404, {"Content-Type": contentType});
        res.end("404 page not found");
        }
    };

    //async function to load links from the data file. It reads the file and parse the data as JSON.
    const LoadLinks = async ()=>{  
        try{
            const data = await readFile(Data,"utf-8");
            return JSON.parse(data);
        }catch(error){
            if(error.code === "ENOENT"){
                await writeFile(Data, JSON.stringify({}));
                return {}; // creates an empty object and returns it.
            }
            throw error;
        }
    }

    //async function to save links to the data file , it takes the links as an arugument and writes it to the file.
    const saveLinks = async (links) =>{
            await writeFile(Data , JSON.stringify(links));
    };

    //creating a server using createServer mthod from http module.
const server = createServer(async (req, res) => {
    if(req.method === "GET"){
        if(req.url === "/"){
            return serveFile(res ,path.join("public","index.html"),"text/html");
    }
        if(req.url ==="/style.css"){
            return serveFile(res , path.join("public","style.css"),"text/css");
        }
    }if(req.url ==="/script.js"){
            return serveFile(res, path.join("public","script.js"),"text/javascript");
        }if(req.url ==="/links"){
            const links = await LoadLinks();
            res.writeHead(200,{"content-type":"application/json"});
            return res.end(JSON.stringify(links));
        }else{
            const links = await LoadLinks();
            const shortCode = req.url.slice(1);
            console.log("Links red. ", req.url);
            if(links[shortCode]){
                res.writeHead(302,{location: links[shortCode]});
                return res.end();
            }

        } if(req.method ==="POST" && req.url ==="/shorten"){
        // links is a variable that stores the data from the request.   
        const links = await LoadLinks();

        // body is a variable that stores the data from the request.
        // req.on("data", (chunk) =>(body += chunk)); is used to collect the data from the request in chunks.
        let body ="";
        req.on("data", (chunk) =>(body += chunk));
        req.on("end", async () =>{
            //console.log(body);
            const {url, shortCode} = JSON.parse(body);
            
            // if url is not provided, send a 400 response with an error message.
            if(!url){
                res.writeHead(400,{"Content-Type":"Text/plain"});
                res.end("URL is required");
            }

            // if shortCode is not provided, generate a random short code.
            const finalShortCode = shortCode || crypto.randomBytes(4).toString("hex");
        
            // if shortCode is provided, check if it already exists in the links object.
            if(links[finalShortCode]){
                res.writeHead(400,{"Content-Type":"Text/plain"});
                res.end("Short code already exists. PLease choose another one.");
            }

            // if shortCode does not exist, add the url to the links object with the shortCode as the key.
            links[finalShortCode] = url;

            await saveLinks(links);

            res.writeHead(200,{"Content-Type":"application/json"});
            res.end();
        });
    }
});
server.listen(PORT,()=>{
    console.log(`server is running on port ${PORT}`);
    console.log(`http://localhost:${PORT}`);
})
