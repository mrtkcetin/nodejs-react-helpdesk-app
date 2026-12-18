const dotenv = require("dotenv");
dotenv.config({quiet:true});

const { requireAuth } = require("./middleware/auth");

const cors = require("cors");
const express = require("express");
const app = express();

app.use(express.json());
app.use(cors());

//        Register / Login
app.use("/api", require("./routes/auth"));

//        Tickets
app.use("/api/tickets", requireAuth, require("./routes/tickets"));

app.listen(process.env.PORT, () => {
  console.log(`Server running on ${process.env.PORT}`);
});