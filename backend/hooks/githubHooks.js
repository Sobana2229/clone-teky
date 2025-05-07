const express = require("express");
const { exec } = require("child_process");

const app = express();
app.use(express.json());

let isDeploying = false; // Tambahkan flag untuk mencegah eksekusi berulang

app.post("/weebhook-github", (req, res) => {
  if (isDeploying) {
    console.log("Deployment is already in progress. Ignoring new request.");
    return res.status(429).send("Deployment is already in progress.");
  }

  isDeploying = true;

  console.log("Webhook received, executing deploy.sh...");
  res.status(200).send("Deployment started");

  exec("bash /var/www/html/tekydoct-payroll/deploy.sh", (err, stdout, stderr) => {
    isDeploying = false;

    if (err) {
      console.error(`Error: ${stderr}`);
    } else {
      console.log(`Success: ${stdout}`);
    }
  });
});

app.listen(3001, () => console.log("Webhook listener running on port 3001"));