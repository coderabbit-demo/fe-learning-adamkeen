import app from "./app.js";
const port = process.env.PORT || 3000;
app.listen(port, () => console.log(`Acme Tasks listening on http://localhost:${port}`));
